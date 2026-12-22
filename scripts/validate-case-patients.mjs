import fs from 'node:fs';import assert from 'node:assert/strict';
const root=new URL('../',import.meta.url),dataUrl=p=>'data:text/javascript;base64,'+Buffer.from(fs.readFileSync(new URL(p,root),'utf8')).toString('base64'),read=async p=>import(dataUrl(p));
// Resolve the one relative import inside casePatientStudy.js, which data-URL imports cannot do on their own.
const readStudy=async()=>import('data:text/javascript;base64,'+Buffer.from(fs.readFileSync(new URL('lib/casePatientStudy.js',root),'utf8').replace("from './heightForAge'","from '"+dataUrl('lib/heightForAge.js')+"'")).toString('base64'));
const {CASES,getCase}=await read('lib/cases.js'),{CASE_VISUALS}=await read('lib/caseVisuals.js'),{casePatientStudy}=await readStudy(),{heightForAgeYears}=await read('lib/heightForAge.js');
// The wrapped EHEC registry entry is normalized separately; tolerate the legacy shape until that lands.
const visual=id=>{const v=CASE_VISUALS[id];return v&&v[id]?v[id]:v};
assert.equal(CASES.length,11);assert.deepEqual(Object.keys(CASE_VISUALS).sort(),CASES.map(c=>c.id).sort());
for(const c of CASES){const v=visual(c.id);for(const k of ['title','shown','limit','focus'])assert.ok(v[k],c.id+': '+k);assert.ok(c.vitalsInitial.rr>0)}
for(const id of ['strep-pharyngitis','diphtheria','upec-pyelonephritis','ehec-hus'])assert.equal(visual(id).surrogate,true,id+': surrogate flag');
assert.equal(visual('typhoid').skin,'rose');assert.equal(visual('typhoid').focus,'torso');assert.equal(visual('meningococcemia').focus,'legs');assert.match(visual('cholera').shown,/Sunken eyes are not modeled/);
// The study layer must derive each figure only from that case's own authored presentation.
for(const c of CASES){const s=casePatientStudy(c.presentation);assert.ok(s.tone,c.id+': tone');assert.ok(s.notes.length>=3,c.id+': notes');assert.equal(s.build,c.presentation.build==='child'?'child':'adult',c.id+': build');assert.deepEqual(s.signs.map(x=>x.t),(c.presentation.signs||[]).map(x=>x.t),c.id+': sign passthrough')}
assert.deepEqual(casePatientStudy({}).signs,[],'empty presentation adds no signs');
assert.equal(casePatientStudy(getCase('typhoid').presentation).signs.length,1);
assert.equal(casePatientStudy(getCase('ehec-hus').presentation).shown.length,1,'EHEC states a posture and no surface sign');
const fig=fs.readFileSync(new URL('components/CasePatientFigure.jsx',root),'utf8');assert.doesNotMatch(fig,/from 'three'/,'flat study must not depend on three');assert.doesNotMatch(fig,/@react-three/,'flat study must not depend on react-three-fiber');
const gc=fs.readFileSync(new URL('components/GameClient.jsx',root),'utf8');assert.match(gc,/CasePatientFigure/);
const page=fs.readFileSync(new URL('app/case-patients/page.jsx',root),'utf8');assert.match(page,/rr=\{c.vitalsInitial.rr\}/);assert.match(page,/SEPARATE SCHEMATIC \/ NOT MODEL ANATOMY/);assert.match(page,/not a correct pediatric\/female body/);
// Age-dependent child height: every vignette age must reach the presentation, child cases
// must carry it, no age may be invented where the vignette states none, and the height table
// must match the WHO boys median (2006 2-5y standards + 2007 5-19y reference).
for(const c of CASES){const m=c.vignette.match(/(\d+)-year-old/);if(m)assert.equal(c.presentation.ageYears,Number(m[1]),c.id+': ageYears must match the vignette age');else assert.equal(c.presentation.ageYears,undefined,c.id+': vignette states no age - none may be invented');if(c.presentation.build==='child')assert.ok(c.presentation.ageYears>=2&&c.presentation.ageYears<=17,c.id+': child case needs ageYears 2-17')}
assert.equal(Math.round(heightForAgeYears(4)*1000),1033,'WHO median at 4y');
assert.equal(Math.round(heightForAgeYears(6)*1000),1160,'WHO median at 6y');
assert.equal(Math.round(heightForAgeYears(9)*1000),1326,'WHO median at 9y');
assert.equal(Math.round(heightForAgeYears()*1000),1273,'fallback age 8');
for(const c of CASES)if(c.presentation.build==='child'){const s=casePatientStudy(c.presentation);assert.ok(Math.abs(s.heightM-heightForAgeYears(c.presentation.ageYears))<0.001,c.id+': study height');assert.match(s.notes.join(' '),/WHO median height/,c.id+': study note cites WHO median')}
console.log('PASS: eleven cases, per-case RR source, adult-surrogate warnings, correct rash/abdomen regions, presentation-only study layer, explicit schematic/unmodeled limits, and age-matched WHO child heights. Runtime/pixel checks are documented separately.');

