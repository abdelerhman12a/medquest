// Ad-hoc end-to-end check: drives a chart over the real HTTP surface of a running server.
// usage: node scripts/chart-smoke.mjs [baseUrl] [chartId]
import { findCase, chartIdFor } from '../build/engine/bridge.js'

const base = process.argv[2] || 'http://localhost:3100'
const chartId = process.argv[3] || 'bay-1'

const caseId = { 'bay-1': 'ehec-hus', 'bay-2': 'staph-aureus-abscess' }[chartId]
const doc = findCase(caseId)
if (!doc) throw new Error(`no case for ${chartId}`)
if (chartIdFor(caseId) !== chartId) throw new Error('handle mismatch')

const post = async payload => {
  const res = await fetch(`${base}/api/chart/${chartId}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
  })
  const data = await res.json()
  return { status: res.status, data }
}

const opening = await (await fetch(`${base}/api/chart/${chartId}`)).json()
let open = opening.open
console.log(`${chartId}: ${open.case.patient.name}, ${open.case.phaseCount} steps, status=${open.done ? 'closed' : 'open'}`)

// The answer key must not be reachable from anything the browser holds.
const wire = JSON.stringify({ opening, open })
for (const word of ['Escherichia', 'O157', 'STEC', 'EHEC', 'ehec', 'aureus', 'MRSA', 'ehec-hus', 'preferredPath', 'expectedOutcomeBandId', 'claimIds']) {
  if (wire.includes(word)) throw new Error(`leak on the wire: ${word}`)
}
console.log('no organism, case id or answer key anywhere in the payload')

// Play the authored path: the preferred option of the phase the server says we are on.
let steps = 0
let last = null
while (!open.done && steps < 20) {
  const phase = doc.phases[open.phaseIndex]
  const preferred = phase.options.find(o => o.preferred)
  if (!preferred) throw new Error(`phase ${phase.id} has no preferred option`)
  const { status, data } = await post({ state: open.state, optionId: preferred.id })
  if (status !== 200) throw new Error(`order rejected (${status}): ${JSON.stringify(data).slice(0, 300)}`)
  last = data.result
  open = data.result.open
  steps += 1
  console.log(`  t${open.state.tick} step ${steps}: ${data.result.note.slice(0, 78)}`)
}

if (!open.done) throw new Error('chart never closed')
const o = last.outcome
console.log(`closed: band=${o.bandId} organism=${o.organism} teachingPath=${o.preferredPathFollowed}`)
console.log(`source: ${o.sourceRefs.join(' | ')}`)

// A rewind must restore an earlier chart and keep the audit trail.
if (open.state.snapshots.length) {
  const r = await post({ state: open.state, action: 'rewind', snapshotIndex: 0 })
  if (r.status !== 200) throw new Error('rewind refused')
  console.log(`rewind ok: back to t${r.data.open.state.tick}, done=${r.data.open.state.done}, log=${r.data.open.timeline.length} entries`)
}

console.log('SMOKE PASS')
void chartIdFor

