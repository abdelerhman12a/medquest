// Proof for FIX(shuffle): the correct option is no longer always first, the order is stable
// for a given case + phase, and different phases/cases land the answer in different places.
import { CASES, getCase } from '../lib/cases.js'
import { publicCase } from '../lib/engine.js'
import { orderOptions } from '../lib/optionOrder.js'

const rows = []
const positions = { 0: 0, 1: 0, 2: 0, 3: 0 }
let checked = 0
let stableMismatch = 0

for (const c of CASES) {
  const p1 = publicCase(c)
  const p2 = publicCase(c) // second projection = a fresh session / reload
  for (let i = 0; i < c.stages.length; i++) {
    const stage = c.stages[i]
    const correctId = stage.options.find(o => o.correct)?.id
    const order1 = p1.stages[i].options.map(o => o.id).join(',')
    const order2 = p2.stages[i].options.map(o => o.id).join(',')
    if (order1 !== order2) stableMismatch++
    const idx = p1.stages[i].options.findIndex(o => o.id === correctId)
    positions[idx] = (positions[idx] || 0) + 1
    checked++
    rows.push({ caseId: c.id, phase: i + 1, order: order1, correctId, letter: 'ABCD'[idx] })
  }
}

// direct API of the shuffle helper: same seed twice, different seeds differ
const base = [{ id: 'a' }, { id: 'b' }, { id: 'c' }]
const a1 = orderOptions('quantaray-14', 0, base).map(o => o.id).join('')
const a2 = orderOptions('quantaray-14', 0, base).map(o => o.id).join('')
const b1 = orderOptions('quantaray-14', 1, base).map(o => o.id).join('')

const firsts = rows.filter(r => r.letter === 'A').length
console.log(JSON.stringify({
  cases: CASES.length,
  stagesChecked: checked,
  stableAcrossReload: stableMismatch === 0,
  stableMismatch,
  correctLetterCounts: positions,
  firstPlacePercent: Math.round((firsts / checked) * 1000) / 10,
  helperRepeatSame: a1 === a2,
  helperPhaseDiffers: a1 !== b1,
  sample: rows.slice(0, 12),
  quantaray14: getCase('quantaray-14').stages.map((s, i) => ({
    phase: i + 1,
    order: publicCase(getCase('quantaray-14')).stages[i].options.map(o => o.id).join(','),
    correct: s.options.find(o => o.correct)?.id,
  })),
}, null, 1))

