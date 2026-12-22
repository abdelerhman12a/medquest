#!/usr/bin/env node
// Same detached-launch trick for the Cloudflare quick tunnel (HTTP/2), so the terminal returns
// instantly and the tunnel outlives this call.
//
// node scripts/tunnel-detached.mjs <localPort> <logFile>
import { spawn } from 'node:child_process'
import fs from 'node:fs'

const port = process.argv[2] || '3200'
const logFile = process.argv[3] || '/w/hosts/0/u/6b0f9790dfbb75d46abf48a1/home/tunnel-3200.log'
const bin = '/w/hosts/0/u/6b0f9790dfbb75d46abf48a1/home/bin/cloudflared'
const out = fs.openSync(logFile, 'a')

const child = spawn(bin, ['tunnel', '--url', `http://127.0.0.1:${port}`, '--protocol', 'http2', '--no-autoupdate'], {
  detached: true,
  stdio: ['ignore', out, out],
})
child.unref()
console.log(JSON.stringify({ port, pid: child.pid, log: logFile }))

