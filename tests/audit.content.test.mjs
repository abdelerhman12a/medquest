// Generated-content audit for the reviewer answer-key page at /audit.
//
// The page itself is plain text, so the test renders exactly what the route renders
// (lib/quantaray/audit.js) and checks all 30 authored scenarios are present and complete:
// stem, four phases, every option, the correct answer, a rationale on each wrong option,
// the phase takeaway and the bacterial strain.
//
// Run: node --test tests/audit.content.test.mjs   (no Next build needed)
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

import { load as loadLib, root } from './_loader.mjs'

const Q = await loadLib('lib/quantaray/index.js')
const A = await loadLib('lib/quantaray/audit.js')

const { QUANTARAY_CASES, QUANTARAY_SPECS, QUANTARAY_REVEALED_CASES, auditQuantaray } = Q
const { auditRecords, renderAuditText, renderCaseText, PHASE_LABELS, caseAnchor } = A

const records = auditRecords()
const fullText = renderAuditText(records)
const EXPECTED_PHASE_IDS = ['assessment', 'investigations', 'diagnosis', 'treatment']

test('the audit covers exactly 30 distinct scenarios, one per authored spec', () => {
  assert.equal(records.length, 30, 'audit must list 30 scenarios')
  assert.equal(QUANTARAY_CASES.length, 30, 'source roster must stay at 30 scenarios')
  assert.equal(QUANTARAY_SPECS.length, 30, 'authored spec list must stay at 30 scenarios')

  const ids = records.map(r => r.id)
  assert.equal(new Set(ids).size, 30, 'case ids must be distinct')
  const titles = records.map(r => r.title)
  assert.equal(new Set(titles).size, 30, 'case titles must be distinct')
  const sourceIds = records.map(r => r.sourceId)
  assert.equal(new Set(sourceIds).size, 30, 'authored ids must be distinct')

  // The audit and the learner payload are built from the same specs, in the same order.
  assert.deepEqual(ids, QUANTARAY_CASES.map(c => c.id))
  assert.deepEqual(ids, QUANTARAY_REVEALED_CASES.map(c => c.id))
  records.forEach((r, i) => {
    assert.equal(r.n, i + 1, `${r.id}: case number must follow authored order`)
    assert.equal(r.specNumber, i + 1, `${r.id}: authored spec number must follow order`)
    assert.equal(QUANTARAY_SPECS[i].n, i + 1, `spec ${i + 1} out of order`)
  })
})

test('every scenario carries a stem, a strain, four phases, three options and rationales', () => {
  for (const r of records) {
    const where = `${r.id} (case ${r.n})`

    // Stem / strain / provenance.
    assert.ok(r.stem && r.stem.length > 40, `${where}: stem missing or too short`)
    assert.ok(r.organism && r.organism.length > 3, `${where}: bacterial strain missing`)
    assert.ok(r.family && r.family.length > 3, `${where}: family missing`)
    assert.ok(r.locator && r.locator.length > 20, `${where}: tree locator missing`)
    assert.ok(r.pearls.length >= 2, `${where}: needs at least 2 teaching pearls`)
    assert.ok(r.outcome && r.outcomeLost, `${where}: outcome pair missing`)

    // Four phases, in the engine's order.
    assert.equal(r.phases.length, 4, `${where}: expected 4 phases`)
    assert.deepEqual(r.phases.map(p => p.id), EXPECTED_PHASE_IDS, `${where}: phase order`)
    r.phases.forEach((p, k) => {
      const at = `${where} phase ${k + 1} (${p.id})`
      assert.equal(p.label, PHASE_LABELS[k], `${at}: label mismatch`)
      assert.ok(p.question && p.question.length > 15, `${at}: question missing`)
      assert.ok(p.takeaway && p.takeaway.length > 15, `${at}: takeaway missing`)
      assert.equal(p.options.length, 3, `${at}: expected 3 options`)

      const correct = p.options.filter(o => o.correct)
      assert.equal(correct.length, 1, `${at}: exactly one correct answer expected`)
      const wrong = p.options.filter(o => !o.correct)
      assert.equal(wrong.length, 2, `${at}: two distractors expected`)

      for (const o of p.options) {
        assert.ok(o.text && o.text.length > 10, `${at} option ${o.id}: choice text missing`)
        // Every option is explained: the right one and both wrong ones.
        assert.ok(o.feedback && o.feedback.length > 25, `${at} option ${o.id}: rationale missing`)
      }
      assert.notEqual(correct[0].feedback, wrong[0].feedback, `${at}: rationales are not distinct`)
    })
  }
})

test('the rendered page text shows every field a reviewer needs', () => {
  assert.equal((fullText.match(/^CASE \d\d of 30/gm) || []).length, 30, 'expected 30 case blocks')
  assert.equal((fullText.match(/^STRAIN : /gm) || []).length, 30, 'expected 30 strain lines')
  assert.equal((fullText.match(/^STEM \(/gm) || []).length, 30, 'expected 30 stems')
  assert.equal((fullText.match(/CORRECT ANSWER/g) || []).length, 30 * 4, 'expected a correct answer on all 120 phases')
  assert.equal((fullText.match(/why this is wrong:/g) || []).length, 30 * 4 * 2, 'expected 240 wrong-answer rationales')
  assert.equal((fullText.match(/why this is right:/g) || []).length, 30 * 4, 'expected 120 correct-answer rationales')
  assert.equal((fullText.match(/^PHASE TAKEAWAY: /gm) || []).length, 30 * 4, 'expected 120 takeaways')

  for (const label of PHASE_LABELS) {
    assert.equal((fullText.match(new RegExp(`^${label}$`, 'gm')) || []).length, 30, `${label}: expected on all 30 cases`)
  }

  assert.ok(!/undefined|\[object Object\]|NaN/.test(fullText), 'rendered audit must not contain placeholder text')

  // Nothing may be truncated: each case block is its own render and every authored string appears.
  for (const r of records) {
    const block = renderCaseText(r)
    const must = [
      r.id,
      r.sourceId,
      r.title,
      r.organism,
      r.stem,
      r.locator,
      r.outcome,
      r.outcomeLost,
      ...r.pearls,
      ...r.phases.flatMap(p => [p.question, p.takeaway, ...p.options.flatMap(o => [o.text, o.feedback])]),
    ]
    for (const s of must) {
      assert.ok(block.includes(s), `${r.id}: rendered block is missing ${JSON.stringify(String(s).slice(0, 70))}`)
    }
    assert.ok(fullText.includes(block), `${r.id}: case block missing from the full page text`)
  }
})

test('the audit reveals what the learner route hides, and matches it where scrubbing is off', () => {
  for (const r of records) {
    const learner = QUANTARAY_CASES.find(c => c.id === r.id)
    assert.ok(learner, `${r.id}: no learner case with that id`)
    assert.equal(learner.title, r.title, `${r.id}: title drifted from the learner payload`)
    assert.equal(learner.organism, r.organism, `${r.id}: strain drifted from the learner payload`)
    assert.equal(learner.vignette, r.stem, `${r.id}: stem drifted from the learner payload`)

    // Phases 3 and 4 are never scrubbed, so the audit must be identical there.
    for (const k of [2, 3]) {
      assert.equal(learner.stages[k].prompt, r.phases[k].question, `${r.id} phase ${k + 1}: prompt mismatch`)
      assert.equal(learner.stages[k].explain, r.phases[k].takeaway, `${r.id} phase ${k + 1}: takeaway mismatch`)
      learner.stages[k].options.forEach((o, i) => {
        assert.equal(o.text, r.phases[k].options[i].text, `${r.id} phase ${k + 1} option ${o.id}: mismatch`)
        assert.equal(o.feedback, r.phases[k].options[i].feedback, `${r.id} phase ${k + 1} option ${o.id}: rationale mismatch`)
      })
    }

    // The audit names the strain; the learner copy for phases 1-2 must not.
    // A wrong pick opens its rationale immediately, before the diagnosis is committed, so the
    // feedback of every option (not just the prompts and the option text) is pre-close copy.
    const genus = r.organism.split(/[\s(]/)[0].toLowerCase()
    assert.ok(r.organism.toLowerCase().length > 3)
    for (const k of [0, 1]) {
      const s = learner.stages[k]
      const preClose = [s.prompt, s.explain || '', ...s.options.flatMap(o => [o.text, o.feedback || ''])].join(' ').toLowerCase()
      assert.ok(!preClose.includes(genus), `${r.id} phase ${k + 1}: learner copy leaks the genus "${genus}"`)
      // The binomial itself, both halves: "Vibrio" alone already gives the answer away, and so
      // does "cholerae" without the genus. Look-alike agents named in a distractor's rationale
      // are the teaching point and stay untouched.
      const species = (r.organism.split(/[\s(]/)[1] || '').toLowerCase()
      if (species.length > 4) {
        assert.ok(
          !new RegExp(`(^|[^a-z])${species}([^a-z]|$)`).test(preClose),
          `${r.id} phase ${k + 1}: learner copy names the species "${species}"`,
        )
      }
      // The feedback must still teach: scrubbing may not gut the explanation.
      for (const o of s.options) {
        assert.ok((o.feedback || '').length > 25, `${r.id} phase ${k + 1} option ${o.id}: rationale lost its content`)
      }
    }
  }

  // The engine's own leak audit must stay green: the reveal option must not change learner data.
  const report = auditQuantaray()
  assert.equal(report.count, 30)
  assert.deepEqual(report.problems, [], `quantaray audit reported: ${report.problems.join('; ')}`)
})

test('the /audit route is text-only: no 3D imports or model assets', () => {
  const files = ['app/audit/page.jsx', 'components/AuditView.jsx', 'lib/quantaray/audit.js']
  for (const rel of files) {
    const p = path.join(root, rel)
    assert.ok(fs.existsSync(p), `${rel} missing`)
    const src = fs.readFileSync(p, 'utf8')
    assert.ok(!/from ['"]three['"]|@react-three|three\/examples|\.glb|\.gltf|Canvas|useFrame/.test(src), `${rel}: must not pull in 3D`)
    if (rel === 'app/audit/page.jsx') {
      assert.ok(src.includes("from '../../components/AuditView'"), 'page must render the plain-text view')
      assert.ok(/title:/.test(src), 'page needs its own tab title')
    }
  }
  assert.ok(fs.existsSync(path.join(root, 'app/audit/page.jsx')), 'app/audit/page.jsx must exist')
  assert.equal(caseAnchor(1), 'case-01')
  assert.equal(caseAnchor(30), 'case-30')
})

