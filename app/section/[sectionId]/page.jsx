'use client'
import { useEffect, useState, use } from 'react'
import { loadProgress, resetProgress, PROGRESS_KEY } from '../../../lib/progress'
import { ageBandBadge } from '../../../lib/vitalStatus'

// Everything a roster card prints is searchable here, so "preschool", "typhoid" or "scenario 12"
// finds the card the learner is looking at without guessing the exact title.
function searchText(c, index) {
  const badge = ageBandBadge(c)
  return [
    c.title, c.family, c.vignette, c.organism || '', c.section || '',
    `case ${index + 1}`,
    Number.isFinite(c.scenario) ? `scenario ${c.scenario}` : '',
    badge.label, badge.short,
    Number.isFinite(c.ageYears) ? `${c.ageYears} year` : '',
  ].join(' ').toLowerCase()
}

export default function SectionPage({ params }) {
  const { sectionId } = use(params)
  const [data, setData] = useState(null)
  const [query, setQuery] = useState('')
  const [progress, setProgress] = useState({ xp: 0, completed: {}, best: {}, improvement: {} })
  // Reset is two-step on purpose: the first press only arms the control and the destructive step
  // is a second explicit press that can still be backed out of.
  const [resetArmed, setResetArmed] = useState(false)

  useEffect(() => {
    fetch('/api/cases').then(r => r.json()).then(setData)
    // Progress lives in this browser's localStorage: re-read on mount (coming back from a case is
    // a fresh mount) and whenever another tab writes it.
    const read = () => setProgress(loadProgress())
    read()
    const onStorage = (e) => { if (!e.key || e.key === PROGRESS_KEY) read() }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  if (!data) return <div className="page"><p className="small">Loading roster...</p></div>

  const section = data.sections.find(s => s.id === sectionId)
  const cases = data.cases.filter(c => c.sectionId === sectionId)
  const q = query.trim().toLowerCase()
  const visible = cases
    .map((c, index) => ({ c, index, hay: searchText(c, index) }))
    .filter(({ hay }) => !q || hay.includes(q))

  return (
    <div className="page">
      <div className="topbar">
        <a className="brand" href="/"><span className="pulse">🫀</span> MedSim Quest</a>
        <a className="auditlink small" href="/audit">audit</a>
      </div>
      <div className="hero">
        <p className="small"><a href="/" className="auditlink">← all sections</a></p>
        <h1>{section ? section.title : 'Cases'}</h1>
        {section?.subtitle ? <p>{section.subtitle}</p> : null}
      </div>
      <div className="roster-search" role="search">
        <label htmlFor="roster-search" className="small">Search this roster</label>
        <input
          id="roster-search"
          className="searchinput"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Title, organism, age band, scenario..."
          autoComplete="off"
        />
        {q ? <button type="button" className="pill" onClick={() => setQuery('')}>clear</button> : null}
      </div>
      <p className="small" role="status" style={{ margin: '4px 0 12px' }}>
        {q
          ? (visible.length ? `${visible.length} of ${cases.length} cases match "${query.trim()}"` : `No case in this roster matches "${query.trim()}"`)
          : `${cases.length} cases in this section`}
      </p>
      <div className="grid cols2">
        {visible.map(({ c, index }) => {
          const badge = ageBandBadge(c)
          const best = progress.best?.[c.id] || 0
          const gain = progress.improvement?.[c.id] || 0
          return (
            <a key={c.id} href={`/case/${c.id}`} className="card clickable">
              <div className="row spread">
                <h2>{c.title}</h2>
                <span className={`pill ageband ${badge.key}`}>{badge.label}</span>
              </div>
              <p className="sub">{c.vignette}</p>
              <div className="row" style={{ gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
                <span className="pill scenario">
                  Case {index + 1}
                  {Number.isFinite(c.scenario) ? ` · Scenario ${c.scenario}` : ''}
                  {Number.isFinite(c.scenarioPage) ? ` · p.${c.scenarioPage}` : ''}
                </span>
                {c.contentStatus === 'pending' ? <span className="pill locked">pending content</span> : null}
                {progress.completed?.[c.id] ? <span className="pill good">won · {best} xp</span> : null}
                {gain > 0 ? <span className="pill good">+{gain} better than last</span> : null}
              </div>
            </a>
          )
        })}
      </div>
      <div className="row" style={{ gap: 10, marginTop: 22, alignItems: 'center' }}>
        {resetArmed ? (
          <>
            <button
              type="button"
              className="pill"
              onClick={() => { resetProgress(); setProgress(loadProgress()); setResetArmed(false) }}
            >
              yes, clear progress for this browser
            </button>
            <button type="button" className="pill" onClick={() => setResetArmed(false)}>cancel</button>
          </>
        ) : (
          <button type="button" className="pill" onClick={() => setResetArmed(true)}>reset progress</button>
        )}
        <span className="small">Progress is saved in this browser only.</span>
      </div>
      <p className="footer-note">Educational simulation, synthetic patients only. Not for clinical care.</p>
    </div>
  )
}

