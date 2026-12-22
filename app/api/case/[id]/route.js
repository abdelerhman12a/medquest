import { NextResponse } from 'next/server'
import { getCase } from '../../../../lib/cases'
import { publicCase, startSession } from '../../../../lib/engine'
import { notFoundPayload } from '../../../../lib/caseRoutes'

export async function GET(_req, { params }) {
  const { id } = await params
  const c = getCase(id)
  // A real 404 body: the case page used to sit on "Loading case..." forever because the id
  // simply never resolved. The body now names the roster to return to.
  if (!c) return NextResponse.json(notFoundPayload(id), { status: 404 })
  return NextResponse.json({ case: publicCase(c), session: startSession(c) })
}

