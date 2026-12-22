#!/usr/bin/env node
// Regenerate the three plain-text source exports from the CURRENT tree.
//
//   node scripts/export-current.mjs [outDir]
//
// Writes app1.txt, app2.txt and src.txt into <outDir> (default .export-private, OUTSIDE
// public/ on purpose: nothing here is statically served, the only way to reach these files
// is app/export/[name]/route.js, which enforces the expiry window).
//
// src.txt  = the whole text source in one file.
// app1.txt / app2.txt = the same ordered dump split at file boundaries into two halves,
//                       so each half still starts with the files that matter most.
//
// Every file is introduced by the exact line `=== FILE: <path> ===`.
import fs from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const OUT_DIR = path.resolve(ROOT, process.argv[2] || '.export-private')

const TEXT_EXT = new Set([
  '.js', '.jsx', '.mjs', '.cjs', '.ts', '.tsx', '.css', '.scss', '.json',
  '.md', '.txt', '.html', '.yml', '.yaml', '.svg', '.sql', '.sh',
])
const SKIP_DIR = [
  'node_modules', '.git', 'build', 'out', '.turbo', '.cache',
  'public/fullcode3d', 'public/export', 'public/candidate7', 'public/trial',
  'coverage', '.export-private', 'drive_assets', 'artifacts',
]
const SKIP_PREFIX = ['.next', '.export-private', 'build-', 'tmp-', '_mq-export-archive']
const SKIP_FILE = /^(package-lock\.json|pnpm-lock\.yaml|yarn\.lock)$/

// Highest-signal files first, so app1.txt alone already carries the engine, the case data,
// the case UI (retry copy), the vitals/ECG strip, the build stamp and the roster search.
const TIER0 = [
  'package.json',
  'next.config.mjs',
  'README.md',
  'lib/buildInfo.js',
  'lib/engine.js',
  'lib/optionOrder.js',
  'lib/compare.js',
  'lib/ecg.js',
  'lib/vitalStatus.js',
  'lib/cases.js',
  'lib/caseExams.js',
  'lib/caseVisuals.js',
  'lib/signLabels.js',
  'lib/quantaray/index.js',
  'lib/quantaray/part1.js',
  'lib/quantaray/part2.js',
  'lib/quantaray/part3.js',
  'lib/quantaray/part4.js',
  'lib/quantaray/part5.js',
  'lib/quantaray/part6.js',
  'components/GameClient.jsx',
  'components/VitalsMonitor.jsx',
  'components/ConsequencePanel.jsx',
  'components/CaseStage3D.jsx',
  'components/CaseSignLabels.jsx',
  'components/FullCodeModel.jsx',
  'app/case/[id]/page.jsx',
  'app/page.jsx',
  'app/layout.jsx',
  'app/globals.css',
  'app/section/[sectionId]/page.jsx',
  'app/api/case/[id]/route.js',
  'app/api/case/[id]/answer/route.js',
  'app/export/[name]/route.js',
]

function walk(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, entry.name)
    const rel = path.relative(ROOT, abs).split(path.sep).join('/')
    if (entry.isDirectory()) {
      if (SKIP_DIR.some(s => rel === s || rel.startsWith(s + '/'))) continue
      if (SKIP_PREFIX.some(p => entry.name.startsWith(p))) continue
      walk(abs, acc)
    } else if (entry.isFile()) {
      if (SKIP_FILE.test(entry.name)) continue
      if (!TEXT_EXT.has(path.extname(entry.name).toLowerCase())) continue
      acc.push(rel)
    }
  }
  return acc
}

const files = walk(ROOT).sort()
const tier = (rel) => {
  const i = TIER0.indexOf(rel)
  if (i !== -1) return 0
  if (rel.startsWith('app/') || rel.startsWith('components/') || rel.startsWith('lib/') || rel.startsWith('src/')) return 1
  return 2
}
files.sort((a, b) => {
  const ta = tier(a), tb = tier(b)
  if (ta !== tb) return ta - tb
  if (ta === 0) return TIER0.indexOf(a) - TIER0.indexOf(b)
  return a.localeCompare(b)
})

const stamp = new Date().toISOString()
const checks = [
  ['retry', 'Retry from this phase'],
  ['ecg', '8 s sweep'],
  ['buildstamp', 'BUILD_VERSION'],
  ['roster', 'roster-search'],
]

const header = (name, scope) => [
  `MEDQUEST mq-v10 - PLAIN TEXT SOURCE EXPORT - ${name}`,
  '',
  `generated: ${stamp}`,
  `source tree: ${ROOT} (the live copy built for this preview)`,
  `scope: ${scope}`,
  'format: every file is introduced by the exact line  === FILE: <path> ===',
  'excluded: node_modules, every .next* build dir, binaries (glb/gltf/bin/wasm/jpg/png/zip),',
  '          the vendored draco decoder, and the export folder itself.',
  '',
  'SEARCH FOR THESE TO CONFIRM THIS IS THE CURRENT BUILD',
  '  components/GameClient.jsx        "Retry from this phase" (retry at the same decision)',
  '  components/VitalsMonitor.jsx     "8 s sweep" (ECG strip window)',
  '  lib/buildInfo.js                 BUILD_VERSION -> "build v0.14.0" stamp in the footer',
  '  app/section/[sectionId]/page.jsx "roster-search" (search that skips the hidden roster)',
  '  lib/optionOrder.js               seeded shuffle: case id + phase number',
  '',
].join('\n')

function dump(relList) {
  return relList.map(rel => {
    const body = fs.readFileSync(path.join(ROOT, rel), 'utf8')
    return `=== FILE: ${rel} ===\n` + body.replace(/\s+$/, '') + '\n\n'
  }).join('')
}

const all = dump(files)
const srcTxt = header('src.txt', `all ${files.length} text source files in the tree`) + all

// Split the ordered file list into two halves by bytes, never mid-file.
const total = Buffer.byteLength(all)
let acc = 0
let cut = files.length
for (let i = 0; i < files.length; i++) {
  acc += Buffer.byteLength(fs.readFileSync(path.join(ROOT, files[i]), 'utf8'))
  if (acc >= total / 2) { cut = i + 1; break }
}
const part1 = files.slice(0, cut)
const part2 = files.slice(cut)
const app1 = header('app1.txt', `part 1 of 2: ${part1.length} files`) + dump(part1)
const app2 = header('app2.txt', `part 2 of 2: ${part2.length} files`) + dump(part2)

fs.mkdirSync(OUT_DIR, { recursive: true })
const written = {}
for (const [name, content] of [['app1.txt', app1], ['app2.txt', app2], ['src.txt', srcTxt]]) {
  const p = path.join(OUT_DIR, name)
  fs.writeFileSync(p, content)
  written[name] = { path: p, bytes: Buffer.byteLength(content), files: (content.match(/^=== FILE: .* ===$/gm) || []).length }
}

// token presence check across the two app exports (what the user downloads first)
const appBlob = app1 + app2
const present = Object.fromEntries(checks.map(([k, needle]) => [k, appBlob.includes(needle)]))

console.log(JSON.stringify({ outDir: OUT_DIR, generated: stamp, sourceFiles: files.length, written, tokens: present, firstFiles: part1.slice(0, 8), part2First: part2.slice(0, 4) }, null, 1))

