import { NextResponse } from 'next/server'
import { getCase } from '../../../../../lib/cases'
import { answer } from '../../../../../lib/engine'

export async function POST(req, { params }) {
  const { id } = await params
  const c = getCase(id)
  if (!c) return NextResponse.json({ error: 'not-found' }, { status: 404 })
  let body
  try { body = await req.json() } catch { return NextResponse.json({ error: 'bad-json' }, { status: 400 }) }
  const { session, optionId } = body || {}
  if (!session || !optionId) return NextResponse.json({ error: 'missing-fields' }, { status: 400 })
  const result = answer(c, session, optionId)
  if (result.error) return NextResponse.json(result, { status: 400 })
  const payload = { ...result }
  if (result.caseDone && result.session.state === 'won') {
    payload.summary = { pearls: c.pearls, outcome: c.outcome, source: c.source, organism: c.organism, family: c.family }
  }
  if (result.session.state === 'lost') {
    payload.summary = { pearls: c.pearls, outcome: c.outcomeLost, source: c.source, organism: c.organism, family: c.family }
  }
  return NextResponse.json(payload)
}
