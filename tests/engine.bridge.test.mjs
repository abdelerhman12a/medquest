// Tests for the chart bridge (src/engine/bridge.ts -> build/engine/bridge.js).
// Run: npm run test:bridge   (builds the engine, then runs this file)
//
// Two things are under test here, and the second matters more than the first:
//  1. the projection matches the authored case (vitals, labs, findings, timeline);
//  2. the projection does NOT leak the answer key - no organism, no preferred flag, no feedback
//     - so the chart cannot be played as a quiz by reading the network payload.
import test from 'node:test'
import assert from 'node:assert/strict'
import path from 'node:path'

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const B = await import(path.join(root, 'build/engine/bridge.js'))

const {
  ENGINE_CASES,
  chartIdFor,
  describeFindings,
  chartLabs,
  chartVitals,
  findCase,
  listCharts,
  openChart,
  placeOrder,
  projectCase,
  projectPhase,
  rewindChart,
  stateHashOf,
  vitalLevel,
} = B

// The URL/payload handle for each chart, not the raw case id (which names the organism).
const EHEC = chartIdFor('ehec-hus')
const ABS = chartIdFor('staph-aureus-abscess')
assert.ok(EHEC && ABS, 'every case needs a chart handle')

const doc = id => {
  const found = findCase(id)
  assert.ok(found, `case ${id} missing from the registry`)
  return found
}
const preferredIds = d => d.phases.map(p => p.options.find(o => o.preferred).id)
const wrongIds = d => d.phases.map(p => p.options.find(o => !o.preferred).id)

const playAll = (caseId, optionIds) => {
  let chart = openChart(caseId, 'bridge-test-seed')
  const orders = []
  for (const optionId of optionIds) {
    const result = placeOrder(caseId, chart.state, optionId)
    assert.ok(result, 'placeOrder returned null')
    assert.ok(result.accepted, `order ${optionId} rejected: ${result.invalidReason}`)
    orders.push(result)
    chart = result.open
  }
  return { chart, orders, last: orders[orders.length - 1] }
}

// ---------------------------------------------------------------- registry

test('both authored cases are in the chart registry and still validate', () => {
  const ids = ENGINE_CASES.map(c => c.id).sort()
  assert.deepEqual(ids, ['ehec-hus', 'staph-aureus-abscess'])
  for (const c of ENGINE_CASES) {
    assert.ok(c.phases.length >= 3, `${c.id} should have a multi-phase chart`)
    assert.ok(c.sourceRefs.length >= 1, `${c.id} must cite the textbook pages`)
    assert.ok(c.patient, `${c.id} needs a patient header for the chart view`)
    assert.ok(c.patient.ageYears >= 0)
  }
})

test('the bed list is browsable and carries no diagnosis', () => {
  const summaries = listCharts()
  assert.equal(summaries.length, 2)
  const json = JSON.stringify(summaries)
  for (const secret of ['Escherichia', 'O157', 'Staphylococcus', 'aureus', 'EHEC', 'STEC']) {
    assert.ok(!json.includes(secret), `bed list leaks "${secret}"`)
  }
  assert.ok(summaries.every(s => s.bed.startsWith('Bed ')))
  assert.ok(summaries.every(s => /^bay-\d+$/.test(s.chartId)), 'summaries are keyed by ward handle, not case id')
})

// ---------------------------------------------------------------- no answer-key leak

test('the projected chart carries no preferred flag, feedback, claim ids or organism', () => {
  for (const c of ENGINE_CASES) {
    const payload = JSON.stringify({
      case: projectCase(c),
      phases: c.phases.map(p => projectPhase(p)),
    })
    for (const secret of ['preferred', 'feedback', 'claimIds', 'expectedOutcomeBandId', 'preferredPath', 'Escherichia', 'O157', 'Staphylococcus', 'MRSA']) {
      assert.ok(!payload.includes(secret), `${c.id} projection leaks "${secret}"`)
    }
    for (const name of [c.organism, c.organism.split(' ')[0]]) {
      assert.ok(!payload.includes(name), `${c.id} projection leaks the organism name "${name}"`)
    }
  }
})

test('every phase projects to orderable options with an action verb', () => {
  const c = doc('ehec-hus')
  const verbs = new Set()
  for (const phase of c.phases) {
    const projected = projectPhase(phase)
    assert.equal(projected.id, phase.id)
    assert.equal(projected.options.length, phase.options.length)
    for (const option of projected.options) {
      assert.deepEqual(Object.keys(option).sort(), ['action', 'id', 'label'])
      verbs.add(option.action)
    }
  }
  assert.deepEqual([...verbs].sort(), ['assess', 'monitor', 'order'])
  assert.equal(projectPhase(null), null)
})

test('a chart in progress still hides the organism', () => {
  const chart = openChart(EHEC, 'leak-check')
  const json = JSON.stringify(chart)
  assert.ok(!json.includes('Escherichia'))
  assert.ok(!json.includes('O157'))
})

// ---------------------------------------------------------------- panels

test('vitals project to six chart rows with a banded level', () => {
  const chart = openChart(EHEC, 'vitals')
  assert.equal(chart.vitals.length, 6)
  const byKey = Object.fromEntries(chart.vitals.map(v => [v.key, v]))
  assert.equal(byKey.hr.value, 128)
  assert.equal(byKey.hr.level, 'watch') // 128 is tachycardic but not a red flag by itself
  assert.equal(byKey.bpSys.value, '95/60', 'BP reads as sys/dia on one line, like a chart')
  assert.equal(byKey.bpSys.unit, 'mmHg')
  assert.equal(byKey.temp.level, 'normal') // 37.4 is afebrile, and the vignette says so
})

test('vital bands flag the abnormal end of each range', () => {
  assert.equal(vitalLevel('temp', 39.4), 'abnormal')
  assert.equal(vitalLevel('temp', 38.2), 'watch')
  assert.equal(vitalLevel('spo2', 89), 'abnormal')
  assert.equal(vitalLevel('bpSys', 78), 'abnormal')
  assert.equal(vitalLevel('hr', 140), 'abnormal')
  assert.equal(vitalLevel('rr', 40), 'abnormal')
  assert.equal(vitalLevel('hr', 80), 'normal')
})

test('labs project with a printed reference range and an off-range band', () => {
  const normal = chartLabs({ creatinine: 0.5, platelets: 260, hemoglobin: 12.4 })
  assert.ok(normal.every(l => l.level === 'normal'))
  assert.equal(normal.find(l => l.key === 'creatinine').ref, '0.3-1.0')

  const deranged = chartLabs({ creatinine: 1.6, platelets: 96, hemoglobin: 12.0 })
  assert.equal(deranged.find(l => l.key === 'creatinine').level, 'abnormal')
  assert.equal(deranged.find(l => l.key === 'platelets').level, 'abnormal')
  assert.equal(deranged.find(l => l.key === 'hemoglobin').level, 'normal')
})

test('exam findings read as chart prose and never drop an unknown flag', () => {
  const findings = describeFindings({ dehydration: true, bloodyDiarrhoea: true, afebrile: false })
  assert.equal(findings.length, 1 + 1)
  assert.match(findings.join(' '), /mucous membranes/)
  assert.match(findings.join(' '), /bloody stool/)

  const unknown = describeFindings({ someNewFlag: true })
  assert.deepEqual(unknown, ['Some New Flag'], 'an unmapped flag must still surface, not vanish')
})

// ---------------------------------------------------------------- the order pad

test('an unknown case id returns null rather than a broken chart', () => {
  assert.equal(openChart('nope', 'seed'), null)
  assert.equal(findCase('nope'), undefined)
  const chart = openChart(EHEC, 'seed')
  assert.equal(placeOrder('nope', chart.state, 'anything'), null)
  assert.equal(rewindChart('nope', chart.state, 0), null)
})

test('the preferred path plays through to a closed chart with the organism revealed', () => {
  const c = doc('ehec-hus')
  const { chart, orders, last } = playAll(EHEC, preferredIds(c))

  assert.equal(orders.length, c.phases.length)
  assert.ok(chart.done, 'chart should be closed at the end of the path')
  assert.equal(chart.phase, null, 'no phase is left open on a closed chart')

  for (const order of orders) {
    assert.ok(order.matchesTeaching, `${order.note} should match the authored path`)
    assert.ok(order.claims.length > 0, 'every order answers with at least one cited claim')
    for (const claim of order.claims) {
      assert.ok(claim.text.length > 20, 'claims must carry their text')
      assert.ok(claim.provenance.length > 0, 'claims must carry provenance')
    }
  }

  assert.ok(last.outcome, 'the closing order must return the outcome')
  assert.equal(last.outcome.preferredPathFollowed, true)
  assert.equal(last.outcome.organism, c.organism)
  assert.ok(last.outcome.narrative.length > 40)
  assert.ok(last.outcome.summary.length > 10)
  assert.ok(last.outcome.sourceRefs.length > 0, 'the closing note carries the textbook pages')
  assert.match(last.outcome.sourceRefs.join(' '), /Infection and Immunity/)
})

test('the wrong path closes the chart too, in the alternative band', () => {
  const c = doc('ehec-hus')
  const { last, orders } = playAll(EHEC, wrongIds(c))
  assert.ok(orders.every(o => o.matchesTeaching === false))
  assert.ok(last.outcome)
  assert.equal(last.outcome.preferredPathFollowed, false)
  assert.ok(last.outcome.narrative.length > 20, 'a wrong path still owes the learner an outcome')
})

test('a rejected order leaves the chart untouched', () => {
  const chart = openChart(EHEC, 'reject')
  const result = placeOrder(EHEC, chart.state, 'not-a-real-order')
  assert.equal(result.accepted, false)
  assert.equal(result.matchesTeaching, false)
  assert.deepEqual(result.claims, [])
  assert.equal(result.outcome, undefined)
  assert.equal(stateHashOf(result.open.state), stateHashOf(chart.state), 'a rejected order must not move the chart')
  assert.equal(result.open.timeline.length, chart.timeline.length)
})

test('the chart survives a JSON round trip (the browser only ever holds JSON)', () => {
  const c = doc('ehec-hus')
  const ids = preferredIds(c)
  const direct = playAll(EHEC, ids)
  const first = placeOrder(EHEC, openChart(EHEC, 'bridge-test-seed').state, ids[0])
  const rehydrated = JSON.parse(JSON.stringify(first.open.state))

  let chart = { state: rehydrated }
  for (const id of ids.slice(1)) {
    chart = placeOrder(EHEC, chart.state, id).open
  }
  assert.equal(stateHashOf(chart.state), stateHashOf(direct.chart.state), 'JSON round trip must not change the clinical state')
})

test('two identical playthroughs land on the same clinical hash', () => {
  const ids = preferredIds(doc('ehec-hus'))
  assert.equal(stateHashOf(playAll(EHEC, ids).chart.state), stateHashOf(playAll(EHEC, ids).chart.state))
})

// ---------------------------------------------------------------- timeline + rewind

test('the timeline names every order with an increasing seq', () => {
  const c = doc('ehec-hus')
  const { chart } = playAll(EHEC, preferredIds(c))
  const orders = chart.timeline.filter(e => e.kind === 'order' || e.kind === 'assessment')
  assert.ok(orders.length >= c.phases.length, 'each decision must appear on the timeline')
  for (let i = 1; i < chart.timeline.length; i++) {
    assert.ok(chart.timeline[i].seq > chart.timeline[i - 1].seq, 'timeline seq must increase')
  }
  assert.ok(chart.timeline.every(e => e.text.length > 0), 'no blank timeline rows')
})

test('rewinding restores the opening chart and keeps the audit trail', () => {
  const c = doc('ehec-hus')
  const ids = preferredIds(c)
  const played = playAll(EHEC, ids.slice(0, 2))
  assert.equal(played.chart.phaseIndex, 2)

  const rewound = rewindChart(EHEC, played.chart.state, 0)
  assert.ok(rewound)
  assert.equal(rewound.phaseIndex, 0)
  assert.equal(rewound.phase.id, c.phases[0].id)
  assert.equal(rewound.done, false)
  assert.ok(
    rewound.timeline.some(e => e.kind === 'rewind'),
    'the rewind itself must be visible on the chart',
  )
  assert.ok(
    rewound.timeline.length > played.chart.timeline.length,
    'rewind appends, it never erases history',
  )
  assert.deepEqual(rewound.vitals.map(v => v.value), openChart(EHEC, 'bridge-test-seed').vitals.map(v => v.value))
})

test('a bad checkpoint index is refused without losing the chart', () => {
  const chart = openChart(EHEC, 'bad-rewind')
  const result = rewindChart(EHEC, chart.state, 99)
  assert.ok(result)
  assert.equal(stateHashOf(result.state), stateHashOf(chart.state))
})

// ---------------------------------------------------------------- second case

test('the abscess case opens with its own findings and closes on its own path', () => {
  const c = doc('staph-aureus-abscess')
  const chart = openChart(ABS, 'abscess')
  assert.match(chart.findings.join(' '), /[Ff]luctuant/)
  assert.match(chart.findings.join(' '), /[Ff]ebrile/)
  assert.ok(chart.labs.every(l => l.level === 'normal'), 'this case opens with normal labs')

  const { last } = playAll(ABS, preferredIds(c))
  assert.ok(last.outcome)
  assert.ok(last.outcome.narrative.length > 20)
})

// ---------------------------------------------------------------------------------------------
// 6. Ward-wide leak scan: every phase of every authored case, mid-play, must be organism-free.
//    The earlier tests check the opening payload and one in-progress chart; this walks the whole
//    case, because a leak can sit in a prompt or an option label that only appears later.
const ORGANISM_TOKENS = [
  /\bescherichia\b/, /\bcoli\b/, /\bo157\b/, /\bstec\b/, /\behec\b/, /\bshiga\b/, /\bsorbitol\b/,
  /\bstaphylococcus\b/, /\baureus\b/, /\bstaph\b/, /\bmrsa\b/, /\bmethicillin\b/,
]

test('no phase of any case leaks the organism on the wire', () => {
  for (const doc of ENGINE_CASES) {
    const chartId = chartIdFor(doc.id)
    assert.ok(chartId, `${doc.id} needs a handle`)
    let open = openChart(chartId, 'scan')
    let guard = 0
    while (open && !open.done && guard < 30) {
      const wire = JSON.stringify(open).toLowerCase()
      for (const token of ORGANISM_TOKENS) {
        assert.ok(
          !token.test(wire),
          `${chartId} step ${open.phaseIndex} leaks ${token} before the case closes`,
        )
      }
      assert.ok(open.phase, `${chartId} has no phase while open`)
      const preferred = doc.phases[open.phaseIndex].options.find(o => o.preferred)
      assert.ok(preferred, `${doc.id} ${doc.phases[open.phaseIndex].id} has no preferred option`)
      const result = placeOrder(chartId, open.state, preferred.id)
      assert.equal(result.accepted, true, `${chartId}: ${preferred.id} was refused`)
      open = result.open
      guard += 1
    }
    assert.equal(open.done, true, `${chartId} never closed`)
    // and the closing note is where the organism and the pages are supposed to appear
    const closeWire = JSON.stringify(open)
    assert.ok(/Infection and Immunity/.test(closeWire) || doc.sourceRefs.length === 0)
  }
})

