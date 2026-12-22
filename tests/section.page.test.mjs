// Roster route integrity.
//
// /section/<id> is the only way from the home page into a case. It imported `ageBandBadge`
// from lib/vitalStatus, which did not export it, and the route threw
// "TypeError: ageBandBadge is not a function" in the browser on every section - the build
// passed, every unit suite passed, and the dead roster was found by hand on the deployed site.
//
// Two guards here:
//   1. every named import a page takes from a plain-JS module in this repo must exist there,
//      checked by reading the page source and importing the target module;
//   2. the roster badge is exercised against every real case, so a badge that returns an empty
//      label (or no label at all) fails here rather than in front of a learner.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import { load, root } from './_loader.mjs'

async function pageFiles(dir = path.join(root, 'app')) {
  const out = []
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) out.push(...await pageFiles(full))
    else if (entry.name.endsWith('.jsx')) out.push(full)
  }
  return out
}

// import { a, b as c } from './relative'  ->  [{ names: ['a', 'b'], spec: './relative' }]
function namedImports(source) {
  const found = []
  const re = /import\s*(?:[A-Za-z_$][\w$]*\s*,\s*)?\{([^}]*)\}\s*from\s*['"](\.[^'"]+)['"]/g
  let m
  while ((m = re.exec(source))) {
    const names = m[1]
      .split(',')
      .map(s => s.trim())
      .filter(Boolean)
      .map(s => s.split(/\s+as\s+/)[0].trim())
    found.push({ names, spec: m[2] })
  }
  return found
}

async function resolveModule(fromFile, spec) {
  const base = path.resolve(path.dirname(fromFile), spec)
  for (const candidate of [base, `${base}.js`, `${base}.mjs`, path.join(base, 'index.js')]) {
    if (!candidate.endsWith('.js') && !candidate.endsWith('.mjs')) continue
    try {
      const stat = await readFile(candidate)
      if (stat) return candidate
    } catch { /* try the next candidate */ }
  }
  return null
}

test('every named import a page takes from a JS module in this repo is actually exported', async () => {
  const files = await pageFiles()
  assert.ok(files.length > 5, 'expected the app pages to be discovered')

  const problems = []
  for (const file of files) {
    const source = await readFile(file, 'utf8')
    for (const { names, spec } of namedImports(source)) {
      const target = await resolveModule(file, spec)
      if (!target) continue // a .jsx component or an asset: not importable from node:test
      const rel = path.relative(root, target)
      const mod = await load(rel)
      for (const name of names) {
        if (!(name in mod)) {
          problems.push(`${path.relative(root, file)} imports { ${name} } from '${spec}', but ${rel} does not export it`)
        }
      }
    }
  }
  assert.deepEqual(problems, [], problems.join('\n'))
})

test('the section roster badge names a real age band for every case', async () => {
  const { CASES } = await load('lib/cases.js')
  const { ageBandBadge, AGE_BANDS } = await load('lib/vitalStatus.js')
  const keys = new Set(AGE_BANDS.map(b => b.key))

  assert.ok(CASES.length >= 40, `expected the full roster, got ${CASES.length} cases`)
  for (const c of CASES) {
    const badge = ageBandBadge(c)
    assert.ok(badge && typeof badge === 'object', `${c.id}: no badge`)
    assert.ok(keys.has(badge.key), `${c.id}: badge key ${badge.key} is not an age band`)
    assert.equal(typeof badge.label, 'string')
    assert.ok(badge.label.length > 0, `${c.id}: badge label is empty`)
    assert.equal(typeof badge.short, 'string')
    assert.ok(badge.short.length > 0, `${c.id}: badge short label is empty`)
    assert.ok(badge.label.toLowerCase().includes(badge.short), `${c.id}: "${badge.short}" is not part of "${badge.label}"`)
  }
})

test('a case with no stated age still gets the adult badge', async () => {
  const { ageBandBadge } = await load('lib/vitalStatus.js')
  assert.equal(ageBandBadge({ id: 'x' }).key, 'adult')
  assert.equal(ageBandBadge({ presentation: { ageYears: 2 } }).key, 'toddler')
  assert.equal(ageBandBadge({ presentation: { ageYears: 0.5 } }).key, 'infant')
})
