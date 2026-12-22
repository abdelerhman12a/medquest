// The causal engine: one immutable state object per decision, a seeded PRNG, a deterministic
// event/modifier queue, snapshots with checkpoint rewind, and an append-only decision log.
//
// Deliberate limits (mirrored in each case's `unmodelled` list):
//  - vitals and labs are an illustrative teaching surface, not a validated physiological model;
//  - no dose is ever emitted by the engine (doses are claims, authored and reviewed or absent);
//  - a stochastic event draws inside an authored band and is labelled illustrative, never a
//    probability of a real clinical outcome.
import { createRng, type Rng } from './prng.js'
import { createQueue, modifierFactor, stepModifiers, type Queue } from './queue.js'
import { appendEntry, createLog } from './log.js'
import type {
  CaseDocument,
  Claim,
  DecisionPhase,
  DecisionResult,
  Effect,
  EngineState,
  LogEntry,
  Snapshot,
  Vitals,
  Labs,
} from './types.js'

/** Clamp bands so a long chain of effects cannot produce absurd numbers on screen. */
const CLAMP: Record<string, [number, number]> = {
  hr: [30, 220],
  bpSys: [50, 200],
  bpDia: [25, 130],
  rr: [4, 60],
  temp: [33, 43],
  spo2: [50, 100],
  creatinine: [0.1, 15],
  platelets: [1, 900],
  hemoglobin: [2, 22],
}

function clamp(key: string, value: number): number {
  const band = CLAMP[key] ?? [-1e9, 1e9]
  const [lo, hi] = band as [number, number]
  return Math.round(Math.min(hi, Math.max(lo, value)) * 10) / 10
}

/**
 * Hash of the CLINICAL state (vitals, labs, flags, tick, phase, modifiers, rng position) with
 * stable, order-independent JSON. The decision log and snapshot list are deliberately excluded:
 * they are the audit trail, and they grow by design on a rewind, so including them would make
 * two clinically identical states compare unequal.
 */
export function hashState(state: Omit<EngineState, 'snapshots'> | EngineState): string {
  const norm = (v: unknown): string => {
    if (v === null || typeof v !== 'object') return JSON.stringify(v)
    if (Array.isArray(v)) return `[${v.map(norm).join(',')}]`
    const obj = v as Record<string, unknown>
    return `{${Object.keys(obj)
      .sort()
      .map(k => `${JSON.stringify(k)}:${norm(obj[k])}`)
      .join(',')}}`
  }
  const { snapshots, log, ...rest } = state as EngineState
  void snapshots
  void log
  // FNV-1a over the normalised JSON: cheap, deterministic, enough to detect drift.
  const json = norm(rest)
  let h = 0x811c9dc5
  for (let i = 0; i < json.length; i++) {
    h ^= json.charCodeAt(i)
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return h.toString(16).padStart(8, '0')
}

export function currentPhase(caseDoc: CaseDocument, state: EngineState): DecisionPhase | null {
  return caseDoc.phases[state.phaseIndex] ?? null
}

export function claimById(caseDoc: CaseDocument, id: string): Claim | undefined {
  return caseDoc.claims.find(c => c.id === id)
}

export function claimsFor(caseDoc: CaseDocument, ids: readonly string[]): Claim[] {
  return ids.map(id => claimById(caseDoc, id)).filter((c): c is Claim => Boolean(c))
}

function applyEffects(
  state: Pick<EngineState, 'vitals' | 'labs' | 'flags'>,
  effects: readonly Effect[],
  modifiers: EngineState['activeModifiers'],
): Pick<EngineState, 'vitals' | 'labs' | 'flags'> {
  const vitals: Vitals = { ...state.vitals }
  const labs: Labs = { ...state.labs }
  const flags: Record<string, boolean> = { ...state.flags }
  for (const eff of effects) {
    if (eff.kind === 'vital') {
      const factor = modifierFactor(modifiers, 'vital', eff.key)
      vitals[eff.key] = clamp(eff.key, vitals[eff.key] + eff.delta * factor)
    } else if (eff.kind === 'lab') {
      const factor = modifierFactor(modifiers, 'lab', eff.key)
      labs[eff.key] = clamp(eff.key, labs[eff.key] + eff.delta * factor)
    } else {
      flags[eff.name] = eff.value
    }
  }
  return { vitals, labs, flags }
}

export function createSession(caseDoc: CaseDocument, seed: string): EngineState {
  const state: EngineState = {
    caseId: caseDoc.id,
    caseVersion: 1,
    seed,
    tick: 0,
    phaseIndex: 0,
    vitals: { ...caseDoc.initialState.vitals },
    labs: { ...caseDoc.initialState.labs },
    flags: { ...caseDoc.initialState.flags },
    activeModifiers: [],
    rngCount: 0,
    rngTrace: [],
    log: createLog(),
    snapshots: [],
    done: false,
  }
  return { ...state, snapshots: [takeSnapshot(state, 'start')] }
}

export function takeSnapshot(state: EngineState, label: string): Snapshot {
  return {
    label,
    tick: state.tick,
    phaseIndex: state.phaseIndex,
    decisionCount: state.log.filter(e => e.type === 'decision' || e.type === 'prediction').length,
    vitals: { ...state.vitals },
    labs: { ...state.labs },
    flags: { ...state.flags },
    modifiers: state.activeModifiers.map(m => ({ ...m })),
    rngCount: state.rngCount,
    rngTrace: state.rngTrace.map(([id, v]) => [id, v] as [string, number]),
    logLength: state.log.length,
    stateHash: hashState(state),
  }
}

/**
 * Rewind to a checkpoint. The rolled-back state is restored byte for byte (same vitals, labs,
 * flags, tick, phase, rng draw count) while the log keeps every entry and gains a `rewind`
 * record naming the checkpoint and how many decisions were undone.
 */
export function rewindToCheckpoint(
  state: EngineState,
  snapshotIndex: number,
  label = 'rewind',
): EngineState {
  const snap = state.snapshots[snapshotIndex]
  if (!snap) throw new Error(`rewind: no checkpoint at index ${snapshotIndex}`)
  const decisions = state.log.filter(e => e.type === 'decision' || e.type === 'prediction').length
  const log: readonly LogEntry[] = appendEntry(state.log, {
    tick: snap.tick,
    type: 'rewind',
    note: `${label}: checkpoint ${snapshotIndex} (${snap.label}) restored, ${decisions - snap.decisionCount} decision(s) rolled back`,
  })
  return {
    ...state,
    tick: snap.tick,
    phaseIndex: snap.phaseIndex,
    vitals: { ...snap.vitals },
    labs: { ...snap.labs },
    flags: { ...snap.flags },
    rngCount: snap.rngCount,
    rngTrace: snap.rngTrace.map(([id, v]) => [id, v] as [string, number]),
    activeModifiers: snap.modifiers.map(m => ({ ...m })),
    log,
    done: false,
  }
}

function fireEvents(
  caseDoc: CaseDocument,
  state: EngineState,
  queue: Queue,
  rng: Rng,
): { state: EngineState; queue: Queue; fired: string[] } {
  const { fired, rest } = queue.drain(state.tick)
  if (fired.length === 0) return { state, queue: rest, fired: [] }

  let working: EngineState = { ...state }
  let log: readonly LogEntry[] = state.log
  const firedIds: string[] = []

  for (const event of fired) {
    firedIds.push(event.id)
    const effects: Effect[] = [...(event.effects ?? [])]
    let rngTrace = working.rngTrace
    let rngCount = working.rngCount
    if (event.stochastic) {
      const { key, min, max } = event.stochastic
      const drawn = rng.between(min, max)
      rngCount = rng.count
      rngTrace = [...rngTrace, [event.id, drawn]]
      const rounded = Math.round(drawn * 10) / 10
      if (key === 'creatinine' || key === 'platelets' || key === 'hemoglobin') {
        effects.push({ kind: 'lab', key, delta: rounded })
      } else {
        effects.push({ kind: 'vital', key, delta: rounded })
      }
    }
    const next = applyEffects(working, effects, working.activeModifiers)
    const modifiers = event.modifier
      ? [...working.activeModifiers, event.modifier]
      : working.activeModifiers
    log = appendEntry(log, {
      tick: working.tick,
      type: 'event',
      eventId: event.id,
      note: event.label,
    })
    working = {
      ...working,
      ...next,
      activeModifiers: modifiers,
      rngCount,
      rngTrace,
      log,
    }
  }

  return { state: working, queue: rest, fired: firedIds }
}

/**
 * Apply a decision. Unknown option ids are rejected without touching state, so a bad request
 * cannot corrupt a session.
 */
export function applyDecision(caseDoc: CaseDocument, state: EngineState, optionId: string): DecisionResult {
  const phase = currentPhase(caseDoc, state)
  if (state.done) {
    return {
      state,
      accepted: false,
      optionId,
      preferred: false,
      feedback: '',
      claimIds: [],
      reviewRequired: false,
      eventsFired: [],
      invalidReason: 'case-already-complete',
    }
  }
  if (!phase) {
    return {
      state,
      accepted: false,
      optionId,
      preferred: false,
      feedback: '',
      claimIds: [],
      reviewRequired: false,
      eventsFired: [],
      invalidReason: 'no-active-phase',
    }
  }
  const option = phase.options.find(o => o.id === optionId)
  if (!option) {
    return {
      state,
      accepted: false,
      optionId,
      preferred: false,
      feedback: '',
      claimIds: [],
      reviewRequired: false,
      eventsFired: [],
      invalidReason: `unknown-option:${phase.id}/${optionId}`,
    }
  }

  const nowTick = state.tick + 1
  const applied = applyEffects(state, option.effects, state.activeModifiers)

  // RNG is consumed for every tick so the stream position is a pure function of the number of
  // decisions taken, not of which events happened to be stochastic.
  const rng = createRng(`${state.seed}:${state.caseId}`)
  for (let i = 0; i < state.rngCount; i++) rng.next()
  rng.next()

  let log: readonly LogEntry[] = appendEntry(state.log, {
    tick: nowTick,
    type: phase.kind === 'prediction' ? 'prediction' : 'decision',
    phaseId: phase.id,
    optionId,
    note: option.label,
  })

  let next: EngineState = {
    ...state,
    ...applied,
    tick: nowTick,
    phaseIndex: state.phaseIndex + 1,
    activeModifiers: stepModifiers(state.activeModifiers),
    rngCount: state.rngCount + 1,
    log,
  }

  const queue = caseDoc.events.length > 0 ? createQueue(caseDoc.events) : createQueue()
  // Re-drain from scratch is not safe (already-fired events would re-fire), so the queue is
  // projected from the remaining events: signed by effectiveTick, filtered against the log.
  const firedBefore = new Set(
    log.filter(e => e.type === 'event' && e.eventId).map(e => e.eventId as string),
  )
  const remaining = queue.pending.filter(e => !firedBefore.has(e.id))
  const requeue = createQueue(remaining)
  const afterEvents = fireEvents(caseDoc, next, requeue, rng)
  next = afterEvents.state

  const atEnd = next.phaseIndex >= caseDoc.phases.length
  if (atEnd) {
    next = { ...next, done: true }
  }
  next = { ...next, snapshots: [...next.snapshots, takeSnapshot(next, `${phase.id}:${optionId}`)] }

  return {
    state: next,
    accepted: true,
    optionId,
    preferred: option.preferred,
    feedback: option.feedback,
    claimIds: option.claimIds,
    reviewRequired: option.reviewRequired,
    eventsFired: afterEvents.fired,
  }
}

export interface PredictionOutcome {
  predictedOptionId: string | null
  matchedPreferred: boolean
  outcomeBandId: string
  preferredPathFollowed: boolean
  narrative: string
}

/** Resolve the authored outcome. Never invents a probability: it returns the authored band. */
export function resolveOutcome(caseDoc: CaseDocument, state: EngineState): PredictionOutcome {
  const decisions = state.log.filter(e => e.type === 'decision' || e.type === 'prediction')
  const predictions = state.log.filter(e => e.type === 'prediction')
  const predictedOptionId = predictions.length > 0 ? (predictions[predictions.length - 1]?.optionId ?? null) : null

  let preferredPathFollowed = decisions.length === caseDoc.phases.length
  for (const entry of decisions) {
    const phase = caseDoc.phases.find(p => p.id === entry.phaseId)
    if (!phase) {
      preferredPathFollowed = false
      break
    }
    const option = phase.options.find(o => o.id === entry.optionId)
    if (!option?.preferred) {
      preferredPathFollowed = false
      break
    }
  }

  const band =
    caseDoc.outcomeBands.find(b => b.id === (preferredPathFollowed ? caseDoc.expectedOutcomeBandId : 'alternative')) ??
    caseDoc.outcomeBands.find(b => b.id === caseDoc.expectedOutcomeBandId) ??
    caseDoc.outcomeBands[0]

  const predictionPhase = caseDoc.phases.find(p => p.kind === 'prediction')
  const predictedPreferred = predictionPhase?.options.find(o => o.preferred)?.id ?? null
  const matchedPreferred = predictedOptionId !== null && predictedOptionId === predictedPreferred

  return {
    predictedOptionId,
    matchedPreferred,
    outcomeBandId: band?.id ?? '',
    preferredPathFollowed,
    narrative: band?.narrative ?? '',
  }
}

/** Convenience for tests and tooling: how many decisions were taken so far. */
export function decisionCount(state: EngineState): number {
  return state.log.filter(e => e.type === 'decision' || e.type === 'prediction').length
}

