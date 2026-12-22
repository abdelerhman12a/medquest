'use client'
import { useEffect, useState } from 'react'
import { loadProgress } from '../lib/progress'
import { BUILD_LABEL } from '../lib/buildInfo'

export default function Home() {
  const [data, setData] = useState(null)
  const [progress, setProgress] = useState({ xp: 0, completed: {} })
  useEffect(() => {
    fetch('/api/cases').then(r => r.json()).then(setData)
    setProgress(loadProgress())
  }, [])
  const cases = data?.cases || []
  const sections = data?.sections || []
  const done = Object.keys(progress.completed || {}).length

  return (
    <div className="page">
      <div className="topbar">
        <span className="brand"><span className="pulse">🫀</span> MedSim Quest</span>
        <span className="tag">3D Clinical Simulation</span>
      </div>
      <div className="hero">
        <h1>Microbiology Clinical Simulator</h1>
        <p>Step into a 3D exam room, work up synthetic patients through assessment, investigations, diagnosis and treatment - and keep them alive. Built for 3rd-year medical microbiology revision.</p>
      </div>
      <div className="row" style={{ gap: 22, margin: '16px 0 24px' }}>
        <div className="stat"><div className="v xp">{progress.xp || 0}</div><div className="l">Total XP</div></div>
        <div className="stat"><div className="v">{done}</div><div className="l">Cases won</div></div>
        <div className="stat"><div className="v">{cases.length}</div><div className="l">Cases</div></div>
      </div>
      <div className="grid cols2">
        {sections.map(s => {
          const inSection = cases.filter(c => c.sectionId === s.id)
          const playable = inSection.filter(c => c.contentStatus !== 'pending').length
          const wonHere = inSection.filter(c => progress.completed?.[c.id]).length
          return (
            <a key={s.id} href={`/section/${s.id}`} className="card clickable">
              <div className="row spread">
                <h3>{s.title}</h3>
                <span className={`pill ${playable ? 'good' : 'locked'}`}>{playable ? `${playable} playable` : 'pending'}</span>
              </div>
              <p className="sub">{s.subtitle}</p>
              {wonHere ? <p className="small" style={{ marginTop: 8 }}>✓ {wonHere} of {inSection.length} completed</p> : null}
            </a>
          )
        })}
      </div>
      <a href="/case-patients" className="card clickable" style={{ display: 'block', marginBottom: 18 }}>
        <div className="row spread">
          <h3>Patient Visuals Lab</h3>
          <span className="pill locked">preview - not the main game</span>
        </div>
        <p className="sub">The main case routes now use the improved Grab-based patient by default (classic patient still available via ?model=classic). This lab adds case-specific visual studies on the same shared base - illustrative adaptations, not anatomically validated.</p>
      </a>
      <p className="footer-note">Educational simulation, synthetic patients only. Not for clinical care. Case answers follow the cited textbook pages; current clinical guidelines and local protocols may differ. Progress is saved on this browser only. Open-source stack: Next.js, Three.js, React Three Fiber. <span className="buildstamp">{BUILD_LABEL}</span></p>
    </div>
  )
}

