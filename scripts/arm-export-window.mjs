#!/usr/bin/env node
// Arm the 10 minute export window: restore the private export files, write the deadline, and
// print everything the reply needs (deadline epoch, ISO, Cairo local time, seconds).
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const minutes = Number(process.argv[2] || 10)
const bak = path.join(root, '.export-private-bak')
const dir = path.join(root, '.export-private')
const expiry = path.join(root, '.export-expiry')

if (!fs.existsSync(dir)) fs.mkdirSync(dir)
for (const f of fs.readdirSync(bak)) fs.copyFileSync(path.join(bak, f), path.join(dir, f))

const deadline = Date.now() + minutes * 60 * 1000
fs.writeFileSync(expiry, String(deadline) + '\n')

const cairo = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Africa/Cairo', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
}).format(new Date(deadline))

const sizes = Object.fromEntries(fs.readdirSync(dir).map(f => [f, fs.statSync(path.join(dir, f)).size]))
console.log(JSON.stringify({ deadline, iso: new Date(deadline).toISOString(), cairo, minutes, sizes }, null, 1))

