// Server-side game engine: evaluation, vitals, scoring. No client trust.

import { orderOptions } from './optionOrder.js'

export const STAGES = ['assessment', 'investigations', 'diagnosis', 'treatment']

export const STAGE_LABELS = {
  assessment: 'Stage 1 - Patient Assessment',
  investigations: 'Stage 2 - Investigations',
  diagnosis: 'Stage 3 - Diagnosis',
  treatment: 'Stage 4 - Treatment & Disposition',
}

// Wrong choices are exploration, not punishment: there are no lives, no hearts and no
// game-over state. A wrong pick teaches its consequence and leaves the learner on the
// exact same decision point with every earned observation and stage kept.
const BASE_XP = 100
const WRONG_PENALTY = 25

export function clampVital(v, min, max) { return Math.min(max, Math.max(min, v)) }

export function vitalStatus(key, value) {
  switch (key) {
    case 'hr':
      if (value > 100) return { label: 'TACHYCARDIA', level: 'bad' }
      if (value < 60) return { label: 'BRADYCARDIA', level: 'warn' }
      return { label: 'NORMAL', level: 'ok' }
    case 'rr':
      if (value > 22) return { label: 'TACHYPNEA', level: 'bad' }
      if (value < 10) return { label: 'BRADYPNEA', level: 'warn' }
      return { label: 'NORMAL', level: 'ok' }
    case 'temp':
      if (value >= 38.3) return { label: 'PYREXIA', level: 'bad' }
      if (value >= 37.6) return { label: 'FEBRILE', level: 'warn' }
      if (value < 36) return { label: 'HYPOTHERMIA', level: 'bad' }
      return { label: 'NORMAL', level: 'ok' }
    case 'spo2':
      if (value < 90) return { label: 'SEVERE HYPOXIA', level: 'bad' }
      if (value < 94) return { label: 'HYPOXIA', level: 'warn' }
      return { label: 'NORMAL', level: 'ok' }
    default: return { label: '', level: 'ok' }
  }
}

// Start a case session. Pure data - persistence stays on the client (localStorage).
// `explored` records every wrong path already walked, keyed by stage, so returning to a
// decision point after exploring shows what was tried instead of forgetting it.
export function startSession(caseData) {
  return {
    caseId: caseData.id,
    stageIndex: 0,
    xp: 0,
    streak: 0,
    attemptsThisStage: 0,
    explorations: 0,
    vitals: { ...caseData.vitalsInitial },
    state: 'playing', // playing | won - there is no losing state
    stageResults: [],
    explored: [],
    // Every decision in the order it was taken, so the end-of-case comparison knows which
    // option the learner actually committed to on each phase (first pick) and which ones
    // were exploration. Older sessions have no `picks`; see lib/compare.js for the fallback.
    picks: [],
  }
}

export function currentStage(caseData, session) {
  return caseData.stages[session.stageIndex] || null
}

// Evaluate an answer. Returns {correct, feedback, session, stageDone, caseDone}
// A wrong answer never ends the case: it returns the consequence and the teaching line,
// with the session still on the same stage, same index and same earned results.
export function answer(caseData, session, optionId) {
  const stage = currentStage(caseData, session)
  // Legacy sessions saved before hearts were removed may carry state 'lost'. They are
  // read as 'playing': nothing the learner did can keep them out of their own case.
  const legacyLost = session.state && session.state !== 'playing' && session.state !== 'won'
  const live = legacyLost ? { ...session, state: 'playing', stageIndex: session.stageIndex || 0 } : session
  if (!stage || live.state !== 'playing') return { error: 'no-active-stage' }
  const opt = stage.options.find(o => o.id === optionId)
  if (!opt) return { error: 'unknown-option' }

  const s = {
    ...live,
    state: 'playing',
    vitals: { ...live.vitals },
    stageResults: [...live.stageResults],
    explored: [...(live.explored || [])],
    picks: [...(live.picks || [])],
  }
  s.explorations = s.explorations || 0
  // Drop any lives/hearts counters carried over from a session saved by an older build.
  delete s.hearts
  delete s.lives
  const correct = !!opt.correct

  if (correct) {
    const gained = Math.max(BASE_XP - WRONG_PENALTY * s.attemptsThisStage, 25)
    s.xp += gained + s.streak * 10
    s.streak += 1
    s.attemptsThisStage = 0
    // A correct decision does NOT move the vitals. Only delivering definitive treatment
    // (the final stage of the case) improves them - see the `lastStage` branch below.
    // FIX(a): the old code nudged every vital 50% toward vitalsRecovered on any correct
    // answer, so an assessment-stage answer visibly "cured" the patient before treatment.
    s.stageResults.push({ stage: stage.id, ok: true })
    s.picks.push({ stage: stage.id, index: s.stageIndex, optionId, correct: true })
    const lastStage = s.stageIndex >= caseData.stages.length - 1
    if (lastStage) {
      s.state = 'won'
      s.vitals = { ...caseData.vitalsRecovered }
    } else {
      s.stageIndex += 1
    }
    return { correct: true, session: s, stageDone: true, caseDone: lastStage, feedback: opt.feedback, explain: stage.explain || null, reveal: stage.id === 'diagnosis' ? { organism: caseData.organism, family: caseData.family } : undefined, consequence: stage.consequence3d?.[optionId] || null }
  }

  // ---- Exploration branch: no hearts, no vitals damage, no lost case. ----
  // The patient's recorded observations are untouched because exploring a hypothetical
  // path is not the same as doing it: nothing was ordered, given or withheld.
  s.streak = 0
  s.attemptsThisStage += 1
  s.explorations += 1
  const key = `${stage.id}:${optionId}`
  if (!s.explored.includes(key)) s.explored.push(key)
  s.picks.push({ stage: stage.id, index: s.stageIndex, optionId, correct: false })
  return {
    correct: false,
    session: s,
    stageDone: false,
    caseDone: false,
    // Everything the learner needs to return to this exact decision point.
    resume: { stageId: stage.id, stageIndex: s.stageIndex, exploredOption: optionId, attemptsThisStage: s.attemptsThisStage },
    feedback: opt.feedback,
    // The consequence is spoken in narrative terms only; stage.explain (the mechanism
    // that usually names the answer) stays server-side until the correct choice is made.
    consequence: stage.consequence3d?.[optionId] || null,
    consequenceNote: caseData.deterioratesOnError
      ? 'In a real patient this delay would cost time you may not have. Nothing has been done here, so the case, the stage and every finding stay exactly where they were.'
      : 'Nothing has been done to this patient, so the case, the stage and every finding stay exactly where they were.',
  }
}

// The ceiling a single run can reach: BASE_XP for every stage, plus the streak bonus. The
// streak counts correct answers already banked, so stage 1 (index 0) gets no bonus and each
// following stage gets 10 more. The roster uses this to print best XP as "earned / possible"
// instead of a bare number the learner cannot size up.
export function perfectXp(caseData) {
  return (caseData.stages || []).reduce((sum, _stage, i) => sum + BASE_XP + i * 10, 0)
}

// Public (answer-safe) projection of a case for the client.
// FIX(shuffle): the authored data lists the correct option first, so options are re-ordered
// here with a seeded shuffle keyed on case id + phase number (lib/optionOrder.js). Same case
// and phase always produce the same order; the correct answer is no longer always option A.
export function publicCase(c) {
  return {
    id: c.id, section: c.section, sectionId: c.sectionId, title: c.title,
    vignette: c.vignette, source: c.source, contentStatus: c.contentStatus,
    deterioratesOnError: !!c.deterioratesOnError,
    presentation: c.presentation || null,
    vitalsInitial: c.vitalsInitial,
    stages: c.stages.map((st, i) => ({
      id: st.id, label: STAGE_LABELS[st.id], prompt: st.prompt,
      hotspot: st.hotspot,
      options: orderOptions(c.id, i, st.options).map(o => ({ id: o.id, text: o.text })),
    })),
  }
}

