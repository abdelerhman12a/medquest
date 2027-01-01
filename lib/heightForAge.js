// Median standing height by age for boys (50th centile), in metres.
// Sources: WHO Child Growth Standards 2006, height-for-age boys 2-5 years
// (simplified field table), and WHO Growth Reference 2007, height-for-age
// boys 5-19 years (simplified field table) - who.int.
// Used only to scale the shared adult-male mesh for child cases; body
// proportions stay adult, so this is a height cue, not paediatric anatomy.
// The boys' table is the reference because every current child case names a boy
// or uses male pronouns; at ages 2-9 the girls' median differs by under 1 cm.
// This is a population median for visual scale, never a patient's measured height.
const WHO_BOYS_MEDIAN_HEIGHT_CM = [
  [2, 87.1], [3, 96.1], [4, 103.3], [5, 110.0], [6, 116.0], [7, 121.7],
  [8, 127.3], [9, 132.6], [10, 137.8], [11, 143.1], [12, 149.1], [13, 156.0],
  [14, 163.2], [15, 169.0], [16, 172.9], [17, 175.2], [18, 176.1],
]

export const ADULT_HEIGHT_M = 1.80
export const DEFAULT_CHILD_AGE_YEARS = 8

export function heightForAgeYears(ageYears) {
  const a = typeof ageYears === 'number' && Number.isFinite(ageYears) ? ageYears : DEFAULT_CHILD_AGE_YEARS
  const t = Math.min(18, Math.max(2, a))
  const lo = Math.floor(t), hi = Math.ceil(t)
  const loCm = WHO_BOYS_MEDIAN_HEIGHT_CM.find(r => r[0] === lo)[1]
  const hiCm = WHO_BOYS_MEDIAN_HEIGHT_CM.find(r => r[0] === hi)[1]
  return (loCm + (hiCm - loCm) * (t - lo)) / 100
}


// Bed-patient height on both 3D routes. Sixteen and over is the adult body.
export function patientHeightM(ageYears) {
  if (!Number.isFinite(ageYears) || ageYears >= 16) return 1.75
  return ageYears < 1 ? 0.75 : Math.round(heightForAgeYears(ageYears) * 100) / 100
}
