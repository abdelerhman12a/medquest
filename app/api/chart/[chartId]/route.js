import { NextResponse } from 'next/server'
import { openChart, placeOrder, rewindChart, findCaseByChartId } from '../../../../build/engine/bridge.js'

// One chart, addressed by ward handle (`bay-1`), never by case id.
//
// The browser holds the whole chart state between orders and posts it back, exactly like the
// legacy game screen does. That state is the bridge's `ChartState`: same numbers the engine
// works from, minus `caseId`. placeOrder/rewindChart put the case id back server-side.

export const dynamic = 'force-dynamic'

// The bedside view needs to know WHICH supplied mesh study to dress the patient in. That is a
// separate, narrower question than "what is the diagnosis": the visual study is chosen by the
// case id server-side and shipped as `visual`, while the chart payload itself stays diagnosis
// free. No organism, no title, no outcome crosses this boundary.
function visualFor(chartId) {
  const c = findCaseByChartId(chartId)
  if (!c) return null
  return { studyId: c.id }
}

export async function GET(_req, { params }) {
  const { chartId } = await params
  // A fresh seed per visit, so answer order is not the same for everyone.
  const open = openChart(chartId, crypto.randomUUID())
  if (!open) return NextResponse.json({ error: 'no-such-bay' }, { status: 404 })
  return NextResponse.json({ open, visual: visualFor(chartId) })
}

export async function POST(req, { params }) {
  const { chartId } = await params

  let body
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'bad-json' }, { status: 400 })
  }

  const { state, optionId, action, snapshotIndex } = body || {}
  if (!state) return NextResponse.json({ error: 'missing-state' }, { status: 400 })

  if (action === 'rewind') {
    const open = rewindChart(chartId, state, Number(snapshotIndex))
    if (!open) return NextResponse.json({ error: 'no-such-checkpoint' }, { status: 400 })
    return NextResponse.json({ open, rewound: true })
  }

  if (!optionId) return NextResponse.json({ error: 'missing-option' }, { status: 400 })

  const result = placeOrder(chartId, state, optionId)
  if (!result) return NextResponse.json({ error: 'no-such-bay' }, { status: 404 })
  if (!result.accepted) return NextResponse.json({ result }, { status: 400 })
  return NextResponse.json({ result })
}
