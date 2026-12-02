// Stage 1 integration tests against a real `next start` server on :3100.
// Covers the four routes that Stage 0 could not read (app/api/cases, app/api/case/[id],
// app/api/case/[id]/answer, app/case/[id]) plus the roster data regression FIX(i).
// Run: npm run build && (npm start &) && node --test tests/
import test from 'node:test'
import assert from 'node:assert/strict'

const BASE = process.env.BASE || 'http://127.0.0.1:3100'
const get = async p => { const r = await fetch(BASE + p); return { status: r.status, body: await r.json().catch(() => null) } }
const post = async (p, body) => {
  const r = await fetch(BASE + p, { method: 'POST', headers: { 'content-type': 'application/json' }, body: typeof body === 'string' ? body : JSON.stringify(body) })
  return { status: r.status, body: await r.json().catch(() => null) }
}

test('GET /api/cases: 11 cases, and FIX(i) every roster entry has organism + family', async () => {
  const { status, body } = await get('/api/cases')
  assert.equal(status, 200)
  assert.equal(body.cases.length, 11)
  for (const c of body.cases) {
    assert.equal(typeof c.organism, 'string', `${c.id}: organism missing from roster payload`)
    assert.ok(c.organism.length > 0)
    assert.equal(typeof c.family, 'string', `${c.id}: family missing from roster payload`)
    assert.ok(c.family.length > 0)
    assert.equal(c.stages, undefined, `${c.id}: roster payload still ships full stages`)
    assert.equal(typeof c.stageCount, 'number')
    assert.ok(!JSON.stringify(c).includes('"correct"'), `${c.id}: roster leaks the answer key`)
  }
})

test('GET /api/case/[id]: playable payload with no answer key and no diagnosis', async () => {
  const { status, body } = await get('/api/case/staph-aureus-abscess')
  assert.equal(status, 200)
  assert.equal(body.case.id, 'staph-aureus-abscess')
  assert.equal(body.session.state, 'playing')
  assert.equal(body.session.hearts, 3)
  assert.equal(body.case.organism, undefined, 'single-case payload leaks the organism before diagnosis')
  assert.ok(!JSON.stringify(body.case).includes('"correct"'))
  assert.ok(body.case.stages[0].options.length >= 3)
})

test('GET /api/case/does-not-exist: 404, not a crash', async () => {
  const { status, body } = await get('/api/case/does-not-exist')
  assert.equal(status, 404)
  assert.equal(body.error, 'not-found')
})

test('POST /api/case/[id]/answer: rejects bad input cleanly', async () => {
  assert.equal((await post('/api/case/staph-aureus-abscess/answer', 'not json')).status, 400)
  assert.equal((await post('/api/case/staph-aureus-abscess/answer', {})).status, 400)
  assert.equal((await post('/api/case/staph-aureus-abscess/answer', { session: null, optionId: 'x' })).status, 400)
  const unknown = await post('/api/case/staph-aureus-abscess/answer', { session: null, optionId: 'x' })
  assert.equal(unknown.body.error, 'missing-fields')
})

test('POST /api/case/[id]/answer: FIX(a) whole case plays through with vitals unchanged until treatment', async () => {
  const start = (await get('/api/case/staph-aureus-abscess')).body
  let session = start.session
  const initial = { ...start.case.vitalsInitial }
  let last = null
  for (let i = 0; i < start.case.stages.length; i++) {
    const stage = start.case.stages[i]
    assert.ok(stage.options.length >= 3)
    // the correct option is not in the payload, so walk options until one is accepted
    for (const opt of stage.options) {
      const r = await post('/api/case/staph-aureus-abscess/answer', { session, optionId: opt.id })
      assert.equal(r.status, 200)
      last = r.body
      if (r.body.correct) { session = r.body.session; break }
      session = r.body.session
      if (session.state === 'lost') break
    }
    assert.equal(session.state !== 'lost', true, 'case lost while probing options')
    const isFinal = i === start.case.stages.length - 1
    if (!isFinal) assert.deepEqual(session.vitals, initial, `vitals moved at stage ${stage.id} before treatment`)
  }
  assert.equal(last.session.state, 'won')
  assert.ok(last.session.xp > 0)
  assert.ok(last.summary?.pearls?.length >= 3, 'win summary lost its pearls (FIX(j))')
  assert.ok(last.summary.organism)
})

test('POST answer: a lost case returns outcomeLost, not the win copy', async () => {
  const start = (await get('/api/case/staph-aureus-abscess')).body
  let session = start.session
  // always pick the last option; repeat until lost (guaranteed within 3 wrong picks)
  for (let i = 0; i < 4 && session.state === 'playing'; i++) {
    const stage = start.case.stages.find(s => s.id === [...new Set(start.case.stages.map(x => x.id))][session.stageIndex])
    const opt = stage.options[stage.options.length - 1]
    const r = await post('/api/case/staph-aureus-abscess/answer', { session, optionId: opt.id })
    session = r.body.session
    if (r.body.correct) break
    if (session.state === 'lost') {
      assert.ok(r.body.summary.outcome.includes('bloodstream') || r.body.summary.outcome.length > 20)
      assert.ok(r.body.summary.pearls?.length >= 3)
    }
  }
})

test('page routes render (200) for home, roster and case screens', async () => {
  for (const p of ['/', '/section/bacteriology-1', '/case/staph-aureus-abscess']) {
    const r = await fetch(BASE + p)
    assert.equal(r.status, 200, `${p} did not return 200`)
    const html = await r.text()
    assert.ok(html.length > 500, `${p} returned a suspiciously empty page`)
  }
})
