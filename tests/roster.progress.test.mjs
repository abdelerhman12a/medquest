// Roster completion state: the perfect-XP ceiling exposed on /api/cases and the
// improvement tracking the roster card prints next to a completed case.
// Run: node --test tests/roster.progress.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { load } from './_loader.mjs'

const { CASES } = await load('lib/cases.js')
const { startSession, answer, perfectXp } = await load('lib/engine.js')

// localStorage stand-in: lib/progress.js is a browser module, so the test supplies the one
// browser API it touches.
const store = new Map()
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
  clear: () => store.clear(),
}
const { loadProgress, saveResult } = await load('lib/progress.js')

const correctAt = (c, i) => c.stages[i].options.find(o => o.correct).id

function perfectRun(c, wrongFirstStage = false) {
  let s = startSession(c)
  if (wrongFirstStage) {
    const wrong = c.stages[0].options.find(o => !o.correct)
    if (wrong) s = answer(c, s, wrong.id).session
  }
  for (let i = 0; i < c.stages.length; i++) {
    const r = answer(c, s, correctAt(c, s.stageIndex))
    assert.ok(r.correct, `${c.id}: stage ${s.stageIndex} correct answer rejected`)
    s = r.session
  }
  return s
}

test('perfectXp is exactly what a flawless run scores on every catalog case', () => {
  for (const c of CASES) {
    const s = perfectRun(c)
    assert.equal(s.state, 'won', `${c.id}: a flawless run did not close the case`)
    assert.equal(s.xp, perfectXp(c), `${c.id}: ceiling ${perfectXp(c)} != flawless run ${s.xp}`)
    assert.ok(perfectXp(c) > 0, `${c.id}: ceiling must be positive`)
  }
})

test('a replayed run that scores better is recorded as an improvement', () => {
  store.clear()
  const c = CASES[0]
  const flawless = perfectRun(c)

  let p = saveResult(c.id, flawless)
  assert.equal(p.completed[c.id], true, 'first win did not mark the case completed')
  assert.equal(p.best[c.id], flawless.xp)
  assert.equal(p.runs[c.id], 1)
  assert.equal(p.improvement[c.id], flawless.xp, 'first win is an improvement over 0')
  assert.equal(p.xp, flawless.xp)

  // Same score again: completed stays, best stays, no invented improvement.
  p = saveResult(c.id, flawless)
  assert.equal(p.runs[c.id], 2)
  assert.equal(p.best[c.id], flawless.xp)
  assert.equal(p.improvement[c.id], 0, 'replaying at the same score is not an improvement')

  // A worse run never lowers the best or the banked XP total.
  p = saveResult(c.id, { state: 'won', xp: Math.max(25, flawless.xp - 50) })
  assert.equal(p.best[c.id], flawless.xp)
  assert.equal(p.improvement[c.id], 0)
  assert.equal(p.xp, flawless.xp)
})

test('a lower first score, then a better replay, reports the real delta', () => {
  store.clear()
  const c = CASES[0]
  const scoredLow = { state: 'won', xp: 120 }
  let p = saveResult(c.id, scoredLow)
  assert.equal(p.best[c.id], 120)
  const better = perfectRun(c)
  p = saveResult(c.id, better)
  assert.equal(p.best[c.id], better.xp)
  assert.equal(p.improvement[c.id], better.xp - 120)
  assert.equal(p.xp, better.xp)
})

test('progress saved by the previous build still loads and keeps its completions', () => {
  store.clear()
  store.set('medsim-progress-v1', JSON.stringify({ xp: 300, completed: { 'bay-2': true }, best: { 'bay-2': 300 } }))
  const p = loadProgress()
  assert.equal(p.completed['bay-2'], true)
  assert.equal(p.best['bay-2'], 300)
  assert.deepEqual(p.runs, {})
  assert.deepEqual(p.improvement, {})
})

test('saving a run that was not won changes nothing', () => {
  store.clear()
  const p = saveResult('bay-2', { state: 'playing', xp: 40 })
  assert.deepEqual(p.completed, {})
  assert.equal(p.xp, 0)
})

