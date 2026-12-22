// Age-adjusted vital bands. A febrile 3-year-old with HR 152 and RR 40 is tachycardic and
// tachypnoeic for that age and must be flagged; a newborn with RR 40 is normal. Before this,
// paediatric HR/RR carried no badge at all and the same numbers were only flagged on adults.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { vitalStatus, ageBand, ageOf, effectiveAge, bandNote, DEFAULT_AGE_YEARS } from '../lib/vitalStatus.js'

test('age 3: the reported paediatric case values are flagged abnormal', () => {
  const hr = vitalStatus('hr', 152, 3)
  const rr = vitalStatus('rr', 40, 3)
  assert.equal(hr.level, 'abnormal')
  assert.equal(hr.label, 'TACHYCARDIA')
  assert.equal(rr.level, 'abnormal')
  assert.equal(rr.label, 'TACHYPNOEA')
})

test('the same numbers are not abnormal for a newborn', () => {
  // RR 40 sits inside the newborn range, so it must not be flagged as tachypnoea.
  assert.equal(vitalStatus('rr', 40, 0.05).level, 'normal')
  // HR 152 is also within the newborn awake range.
  assert.equal(vitalStatus('hr', 152, 0.05).level, 'normal')
})

test('normal-for-age paediatric values are not flagged', () => {
  assert.equal(vitalStatus('hr', 110, 3).level, 'normal')
  assert.equal(vitalStatus('rr', 24, 3).level, 'normal')
  assert.equal(vitalStatus('hr', 130, 1).level, 'normal')
  assert.equal(vitalStatus('rr', 34, 1).level, 'normal')
})

test('bradycardia and bradypnoea are caught per age, not only for adults', () => {
  assert.equal(vitalStatus('hr', 70, 3).label, 'BRADYCARDIA')
  assert.equal(vitalStatus('rr', 15, 3).label, 'BRADYPNOEA')
  assert.equal(vitalStatus('hr', 55, 40).label, 'BRADYCARDIA')
})

test('adult bands are unchanged from the previous table', () => {
  assert.equal(vitalStatus('hr', 108, 30).label, 'TACHYCARDIA')
  assert.equal(vitalStatus('hr', 72, 30).level, 'normal')
  assert.equal(vitalStatus('rr', 19, 30).level, 'normal')
  assert.equal(vitalStatus('rr', 22, 30).level, 'normal')
  assert.equal(vitalStatus('rr', 23, 30).label, 'TACHYPNOEA')
})

test('blood pressure thresholds rise with age', () => {
  // 95/60 is a normal preschool systolic, but hypotensive for an adult.
  assert.equal(vitalStatus('bp', 95, 3).level, 'normal')
  assert.equal(vitalStatus('bp', 95, 40).level, 'warn')
  assert.equal(vitalStatus('bp', 85, 40).label, 'HYPOTENSION')
  assert.equal(vitalStatus('bp', 58, 0.05).label, 'HYPOTENSION')
  assert.equal(vitalStatus('bp', 65, 0.05).level, 'warn')
})

test('temperature and saturation keep age-independent thresholds', () => {
  assert.equal(vitalStatus('temp', 39.4, 3).label, 'FEVER')
  assert.equal(vitalStatus('temp', 38.0, 40).label, 'FEBRILE')
  assert.equal(vitalStatus('temp', 36.8, 3).level, 'normal')
  assert.equal(vitalStatus('temp', 34.6, 3).label, 'HYPOTHERMIA')
  assert.equal(vitalStatus('spo2', 89, 3).label, 'HYPOXIA')
  assert.equal(vitalStatus('spo2', 93, 40).level, 'warn')
  assert.equal(vitalStatus('spo2', 98, 3).level, 'normal')
})

test('a missing reading never produces a badge', () => {
  assert.equal(vitalStatus('hr', undefined, 3).label, null)
  assert.equal(vitalStatus('spo2', null, 3).label, null)
})

test('bands are picked by age and a case without an age is treated as adult', () => {
  assert.equal(ageBand(0.02).key, 'neonate')
  assert.equal(ageBand(0.5).key, 'infant')
  assert.equal(ageBand(1).key, 'toddler')
  assert.equal(ageBand(3).key, 'preschool')
  assert.equal(ageBand(8).key, 'school')
  assert.equal(ageBand(15).key, 'adolescent')
  assert.equal(ageBand(40).key, 'adult')
  assert.equal(bandForAge(undefined).key, 'adult')
  assert.equal(effectiveAge({ presentation: {} }), DEFAULT_AGE_YEARS)
  assert.equal(ageOf({ presentation: { ageYears: 3 } }), 3)
  assert.equal(ageOf({ presentation: { build: 'child' } }), null)
})

test('the UI note names the band it used', () => {
  assert.match(bandNote(3), /preschool child \(3-5 years\)/)
  assert.match(bandNote(3), /HR 80-120, RR 20-28/)
  assert.match(bandNote(40), /adult/)
})

function bandForAge(a) {
  return ageBand(a)
}

