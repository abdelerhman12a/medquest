// Core data types for the MedQuest causal engine.
// This module is deliberately free of React, Three, DOM and network imports: the engine is
// pure data in / pure data out so it can run on the server, in tests, or in a replay tool.

export type VitalKey = 'hr' | 'bpSys' | 'bpDia' | 'rr' | 'temp' | 'spo2'
export type LabKey = 'creatinine' | 'platelets' | 'hemoglobin'

export type Vitals = Record<VitalKey, number>
export type Labs = Record<LabKey, number>

/** Where a piece of authored clinical copy came from. */
export interface ProvenanceRef {
  /** Stable id so a claim can be traced back from the decision log. */
  id: string
  kind: 'textbook' | 'guideline' | 'authored'
  /** Printable locator, e.g. "Section 1, printed pp. 56-60". */
  ref: string
  /** Free-text scope of what this source actually supports. Never a fabricated URL. */
  note?: string
}

export type ClaimType = 'mechanism' | 'risk' | 'dose' | 'recommendation' | 'interpretation'

/**
 * A single claim-level statement. Every claim carries its own provenance and an explicit
 * review flag, so the UI can mark contested copy instead of presenting it as settled truth.
 */
export interface Claim {
  id: string
  text: string
  type: ClaimType
  confidence: 'established' | 'textbook-only' | 'contested'
  /** True when a clinician must sign this wording off before it is treated as teaching. */
  reviewRequired: boolean
  provenance: ProvenanceRef[]
  /** Percent risk, only when the number is actually supported by the cited source. */
  numericRiskPercent?: number
}

export type Effect =
  | { kind: 'vital'; key: VitalKey; delta: number }
  | { kind: 'lab'; key: LabKey; delta: number }
  | { kind: 'flag'; name: string; value: boolean }

/** A modifier scales later effects for a bounded number of ticks. */
export interface Modifier {
  id: string
  label: string
  appliesTo: 'vital' | 'lab'
  key: string
  multiplier: number
  /** Ticks remaining before the modifier expires; decremented by the event loop. */
  durationTicks: number
  reviewRequired: boolean
  provenance: ProvenanceRef[]
}

/**
 * A scheduled event. `effectiveTick` is the tick at which it fires; the queue orders by
 * (effectiveTick, id) so two cases with the same seed always fire in the same order.
 */
export interface ScheduledEvent {
  id: string
  effectiveTick: number
  label: string
  effects?: Effect[]
  modifier?: Modifier
  /** When true the engine draws an illustrative jitter inside [min,max] from the seeded RNG. */
  stochastic?: { key: VitalKey | LabKey; min: number; max: number; illustrative: true }
  claimIds?: string[]
}

export interface DecisionOption {
  id: string
  label: string
  /** The authored preferred option for this decision point. Exactly one per phase. */
  preferred: boolean
  effects: Effect[]
  /** Claims this option teaches, by id, resolved against the case claim table. */
  claimIds: string[]
  /** Copy shown after the decision; may be gated on clinician review. */
  feedback: string
  reviewRequired: boolean
  /**
   * Chart-safe wording of `label`, used only by the chart bridge. Authored prompts and labels may
   * name the organism (that is correct in feedback), which must not appear on an open chart.
   */
  chartLabel?: string
}

export interface DecisionPhase {
  id: string
  kind: 'action' | 'prediction' | 'monitoring'
  prompt: string
  /** chart-safe wording of `prompt`, used by the chart bridge; falls back to `prompt` */
  chartPrompt?: string
  options: DecisionOption[]
}

/** The authored "what actually happens if you do it right" path. */
export interface PreferredPath {
  optionIds: string[]
  summary: string
}

export interface OutcomeBand {
  id: string
  label: string
  /** Copy for the reveal screen. Never a numeric probability unless a claim carries one. */
  narrative: string
}

export interface CaseDocument {
  schemaVersion: 1
  id: string
  title: string
  organism: string
  sectionId: string
  vignette: string
  /** Printed-page locator(s); the textbook PDF is never redistributed. */
  sourceRefs: string[]
  /**
   * Synthetic patient header for the chart view. Optional: the engine never needs it, but a
   * Full Code style chart opens on a named bed, and inventing that on the client would put
   * clinical-looking copy in the browser instead of the validated data.
   */
  patient?: {
    name: string
    ageYears: number
    sex: 'male' | 'female'
    weightKg?: number
    allergies?: string
  }
  contentStatus: 'book' | 'guideline' | 'draft'
  initialState: { vitals: Vitals; labs: Labs; flags: Record<string, boolean> }
  phases: DecisionPhase[]
  events: ScheduledEvent[]
  claims: Claim[]
  preferredPath: PreferredPath
  outcomeBands: OutcomeBand[]
  /** Which band the authored preferred path lands in. */
  expectedOutcomeBandId: string
  /** Copy that is intentionally un-authored; the UI must show it as a visible gap. */
  unmodelled: string[]
}

export type LogEntryType = 'decision' | 'prediction' | 'event' | 'rewind'

/** Append-only record of everything that happened. */
export interface LogEntry {
  seq: number
  tick: number
  type: LogEntryType
  phaseId?: string
  optionId?: string
  eventId?: string
  note?: string
}

export interface Snapshot {
  label: string
  tick: number
  phaseIndex: number
  decisionCount: number
  vitals: Vitals
  labs: Labs
  flags: Record<string, boolean>
  modifiers: Modifier[]
  rngCount: number
  /** Trace of seeded draws taken so far, so a rewind can restore the exact stream position. */
  rngTrace: [string, number][]
  logLength: number
  stateHash: string
}

export interface EngineState {
  caseId: string
  caseVersion: 1
  seed: string
  tick: number
  phaseIndex: number
  vitals: Vitals
  labs: Labs
  flags: Record<string, boolean>
  activeModifiers: Modifier[]
  rngCount: number
  /** Every rng draw as [key, value] so a replay can be compared without the generator. */
  rngTrace: Array<[string, number]>
  log: readonly LogEntry[]
  snapshots: readonly Snapshot[]
  done: boolean
}

export interface DecisionResult {
  state: EngineState
  accepted: boolean
  optionId: string
  preferred: boolean
  feedback: string
  claimIds: string[]
  reviewRequired: boolean
  eventsFired: string[]
  invalidReason?: string
}

