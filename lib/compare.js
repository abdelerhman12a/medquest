// Route comparison: the learner's own path through a case next to the authored correct path.
//
// Everything here comes from data the app already has: the authored case (stages, options,
// rationales) and the session the engine keeps for that run. Nothing is memorised in the UI,
// so a session answered in another tab, a reloaded run, or a session saved by an older build
// still produces a comparison instead of an empty screen.
//
// The rules that keep it honest:
//   - the route taken on a phase is the option that actually closed it (the correct one, since
//     a wrong pick never advances the case); earlier wrong picks on that phase are the
//     learner's detours and are listed as such, never hidden and never counted as the route
//   - a phase with no recorded pick says "not recorded" instead of inventing a choice
//   - the correct answer is always the authored correct option
//   - the difference is one line taken from the authored rationale, cut at a sentence end
//
// The authored stage label travels with the case, so this module stays dependency-free and
// can be imported by the client component as well as the API route.
const PHASE_FALLBACK = {
  assessment: 'Stage 1 - Patient Assessment',
  investigations: 'Stage 2 - Investigations',
  diagnosis: 'Stage 3 - Diagnosis',
  treatment: 'Stage 4 - Treatment & Disposition',
}

const DIFF_CHARS = 160

// First sentence of an authored rationale, on one line, capped so the comparison stays scannable.
export function oneLine(text, max = DIFF_CHARS) {
  const clean = String(text == null ? '' : text).replace(/\s+/g, ' ').trim()
  if (!clean) return ''
  const stop = clean.search(/[.!?](\s|$)/)
  const first = stop === -1 ? clean : clean.slice(0, stop)
  if (first.length <= max) return first
  const cut = first.slice(0, max)
  const space = cut.lastIndexOf(' ')
  return (space > 40 ? cut.slice(0, space) : cut).trim() + '...'
}

function asArray(v) { return Array.isArray(v) ? v : [] }
function textOf(v) { return v == null ? '' : String(v) }

// Every decision the learner made, grouped by phase, in the order they made it.
// New sessions carry `picks`; an older session only carries `explored` (wrong paths only), so
// those are read as a fallback and can only ever describe detours.
function picksByPhase(session, stages) {
  const perPhase = new Map()
  stages.forEach((st, i) => perPhase.set(i, []))
  for (const p of asArray(session?.picks)) {
    if (!p || typeof p !== 'object') continue
    const i = Number.isInteger(p.index) ? p.index : stages.findIndex(st => st && st.id === p.stage)
    if (!Number.isInteger(i) || i < 0 || i >= stages.length) continue
    if (!p.optionId) continue
    const list = perPhase.get(i)
    // the same option re-picked is the same decision, not a second one
    if (!list.some(x => x.optionId === p.optionId)) list.push({ optionId: textOf(p.optionId), correct: !!p.correct })
  }
  if (!asArray(session?.picks).length) {
    for (const key of asArray(session?.explored)) {
      if (typeof key !== 'string') continue
      const cut = key.indexOf(':')
      if (cut < 1) continue
      const stageId = key.slice(0, cut)
      const optionId = key.slice(cut + 1)
      const i = stages.findIndex(st => st && st.id === stageId)
      if (i === -1 || !optionId) continue
      const list = perPhase.get(i)
      if (!list.some(x => x.optionId === optionId)) list.push({ optionId, correct: false })
    }
  }
  return perPhase
}

/**
 * buildComparison(caseData, session) -> {
 *   caseId, phases: [...], total, matched, detoured, complete, divergedAt
 * }
 * One row per authored phase, in phase order. Safe on partial input: a missing case, a
 * missing session, a missing stage or an option id that no longer exists each degrade to a
 * row that says what is unknown instead of throwing.
 */
export function buildComparison(caseData, session) {
  const stages = asArray(caseData?.stages)
  const picks = picksByPhase(session, stages)

  const phases = stages.map((stage, i) => {
    const options = asArray(stage?.options)
    const correctOpt = options.find(o => o && o.correct) || null
    const correctId = correctOpt ? textOf(correctOpt.id) : ''
    const list = asArray(picks.get(i))

    const isCorrectPick = p => (correctId ? p.optionId === correctId : p.correct === true)
    const routePick = list.find(isCorrectPick) || null
    // With no correct pick recorded (an unfinished run), the earliest pick is all we know.
    const committed = routePick || list[0] || null
    const detours = list.filter(p => p !== committed && !isCorrectPick(p))

    const committedOpt = committed ? options.find(o => o && textOf(o.id) === committed.optionId) || null : null
    const chosen = committed
      ? {
        id: committed.optionId,
        text: committedOpt ? textOf(committedOpt.text) : 'option no longer in this case',
        correct: !!(committedOpt ? committedOpt.correct : committed.correct),
      }
      : null

    const explored = detours.map(p => {
      const o = options.find(x => x && textOf(x.id) === p.optionId)
      return o ? textOf(o.text) : 'an option no longer in this case'
    })

    const matched = !!chosen && chosen.correct === true
    const firstTry = list.length > 0 && isCorrectPick(list[0])
    const correctReason = correctOpt ? oneLine(correctOpt.feedback) : ''
    const correctText = correctOpt ? textOf(correctOpt.text) : ''

    let difference
    if (!correctOpt) difference = 'the correct answer is missing from this case'
    else if (!chosen) difference = `no answer recorded for this phase; the correct route: ${correctReason || correctText}`
    else if (!matched && explored.length) difference = `you tried ${explored.length === 1 ? 'another path' : `${explored.length} other paths`} first; the correct route: ${correctReason || correctText}`
    else if (!matched) difference = `what the correct route adds: ${correctReason || correctText}`
    else if (!firstTry) difference = `same call as the correct route, reached after a detour: ${correctReason || correctText}`
    else difference = `same call as the correct route: ${correctReason || correctText}`

    return {
      n: i + 1,
      id: textOf(stage?.id),
      label: textOf(stage?.label) || PHASE_FALLBACK[stage?.id] || `Phase ${i + 1}`,
      prompt: textOf(stage?.prompt),
      chosen,
      correct: correctOpt ? { id: correctId, text: correctText, reason: correctReason } : null,
      explored,
      matched,
      firstTry,
      recorded: !!chosen,
      difference,
    }
  })

  const matched = phases.filter(p => p.firstTry).length
  const detoured = phases.filter(p => p.recorded && !p.firstTry).length
  const firstMiss = phases.findIndex(p => !p.firstTry)
  return {
    caseId: textOf(caseData?.id),
    phases,
    total: phases.length,
    matched,
    detoured,
    complete: phases.length > 0 && matched === phases.length,
    divergedAt: firstMiss === -1 ? null : firstMiss + 1,
  }
}

