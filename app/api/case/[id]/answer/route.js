import { NextResponse } from 'next/server'
import { getCase } from '../../../../../lib/cases'
import { answer } from '../../../../../lib/engine'
import { buildComparison } from '../../../../../lib/compare'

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
  // A case can only close on the win path now; there are no hearts and no losing branch.
  if (result.caseDone && result.session.state === 'won') {
    payload.summary = { pearls: c.pearls, outcome: c.outcome, source: c.source, organism: c.organism, family: c.family }
    // The route comparison only exists once the case is closed: before that, naming the
    // correct option per phase would hand the learner the answer key.
    payload.comparison = buildComparison(c, result.session)
  }
  return NextResponse.json(payload)
}

