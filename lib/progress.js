'use client'
// Browser-local progress. Clearly labeled in UI: saved on this browser only.
const KEY = 'medsim-progress-v1'

export function loadProgress() {
  try { return JSON.parse(localStorage.getItem(KEY)) || { xp: 0, completed: {}, best: {} } }
  catch { return { xp: 0, completed: {}, best: {} } }
}

export function saveResult(caseId, session) {
  const p = loadProgress()
  if (session.state === 'won') {
    p.completed[caseId] = true
    p.best[caseId] = Math.max(p.best[caseId] || 0, session.xp)
    p.xp = Object.values(p.best).reduce((a, b) => a + b, 0)
  }
  try { localStorage.setItem(KEY, JSON.stringify(p)) } catch {}
  return p
}
