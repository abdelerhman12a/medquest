import fs from 'node:fs';import assert from 'node:assert/strict';
const root=new URL('../',import.meta.url),read=async p=>import('data:text/javascript;base64,'+Buffer.from(fs.readFileSync(new URL(p,root),'utf8')).toString('base64'));
const {CASES}=await read('lib/cases.js'),{CASE_EXAMS,EVIDENCE_TYPES}=await read('lib/caseExams.js');
assert.equal(CASES.length,11);assert.equal(Object.keys(CASE_EXAMS).length,11);assert.equal(new Set(CASES.map(c=>c.id)).size,11);
for(const c of CASES){const a=CASE_EXAMS[c.id];assert.ok(a,'Missing '+c.id);for(const k of ['person','site','inspection','examination','next','conflict','ref'])assert.ok(a[k],c.id+': '+k);assert.equal(a.cues.length,3);assert.equal(new Set(a.cues.map(q=>q.id)).size,3);for(const q of a.cues){assert.ok(EVIDENCE_TYPES[q.source]);assert.ok(q.text)}for(const k of ['hr','bpSys','bpDia','rr','temp','spo2'])assert.equal(typeof c.vitalsInitial[k],'number');if(c.id!=='staph-aureus-abscess')assert.equal(a.render,null,'Unsupported avatar '+c.id)}
assert.equal(CASE_EXAMS['staph-aureus-abscess'].render,'abscess');assert.match(CASE_EXAMS.meningococcemia.site,/Legs/);assert.match(CASE_EXAMS.typhoid.site,/ABDOMEN/);assert.match(CASE_EXAMS['upec-pyelonephritis'].person,/woman/);assert.match(CASE_EXAMS['strep-pharyngitis'].person,/child/);assert.match(CASE_EXAMS.diphtheria.person,/child/);assert.equal(CASES.find(c=>c.id==='cholera').vitalsInitial.temp,36.4);
console.log('PASS:11 keyed adapters,33 valid cues,66 initial vital values,1 renderer,10 explicit visual gaps; demographic/site/afebrile-cholera safeguards.');

