import { QUANTARAY_CASES } from './lib/quantaray/index.js'
for (const c of QUANTARAY_CASES.slice(0,10)) {
  console.log('---', c.id, c.title)
  console.log('ORG:', c.organism, '| HIDDEN:', c.hiddenOrganism)
  console.log('VIG:', c.vignette)
  console.log('VIT:', JSON.stringify(c.vitalsInitial))
}

