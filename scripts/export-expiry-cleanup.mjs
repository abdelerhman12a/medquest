#!/usr/bin/env node
// Timed cleanup for the time-boxed source exports.
//
//   node scripts/export-expiry-cleanup.mjs [deadlineEpochMs]
//
// Waits until the deadline written in .export-expiry (or the argument), then deletes the
// private export folder and clears the deadline file, so the answer key is gone from disk no
// matter what: the route also refuses and deletes, but this runs even with no traffic.
// Logs each step to .export-cleanup.log so the removal can be shown, not just claimed.
import fs from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const PRIVATE_DIR = path.join(ROOT, '.export-private')
const EXPIRY_FILE = path.join(ROOT, '.export-expiry')
const LOG = path.join(ROOT, '.export-cleanup.log')

const log = (msg) => fs.appendFileSync(LOG, `[${new Date().toISOString()}] ${msg}\n`)

function readDeadline() {
  const arg = Number(process.argv[2] || 0)
  if (Number.isFinite(arg) && arg > 0) return arg
  try {
    const n = Number(fs.readFileSync(EXPIRY_FILE, 'utf8').trim())
    return Number.isFinite(n) && n > 0 ? n : 0
  } catch {
    return 0
  }
}

const deadline = readDeadline()
if (!deadline) {
  log('no deadline configured, nothing to do')
  process.exit(0)
}
const waitMs = deadline - Date.now()
log(`armed: deadline ${new Date(deadline).toISOString()} (${Math.round(waitMs / 1000)}s from now)`)

if (waitMs > 0) {
  await new Promise(r => setTimeout(r, waitMs))
}

let removed = 0
try {
  for (const f of fs.readdirSync(PRIVATE_DIR)) {
    fs.unlinkSync(path.join(PRIVATE_DIR, f))
    removed++
  }
  fs.rmdirSync(PRIVATE_DIR)
} catch (e) {
  log(`cleanup note: ${e.code || e.message}`)
}
try { fs.unlinkSync(EXPIRY_FILE) } catch {}
log(`expired at ${new Date().toISOString()}: removed ${removed} export file(s), deadline file cleared`)

