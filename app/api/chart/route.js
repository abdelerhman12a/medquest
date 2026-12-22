import { NextResponse } from 'next/server'
import { listCharts } from '../../../build/engine/bridge.js'

// The bed board: every chart the Stage 2 engine knows about, already scrubbed of the diagnosis.
// Deliberately no `caseId` and no organism - a student walking the ward should not read the
// answer off the door.
export const dynamic = 'force-dynamic'

export async function GET() {
  return NextResponse.json({ bays: listCharts() })
}

