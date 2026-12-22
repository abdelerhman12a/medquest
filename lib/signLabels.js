// Sign labels anchored on the 3D patient in the case view.
//
// Each label is pinned to a world position on the modelled patient, so it moves with the
// camera instead of floating over the canvas. Only findings the case text already states are
// labelled, which is the same rule lib/casePatientStudy.js follows for the inspection list.

// The patient lies supine along +z: head at about z = -1.12, feet at about z = +0.63, back
// resting on the mattress top (y = 0.806). Arm and leg anchors sit just above the body so a
// label never hides inside the mesh.
export const ANCHORS = {
  head: [0, 1.04, -0.92],
  neck: [0, 1.05, -0.7],
  chest: [0, 1.08, -0.4],
  abdomen: [0, 1.05, -0.02],
  legs: [0, 1.02, 0.36],
  feet: [0, 0.99, 0.6],
  'hand-left': [0.37, 1.02, -0.16],
  'hand-right': [-0.37, 1.02, -0.16],
  'forearm-left': [0.4, 1.02, -0.52],
  'forearm-right': [-0.4, 1.02, -0.52],
  'foot-left': [0.14, 0.99, 0.6],
  'foot-right': [-0.14, 0.99, 0.6],
}

const SHORT = {
  abscess: 'red swelling',
  purpura: 'purpuric patches',
  'bull-neck': 'neck swelling',
  'lymph-nodes': 'cervical nodes',
  'rose-spots': 'rose spots',
  'sunken-eyes': 'sunken eyes',
  'skin-tent': 'tented skin',
  sweat: 'sweating',
  'burn-blue-green': 'burn, blue-green marks',
}

const FACE_SHORT = {
  grin: 'drawn-back grin',
  'open-mouth-membrane': 'grey membrane, mouth open',
}

const POSTURE_SHORT = {
  'guarding-right-flank': 'guarding right flank',
  'guarding-abdomen': 'hands over abdomen',
  arched: 'back arched',
  tripod: 'sitting forward, tripod posture',
}

const SIGN_ANCHOR = {
  abscess: 'forearm-left',
  purpura: 'hand-left',
  'bull-neck': 'neck',
  'lymph-nodes': 'neck',
  'rose-spots': 'abdomen',
  'sunken-eyes': 'head',
  'skin-tent': 'forearm-left',
  sweat: 'head',
  'burn-blue-green': 'forearm-right',
}

const PRIORITY = [
  'open-mouth-membrane',
  'grin',
  'bull-neck',
  'lymph-nodes',
  'sunken-eyes',
  'abscess',
  'purpura',
  'burn-blue-green',
  'rose-spots',
  'sweat',
  'skin-tent',
]

// signLabels(presentation) -> [{ id, text, at: [x, y, z], anchor }]
// At most four labels, ordered so the most specific finding wins when a case states several.
// `anchor` names the ANCHORS key the finding was pinned to, so the marker can ride the
// matching bone instead of a fixed world coordinate (a patient posed upright moves every
// one of these points).
export function signLabels(presentation) {
  const p = presentation || {}
  const out = []
  const seen = new Set()
  const push = (id, text, at, anchor) => {
    if (!at || seen.has(id) || out.length >= 4) return
    seen.add(id)
    out.push({ id, text, at, anchor })
  }

  const signs = (Array.isArray(p.signs) ? p.signs : []).filter(s => s && SHORT[s.t])
  signs.sort((a, b) => PRIORITY.indexOf(a.t) - PRIORITY.indexOf(b.t))

  for (const s of signs) {
    const sites = Array.isArray(s.sites) && s.sites.length ? s.sites.filter(x => ANCHORS[x]) : []
    if (sites.length) {
      // One label per stated site, so "purpuric patches" appears on the hands and the feet.
      for (const site of sites.slice(0, 2)) {
        push(`${s.t}:${site}`, SHORT[s.t], ANCHORS[site], site)
      }
      continue
    }
    const key = ANCHORS[s.site] ? s.site : (SIGN_ANCHOR[s.t] || 'chest')
    push(s.t, SHORT[s.t], ANCHORS[key], key)
  }

  if (FACE_SHORT[p.face]) push(`face:${p.face}`, FACE_SHORT[p.face], ANCHORS.head, 'head')
  if (POSTURE_SHORT[p.posture]) push(`posture:${p.posture}`, POSTURE_SHORT[p.posture], ANCHORS.abdomen, 'abdomen')

  return out
}

