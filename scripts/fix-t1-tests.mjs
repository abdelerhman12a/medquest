import fs from 'node:fs'
const P = 'tests/wrong-treatment.t1.test.mjs'
let s = fs.readFileSync(P, 'utf8')
const log = []
const rep = (from, to, tag) => {
  if (!s.includes(from)) throw new Error('MISS ' + tag)
  s = s.replace(from, to)
  log.push('ok ' + tag)
}

rep(
  `import { openChart, placeOrder } from '../build/engine/bridge.js'`,
  `import { openChart, placeOrder, rewindChart } from '../build/engine/bridge.js'`,
  'import rewindChart',
)

rep(
  `  // and the explanation must not claim antimicrobial failure - the pus was never cultured
  const note = (res.note || '') + ' ' + (res.open.lastFeedback || '')
  assert.ok(!/resistan|failed|failure|ineffective/i.test(note), \`note must not assert antibiotic failure: \${note}\`)`,
  `  // and the explanation must not ASSERT antimicrobial failure - the pus was never cultured.
  // Saying "this is not proof that an antibiotic failed" is the honest framing and is allowed;
  // what must never appear is a positive claim that the drug did not work.
  const note = (res.note || '') + ' ' + (res.open.lastFeedback || '')
  const assertsFailure =
    /\\bresistan|\\bmulti-?drug\\b|antibiotic(s)? (has |have )?(failed|did not work|does not work|is ineffective|are ineffective)\\b|failure of (the )?antibiotic/i
  assert.ok(!assertsFailure.test(note), \`note must not assert antibiotic failure: \${note}\`)
  assert.ok(/source control/i.test(note), \`note must frame the miss as source control: \${note}\`)`,
  'note guard',
)

rep(
  `test('bay-2: rewind returns the learner to the same decision point after a wrong order', () => {
  const { state } = t0()
  const res = placeOrder('bay-2', state, 'b')
  assert.ok(res.open.rewind, 'a checkpoint must exist for the wrong decision')
  const back = openChart('bay-2', 'test-seed', res.open.rewind)
  assert.deepEqual(back.state.vitals, BASE, 'rewinding restores baseline vitals')
  assert.equal(back.tick, 0)
})`,
  `// Checkpoints are taken AFTER each decision, so snapshots[0] is the seeded 'start' state and
// snapshots[n] is the state that decision left behind. Rewinding to 0 is how the learner goes
// back to the same decision point; the wrong decision's own checkpoint stays as evidence.
test('bay-2: checkpoints let the learner return to the decision point after a wrong order', () => {
  const { state } = t0()
  const res = placeOrder('bay-2', state, 'b')
  const snaps = res.open.state.snapshots
  assert.equal(snaps.length, 2, 'start + the wrong decision')
  assert.equal(snaps[0].label, 'start')
  assert.match(snaps[1].label, /:b$/, 'the wrong decision is labelled on its checkpoint')

  const back = rewindChart('bay-2', res.open.state, 0)
  assert.deepEqual(back.state.vitals, BASE, 'rewinding to start restores baseline vitals')
  assert.equal(back.tick, 0)
  assert.equal(back.state.phaseIndex, 0, 'back at the same decision point')

  // the evidence of the wrong order is still there to look at
  const kept = rewindChart('bay-2', res.open.state, 1)
  assert.ok(kept.state.vitals.temp > BASE.temp, 'T1 deteriorates the patient')
  assert.equal(kept.state.flags.pusCollectionUndrained, true)
})`,
  'rewind test',
)

fs.writeFileSync(P, s)
console.log(log.join('\n'))

