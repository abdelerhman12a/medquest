// Case-specific patient study, derived ONLY from a case's own `presentation` field.
// `presentation` is authored per case in lib/cases.js and already reaches the client
// through /api/case/[id] (publicCase), so nothing here adds findings, vitals,
// probabilities or physiology that the case text does not already state.
//
// Every entry is a teaching illustration built from that text, not a validated
// patient image, and no diagnosis is made from appearance.

import { heightForAgeYears, ADULT_HEIGHT_M } from './heightForAge'

export const SITE_LABELS = {
  'forearm-left': 'left forearm',
  'forearm-right': 'right forearm',
  'hand-left': 'left hand',
  'hand-right': 'right hand',
  'foot-left': 'left foot',
  'foot-right': 'right foot',
}

const TONES = { flushed: '#dfa189', pale: '#dcc8b6', dusky: '#b98d84' }

export const DEFAULT_TONE = '#e2bd9c'

export const SIGN_LABELS = {
  abscess: 'a localized red swelling',
  purpura: 'purpuric patches',
  'bull-neck': 'marked neck swelling',
  'lymph-nodes': 'enlarged cervical lymph nodes',
  'rose-spots': 'faint rose-coloured spots',
  'sunken-eyes': 'sunken eyes with dark shadows',
  'skin-tent': 'tented (dehydrated) skin',
  sweat: 'visible sweating',
  'burn-blue-green': 'a burn surface with blue-green marks',
}

export const FACE_LABELS = {
  grin: 'a fixed drawn-back grin',
  'open-mouth-membrane': 'the mouth held open, grey membrane shown',
}

export const POSTURE_LABELS = {
  'guarding-right-flank': 'one hand guarding the right flank',
  'guarding-abdomen': 'both hands held over the abdomen',
  arched: 'the back arched in spasm',
}

function siteList(sign) {
  if (Array.isArray(sign.sites) && sign.sites.length) {
    return sign.sites.filter((s) => SITE_LABELS[s]).map((s) => SITE_LABELS[s])
  }
  if (sign.site && SITE_LABELS[sign.site]) return [SITE_LABELS[sign.site]]
  return []
}

export function casePatientStudy(presentation) {
  const p = presentation || {}
  const build = p.build === 'child' ? 'child' : 'adult'
  const signs = (Array.isArray(p.signs) ? p.signs : []).filter((s) => s && SIGN_LABELS[s.t])
  const shown = signs.map((s) => {
    const where = siteList(s)
    return where.length ? SIGN_LABELS[s.t] + ' on the ' + where.join(' and ') : SIGN_LABELS[s.t]
  })
  const face = FACE_LABELS[p.face] ? p.face : null
  const posture = POSTURE_LABELS[p.posture] ? p.posture : null
  if (face) shown.push(FACE_LABELS[face])
  if (posture) shown.push(POSTURE_LABELS[posture])
  if (p.cachexia) shown.push('a narrower silhouette suggesting weight loss')
  const notes = [
    'Flat teaching illustration built from this case description - not a validated patient image, and no diagnosis is made from appearance.',
    'Heart rate, blood pressure, temperature and respiratory rate stay in the vitals panel; pain, tenderness, breath sounds and internal findings are not drawn.',
    'Drawn without wounds, blood or distressing imagery.',
  ]
  const ageYears = typeof p.ageYears === 'number' ? p.ageYears : null
  const heightM = build === 'child' ? Math.round(heightForAgeYears(ageYears ?? undefined) * 1000) / 1000 : ADULT_HEIGHT_M
  if (build === 'child') {
    notes.splice(1, 0, ageYears
      ? 'Scaled to ' + heightM.toFixed(2) + ' m, the WHO median height for a ' + ageYears + '-year-old boy; the proportions are not paediatric.'
      : 'Scaled-down figure for a child case; the proportions are not paediatric.')
  }
  return {
    build,
    ageYears,
    heightM,
    tone: TONES[p.skin] || DEFAULT_TONE,
    face,
    posture,
    signs,
    cachexia: !!p.cachexia,
    flushed: p.skin === 'flushed',
    shown,
    notes,
  }
}

