// Where an unknown or missing case should send the learner.
//
// /case/<id> for an id that does not exist used to stay on "Loading case..." forever, because
// the client only rendered content once the fetch resolved and nothing handled the 404. The
// route now answers with this roster hint so the not-found screen can offer a real way back
// instead of an empty page.

const QUANTARAY_PREFIXES = ['quantaray-', 'q0', 'q1', 'q2', 'q3']

export const ROSTERS = {
  quantaray: {
    href: '/section/quantaray-bacteriology',
    label: 'Back to the bacteriology roster',
    title: 'Bacteriology decision trees',
  },
  builtIn: {
    href: '/#roster',
    label: 'Back to the case roster',
    title: 'Case roster',
  },
}

export function rosterForCaseId(caseId) {
  const id = String(caseId || '').trim().toLowerCase()
  // A Quantaray id is either the aggregate form (quantaray-<n> or quantaray-<slug>) or one of
  // the assembled slugs (q06-..., q14-...). Anything else falls back to the main roster.
  const quantaray = id.startsWith('quantaray-') || /^q\d{2}-/.test(id) || QUANTARAY_PREFIXES.some(p => id.startsWith(p) && /^q\d{2}/.test(id))
  return quantaray ? ROSTERS.quantaray : ROSTERS.builtIn
}

export function notFoundPayload(caseId) {
  const roster = rosterForCaseId(caseId)
  return {
    error: 'not-found',
    caseId: String(caseId || ''),
    message: `No case with the id "${caseId}".`,
    roster,
  }
}

