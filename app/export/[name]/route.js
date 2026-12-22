import { NextResponse } from 'next/server'
import fs from 'node:fs'
import path from 'node:path'

// Time-boxed source exports.
//
// The files are NOT in public/, so this route is the only way to reach them and the expiry is
// enforced server-side on every request. Two independent layers stop the answer key going
// public for longer than the agreed window:
//   1. this route: reads the deadline (epoch ms) from .export-expiry (or EXPORT_UNTIL) and
//      answers 410 Gone for good once it has passed, deleting the files as it does so;
//   2. scripts/export-expiry-cleanup.mjs: a timer that deletes the private folder at the same
//      deadline even if nobody ever requests again.
// No deadline configured = fail closed (404), never open.

const ALLOWED = new Set(['app1.txt', 'app2.txt', 'src.txt'])
const PRIVATE_DIR = path.join(process.cwd(), '.export-private')
const EXPIRY_FILE = path.join(process.cwd(), '.export-expiry')

export const dynamic = 'force-dynamic'

function deadlineMs() {
  const fromEnv = Number(process.env.EXPORT_UNTIL || 0)
  if (Number.isFinite(fromEnv) && fromEnv > 0) return fromEnv
  try {
    const raw = fs.readFileSync(EXPIRY_FILE, 'utf8').trim()
    const n = Number(raw)
    return Number.isFinite(n) && n > 0 ? n : 0
  } catch {
    return 0
  }
}

function gone(reason) {
  return new NextResponse(`export window closed: ${reason}\n`, {
    status: 410,
    headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' },
  })
}

export async function GET(_req, { params }) {
  const { name } = await params
  if (!ALLOWED.has(name)) {
    return NextResponse.json({ error: 'not-found' }, { status: 404 })
  }
  const until = deadlineMs()
  if (!until) {
    return NextResponse.json({ error: 'exports-not-configured' }, { status: 404 })
  }
  if (Date.now() >= until) {
    for (const f of ALLOWED) {
      try { fs.unlinkSync(path.join(PRIVATE_DIR, f)) } catch {}
    }
    return gone(new Date(until).toISOString())
  }
  const file = path.join(PRIVATE_DIR, name)
  let body
  try {
    body = fs.readFileSync(file)
  } catch {
    return NextResponse.json({ error: 'export-missing', name }, { status: 404 })
  }
  const leftMs = until - Date.now()
  return new NextResponse(body, {
    status: 200,
    headers: {
      'content-type': 'text/plain; charset=utf-8',
      'content-disposition': `attachment; filename="${name}"`,
      'cache-control': 'no-store, no-cache, must-revalidate',
      'x-export-expires-at': new Date(until).toISOString(),
      'x-export-seconds-left': String(Math.max(0, Math.floor(leftMs / 1000))),
    },
  })
}

