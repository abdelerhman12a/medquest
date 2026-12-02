// Stage 2 unit tests for the causal engine (src/engine -> build/engine).
// Run: npm run test:stage2  (builds the engine with tsc, then runs this file)
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')

const loadLib = async p =>
  import('data:text/javascript;base64,' + Buffer.from(fs.readFileSync(path.join(root, p), 'utf8')).toString('base64'))

const E = await import(path.join(root, 'build/engine/index.js'))
const {
  applyDecision,
  assertAppendOnly,
  claimsFor,
  countRewinds,
  createSession,
  ehecCase,
  forearmAbscessCase,
  hashState,
  parseCase,
  resolveOutcome,
  rewindToCheckpoint,
  safeParseCase,
} = E

const CASES = [ehecCase, forearmAbscessCase]
const { CASES: LEGACY } = await loadLib('lib/cases.js')

const play = (doc, seed, optionIds) => {
  let state = createSession(doc, seed)
  const results = []
  for (const id of optionIds) {
    const r = applyDecision(doc, state, id)
    assert.ok(r.accepted, `decision ${id} rejected: ${r.invalidReason}`)
    state = r.state
    results.push(r)
  }
  return { state, results }
}

const preferredIds = doc => doc.phases.map(p => p.options.find(o => o.preferred).id)
const wrongIds = doc => doc.phases.map(p => p.options.find(o => !o.preferred).id)

// ---------------------------------------------------------------- purity

test('engine sources are pure: no React, Three, Next, DOM or wall clock imports', () => {
  const dir = path.join(root, 'src/engine')
  const files = []
  const walk = d => {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, entry.name)
      if (entry.isDirectory()) walk(full)
      else if (entry.name.endsWith('.ts')) files.push(full)
    }
  }
  walk(dir)
  assert.ok(files.length >= 7, `expected the engine tree, found ${files.length} files`)
  for (const f of files) {
    const src = fs
      .readFileSync(f, 'utf8')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/^\s*\/\/.*$/gm, '')
    const imports = [...src.matchAll(/from\s+'([^']+)'/g)].map(m => m[1])
    for (const spec of imports) {
      assert.ok(
        spec.startsWith('.') || spec === 'zod',
        `${path.relative(root, f)}: unexpected import ${spec}`,
      )
      assert.ok(!/react|three|next|@react/i.test(spec), `${path.relative(root, f)}: UI import ${spec}`)
    }
    assert.ok(!/Math\.random/.test(src), `${path.relative(root, f)}: Math.random breaks determinism`)
    assert.ok(!/Date\.now|new Date\(/.test(src), `${path.relative(root, f)}: wall clock in the engine`)
    assert.ok(!/window\.|document\.|localStorage/.test(src), `${path.relative(root, f)}: DOM access in the engine`)
  }
})

// ---------------------------------------------------------------- schema

test('both ported cases validate against the Zod case schema', () => {
  for (const doc of CASES) {
    const parsed = parseCase(doc)
    assert.equal(parsed.id, doc.id)
    assert.ok(parsed.phases.length >= 4)
    assert.ok(parsed.claims.length >= 6)
  }
  assert.deepEqual(CASES.map(c => c.id).sort(), ['ehec-hus', 'staph-aureus-abscess'])
})

test('case ids still exist in the Stage 1 roster, so nothing was renamed by the port', () => {
  const legacyIds = new Set(LEGACY.map(c => c.id))
  for (const doc of CASES) assert.ok(legacyIds.has(doc.id), `${doc.id} missing from lib/cases.js`)
})

test('schema rejects each class of broken case', () => {
  const clone = v => JSON.parse(JSON.stringify(v))
  const cases = [
    [
      'duplicate claim id',
      d => {
        d.claims[1].id = d.claims[0].id
      },
    ],
    [
      'two preferred options',
      d => {
        d.phases[0].options[1].preferred = true
      },
    ],
    [
      'zero preferred options',
      d => {
        d.phases[0].options[0].preferred = false
      },
    ],
    [
      'unknown claim reference',
      d => {
        d.phases[0].options[0].claimIds = ['c-does-not-exist']
      },
    ],
    [
      'contested claim without review flag',
      d => {
        const c = d.claims.find(c => c.confidence === 'contested')
        c.reviewRequired = false
      },
    ],
    [
      'numeric risk without review flag',
      d => {
        const c = d.claims.find(c => c.numericRiskPercent !== undefined)
        c.reviewRequired = false
      },
    ],
    [
      'preferredPath step that is not the preferred option',
      d => {
        d.preferredPath.optionIds[0] = d.phases[0].options[1].id
      },
    ],
    [
      'unknown outcome band',
      d => {
        d.expectedOutcomeBandId = 'nope'
      },
    ],
    [
      'duplicate event id',
      d => {
        d.events.push(JSON.parse(JSON.stringify(d.events[0])))
      },
    ],
    [
      'vital outside the schema',
      d => {
        delete d.initialState.vitals.spo2
      },
    ],
  ]
  for (const [label, mutate] of cases) {
    const doc = clone(ehecCase)
    mutate(doc)
    const res = safeParseCase(doc)
    assert.equal(res.ok, false, `schema accepted a case with ${label}`)
    assert.ok(res.issues.length > 0)
  }
  // the unmutated clone still validates
  assert.equal(safeParseCase(clone(ehecCase)).ok, true)
})

// ---------------------------------------------------------------- determinism

test('same seed + same decisions => byte-identical state, log and rng trace', () => {
  for (const doc of CASES) {
    const ids = preferredIds(doc)
    const a = play(doc, 'seed-alpha', ids).state
    const b = play(doc, 'seed-alpha', ids).state
    assert.equal(hashState(a), hashState(b), `${doc.id}: hashes diverged`)
    assert.deepEqual(a.vitals, b.vitals)
    assert.deepEqual(a.labs, b.labs)
    assert.deepEqual(a.log, b.log)
    assert.deepEqual(a.rngTrace, b.rngTrace)
    assert.equal(a.rngCount, b.rngCount)
  }
})

test('different seed changes only the seeded draw, never the authored effects', () => {
  const doc = ehecCase
  const ids = preferredIds(doc)
  const a = play(doc, 'seed-1', ids).state
  const b = play(doc, 'seed-2', ids).state
  assert.notEqual(hashState(a), hashState(b), 'two seeds produced the same state; the rng is inert')
  assert.deepEqual(a.log.map(e => [e.type, e.optionId]), b.log.map(e => [e.type, e.optionId]))
})

test('50 repeats give one distinct hash (no hidden nondeterminism)', () => {
  const doc = ehecCase
  const ids = preferredIds(doc)
  const hashes = new Set()
  for (let i = 0; i < 50; i++) hashes.add(hashState(play(doc, 'stable-seed', ids).state))
  assert.equal(hashes.size, 1, `expected one hash, got ${hashes.size}`)
})

test('decisions are immutable: the input state is never mutated', () => {
  const doc = ehecCase
  const s0 = createSession(doc, 'immutability')
  const before = hashState(s0)
  const vitalsBefore = JSON.stringify(s0.vitals)
  applyDecision(doc, s0, 'a')
  assert.equal(hashState(s0), before)
  assert.equal(JSON.stringify(s0.vitals), vitalsBefore)
  assert.equal(s0.log.length, 0)
})

// ---------------------------------------------------------------- queue

test('scheduled events fire in (effectiveTick, id) order and fire once', () => {
  const doc = ehecCase
  const state = createSession(doc, 'queue-seed')
  const fired = []
  let s = state
  for (let i = 0; i < doc.phases.length; i++) {
    const r = applyDecision(doc, s, 'a')
    fired.push(...r.eventsFired)
    s = r.state
  }
  const expected = [...doc.events].sort((a, b) => a.effectiveTick - b.effectiveTick || (a.id < b.id ? -1 : 1)).map(e => e.id)
  assert.deepEqual(fired, expected.filter(id => fired.includes(id)))
  assert.equal(new Set(fired).size, fired.length, 'an event fired twice')
  // the event log records each firing
  const logged = s.log.filter(e => e.type === 'event').map(e => e.eventId)
  assert.deepEqual(logged, fired)
})

test('an invalid option id is rejected without moving the state', () => {
  const doc = ehecCase
  const s0 = createSession(doc, 'x')
  const r = applyDecision(doc, s0, 'zzz')
  assert.equal(r.accepted, false)
  assert.match(r.invalidReason ?? '', /unknown-option/)
  assert.equal(r.state, s0)
})

test('the case closes after the last phase and rejects further decisions', () => {
  const doc = ehecCase
  const { state } = play(doc, 'end', preferredIds(doc))
  assert.equal(state.done, true)
  const after = applyDecision(doc, state, 'a')
  assert.equal(after.accepted, false)
  assert.equal(after.invalidReason, 'case-already-complete')
})

// ---------------------------------------------------------------- rewind

test('rewind restores the checkpoint byte for byte and keeps the log', () => {
  const doc = ehecCase
  let s = createSession(doc, 'rewind-seed')
  s = applyDecision(doc, s, 'a').state
  s = applyDecision(doc, s, 'a').state
  const checkpointIndex = s.snapshots.length - 1
  const snap = s.snapshots[checkpointIndex]
  const hashAtCheckpoint = hashState(s)
  const decisionsAtCheckpoint = s.log.filter(e => e.type === 'decision' || e.type === 'prediction').length

  s = applyDecision(doc, s, 'a').state
  s = applyDecision(doc, s, 'b').state
  const beforeRewind = s.log.length
  assert.notEqual(hashState(s), hashAtCheckpoint)

  const rewound = rewindToCheckpoint(s, checkpointIndex)
  assert.equal(hashState(rewound), hashAtCheckpoint, 'rewind did not restore the state')
  assert.deepEqual(rewound.vitals, snap.vitals)
  assert.deepEqual(rewound.labs, snap.labs)
  assert.equal(rewound.phaseIndex, snap.phaseIndex)
  assert.equal(rewound.tick, snap.tick)
  assert.equal(rewound.rngCount, snap.rngCount)
  assert.equal(countRewinds(rewound.log), 1)
  assert.ok(rewound.log.length > beforeRewind, 'rewind did not append to the log')
  const kept = rewound.log.filter(e => e.type === 'decision' || e.type === 'prediction').length
  assert.equal(kept, decisionsAtCheckpoint + 2, 'rolled-back decisions were dropped from the audit log')
})

test('replaying the same decisions after a rewind reproduces the same hash', () => {
  const doc = ehecCase
  let s = createSession(doc, 'replay-seed')
  s = applyDecision(doc, s, 'a').state
  const cp = s.snapshots.length - 1
  const straight = applyDecision(doc, applyDecision(doc, s, 'a').state, 'a').state

  let branched = applyDecision(doc, s, 'b').state
  branched = rewindToCheckpoint(branched, cp)
  const redone = applyDecision(doc, applyDecision(doc, branched, 'a').state, 'a').state
  assert.equal(hashState(redone), hashState(straight))
})

test('the log is append-only: frozen entries, no shrink, decisions survive a rewind', () => {
  const doc = ehecCase
  const s = play(doc, 'log-seed', ['a', 'a', 'a']).state
  assert.ok(Object.isFrozen(s.log))
  for (const entry of s.log) assert.ok(Object.isFrozen(entry))
  const rewound = rewindToCheckpoint(s, 1)
  assert.doesNotThrow(() => assertAppendOnly(s.log, rewound.log))
  assert.deepEqual(rewound.log.slice(0, s.log.length), [...s.log], 'existing log entries changed')
  assert.equal(
    rewound.log.filter(e => e.type === 'decision').length,
    s.log.filter(e => e.type === 'decision').length,
    'a rewind deleted decisions from the log',
  )
})

// ---------------------------------------------------------------- prediction + path

test('the prediction step is logged as a prediction and scored against the authored expectation', () => {
  const doc = ehecCase
  const ids = preferredIds(doc)
  const { state } = play(doc, 'predict-seed', ids)
  const predictions = state.log.filter(e => e.type === 'prediction')
  assert.equal(predictions.length, 1)
  assert.equal(predictions[0].phaseId, 'predict-course')
  const outcome = resolveOutcome(doc, state)
  assert.equal(outcome.predictedOptionId, 'a')
  assert.equal(outcome.matchedPreferred, true)
  assert.equal(outcome.preferredPathFollowed, true)
  assert.equal(outcome.outcomeBandId, 'recovery')

  const wrong = play(doc, 'predict-seed', wrongIds(doc)).state
  const o2 = resolveOutcome(doc, wrong)
  assert.equal(o2.matchedPreferred, false)
  assert.equal(o2.preferredPathFollowed, false)
  assert.equal(o2.outcomeBandId, 'alternative')
})

test('following the authored preferred path lands in the expected outcome band', () => {
  for (const doc of CASES) {
    const ids = preferredIds(doc)
    assert.deepEqual(ids, doc.preferredPath.optionIds, `${doc.id}: preferred options drifted from the authored path`)
    const { state } = play(doc, 'path-seed', ids)
    const outcome = resolveOutcome(doc, state)
    assert.equal(outcome.outcomeBandId, doc.expectedOutcomeBandId)
    assert.ok(outcome.narrative.length > 40)
  }
})

// ---------------------------------------------------------------- clinical guardrails

test('every claim carries provenance and every contested or numeric-risk claim is flagged for review', () => {
  for (const doc of CASES) {
    for (const claim of doc.claims) {
      assert.ok(claim.provenance.length >= 1, `${doc.id}/${claim.id}: no provenance`)
      for (const ref of claim.provenance) {
        assert.ok(ref.ref.length > 2, `${doc.id}/${claim.id}: empty source locator`)
        assert.ok(!/https?:\/\//.test(ref.ref + (ref.note ?? '')), `${doc.id}/${claim.id}: invented URL in provenance`)
      }
      if (claim.confidence === 'contested') assert.equal(claim.reviewRequired, true, `${doc.id}/${claim.id}: contested but not flagged`)
      if (claim.numericRiskPercent !== undefined) assert.equal(claim.reviewRequired, true, `${doc.id}/${claim.id}: risk number not flagged`)
    }
  }
})

test('the ported cases author no doses and no numeric probabilities in learner-facing copy', () => {
  const dosePattern = /\b\d+(\.\d+)?\s*(mg|mcg|µg|g|units?|ml|mL|mmol)\b/
  const percentPattern = /\b\d+(\.\d+)?\s?%/
  for (const doc of CASES) {
    const learnerCopy = [
      doc.vignette,
      ...doc.phases.flatMap(p => [p.prompt, ...p.options.map(o => `${o.label} ${o.feedback}`)]),
      ...doc.outcomeBands.map(b => b.narrative),
      doc.preferredPath.summary,
    ].join(' ')
    assert.ok(!dosePattern.test(learnerCopy), `${doc.id}: a dose leaked into learner copy: ${learnerCopy.match(dosePattern)?.[0]}`)
    assert.ok(!percentPattern.test(doc.outcomeBands.map(b => b.narrative).join(' ')), `${doc.id}: a probability leaked into outcome copy`)
  }
})

test('EHEC contested antimicrobial and HUS claims are present and flagged', () => {
  const ehec = ehecCase
  const flagged = ehec.claims.filter(c => c.reviewRequired).map(c => c.id)
  for (const id of ['c-ehec-antibiotics', 'c-ehec-hus-incidence', 'c-ehec-antimotility', 'c-ehec-fluids']) {
    assert.ok(flagged.includes(id), `${id} is not flagged for clinician review`)
  }
  const abx = claimsFor(ehec, ['c-ehec-antibiotics'])[0]
  assert.match(abx.text, /not a certainty|debated/i, 'contested antibiotic claim lost its uncertainty wording')
  assert.equal(abx.confidence, 'contested')
})

test('vitals stay inside plausible clamp bands across the whole preferred path', () => {
  for (const doc of CASES) {
    const { state } = play(doc, 'clamp-seed', preferredIds(doc))
    assert.ok(state.vitals.hr >= 30 && state.vitals.hr <= 220)
    assert.ok(state.vitals.temp >= 33 && state.vitals.temp <= 43)
    assert.ok(state.labs.creatinine >= 0.1 && state.labs.creatinine <= 15)
    assert.ok(state.labs.platelets >= 1 && state.labs.platelets <= 900)
    assert.ok(state.vitals.spo2 <= 100)
  }
})

test('wrong-path play still closes the case and produces the alternative band', () => {
  for (const doc of CASES) {
    const { state } = play(doc, 'wrong-seed', wrongIds(doc))
    assert.equal(state.done, true)
    assert.equal(resolveOutcome(doc, state).outcomeBandId, 'alternative')
  }
})
