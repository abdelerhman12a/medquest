// Build the pure engine: tsc emits ESM into build/engine, then a one-line package.json marks
// that folder as ESM so Node can import the output directly (the repo root is CommonJS for Next).
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const outDir = path.join(root, 'build', 'engine')

execFileSync(path.join(root, 'node_modules', '.bin', 'tsc'), ['-p', path.join(root, 'tsconfig.engine.json')], {
  stdio: 'inherit',
  cwd: root,
})

mkdirSync(outDir, { recursive: true })
writeFileSync(path.join(outDir, 'package.json'), JSON.stringify({ type: 'module' }, null, 2) + '\n')
console.log(`engine built -> ${path.relative(root, outDir)}`)

