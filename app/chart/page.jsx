'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import './chart.css'

export default function BedBoard() {
  const [bays, setBays] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    let alive = true
    fetch('/api/chart')
      .then(r => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then(data => alive && setBays(data.bays))
      .catch(e => alive && setError(e.message))
    return () => { alive = false }
  }, [])

  return (
    <main className="page chartpage">
      <div className="topbar">
        <Link href="/" className="brand">
          <span className="pulse">✚</span> MedSim Quest
        </Link>
        <span className="tag">charts</span>
        <span className="spacer" />
        <Link href="/" className="pill">switch to the classic game view</Link>
      </div>

      <div className="hero">
        <h1>On the ward</h1>
        <p>
          Pick a bed and read the chart: vitals, exam findings, labs and the order pad. Nothing here
          tells you the diagnosis. You order, the patient responds, and the note at the end names the
          organism and the textbook pages behind the case.
        </p>
      </div>

      {error && <p className="empty">Could not load the ward list ({error}).</p>}
      {!bays && !error && <p className="empty">Reading the ward list…</p>}

      <div className="bedbar">
        {(bays || []).map(bay => (
          <Link key={bay.chartId} href={`/chart/${bay.chartId}`} className="bed">
            <div className="top">
              <span className="bedno">{bay.bed}</span>
              <span className={`pill ${bay.contentStatus === 'draft' ? 'warn' : 'good'}`}>
                {bay.contentStatus === 'draft' ? 'unfinished content' : `sourced: ${bay.contentStatus}`}
              </span>
            </div>
            <h3>{bay.title}</h3>
            <p className="pt">
              {bay.patient.name} · {bay.patient.ageYears} y · {bay.patient.sex}
            </p>
            <p>{bay.vignette}</p>
          </Link>
        ))}
      </div>
    </main>
  )
}

