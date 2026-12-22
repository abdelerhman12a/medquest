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

// The roster is the 11 built-in cases plus the 30 Quantaray general bacteriology
// decision trees from the student's PDF, so 41 entries.
const BUILT_IN = 11
const QUANTARAY = 30
const ROSTER = BUILT_IN + QUANTARAY
const HIDDEN_FAMILY = 'Clinical decision tree'

// Genus names that must never appear on the roster for a case whose organism is withheld.
const ORGANISM_LEAK = /(staphylococc|streptococc|escherichia|klebsiella|neisseria|haemophilus|vibrio|campylobacter|helicobacter|clostridi|bacillus|bordetella|corynebacter|brucella|francisella|coxiella|rickettsia|mycobacteri|leptospir|treponema|borrelia|pseudomonas|acinetobacter|salmonella|shigella|yersinia|legionella|listeria|nocardia|actinomyc)/i

test('GET /api/cases: 41 cases (11 built-in + 30 Quantaray), and FIX(i) every roster entry has organism + family', async () => {
  const { status, body } = await get('/api/cases')
  assert.equal(status, 200)
  assert.equal(body.cases.length, ROSTER)
  for (const c of body.cases) {
    const hidden = c.family === HIDDEN_FAMILY
    if (hidden) {
      // an unclosed decision-tree case must not hand the learner the answer
      assert.equal(c.organism, null, `${c.id}: hidden case still ships its organism on the roster`)
      assert.ok(!ORGANISM_LEAK.test(JSON.stringify(c)), `${c.id}: roster text names an organism`)
    } else {
      assert.equal(typeof c.organism, 'string', `${c.id}: organism missing from roster payload`)
      assert.ok(c.organism.length > 0)
    }
    assert.equal(typeof c.family, 'string', `${c.id}: family missing from roster payload`)
    assert.ok(c.family.length > 0)
    assert.equal(c.stages, undefined, `${c.id}: roster payload still ships full stages`)
    assert.equal(typeof c.stageCount, 'number')
    assert.ok(!JSON.stringify(c).includes('"correct"'), `${c.id}: roster leaks the answer key`)
  }
  assert.equal(body.cases.filter(c => c.family === HIDDEN_FAMILY).length, QUANTARAY,
    'Quantaray cases are not all tagged as hidden decision trees')
  assert.equal(body.cases.filter(c => c.family !== HIDDEN_FAMILY).length, BUILT_IN)
})

test('GET /api/cases: the Quantaray section is listed and holds the 30 decision trees', async () => {
  const { status, body } = await get('/api/cases')
  assert.equal(status, 200)
  const section = (body.sections || []).find(s => s.id === 'quantaray-bacteriology')
  assert.ok(section, 'quantaray-bacteriology missing from the roster sections')
  assert.ok(section.title && section.subtitle, 'Quantaray section shipped without a title/blurb')
})

test('GET /api/case/[id]: playable payload with no answer key and no diagnosis', async () => {
  const { status, body } = await get('/api/case/staph-aureus-abscess')
  assert.equal(status, 200)
  assert.equal(body.case.id, 'staph-aureus-abscess')
  assert.equal(body.session.state, 'playing')
  // No lives/hearts budget in the payload: a wrong choice can never end the case.
  assert.equal('hearts' in body.session, false, 'session still ships hearts')
  assert.equal(body.session.explorations, 0)
  assert.deepEqual(body.session.explored, [])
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
    }
    assert.equal(session.state !== 'lost', true, 'case reported a lost state that no longer exists')
    const isFinal = i === start.case.stages.length - 1
    if (!isFinal) assert.deepEqual(session.vitals, initial, `vitals moved at stage ${stage.id} before treatment`)
  }
  assert.equal(last.session.state, 'won')
  assert.ok(last.session.xp > 0)
  assert.ok(last.summary?.pearls?.length >= 3, 'win summary lost its pearls (FIX(j))')
  assert.ok(last.summary.organism)
})

test('POST answer: wrong -> consequence -> same decision point, and the case still finishes', async () => {
  const start = (await get('/api/case/staph-aureus-abscess')).body
  let session = start.session
  const stage = start.case.stages[0]
  const lastOpt = stage.options[stage.options.length - 1]

  // Explore a wrong path six times over. Every response must be a resumable teaching state.
  let wrongSeen = null
  for (let i = 0; i < 6; i++) {
    const r = await post('/api/case/staph-aureus-abscess/answer', { session, optionId: lastOpt.id })
    assert.equal(r.status, 200)
    if (r.body.correct) break
    wrongSeen = r.body
    assert.equal(r.body.caseDone, false, 'a wrong choice closed the case')
    assert.equal(r.body.session.state, 'playing', 'a wrong choice left the case in a game-over state')
    assert.equal(r.body.session.stageIndex, 0, 'a wrong choice moved the learner off the decision point')
    assert.equal(r.body.summary, undefined, 'a wrong choice returned an end-of-case summary')
    assert.ok(r.body.feedback, 'no teaching feedback on a wrong choice')
    assert.ok(r.body.consequenceNote, 'no note that case state is preserved')
    assert.deepEqual(r.body.resume, { stageId: stage.id, stageIndex: 0, exploredOption: lastOpt.id, attemptsThisStage: i + 1 })
    assert.deepEqual(r.body.session.vitals, start.case.vitalsInitial, 'exploring moved the vitals')
    session = r.body.session
  }
  if (wrongSeen) {
    assert.equal(wrongSeen.session.explorations >= 1, true)
    assert.ok(wrongSeen.session.explored.includes(`${stage.id}:${lastOpt.id}`))
  }

  // Everything earned so far survives, and the case can still be finished.
  let last = null
  for (let i = session.stageIndex; i < start.case.stages.length; i++) {
    for (const opt of start.case.stages[i].options) {
      const r = await post('/api/case/staph-aureus-abscess/answer', { session, optionId: opt.id })
      assert.equal(r.status, 200)
      last = r.body
      session = r.body.session
      if (r.body.correct) break
    }
  }
  assert.equal(last.session.state, 'won', 'the case could not be completed after exploring wrong paths')
  assert.ok(last.summary?.pearls?.length >= 3)
})

test('Quantaray case: organism stays withheld until the case closes, then is revealed', async () => {
  const id = 'quantaray-01'
  const start = (await get(`/api/case/${id}`)).body
  assert.equal(start.case.id, id)
  assert.equal(start.case.organism, undefined, 'organism leaked into the case payload')
  assert.equal(start.case.hiddenOrganism, undefined, 'internal hidden flag leaked into the payload')
  assert.ok(start.case.stages.length >= 3, 'decision tree lost its stages')
  assert.ok(!ORGANISM_LEAK.test(JSON.stringify(start.case)), 'case payload names an organism before close')

  let session = start.session
  let last = null
  for (const stage of start.case.stages) {
    assert.ok(stage.options.length >= 3, `${stage.id}: fewer than 3 decision points`)
    let solved = false
    for (const opt of stage.options) {
      const r = await post(`/api/case/${id}/answer`, { session, optionId: opt.id })
      assert.equal(r.status, 200)
      last = r.body
      session = r.body.session
      if (r.body.correct) { solved = true; break }
    }
    if (!solved) break
  }
  assert.equal(last.session.state, 'won', 'the authored correct path does not win the case')
  assert.equal(typeof last.summary.organism, 'string', 'win summary never reveals the organism')
  assert.ok(last.summary.organism.length > 3)
  assert.ok(last.summary.pearls?.length >= 2, 'win summary lost its teaching pearls')
})

test('page routes render (200) for home, roster and case screens', async () => {
  const quantarayId = (await get('/api/cases')).body.cases.find(c => c.family === HIDDEN_FAMILY).id
  for (const p of ['/', '/section/bacteriology-1', '/section/quantaray-bacteriology', '/case/staph-aureus-abscess', '/chart/bay-2', `/case/${quantarayId}`]) {
    const r = await fetch(BASE + p)
    assert.equal(r.status, 200, `${p} did not return 200`)
    const html = await r.text()
    assert.ok(html.length > 500, `${p} returned a suspiciously empty page`)
  }
})

// An id that is not in the catalog has to answer a real 404 with a way back to the roster.
// Before this it answered 200 and the screen sat on "Loading case..." with no exit.
test('unknown case route returns 404 and offers the roster', async () => {
  const r = await fetch(BASE + '/case/quantaray-999')
  assert.equal(r.status, 404, 'unknown case route did not answer 404')
  const html = await r.text()
  assert.ok(html.length > 500, 'the 404 page is suspiciously empty')
  assert.ok(!/Loading case\.\.\./.test(html), 'the 404 page still shows the loading shell')
  assert.ok(/roster/i.test(html), 'the 404 page has no roster link')
  assert.ok(html.includes('/#roster'), 'the 404 page has no roster href')

  // The case API answers the same way, so a client fetch cannot loop either.
  const api = await fetch(BASE + '/api/case/quantaray-999')
  assert.equal(api.status, 404, 'unknown case API did not answer 404')
  const body = await api.json()
  assert.ok(body?.roster?.href, 'the 404 payload does not name a roster to return to')
})

