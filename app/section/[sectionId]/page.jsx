'use client'
import { useEffect, useState, use } from 'react'
import { loadProgress } from '../../../lib/progress'

export default function SectionPage({ params }) {
  const { sectionId } = use(params)
  const [data, setData] = useState(null)
  const [progress, setProgress] = useState({ completed: {}, best: {} })
  useEffect(() => {
    fetch('/api/cases').then(r => r.json()).then(setData)
    setProgress(loadProgress())
  }, [])
  if (!data) return <div className="page"><p className="small">Loading...</p></div>
  const section = data.sections.find(s => s.id === sectionId)
  const cases = data.cases.filter(c => c.sectionId === sectionId)
  return (
    <div className="page">
      <div className="topbar">
        <a className="brand" href="/"><span className="pulse">🫀</span> MedSim Quest</a>
        <span className="tag">Case Roster</span>
      </div>
      <div className="hero">
        <h1>{section?.title || 'Section'}</h1>
        <p>{section?.subtitle}</p>
      </div>
      <div className="casegrid">
        {cases.map((c, i) => {
          const won = progress.completed?.[c.id]
          const pending = c.contentStatus === 'pending'
          const inner = (
            <>
              <div className="row spread">
                <span className="pill">{c.family}</span>
                {won ? <span className="pill good">Won • {progress.best?.[c.id] || 0} XP</span> : pending ? <span className="pill locked">Soon</span> : <span className="pill warn">Open</span>}
              </div>
              <h3 style={{ marginTop: 10 }}>Case {i + 1}: {c.title}</h3>
              <p className="vignette">{c.vignette.slice(0, 150)}...</p>
              <span className="small">{c.organism}</span>
            </>
          )
          return pending
            ? <div key={c.id} className="card" style={{ opacity: .55 }}>{inner}</div>
            : <a key={c.id} href={`/case/${c.id}`} className="card clickable">{inner}</a>
        })}
      </div>
    </div>
  )
}
