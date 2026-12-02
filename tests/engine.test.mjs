// Stage 1 unit tests for lib/engine.js and the case data.
// Run: node --test tests/
// The repo package.json has no "type":"module", so lib/*.js is loaded the same way the
// existing scripts/validators load it: as a data: URL with module syntax.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'

const root = new URL('../', import.meta.url)
const load = async p => import('data:text/javascript;base64,' + Buffer.from(fs.readFileSync(new URL(p, root), 'utf8')).toString('base64'))

const { CASES } = await load('lib/cases.js')
const { startSession, answer, publicCase, vitalStatus, STAGES } = await load('lib/engine.js')

const firstOptionFor = (c, stageIndex, wantCorrect) =>
  c.stages[stageIndex].options.find(o => !!o.correct === wantCorrect)

// Walk a case to the stage before `upTo` by answering correctly.
function walkTo(c, upTo) {
  let s = startSession(c)
  for (let i = 0; i < upTo; i++) {
    const r = answer(c, s, firstOptionFor(c, i, true).id)
    assert.ok(r.correct, `${c.id}: stage ${i} correct answer rejected`)
    s = r.session
  }
  return s
}

test('FIX(a): a correct answer never moves the vitals before treatment', () => {
  for (const c of CASES) {
    // every non-final stage: vitals must be byte-identical before and after
    for (let i = 0; i < c.stages.length - 1; i++) {
      const before = startSession(c)
      const session = walkTo(c, i)
      assert.deepEqual(session.vitals, before.vitals, `${c.id}: vitals moved on stage ${i} of ${c.stages.length}`)
      const r = answer(c, session, firstOptionFor(c, i, true).id)
      assert.ok(r.correct)
      assert.deepEqual(r.session.vitals, c.vitalsInitial, `${c.id}: vitals changed on a correct answer at stage ${i}`)
      assert.equal(r.session.state, 'playing')
    }
  }
})

test('the final correct answer (treatment) is what recovers the vitals and wins the case', () => {
  for (const c of CASES) {
    const last = c.stages.length - 1
    const s = walkTo(c, last)
    const r = answer(c, s, firstOptionFor(c, last, true).id)
    assert.ok(r.correct)
    assert.equal(r.caseDone, true)
    assert.equal(r.session.state, 'won')
    assert.deepEqual(r.session.vitals, c.vitalsRecovered)
    assert.ok(r.session.xp > 0)
    assert.equal(r.session.stageResults.length, c.stages.length)
  }
})

test('deterioratesOnError is the only thing that moves vitals on a wrong answer', () => {
  for (const c of CASES) {
    const s = startSession(c)
    const wrong = firstOptionFor(c, 0, false)
    if (!wrong) continue
    const r = answer(c, s, wrong.id)
    assert.equal(r.correct, false)
    assert.equal(r.session.hearts, 2)
    assert.equal(r.session.streak, 0)
    if (c.deterioratesOnError) {
      assert.notDeepEqual(r.session.vitals, c.vitalsInitial, `${c.id}: flagged time-critical but vitals did not move`)
    } else {
      assert.deepEqual(r.session.vitals, c.vitalsInitial, `${c.id}: not time-critical but vitals moved`)
    }
  }
})

test('three wrong answers lose the case, and no answer is accepted afterwards', () => {
  for (const c of CASES) {
    let s = startSession(c)
    const wrong = firstOptionFor(c, 0, false)
    if (!wrong) continue
    for (let i = 0; i < 3; i++) s = answer(c, s, wrong.id).session
    assert.equal(s.hearts, 0)
    assert.equal(s.state, 'lost')
    const after = answer(c, s, firstOptionFor(c, 0, true).id)
    assert.equal(after.error, 'no-active-stage')
  }
})

test('FIX(g): publicCase leaks no answer key, no diagnosis, no pearls/outcome', () => {
  for (const c of CASES) {
    const p = publicCase(c)
    const json = JSON.stringify(p)
    assert.ok(!('correct' in (p.stages[0].options[0] || {})), `${c.id}: option exposes correct`)
    assert.ok(!('why' in (p.stages[0].options[0] || {})), `${c.id}: option exposes rationale`)
    assert.ok(!json.includes('"correct"'), `${c.id}: serialized payload mentions correct`)
    assert.ok(!/\"organism\"|\"family\"|\"pearls\"|\"outcome\"/.test(json), `${c.id}: diagnosis or outcome leaked`)
    for (const st of p.stages) for (const o of st.options) assert.deepEqual(Object.keys(o).sort(), ['id', 'text'])
    assert.equal(p.stages.length, c.stages.length)
    assert.ok(p.vitalsInitial && typeof p.vitalsInitial.hr === 'number')
  }
})

test('every case carries an SpO2 value, so the vitals panel can render it', () => {
  for (const c of CASES) {
    assert.equal(typeof c.vitalsInitial.spo2, 'number', `${c.id}: no initial spo2`)
    assert.equal(typeof c.vitalsRecovered.spo2, 'number', `${c.id}: no recovered spo2`)
  }
})

test('vitalStatus reports hypoxia for SpO2 (used when the panel shows the value)', () => {
  assert.equal(vitalStatus('spo2', 88).label, 'SEVERE HYPOXIA')
  assert.equal(vitalStatus('spo2', 93).level, 'warn')
  assert.equal(vitalStatus('spo2', 98).label, 'NORMAL')
})

test('reveal is only attached to the diagnosis stage', () => {
  for (const c of CASES) {
    const diagIndex = c.stages.findIndex(s => s.id === 'diagnosis')
    const s = walkTo(c, diagIndex)
    const r = answer(c, s, firstOptionFor(c, diagIndex, true).id)
    assert.deepEqual(r.reveal, { organism: c.organism, family: c.family })
    const asmt = answer(c, startSession(c), firstOptionFor(c, 0, true).id)
    assert.equal(asmt.reveal, undefined)
  }
})

test('case data sanity: unique ids, four stages, one correct option per stage', () => {
  assert.equal(new Set(CASES.map(c => c.id)).size, CASES.length)
  for (const c of CASES) {
    assert.deepEqual(c.stages.map(s => s.id), STAGES, `${c.id}: stages out of order`)
    for (const st of c.stages) {
      assert.equal(st.options.filter(o => o.correct).length, 1, `${c.id}/${st.id}: not exactly one correct option`)
      assert.ok(st.prompt && st.explain, `${c.id}/${st.id}: missing prompt/explain`)
      assert.ok(st.options.length >= 3, `${c.id}/${st.id}: fewer than three options`)
    }
    assert.ok(c.outcome && c.outcomeLost && c.pearls?.length, `${c.id}: missing outcome copy`)
  }
})
