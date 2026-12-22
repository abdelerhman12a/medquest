// End-of-case route comparison (lib/compare.js).
// Run: node --test tests/compare.test.mjs
//
// The comparison is what the learner sees after a case closes, so the tests pin the three
// things it must never get wrong: the correct column comes from the authored case and not
// from the learner's last pick, an unanswered phase says so instead of inventing a choice,
// and a malformed/legacy session degrades to a readable row rather than throwing.
import test from 'node:test'
import assert from 'node:assert/strict'
import { load } from './_loader.mjs'

const { buildComparison, oneLine } = await load('lib/compare.js')
const { CASES } = await load('lib/cases.js')
const { startSession, answer } = await load('lib/engine.js')

const correctAt = (c, i) => c.stages[i].options.find(o => o.correct).id
const wrongAt = (c, i) => (c.stages[i].options.find(o => !o.correct) || {}).id

function win(c, { exploreFirst = false } = {}) {
  let s = startSession(c)
  if (exploreFirst) {
    const wrong = wrongAt(c, 0)
    if (wrong) s = answer(c, s, wrong).session
  }
  for (let guard = 0; guard < 20 && s.state !== 'won'; guard++) {
    const r = answer(c, s, correctAt(c, s.stageIndex))
    s = r.session
  }
  assert.equal(s.state, 'won', `${c.id}: could not close the case in the test`)
  return s
}

test('a flawless run compares every phase as matched, with the authored correct answer', () => {
  const c = CASES[0]
  const s = win(c)
  const cmp = buildComparison(c, s)

  assert.equal(cmp.caseId, c.id)
  assert.equal(cmp.total, c.stages.length, 'one row per authored phase')
  assert.equal(cmp.matched, c.stages.length)
  assert.equal(cmp.complete, true)
  assert.equal(cmp.divergedAt, null)

  cmp.phases.forEach((row, i) => {
    const correctOpt = c.stages[i].options.find(o => o.correct)
    assert.equal(row.n, i + 1)
    assert.equal(row.correct.text, correctOpt.text, `${c.id} phase ${i + 1}: correct text not the authored one`)
    assert.ok(row.recorded, 'a phase in a flawless run must be recorded')
    assert.equal(row.chosen.text, correctOpt.text, 'the learner chose the correct option')
    assert.equal(row.matched, true)
    assert.ok(row.difference.length > 0, 'every row carries a one-line difference')
    assert.ok(!row.difference.includes('\n'), 'the difference stays on one line')
  })
})

test('exploring a wrong path first still shows the correct answer, not the explored option', () => {
  const c = CASES.find(x => x.stages[0].options.filter(o => !o.correct).length > 0)
  assert.ok(c, 'need a case with a wrong option on phase 1')
  const s = win(c, { exploreFirst: true })
  const cmp = buildComparison(c, s)
  const wrong = wrongAt(c, 0)
  const correctOpt = c.stages[0].options.find(o => o.correct)

  // The route taken on phase 1 is the option that actually closed it...
  assert.equal(cmp.phases[0].chosen.id, correctOpt.id)
  assert.equal(cmp.phases[0].matched, true)
  // ...it just was not the first try, and the detour is named rather than hidden.
  assert.equal(cmp.phases[0].firstTry, false)
  assert.ok(cmp.phases[0].explored.includes(c.stages[0].options.find(o => o.id === wrong).text))
  assert.match(cmp.phases[0].difference, /reached after a detour/i)
  // The correct column is still the authored answer.
  assert.equal(cmp.phases[0].correct.id, correctOpt.id)
  // The rest of the run was clean first tries.
  assert.equal(cmp.complete, false)
  assert.equal(cmp.divergedAt, 1)
  assert.equal(cmp.matched, cmp.total - 1)
  assert.equal(cmp.detoured, 1)
})

test('a phase with no recorded answer reads as not recorded and never invents a choice', () => {
  const c = CASES[0]
  const cmp = buildComparison(c, { picks: [], explored: [] })
  assert.equal(cmp.total, c.stages.length)
  assert.equal(cmp.matched, 0)
  assert.equal(cmp.complete, false)
  assert.equal(cmp.divergedAt, 1)
  for (const row of cmp.phases) {
    assert.equal(row.recorded, false)
    assert.equal(row.chosen, null)
    assert.ok(row.correct, 'the correct answer is authored, so it is still shown')
    assert.match(row.difference, /no answer recorded/i)
  }
})

test('an option id that no longer exists degrades to a placeholder instead of throwing', () => {
  const c = CASES[0]
  const cmp = buildComparison(c, { picks: [{ stage: c.stages[0].id, index: 0, optionId: 'gone-option', correct: false }] })
  const row = cmp.phases[0]
  assert.ok(row.chosen, 'the row still reports that a choice was made')
  assert.match(row.chosen.text, /no longer in this case/i)
  assert.equal(row.matched, false)
  assert.ok(row.correct && row.correct.text, 'the correct column survives a stale pick')
})

test('missing or malformed input never throws: no case, no session, empty stages', () => {
  for (const [caseData, session] of [
    [null, null],
    [undefined, undefined],
    [{}, {}],
    [{ id: 'x' }, []],
    [{ id: 'x', stages: [] }, { picks: 'nope', explored: 5 }],
    [{ id: 'x', stages: [{ id: 'assessment', options: [] }] }, { picks: [null, 7, { stage: 'nope' }] }],
  ]) {
    const cmp = buildComparison(caseData, session)
    assert.ok(Array.isArray(cmp.phases), 'phases is always an array')
    assert.equal(cmp.complete, false)
    assert.ok(cmp.phases.every(r => typeof r.difference === 'string' && r.difference.length > 0))
  }
})

test('a legacy session with only explored keys still produces rows', () => {
  const c = CASES[0]
  const wrong = wrongAt(c, 0)
  const legacy = { explored: [`${c.stages[0].id}:${wrong}`], stageResults: [] }
  const cmp = buildComparison(c, legacy)
  // A legacy session only knows the wrong paths, so the route cannot be claimed as correct.
  assert.equal(cmp.phases[0].chosen.id, wrong)
  assert.equal(cmp.phases[0].matched, false)
  assert.equal(cmp.phases[0].correct.id, correctAt(c, 0))
  assert.match(cmp.phases[1].difference, /no answer recorded/i)
})

test('every catalog case produces a full, non-empty comparison after a win', () => {
  for (const c of CASES) {
    const cmp = buildComparison(c, win(c))
    assert.equal(cmp.total, c.stages.length, `${c.id}: row count`)
    for (const row of cmp.phases) {
      assert.ok(row.correct && row.correct.text, `${c.id} phase ${row.n}: no correct answer`)
      assert.ok(row.chosen && row.chosen.text, `${c.id} phase ${row.n}: no recorded choice`)
      assert.ok(row.difference.trim().length > 0, `${c.id} phase ${row.n}: empty difference`)
    }
  }
})

test('oneLine cuts at a sentence end and stays bounded', () => {
  assert.equal(oneLine('First. Second.'), 'First')
  assert.equal(oneLine('  spaced   out   text '), 'spaced out text')
  assert.equal(oneLine(''), '')
  assert.equal(oneLine(null), '')
  const long = `${'word '.repeat(60)}end`
  const cut = oneLine(long)
  assert.ok(cut.length <= 163, `long line not bounded: ${cut.length}`)
  assert.ok(cut.endsWith('...'))
})

