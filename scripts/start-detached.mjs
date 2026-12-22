#!/usr/bin/env node
// Launch `next start` fully detached from the shell that calls this, so the dev terminal
// returns immediately and the server keeps running (the background dispatcher is flaky here).
//
// node scripts/start-detached.mjs <port> <distDir>
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const port = process.argv[2] || '3200'
const distDir = process.argv[3] || '.next-v15'
const root = process.cwd()
const logPath = path.join(root, `.server-${port}.log`)
const out = fs.openSync(logPath, 'a')

const child = spawn('./node_modules/.bin/next', ['start', '-p', port], {
  cwd: root,
  detached: true,
  stdio: ['ignore', out, out],
  env: { ...process.env, NEXT_DIST_DIR: distDir },
})
child.unref()
console.log(JSON.stringify({ port, distDir, pid: child.pid, log: logPath }))

