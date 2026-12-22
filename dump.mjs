import { QUANTARAY_CASES } from './lib/quantaray/index.js'
import fs from 'fs'
const out = QUANTARAY_CASES.map(c => ({
  n: c.n ?? c.index ?? null,
  id: c.id,
  title: c.title,
  organism: c.organism ?? c.hiddenOrganism ?? null,
  family: c.family ?? null,
  keys: Object.keys(c),
}))
fs.writeFileSync('/w/hosts/3/u/6b0f9790dfbb75d46abf48a1/workspace/cases.json', JSON.stringify(out, null, 1))
console.log(out.length)
const ids = out.map(o=>o.id), titles = out.map(o=>o.title)
console.log('unique ids', new Set(ids).size, 'unique titles', new Set(titles).size)

