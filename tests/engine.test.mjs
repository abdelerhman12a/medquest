// Stage 1 unit tests for lib/engine.js and the case data.
// Run: node --test tests/
// The repo package.json has no "type":"module", so lib/*.js is loaded as a copy inside a
// temp dir that declares module syntax (see tests/_loader.mjs) - lib/cases.js has its own
// relative imports now, which a data: URL cannot resolve.
import test from 'node:test'
import assert from 'node:assert/strict'
import { load } from './_loader.mjs'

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

test('a wrong answer teaches its consequence and moves nothing: no hearts, no vitals damage, no lost case', () => {
  for (const c of CASES) {
    const s = startSession(c)
    const wrong = firstOptionFor(c, 0, false)
    if (!wrong) continue
    const r = answer(c, s, wrong.id)
    assert.equal(r.correct, false)
    // There is no lives/hearts budget anywhere in the session any more.
    assert.equal('hearts' in r.session, false, `${c.id}: session still carries hearts`)
    assert.equal(r.session.state, 'playing', `${c.id}: a wrong answer closed the case`)
    assert.equal(r.caseDone, false, `${c.id}: a wrong answer reported the case as done`)
    assert.equal(r.session.streak, 0)
    // Exploring a hypothetical path never changes the patient, time-critical or not.
    assert.deepEqual(r.session.vitals, c.vitalsInitial, `${c.id}: exploring a path moved the vitals`)
    // Teaching feedback + the consequence of the chosen path are returned.
    assert.ok(r.feedback && r.feedback.length > 10, `${c.id}: no teaching feedback on a wrong answer`)
    assert.ok(r.consequenceNote && /stay/.test(r.consequenceNote), `${c.id}: no reassurance that state is kept`)
    // The learner is handed the exact node to resume at.
    assert.deepEqual(r.resume, {
      stageId: c.stages[0].id,
      stageIndex: 0,
      exploredOption: wrong.id,
      attemptsThisStage: 1,
    }, `${c.id}: wrong answer did not report a resumable decision point`)
  }
})

test('wrong -> consequence -> resume the same decision with state intact, then the correct path still wins', () => {
  for (const c of CASES) {
    const wrong = firstOptionFor(c, 0, false)
    if (!wrong) continue
    let s = startSession(c)
    const before = { xp: s.xp, vitals: { ...s.vitals } }

    // Explore three wrong paths in a row on the same stage.
    for (let i = 0; i < 3; i++) {
      const r = answer(c, s, wrong.id)
      assert.equal(r.correct, false)
      assert.equal(r.error, undefined, `${c.id}: wrong answer ${i} was rejected`)
      s = r.session
      assert.equal(s.stageIndex, 0, `${c.id}: stage advanced on a wrong answer`)
      assert.equal(s.state, 'playing', `${c.id}: case locked after wrong answer ${i}`)
    }
    assert.equal(s.explorations, 3)
    assert.deepEqual(s.explored, [`${c.stages[0].id}:${wrong.id}`], `${c.id}: explored path not recorded per stage`)
    assert.deepEqual(s.vitals, before.vitals, `${c.id}: vitals drifted while exploring`)
    assert.equal(s.stageResults.length, 0, `${c.id}: exploration awarded a stage it did not earn`)

    // The same decision point is still open and the correct option is accepted.
    const right = answer(c, s, firstOptionFor(c, 0, true).id)
    assert.equal(right.correct, true, `${c.id}: correct answer rejected after exploring`)
    assert.equal(right.session.stageIndex, 1)
    // XP is still earned, just reduced by the exploration cost.
    assert.ok(right.session.xp > 0 && right.session.xp < 100, `${c.id}: unexpected XP after exploring ${right.session.xp}`)

    // And the case can be finished from there.
    let t = right.session
    for (let i = 1; i < c.stages.length; i++) {
      const rr = answer(c, t, firstOptionFor(c, i, true).id)
      assert.equal(rr.correct, true, `${c.id}: stage ${i} correct answer rejected after exploring`)
      t = rr.session
    }
    assert.equal(t.state, 'won', `${c.id}: case could not be won after exploring`)
    assert.equal(t.stageResults.length, c.stages.length)
  }
})

test('a wrong answer mid-case keeps the stage, the earned results and the XP already banked', () => {
  for (const c of CASES) {
    const wrong = firstOptionFor(c, 1, false)
    if (!wrong) continue
    const s = walkTo(c, 1)
    const bankedXp = s.xp
    const r = answer(c, s, wrong.id)
    assert.equal(r.correct, false)
    assert.equal(r.session.stageIndex, 1, `${c.id}: stage lost on exploration`)
    assert.equal(r.session.stageResults.length, 1, `${c.id}: earned stage results lost on exploration`)
    assert.equal(r.session.xp, bankedXp, `${c.id}: banked XP lost on exploration`)
    assert.equal(r.session.state, 'playing')
    // Same node still answers correctly afterwards.
    const ok = answer(c, r.session, firstOptionFor(c, 1, true).id)
    assert.equal(ok.correct, true)
    assert.equal(ok.session.stageIndex, 2)
  }
})

test('a legacy session saved as lost is revived as playing instead of blocking the case', () => {
  const c = CASES[0]
  const legacy = { ...startSession(c), hearts: 0, state: 'lost' }
  const r = answer(c, legacy, firstOptionFor(c, 0, true).id)
  assert.equal(r.correct, true)
  assert.equal(r.session.state, 'playing')
  assert.equal(r.session.stageIndex, 1)
  assert.equal('hearts' in r.session, false)
})

test('no case data or engine output can produce a game-over state', () => {
  for (const c of CASES) {
    let s = startSession(c)
    const wrongs = c.stages[0].options.filter(o => !o.correct)
    // Hammer every wrong option on the first stage many times over.
    for (let i = 0; i < 20; i++) {
      const r = answer(c, s, wrongs[i % wrongs.length].id)
      assert.equal(r.session.state, 'playing', `${c.id}: game over after ${i + 1} wrong choices`)
      assert.equal(r.caseDone, false)
      s = r.session
    }
    const p = publicCase(c)
    assert.equal('hearts' in p, false, `${c.id}: public case still exposes hearts`)
    assert.equal('outcomeLost' in p, false)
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

test('catalog case titles are unique so the roster never shows two identical headlines', () => {
  const seen = new Map()
  for (const c of CASES) {
    const key = c.title.trim().toLowerCase().replace(/\s+/g, ' ')
    if (seen.has(key)) {
      assert.fail(`${c.id} reuses the title of ${seen.get(key)}: "${c.title}"`)
    }
    seen.set(key, c.id)
  }
})

