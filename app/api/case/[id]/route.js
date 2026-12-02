import { NextResponse } from 'next/server'
import { getCase } from '../../../../lib/cases'
import { publicCase, startSession } from '../../../../lib/engine'

export async function GET(_req, { params }) {
  const { id } = await params
  const c = getCase(id)
  if (!c) return NextResponse.json({ error: 'not-found' }, { status: 404 })
  return NextResponse.json({ case: publicCase(c), session: startSession(c) })
}
