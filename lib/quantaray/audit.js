// Plain-text reviewer view of the 30 Quantaray general bacteriology scenarios.
//
// This is an answer key, not a learner route: it deliberately names the organism and marks the
// correct option, because the person reading /audit is checking the authored content. Everything
// here comes from the same authored specs the learner cases are built from
// (lib/quantaray/part*.js -> assemble.js), assembled with `{ reveal: true }` so the two-stage
// leak scrubber is off and the reviewer sees the authored wording.
//
// No JSX, no three.js, no assets: the output is a string of plain text, which is why it can be
// tested with plain node (tests/audit.content.test.mjs) without a Next build.
import { QUANTARAY_SOURCE, QUANTARAY_SPECS, QUANTARAY_REVEALED_CASES } from './index.js'

export const PHASE_LABELS = ['PHASE 1 - ASSESSMENT', 'PHASE 2 - INVESTIGATIONS', 'PHASE 3 - DIAGNOSIS', 'PHASE 4 - TREATMENT']

const RULE = '='.repeat(92)
const THIN = '-'.repeat(92)
const pad2 = n => String(n).padStart(2, '0')

// One record per scenario, in authored order (scenario 1..30). Structure (phases, option order,
// correct flag, feedback) comes from the assembled case so /audit cannot drift from the app;
// the tree locator comes from the authored spec because the assembled copy scrubs it.
export function auditRecords() {
  return QUANTARAY_REVEALED_CASES.map((c, i) => {
    const spec = QUANTARAY_SPECS[i]
    return {
      n: i + 1,
      id: c.id,
      sourceId: c.sourceId,
      specNumber: spec && spec.n,
      title: c.title,
      organism: c.organism,
      family: c.family,
      stem: c.vignette,
      locator: (spec && spec.locator) || '',
      phases: c.stages.map((s, k) => ({
        label: PHASE_LABELS[k] || `PHASE ${k + 1}`,
        id: s.id,
        question: s.prompt,
        options: s.options.map(o => ({
          id: o.id,
          text: o.text,
          correct: o.correct === true,
          feedback: o.feedback || '',
        })),
        takeaway: s.explain || '',
      })),
      pearls: c.pearls || [],
      outcome: c.outcome || '',
      outcomeLost: c.outcomeLost || '',
      vitals: c.vitalsInitial,
    }
  })
}

export function caseAnchor(n) {
  return `case-${pad2(n)}`
}

// The one-line roster entry used by the index at the top of the page.
export function renderIndexLine(rec) {
  return `${pad2(rec.n)}  ${rec.title}  [${rec.organism}]`
}

const LETTERS = ['A', 'B', 'C', 'D', 'E']

function optionBlock(opt, i) {
  const tag = opt.correct ? `${LETTERS[i]}) CORRECT ANSWER` : `${LETTERS[i]}) incorrect`
  const why = opt.correct ? 'why this is right: ' : 'why this is wrong: '
  return [
    `   ${tag}`,
    `     ${opt.text}`,
    `     ${why}${opt.feedback}`,
  ].join('\n')
}

function phaseBlock(phase) {
  const lines = [phase.label, THIN, `Q: ${phase.question}`, '']
  phase.options.forEach((opt, i) => {
    lines.push(optionBlock(opt, i))
    lines.push('')
  })
  lines.push(`PHASE TAKEAWAY: ${phase.takeaway}`)
  return lines.join('\n')
}

// Plain text for a single scenario. Kept separate so the page and the test render the same thing.
export function renderCaseText(rec) {
  const parts = [
    RULE,
    `CASE ${pad2(rec.n)} of 30   route /case/${rec.id}   authored id ${rec.sourceId}`,
    RULE,
    `TITLE  : ${rec.title}`,
    `STRAIN : ${rec.organism}`,
    `FAMILY : ${rec.family}`,
    '',
    'STEM (the clinical vignette the learner is shown)',
    THIN,
    rec.stem,
    '',
    'TREE LOCATOR (authored mapping to the printed decision-tree matrix)',
    THIN,
    rec.locator,
    '',
  ]

  for (const phase of rec.phases) {
    parts.push(phaseBlock(phase), '')
  }

  parts.push('TEACHING PEARLS', THIN)
  for (const p of rec.pearls) parts.push(` * ${p}`)
  parts.push('')
  parts.push('OUTCOME IF MANAGED ON THE CORRECT BRANCH', THIN, rec.outcome, '')
  parts.push('OUTCOME IF THE WRONG BRANCH IS TAKEN', THIN, rec.outcomeLost, '')
  return parts.join('\n')
}

export function renderAuditHeader(records) {
  return [
    'QUANTARAY GENERAL BACTERIOLOGY - FULL ANSWER-KEY AUDIT',
    RULE,
    `Source: ${QUANTARAY_SOURCE}`,
    `Scenarios: ${records.length} (one per authored spec, in order)`,
    'Per scenario: stem, all four phases, every option, the correct answer, the reason each',
    'wrong option is wrong, the teaching takeaway, the teaching pearls and the bacterial strain.',
    '',
    'This page is a reviewer/answer-key view and it names organisms and correct answers on',
    'purpose. The learner routes (/case/<id>) keep their leak scrubbing: phases 1 and 2 there',
    'call the agent "the isolate" and withhold the strain until the case closes.',
    'Plain text only. No 3D scene, no model assets, nothing interactive.',
    '',
    'Use your browser find (Ctrl+F / Cmd+F) to jump to a strain, a phase or an option.',
    '',
  ].join('\n')
}

export function renderAuditIndex(records) {
  return ['INDEX', THIN, ...records.map(renderIndexLine), ''].join('\n')
}

// Whole document as one plain-text string. `records` is injectable so tests can render a subset.
export function renderAuditText(records = auditRecords()) {
  const chunks = [renderAuditHeader(records), renderAuditIndex(records)]
  for (const rec of records) chunks.push(renderCaseText(rec))
  chunks.push(RULE, `END OF AUDIT - ${records.length} scenarios`, RULE)
  return chunks.join('\n')
}

