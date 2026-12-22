const BASE = 'https://allied-optics-spray-molecules.trycloudflare.com'

const fmt = v => `HR ${v.hr}  BP ${v.bpSys}/${v.bpDia}  RR ${v.rr}  T ${v.temp}  SpO2 ${v.spo2}`

const r = await fetch(`${BASE}/api/chart/bay-2`)
const open = await r.json()
const t0 = open.open?.state?.vitals ?? open.vitals
const flags0 = Object.entries(open.open?.state?.flags ?? {}).filter(([, b]) => b).map(([k]) => k)

const post = await fetch(`${BASE}/api/chart/bay-2`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ action: 'order', state: open.open?.state ?? open.state, optionId: 'b' }),
})
const body = await post.text()
let out
try { out = JSON.parse(body) } catch { out = { raw: body.slice(0, 400) } }
const R = out.result ?? {}
const t1 = R.state?.vitals ?? out.open?.state?.vitals
const flags1 = Object.entries(out.open?.state?.flags ?? out.state?.flags ?? {}).filter(([, b]) => b).map(([k]) => k)

console.log('GET status', r.status, 'POST status', post.status)
console.log('T0', t0 ? fmt(t0) : 'n/a', '| flags:', flags0.join(',') || 'none')
console.log('T1', t1 ? fmt(t1) : 'n/a', '| flags:', flags1.join(',') || 'none')
console.log('note:', (R.feedback || out.raw || '').toString().slice(0, 400))
console.log('events:', JSON.stringify(R.eventsFired ?? []).slice(0,200), '| labs:', JSON.stringify(R.state?.labs ?? []).slice(0,300))
const rw = await fetch(BASE + '/api/chart/bay-2', { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ action:'rewind', state: R.state, snapshotIndex: 0 }) })
const rj = await rw.json()
console.log('rewind status', rw.status, '| vitals', rj.open?.state?.vitals ? fmt(rj.open.state.vitals) : JSON.stringify(rj).slice(0,150), '| tick', rj.open?.state?.tick)

