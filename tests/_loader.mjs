// Shared module loader for the node:test suites.
//
// lib/*.js is plain ESM source, but the package.json has no "type": "module", so Node
// would parse a .js file as CommonJS if we imported it directly. The suites used to work
// around that by importing the source through a data: URL - which breaks as soon as the
// module has its own relative imports (lib/cases.js now pulls in lib/quantaray/*).
//
// So copy lib/ once into a temp dir that declares "type": "module" and import real files
// from there: relative imports resolve normally and Node treats every copy as ESM.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')

let prepared = null

export function sandbox() {
  if (prepared) return prepared
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mq-lib-'))
  fs.cpSync(path.join(root, 'lib'), path.join(dir, 'lib'), { recursive: true })
  fs.writeFileSync(path.join(dir, 'package.json'), '{"type":"module"}\n')
  prepared = dir
  return dir
}

// load('lib/cases.js') -> the module namespace of a fresh copy of that file.
export const load = p => import(path.join(sandbox(), p))

export { root }

