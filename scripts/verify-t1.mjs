import { openChart, placeOrder } from '../build/engine/bridge.js'
import { forearmAbscessCase } from '../build/engine/index.js'

const fmt = v => `${v.hr} ${v.bpSys}/${v.bpDia} ${v.rr} ${v.temp} ${v.spo2}`
const flagsOf = st => Object.entries(st.flags ?? {}).filter(([, b]) => b).map(([k]) => k)

function show(tag, open) {
  console.log(tag.padEnd(14), fmt(open.vitals))
  console.log('  levels:', (open.vitals ?? []).map(v => `${v.key ?? v.label}:${v.level ?? '-'}`).join(' ') || '(flat keys)')
  console.log('  flags:', flagsOf(open.state).join(', '))
  console.log('  findings:', (open.findings ?? []).join(' | '))
}

const open0 = openChart('bay-2', 'verify-seed')
console.log('phase0:', open0.phase?.prompt)
console.log('options:', open0.phase?.options.map(o => `${o.id}=${o.label}`).join('\n          '))
show('T0 baseline', open0)
const raw0 = { ...open0.state }

const wrong = placeOrder('bay-2', raw0, 'b')
console.log('\n[[b: oral antibiotics alone]] accepted', wrong.accepted, 'matchesTeaching', wrong.matchesTeaching)
console.log('  note:', wrong.note)
show('T1 after b', wrong.open)

const right = placeOrder('bay-2', raw0, 'a')
console.log('\n[[a: preferred]] accepted', right.accepted, 'matchesTeaching', right.matchesTeaching)
show('T1 after a', right.open)

// walk the wrong path forward to see where it ends
let cur = { ...wrong.open.state }
for (const phase of forearmAbscessCase.phases.slice(1)) {
  const p = open0.phase
  const r = placeOrder('bay-2', cur, phase.options.find(o => o.preferred).id)
  cur = { ...r.open.state }
  console.log(`  step ${phase.id} -> preferred:`, fmt(r.open.vitals), 'done', r.open.done, 'band', r.open.outcome?.bandId ?? '-')
}

