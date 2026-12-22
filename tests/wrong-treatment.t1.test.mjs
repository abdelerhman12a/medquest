// Review note 1: a wrong treatment must move the patient, not just the prose.
// bay-2 (forearm abscess) at T0: oral antibiotics with no drainage, and dressing it over
// without draining, both have to leave visible deterioration by T1; the preferred answer has
// to move the other way; and the outcome bands have to stay honest about what happened.

import test from 'node:test'
import assert from 'node:assert/strict'
import { openChart, placeOrder, rewindChart } from '../build/engine/bridge.js'

const BASE = { hr: 108, bpSys: 112, bpDia: 72, rr: 19, temp: 38.9, spo2: 98 }

function t0() {
  const open = openChart('bay-2', 'test-seed')
  return { open, state: JSON.parse(JSON.stringify(open.state)) }
}

test('bay-2 baseline vitals are the documented febrile abscess vitals', () => {
  const { open } = t0()
  assert.deepEqual(open.state.vitals, BASE)
})

test('bay-2: oral antibiotics alone (no drainage) visibly worsens the patient at T1', () => {
  const { state } = t0()
  const res = placeOrder('bay-2', state, 'b')
  const v = res.open.state.vitals

  assert.equal(res.open.state.tick, 1, 'T0 -> T1')
  assert.notDeepEqual(v, BASE, 'vitals must not be identical to baseline after a wrong order')

  // documented course of an untreated collection: fever climbs, tachycardia and tachypnoea
  // persist, blood pressure softens. Bounds are deliberately loose so the numbers can be
  // tuned without rewriting the test, but each one has to move the wrong way, clearly.
  assert.ok(v.temp >= BASE.temp + 0.3, `temp should climb, got ${v.temp}`)
  assert.ok(v.hr >= BASE.hr + 8, `HR should climb, got ${v.hr}`)
  assert.ok(v.rr >= BASE.rr + 2, `RR should climb, got ${v.rr}`)
  assert.ok(v.bpSys <= BASE.bpSys - 4, `systolic should soften, got ${v.bpSys}`)
  assert.ok(v.spo2 <= BASE.spo2, `SpO2 should not improve, got ${v.spo2}`)

  // the bedside sign of "still there and angrier", and the tiles the learner reads
  assert.equal(res.open.state.flags.pusCollectionUndrained, true)
  const rrTile = res.open.vitals.find(t => t.key === 'rr')
  assert.ok(rrTile && rrTile.level !== 'normal', 'RR tile must leave the normal band')
  const anyFlag = res.open.findings.join(' ').toLowerCase()
  assert.ok(/undrained|tense|spreading/.test(anyFlag), `findings must name the undrained collection: ${res.open.findings}`)

  // and the explanation must not ASSERT antimicrobial failure - the pus was never cultured.
  // Saying "this is not proof that an antibiotic failed" is the honest framing and is allowed;
  // what must never appear is a positive claim that the drug did not work. So drop clauses that
  // negate failure first, then look for a positive claim.
  const note = (res.note || '') + ' ' + (res.open.lastFeedback || '')
  const positive = note
    .split(/(?<=[.!?])\s+/)
    .filter(line => !/\bnot\b[^.]*\b(failed|failure|ineffective|resistan)/i.test(line))
    .join(' ')
  const assertsFailure =
    /\bresistan|\bmulti-?drug\b|antibiotic(s)? (has |have )?(failed|did not work|does not work|is ineffective|are ineffective)\b|failure of (the )?antibiotic/i
  assert.ok(!assertsFailure.test(positive), `note must not assert antibiotic failure: ${positive}`)
  assert.ok(/source control/i.test(note), `note must frame the miss as source control: ${note}`)
})

test('bay-2: dressing over a formed abscess without drainage is the same error class', () => {
  const { state } = t0()
  const v = placeOrder('bay-2', state, 'c').open.state.vitals
  assert.ok(v.temp > BASE.temp, 'temp must climb')
  assert.ok(v.hr > BASE.hr, 'HR must climb')
  assert.ok(v.bpSys < BASE.bpSys, 'BP must soften')
})

test('bay-2: the preferred first move does not deteriorate the patient', () => {
  const { state } = t0()
  const res = placeOrder('bay-2', state, 'a')
  const v = res.open.state.vitals
  assert.equal(res.accepted, true)
  assert.ok(v.temp <= BASE.temp, `temp should not climb on the right move, got ${v.temp}`)
  assert.ok(v.hr <= BASE.hr, 'HR should not climb on the right move')
  assert.ok(v.spo2 >= BASE.spo2, 'SpO2 should hold or improve')
})

test('bay-2: the wrong path still closes on the alternative band, never the resolved one', () => {
  const { state } = t0()
  let cur = state
  const path = ['b', 'a', 'a', 'a']
  for (const id of path) {
    const r = placeOrder('bay-2', cur, id)
    cur = r.open.state
    if (r.open.done) {
      assert.equal(r.open.outcome.bandId, 'alternative')
      assert.ok(r.open.outcome.summary?.length > 20)
      return
    }
  }
  assert.fail('wrong path did not reach an outcome')
})

// Checkpoints are taken AFTER each decision, so snapshots[0] is the seeded 'start' state and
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
  assert.equal(back.state.tick, 0)
  assert.equal(back.state.phaseIndex, 0, 'back at the same decision point')

  // the evidence of the wrong order is still there to look at
  const kept = rewindChart('bay-2', res.open.state, 1)
  assert.ok(kept.state.vitals.temp > BASE.temp, 'T1 deteriorates the patient')
  assert.equal(kept.state.flags.pusCollectionUndrained, true)
})

