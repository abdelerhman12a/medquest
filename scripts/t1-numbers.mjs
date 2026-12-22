import { openChart, placeOrder } from '../build/engine/bridge.js'

const open0 = openChart('bay-2', 'verify-seed')
const raw0 = { ...open0.state }
const print = (tag, r) => {
  const v = r.open.state.vitals
  console.log(tag.padEnd(12), `HR ${v.hr}  BP ${v.bpSys}/${v.bpDia}  RR ${v.rr}  T ${v.temp}  SpO2 ${v.spo2}`)
  console.log('   tiles:', r.open.vitals.map(t => `${t.label} ${t.value} (${t.level})`).join(', '))
}
print('T0', { open: open0 })
const b = placeOrder('bay-2', raw0, 'b'); print('T1 opt b', b)
const c = placeOrder('bay-2', raw0, 'c'); print('T1 opt c', c)
const a = placeOrder('bay-2', raw0, 'a'); print('T1 opt a', a)

