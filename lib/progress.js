'use client'
// Browser-local progress. Clearly labeled in UI: saved on this browser only.
export const PROGRESS_KEY = 'medsim-progress-v1'
const KEY = PROGRESS_KEY

// The v1 shape (xp, completed, best) is kept as-is so a record saved by the old build still
// loads; the extra fields are filled in from the next run onwards.
function empty() {
  return { xp: 0, completed: {}, best: {}, last: {}, runs: {}, improvement: {} }
}

function normalise(raw) {
  const p = raw && typeof raw === 'object' ? raw : {}
  const obj = (v) => (v && typeof v === 'object' ? v : {})
  return {
    xp: Number(p.xp) || 0,
    completed: obj(p.completed),
    best: obj(p.best),
    last: obj(p.last),
    runs: obj(p.runs),
    improvement: obj(p.improvement),
  }
}

export function loadProgress() {
  try { return normalise(JSON.parse(localStorage.getItem(KEY))) }
  catch { return empty() }
}

// Records a finished run. `improvement` is how far this run beat the learner's own previous
// best on the same case (0 when it did not beat it), which is the number the roster card shows
// so a replay that scores better is visible without opening the case again.
export function saveResult(caseId, session) {
  const p = loadProgress()
  if (session && session.state === 'won') {
    const previousBest = Number(p.best[caseId]) || 0
    const xp = Number(session.xp) || 0
    p.completed[caseId] = true
    p.best[caseId] = Math.max(previousBest, xp)
    p.last[caseId] = xp
    p.runs[caseId] = (Number(p.runs[caseId]) || 0) + 1
    p.improvement[caseId] = Math.max(0, xp - previousBest)
    p.xp = Object.values(p.best).reduce((a, b) => a + (Number(b) || 0), 0)
  }
  try { localStorage.setItem(KEY, JSON.stringify(p)) } catch {}
  return p
}

// The Reset progress control. It clears exactly one key - this app's progress record - and
// nothing else the browser keeps for this site. Returns the empty record so the caller can
// render the cleared roster without a reload.
export function resetProgress() {
  try { localStorage.removeItem(KEY) } catch {}
  return empty()
}

