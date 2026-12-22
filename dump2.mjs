import { QUANTARAY_CASES } from './lib/quantaray/index.js'
import fs from 'fs'
const out = QUANTARAY_CASES.map(c => ({id:c.id, sourceId:c.sourceId, title:c.title, organism:c.organism, hidden:c.hiddenOrganism, family:c.family, section:c.section, q:c.stages?.[0]?.question?.slice(0,0)}))
fs.writeFileSync('/w/hosts/3/u/6b0f9790dfbb75d46abf48a1/workspace/cases2.json', JSON.stringify(out))
for (const o of out) console.log([o.id, o.sourceId, '|', o.title, '|', o.organism, '|', o.section].join(' ; '))

