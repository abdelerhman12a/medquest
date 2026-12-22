// The chart bridge: the only place the Stage 2 causal engine meets a screen.
//
// Why it exists: `src/engine` was a pure library with no consumer. The game UI still runs on the
// legacy Stage 1 quiz engine (`lib/engine.js`). This module turns engine state into the pieces a
// Full Code style patient chart needs - a patient banner, a vitals panel, a lab panel with
// reference ranges, an exam-findings list, an order pad and an append-only order timeline - and
// it is the ONLY projection the browser is allowed to see.
//
// What it deliberately withholds (asserted by tests/engine-bridge.test.mjs):
//  - the organism / diagnosis, until the case is closed;
//  - which option is the authored teaching answer, and its feedback, until the order is placed;
//  - `preferredPath`, `expectedOutcomeBandId` and per-option `claimIds`.
// So the chart cannot be read as a quiz key: the learner sees a patient, orders things, and the
// engine answers with the consequences plus the cited teaching note.
//
// Still free, still server-only, still deterministic: the module is pure and exports no React,
// DOM or network code.
import type {
  CaseDocument,
  Claim,
  DecisionPhase,
  EngineState,
  LogEntry,
  VitalKey,
  LabKey,
} from './types.js'
import { ehecCase } from './data/ehec.js'
import { forearmAbscessCase } from './data/forearm-abscess.js'
import { safeParseCase } from './schema.js'
import {
  applyDecision,
  claimById,
  createSession,
  currentPhase,
  hashState,
  resolveOutcome,
  rewindToCheckpoint,
} from './engine.js'

/** Registered cases. Each one is validated here, once, at module load: broken data fails loudly. */
export const ENGINE_CASES: CaseDocument[] = [ehecCase, forearmAbscessCase].map(doc => {
  const parsed = safeParseCase(doc)
  if (!parsed.ok) {
    throw new Error(`engine case ${doc.id} failed schema validation:\n${parsed.issues.join('\n')}`)
  }
  return parsed.case
})

export function findCase(caseId: string): CaseDocument | undefined {
  return ENGINE_CASES.find(c => c.id === caseId)
}

/**
 * Public handle for each chart. The raw case id is a diagnosis in disguise (`ehec-hus`,
 * `staph-aureus-abscess`), so the URL and every payload use a ward-style handle instead. The
 * mapping lives only on the server; the engine still keys its own state by the real case id.
 */
const CHART_HANDLES = new Map<string, string>(ENGINE_CASES.map((c, i) => [c.id, `bay-${i + 1}`]))
const HANDLE_TO_CASE = new Map<string, string>([...CHART_HANDLES].map(([caseId, handle]) => [handle, caseId]))

export function chartIdFor(caseId: string): string | undefined {
  return CHART_HANDLES.get(caseId)
}

export function findCaseByChartId(chartId: string): CaseDocument | undefined {
  const caseId = HANDLE_TO_CASE.get(chartId)
  return caseId ? findCase(caseId) : undefined
}

// ---------------------------------------------------------------- patient / findings / panels

export interface ChartVital {
  key: VitalKey
  label: string
  unit: string
  value: number | string
  /** normal | watch | abnormal - a flat teaching band, not a per-age validated range. */
  level: 'normal' | 'watch' | 'abnormal'
  note?: string
}

const VITAL_LABEL: Record<VitalKey, { label: string; unit: string }> = {
  hr: { label: 'Heart rate', unit: 'bpm' },
  bpSys: { label: 'BP systolic', unit: 'mmHg' },
  bpDia: { label: 'BP diastolic', unit: 'mmHg' },
  rr: { label: 'Respiratory rate', unit: '/min' },
  temp: { label: 'Temperature', unit: '°C' },
  spo2: { label: 'SpO2', unit: '%' },
}

/**
 * Flat adult-ish reference bands. The engine's own docs say the vitals surface is teaching
 * scaffolding, not a physiological model, and the paediatric case sets `bpNeutral` on the BP tile
 * for exactly that reason, so this helper reports bands instead of pretending to be a monitor.
 */
export function vitalLevel(key: VitalKey, value: number): ChartVital['level'] {
  switch (key) {
    case 'hr':
      if (value > 130 || value < 50) return 'abnormal'
      if (value > 100 || value < 60) return 'watch'
      return 'normal'
    case 'bpSys':
      if (value < 90) return 'abnormal'
      if (value < 100 || value > 160) return 'watch'
      return 'normal'
    case 'bpDia':
      if (value < 50 || value > 100) return 'watch'
      return 'normal'
    case 'rr':
      if (value > 28 || value < 10) return 'abnormal'
      if (value > 20) return 'watch'
      return 'normal'
    case 'temp':
      if (value >= 38.5 || value < 35.5) return 'abnormal'
      if (value > 37.5 || value < 36) return 'watch'
      return 'normal'
    case 'spo2':
      if (value < 92) return 'abnormal'
      if (value < 96) return 'watch'
      return 'normal'
    default:
      return 'normal'
  }
}

export function chartVitals(vitals: Record<VitalKey, number>): ChartVital[] {
  return (Object.keys(VITAL_LABEL) as VitalKey[]).map(key => {
    const raw = vitals[key]
    const meta = VITAL_LABEL[key]
    const value = key === 'bpSys' ? `${raw}/${vitals.bpDia}` : raw
    return {
      key,
      label: meta.label,
      unit: key === 'bpSys' ? 'mmHg' : meta.unit,
      value,
      level: vitalLevel(key, raw),
    }
  })
}

export interface ChartLab {
  key: LabKey
  label: string
  unit: string
  value: number
  ref: string
  level: 'normal' | 'watch' | 'abnormal'
}

const LAB_META: Record<LabKey, { label: string; unit: string; ref: string; low?: number; high?: number }> = {
  creatinine: { label: 'Creatinine', unit: 'mg/dL', ref: '0.3-1.0', low: 0.3, high: 1.0 },
  platelets: { label: 'Platelets', unit: 'x10^9/L', ref: '150-400', low: 150, high: 400 },
  hemoglobin: { label: 'Hemoglobin', unit: 'g/dL', ref: '11.5-15.5', low: 11.5, high: 15.5 },
}

/** Labs are reported as text with a reference range, the way a chart shows a result, not a score. */
export function chartLabs(labs: Record<LabKey, number>): ChartLab[] {
  return (Object.keys(LAB_META) as LabKey[]).map(key => {
    const meta = LAB_META[key]
    const value = labs[key]
    let level: ChartLab['level'] = 'normal'
    if (meta.low !== undefined && value < meta.low) level = value < meta.low * 0.8 ? 'abnormal' : 'watch'
    if (meta.high !== undefined && value > meta.high) level = value > meta.high * 1.3 ? 'abnormal' : 'watch'
    return { key, label: meta.label, unit: meta.unit, value, ref: meta.ref, level }
  })
}

/** Flag -> English finding. Unknown flags fall through as a readable slug, never dropped. */
const FLAG_TEXT: Record<string, string> = {
  dehydration: 'Dry mucous membranes, sunken eyes, reduced skin turgor',
  bloodyDiarrhoea: 'Grossly bloody stool on inspection',
  afebrile: 'Not febrile on arrival',
  febrile: 'Febrile, rigors reported',
  stecSuspected: 'Working problem: bloody diarrhoea, possible toxin-mediated colitis',
  cultureSent: 'Stool culture and toxin assay sent',
  ivFluidsStarted: 'IV rehydration running',
  antibioticsWithheld: 'Antimicrobials withheld pending toxin results',
  antibioticsGiven: 'Antimicrobials given',
  antimotilityGiven: 'Antimotility agent given',
  monitoringPlanSet: 'Monitoring plan charted (urine output, platelets, creatinine)',
  dischargedEarly: 'Discharged early',
  cultureOnlyFollowUp: 'Follow-up limited to the stool culture result',
  fluctuantLesion: 'Fluctuant, erythematous, tender swelling on the forearm',
  pusCollectionUndrained:
    'Abscess undrained: the swelling is larger, tense and more tender, with erythema spreading around it',
  purulentDrainage: 'Purulent drainage expressed from the lesion',
}

export function describeFindings(flags: Record<string, boolean>): string[] {
  return Object.entries(flags)
    .filter(([, value]) => value)
    .map(([name]) => FLAG_TEXT[name] ?? name.replace(/([A-Z])/g, ' $1').replace(/^./, c => c.toUpperCase()))
}

// ---------------------------------------------------------------- chart projection (sanitized)

export interface ChartOption {
  id: string
  label: string
  /** the action verb the chart shows on the order button: order / assess / monitor */
  action: 'order' | 'assess' | 'monitor'
}

export interface ChartPhase {
  id: string
  kind: DecisionPhase['kind']
  prompt: string
  options: ChartOption[]
}

export interface ChartPatient {
  name: string
  ageYears: number
  sex: 'male' | 'female'
  weightKg?: number
  allergies?: string
}

export interface ChartCase {
  /** ward handle, not the case id: `ehec-hus` is a diagnosis in slug form */
  chartId: string
  title: string
  sectionId: string
  vignette: string
  contentStatus: CaseDocument['contentStatus']
  /** no sourceRefs and no unmodelled notes: both name the organism or the syndrome, so they unlock with the outcome */
  patient: ChartPatient
  phaseCount: number
}

/** Engine state as the browser holds it: the case id (a diagnosis in slug form) is stripped. */
export type ChartState = Omit<EngineState, 'caseId'>

export interface ChartOpen {
  case: ChartCase
  phase: ChartPhase | null
  phaseIndex: number
  state: ChartState
  vitals: ChartVital[]
  labs: ChartLab[]
  findings: string[]
  timeline: ChartTimelineEntry[]
  done: boolean
  /** Only present once the chart is closed: the debrief, the organism and the pages it came from. */
  outcome?: ClosingNote
}

/**
 * The debrief. Everything in here names the organism and the textbook pages, so it is withheld
 * until the chart closes and is only ever attached to a closed chart.
 */
export interface ClosingNote {
  bandId: string
  narrative: string
  organism: string
  preferredPathFollowed: boolean
  summary: string
  sourceRefs: string[]
  unmodelled: string[]
}

export interface ChartTimelineEntry {
  seq: number
  tick: number
  kind: 'order' | 'event' | 'assessment' | 'rewind'
  text: string
  optionId?: string
  eventId?: string
}

const ACTION_VERB: Record<DecisionPhase['kind'], ChartOption['action']> = {
  action: 'order',
  prediction: 'assess',
  monitoring: 'monitor',
}

export function projectPhase(phase: DecisionPhase | null): ChartPhase | null {
  if (!phase) return null
  return {
    id: phase.id,
    kind: phase.kind,
    // chartPrompt is the same question asked in chart language: several authored prompts name the
    // organism outright, which is fine in the teaching feedback and wrong on a bed card.
    prompt: phase.chartPrompt ?? phase.prompt,
    // preferred, feedback and claimIds are stripped on purpose: the chart must not carry the key.
    options: phase.options.map(o => ({
      id: o.id,
      label: o.chartLabel ?? o.label,
      action: ACTION_VERB[phase.kind],
    })),
  }
}

function defaultPatient(doc: CaseDocument): ChartPatient {
  return (
    doc.patient ?? {
      name: 'Unnamed patient',
      ageYears: 0,
      sex: 'male',
    }
  )
}

export function projectCase(doc: CaseDocument): ChartCase {
  return {
    chartId: chartIdFor(doc.id) ?? doc.id,
    title: doc.title,
    sectionId: doc.sectionId,
    vignette: doc.vignette,
    contentStatus: doc.contentStatus,
    // sourceRefs and unmodelled unlock with the outcome: both name the organism outright.
    patient: defaultPatient(doc),
    phaseCount: doc.phases.length,
  }
}

/**
 * Drops `caseId` from state handed to the browser. The engine still keys its own snapshots by it,
 * and placeOrder/rewindChart put it back in the same line that rebuilds the state, so nothing
 * clinical changes - only the string that spells out the diagnosis.
 */
export function clientState(state: EngineState, doc?: CaseDocument, revealed = false): ChartState {
  const { caseId: _caseId, ...rest } = state
  if (revealed || !doc) return rest
  // The log is authored in teaching language: a decision note quotes the option label, and several
  // labels name the organism. The chart hands the log back to the browser, so while the case is
  // open every decision note is re-read from that option's chartLabel instead.
  if (!rest.log?.length) return rest
  const chartLabel = (phaseId?: string, optionId?: string): string | undefined => {
    if (!phaseId || !optionId) return undefined
    const phase = doc.phases.find(p => p.id === phaseId)
    const option = phase?.options.find(o => o.id === optionId)
    return option ? option.chartLabel ?? option.label : undefined
  }
  return {
    ...rest,
    log: rest.log.map(entry => {
      const text = chartLabel(entry.phaseId, entry.optionId)
      return text ? { ...entry, note: text } : entry
    }),
  }
}

export function projectTimeline(log: readonly LogEntry[], doc?: CaseDocument): ChartTimelineEntry[] {
  // Orders are logged with their authored teaching label, which is allowed to name the organism.
  // On the chart the same order reads back in chart language, so the row is re-labelled from the
  // option's chartLabel when the case is still open. Falls back to the logged note.
  const chartLabel = (phaseId?: string, optionId?: string): string | undefined => {
    if (!doc || !phaseId || !optionId) return undefined
    const phase = doc.phases.find(p => p.id === phaseId)
    const option = phase?.options.find(o => o.id === optionId)
    return option ? option.chartLabel ?? option.label : undefined
  }
  const out: ChartTimelineEntry[] = []
  for (const entry of log) {
    if (entry.type === 'event') {
      out.push({ seq: entry.seq, tick: entry.tick, kind: 'event', text: entry.note ?? entry.eventId ?? 'event', eventId: entry.eventId })
      continue
    }
    if (entry.type === 'rewind') {
      out.push({ seq: entry.seq, tick: entry.tick, kind: 'rewind', text: entry.note ?? 'chart rewound' })
      continue
    }
    out.push({
      seq: entry.seq,
      tick: entry.tick,
      kind: entry.type === 'prediction' ? 'assessment' : 'order',
      text: chartLabel(entry.phaseId, entry.optionId) ?? entry.note ?? entry.optionId ?? entry.type,
      optionId: entry.optionId,
    })
  }
  return out
}

export interface CaseSummary {
  chartId: string
  title: string
  vignette: string
  phaseCount: number
  contentStatus: CaseDocument['contentStatus']
  patient: ChartPatient
  /** intentionally no organism: the summary is browsable before the case is worked up */
  bed: string
}

export function listCharts(): CaseSummary[] {
  return ENGINE_CASES.map((doc, i) => ({
    chartId: chartIdFor(doc.id) ?? `bay-${i + 1}`,
    title: doc.title,
    vignette: doc.vignette,
    phaseCount: doc.phases.length,
    contentStatus: doc.contentStatus,
    patient: defaultPatient(doc),
    bed: `Bed ${i + 1}`,
  }))
}

function hydrate(state: ChartState | EngineState, caseId: string): EngineState {
  // Coming back over HTTP the state is plain JSON; snapshots hold no functions, so a shallow
  // rebuild is enough and keeps hashState() honest (asserted in the bridge tests).
  return {
    ...state,
    caseId,
    log: state.log,
    snapshots: state.snapshots,
  }
}

export function openChart(chartId: string, seed = 'chart-seed'): ChartOpen | null {
  const doc = findCaseByChartId(chartId)
  if (!doc) return null
  const state = createSession(doc, seed)
  return projectOpen(doc, state)
}

export function projectOpen(doc: CaseDocument, state: EngineState): ChartOpen {
  const open: ChartOpen = {
    case: projectCase(doc),
    phase: projectPhase(currentPhase(doc, state)),
    phaseIndex: state.phaseIndex,
    state: clientState(state, doc, state.done),
    vitals: chartVitals(state.vitals),
    labs: chartLabs(state.labs),
    findings: describeFindings(state.flags),
    timeline: projectTimeline(state.log, doc),
    done: state.done,
  }
  // The debrief names the organism and the textbook pages, so it rides only on a closed chart.
  const closing = state.done ? closingNote(doc, state) : null
  if (closing) open.outcome = closing
  return open
}

/** Everything the learner is owed once the chart closes, and nothing before that. */
function closingNote(doc: CaseDocument, state: EngineState): ClosingNote | null {
  const resolved = resolveOutcome(doc, state)
  if (!resolved) return null
  return {
    bandId: resolved.outcomeBandId,
    narrative: resolved.narrative,
    organism: doc.organism,
    preferredPathFollowed: resolved.preferredPathFollowed,
    summary: doc.preferredPath.summary,
    sourceRefs: [...doc.sourceRefs],
    unmodelled: [...doc.unmodelled],
  }
}

// ---------------------------------------------------------------- the order pad

export interface RevealClaim {
  id: string
  text: string
  type: Claim['type']
  confidence: Claim['confidence']
  reviewRequired: boolean
  provenance: Claim['provenance']
}

export interface OrderResult {
  accepted: boolean
  invalidReason?: string
  /** what the chart says back after the order is placed */
  note: string
  /** true when the order matches the authored teaching path; shown as a note, never as a score */
  matchesTeaching: boolean
  claims: RevealClaim[]
  eventsFired: string[]
  open: ChartOpen
  outcome?: {
    bandId: string
    narrative: string
    organism: string
    preferredPathFollowed: boolean
    summary: string
    /** textbook pages, withheld until the case closes because they name the organism */
    sourceRefs: string[]
    /** modelling caveats, likewise withheld: they describe the specific case */
    unmodelled: string[]
  }
}

function revealClaims(doc: CaseDocument, ids: readonly string[]): RevealClaim[] {
  return ids
    .map(id => claimById(doc, id))
    .filter((c): c is Claim => Boolean(c))
    .map(c => ({
      id: c.id,
      text: c.text,
      type: c.type,
      confidence: c.confidence,
      reviewRequired: c.reviewRequired,
      provenance: c.provenance,
    }))
}

export function placeOrder(chartId: string, rawState: ChartState | EngineState, optionId: string): OrderResult | null {
  const doc = findCaseByChartId(chartId)
  if (!doc) return null
  const state = hydrate(rawState, doc.id)
  const result = applyDecision(doc, state, optionId)
  const open = projectOpen(doc, result.state)

  if (!result.accepted) {
    return {
      accepted: false,
      invalidReason: result.invalidReason,
      note: 'The chart did not accept that order.',
      matchesTeaching: false,
      claims: [],
      eventsFired: [],
      open,
    }
  }

  const atEnd = result.state.done
  const resolved = atEnd ? resolveOutcome(doc, result.state) : null
  return {
    accepted: true,
    note: result.feedback,
    matchesTeaching: result.preferred,
    claims: revealClaims(doc, result.claimIds),
    eventsFired: result.eventsFired,
    open,
    outcome: resolved
      ? {
          bandId: resolved.outcomeBandId,
          narrative: resolved.narrative,
          organism: doc.organism,
          preferredPathFollowed: resolved.preferredPathFollowed,
          summary: doc.preferredPath.summary,
          sourceRefs: [...doc.sourceRefs],
          unmodelled: [...doc.unmodelled],
        }
      : undefined,
  }
}

export function rewindChart(chartId: string, rawState: ChartState | EngineState, snapshotIndex: number): ChartOpen | null {
  const doc = findCaseByChartId(chartId)
  if (!doc) return null
  const state = hydrate(rawState, doc.id)
  try {
    return projectOpen(doc, rewindToCheckpoint(state, snapshotIndex))
  } catch {
    return projectOpen(doc, state)
  }
}

/** Debug/replay helper: the clinical hash of the state currently on the chart. */
export function stateHashOf(state: ChartState | EngineState): string {
  return hashState(state as EngineState)
}

