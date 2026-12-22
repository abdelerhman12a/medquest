// Age-adjusted vital-sign bands.
//
// Why this exists: a heart rate of 152 and a respiratory rate of 40 are normal for a
// febrile 3-year-old and catastrophic for a 40-year-old, but the app used to compare every
// patient against one adult table, so a toddler's physiological tachycardia went unflagged
// while the same numbers on an adult were labelled abnormal. Bands are therefore keyed to
// age, using the standard paediatric reference ranges taught for PALS/APLS style
// assessment, and the adult band is the familiar 60-100 / 12-20 table.
//
// Only band-derived labels live here. Temperature and oxygen saturation thresholds are the
// same at every age (fever is fever, and hypoxaemia is defined by saturation), so they are
// handled with fixed ranges below.

export const AGE_BANDS = [
  {
    key: 'neonate',
    label: 'newborn (0-28 days)',
    maxYears: 28 / 365,
    hr: [100, 205],
    rr: [30, 60],
    // PALS systolic hypotension threshold is a flat 60 mmHg in the newborn.
    systolicHypotension: 60,
  },
  {
    key: 'infant',
    label: 'infant (1-12 months)',
    maxYears: 1,
    hr: [100, 180],
    rr: [30, 53],
    systolicHypotension: 70,
  },
  {
    key: 'toddler',
    label: 'toddler (1-2 years)',
    maxYears: 3,
    hr: [98, 140],
    rr: [22, 37],
    systolicHypotension: 76,
  },
  {
    key: 'preschool',
    label: 'preschool child (3-5 years)',
    maxYears: 6,
    hr: [80, 120],
    rr: [20, 28],
    systolicHypotension: 80,
  },
  {
    key: 'school',
    label: 'school-age child (6-11 years)',
    maxYears: 12,
    hr: [75, 118],
    rr: [18, 25],
    systolicHypotension: 90,
  },
  {
    key: 'adolescent',
    label: 'adolescent (12-17 years)',
    maxYears: 18,
    hr: [60, 100],
    rr: [12, 22],
    systolicHypotension: 90,
  },
  {
    key: 'adult',
    label: 'adult (18 years and over)',
    maxYears: Infinity,
    hr: [60, 100],
    // 22 rather than the textbook 20 upper bound: several adult cases open at RR 20-22, and
    // 22 is where this simulator's own deterioration ladder starts, so 20 would red-flag a
    // resting baseline. Anything above 22 is labelled tachypnoeic as before.
    rr: [12, 22],
    systolicHypotension: 90,
  },
]

// A single adult default, used whenever a case does not state an age.
export const DEFAULT_AGE_YEARS = 30

export function ageBand(ageYears) {
  const age = Number.isFinite(ageYears) && ageYears >= 0 ? ageYears : DEFAULT_AGE_YEARS
  return AGE_BANDS.find(b => age < b.maxYears) || AGE_BANDS[AGE_BANDS.length - 1]
}

export function bandForAge(ageYears) {
  return ageBand(ageYears)
}

// Roster badge for a case's age band: { key, label, short }.
//
// /section/<id> prints a pill on every card and folds both strings into the search index, so
// the label stays the clinical range ("preschool child (3-5 years)") while short is the word a
// learner would actually type ("preschool"). The page imports this by name; it used to be
// missing here, which threw "ageBandBadge is not a function" and blanked every roster route.
const BAND_SHORT = {
  neonate: 'newborn',
  infant: 'infant',
  toddler: 'toddler',
  preschool: 'preschool',
  school: 'school-age',
  adolescent: 'adolescent',
  adult: 'adult',
}

export function ageBandBadge(caseLike) {
  const band = ageBand(effectiveAge(caseLike))
  return {
    key: band.key,
    label: band.label,
    short: BAND_SHORT[band.key] || band.key,
  }
}

// The age a case states, if it states one. A case with no presentation age is treated as
// an adult so nothing silently becomes paediatric.
export function ageOf(caseLike) {
  const p = (caseLike && caseLike.presentation) || {}
  const n = Number(p.ageYears)
  return Number.isFinite(n) && n >= 0 ? n : null
}

export function effectiveAge(caseLike) {
  const age = ageOf(caseLike)
  return age === null ? DEFAULT_AGE_YEARS : age
}

function between(value, lo, hi) {
  return value >= lo && value <= hi
}

const FIXED = {
  // Temperature: 38.3 C and above is a frank fever at every age, 37.6-38.2 is low-grade, and
  // below 35.0 C is hypothermia.
  temp: { lo: 35.0, hi: 37.5, low: 'HYPOTHERMIA', high: 'FEVER' },
  // Saturation below 92% is hypoxaemia at any age; 92-94% is flagged as low but not hypoxic.
  spo2: { lo: 92, hi: 100, low: 'HYPOXIA', high: null },
}

// status(key, value, ageYears) -> { level, label, band } where level is 'normal' | 'warn' |
// 'abnormal'. `band` is the reference range actually used, so the UI can explain itself.
export function vitalStatus(key, value, ageYears) {
  if (value === null || value === undefined || value === '' || Number.isNaN(Number(value))) {
    return { level: 'unknown', label: null, band: null }
  }
  const v = Number(value)
  const band = ageBand(ageYears)

  if (key === 'hr') {
    const [lo, hi] = band.hr
    if (v > hi) return { level: 'abnormal', label: 'TACHYCARDIA', band }
    if (v < lo) return { level: 'abnormal', label: 'BRADYCARDIA', band }
    return { level: 'normal', label: null, band }
  }

  if (key === 'rr') {
    const [lo, hi] = band.rr
    if (v > hi) return { level: 'abnormal', label: 'TACHYPNOEA', band }
    if (v < lo) return { level: 'abnormal', label: 'BRADYPNOEA', band }
    return { level: 'normal', label: null, band }
  }

  if (key === 'bp') {
    // `value` is the systolic pressure. Hypotension thresholds rise with age; a reading
    // within 10 mmHg above the threshold is flagged as low but not yet hypotensive.
    const hypo = band.systolicHypotension
    if (v < hypo) return { level: 'abnormal', label: 'HYPOTENSION', band }
    if (v < hypo + 10) return { level: 'warn', label: 'LOW BP', band }
    if (v > 140) return { level: 'abnormal', label: 'HYPERTENSION', band }
    return { level: 'normal', label: null, band }
  }

  if (key === 'temp') {
    // Two-tier fever plus hypothermia; the thresholds do not change with age.
    if (v < 35.0) return { level: 'abnormal', label: 'HYPOTHERMIA', band }
    if (v >= 38.3) return { level: 'abnormal', label: 'FEVER', band }
    if (v >= 37.6) return { level: 'warn', label: 'FEBRILE', band }
    return { level: 'normal', label: null, band }
  }

  if (key === 'spo2') {
    if (v < 92) return { level: 'abnormal', label: 'HYPOXIA', band }
    if (v < 95) return { level: 'warn', label: 'LOW', band }
    return { level: 'normal', label: null, band }
  }

  const fixed = FIXED[key]
  if (!fixed) return { level: 'unknown', label: null, band }
  if (v < fixed.lo) return { level: 'abnormal', label: fixed.low, band }
  if (v > fixed.hi) return { level: 'abnormal', label: fixed.high, band }
  return { level: 'normal', label: null, band }
}

export function isAbnormal(key, value, ageYears) {
  const s = vitalStatus(key, value, ageYears)
  return s.level === 'abnormal'
}

// One line the UI can print under the vitals so the reader knows which table was used.
export function bandNote(ageYears) {
  const b = ageBand(ageYears)
  return `Bands for ${b.label}: HR ${b.hr[0]}-${b.hr[1]}, RR ${b.rr[0]}-${b.rr[1]}, systolic hypotension below ${b.systolicHypotension} mmHg`
}

