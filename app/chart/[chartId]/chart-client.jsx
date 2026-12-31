'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import FullCodeModel, { ANIM_LIBRARY, BAY_SCENES, PATIENT_MODELS } from '../../../components/FullCodeModel'
import SceneErrorBoundary from '../../../components/SceneErrorBoundary'
import { formatAssetLine } from '../../../lib/modelStatus'
import '../bedside.css'

// The same vitals the engine just wrote, folded into one 0..1 bedside signal, so a wrong
// treatment shows up on the patient (flush, sweat, alarm screen) and not only in the note.
function patientDistress(open) {
  const v = open?.state?.vitals
  if (!v) return 0
  const parts = [
    (v.hr - 96) / 34,
    (v.rr - 19) / 12,
    (v.temp - 37.6) / 2.4,
    (96 - v.spo2) / 6,
    (100 - v.bpSys) / 22,
  ]
  const raw = Math.max(...parts)
  return Math.max(0, Math.min(1, (raw - 0.3) / 0.6))
}

const VERB_COPY = {
  order: 'order',
  assess: 'assess',
  monitor: 'monitor',
}

function Vitals({ rows }) {
  if (!rows?.length) return <p className="empty">No vitals recorded.</p>
  return rows.map(v => (
    <div key={v.key} className={`vrow ${v.level}`}>
      <span className="k">{v.label}</span>
      <span className="v">{v.value}</span>
      <span className="u">{v.unit}</span>
      {v.level !== 'normal' && <span className="band">{v.level === 'abnormal' ? 'out of range' : 'borderline'}</span>}
    </div>
  ))
}

function Labs({ rows }) {
  if (!rows?.length) return <p className="empty">No labs back yet.</p>
  return rows.map(l => (
    <div key={l.key} className={`vrow ${l.level}`}>
      <span className="k">{l.label}</span>
      <span className="v">{l.value}</span>
      <span className="u">
        {l.unit} · ref {l.ref}
      </span>
    </div>
  ))
}

export default function ChartClient({ chartId }) {
  const [open, setOpen] = useState(null)
  const [note, setNote] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [view, setView] = useState('patient')
  const [loaded, setLoaded] = useState(null)

  useEffect(() => {
    let alive = true
    setOpen(null)
    setNote(null)
    setError(null)
    fetch(`/api/chart/${chartId}`)
      .then(r => (r.ok ? r.json() : Promise.reject(new Error(r.status === 404 ? 'no such bed' : `HTTP ${r.status}`))))
      .then(d => {
        if (!alive) return
        setOpen(d.open)
        // A closed chart carries its own debrief, so reloading keeps the reveal.
        if (d.open?.outcome) setNote({ accepted: true, note: null, outcome: d.open.outcome })
      })
      .catch(e => alive && setError(e.message))
    return () => { alive = false }
  }, [chartId])

  const send = useCallback(
    async payload => {
      setBusy(true)
      setError(null)
      try {
        const res = await fetch(`/api/chart/${chartId}`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(payload),
        })
        const data = await res.json()
        if (payload.action === 'rewind') {
          if (!res.ok) throw new Error(data.error || 'rewind refused')
          setOpen(data.open)
          setNote(null)
        } else {
          if (!res.ok && !data.result) throw new Error(data.error || 'order refused')
          setOpen(data.result.open)
          setNote(data.result)
        }
      } catch (e) {
        setError(e.message)
      } finally {
        setBusy(false)
      }
    },
    [chartId],
  )

  if (error && !open) {
    return (
      <main className="page chartpage">
        <div className="topbar">
          <Link href="/chart" className="pill">← ward</Link>
        </div>
        <p className="empty">That bed is empty ({error}).</p>
      </main>
    )
  }

  if (!open) {
    return (
      <main className="page chartpage">
        <div className="topbar">
          <Link href="/chart" className="pill">← ward</Link>
        </div>
        <p className="empty">Pulling the chart…</p>
      </main>
    )
  }

  const { case: c, phase, state, vitals, labs, findings, timeline, done } = open
  const checkpoints = state.snapshots || []
  // The asset pack ships two full patient bodies (Elliot, Claire). Match the
  // chart's patient sex, and scale the body down for pediatric cases: the pack
  // has no child body mesh, only child equipment.
  const ageYears = c.patient.ageYears ?? 0
  const patientKind = (c.patient.sex || 'male') === 'female' ? 'female' : 'male'
  const patientHeight = ageYears < 1 ? 0.75 : ageYears < 5 ? 1.05 : ageYears < 9 ? 1.28 : ageYears < 13 ? 1.5 : 1.75

  return (
    <main className="page chartpage">
      <div className="topbar">
        <Link href="/chart" className="pill">← ward</Link>
        <Link href="/" className="brand" style={{ fontSize: 15 }}>
          <span className="pulse">✚</span> MedSim Quest
        </Link>
        <span className="tag">chart {c.chartId}</span>
      </div>

      <div className="banner">
        <span className="who">{c.patient.name}</span>
        <span className="meta">
          {c.patient.ageYears} y · {c.patient.sex}
          {c.patient.weightKg ? ` · ${c.patient.weightKg} kg` : ''}
        </span>
        {c.patient.allergies && <span className="allergy">allergies: {c.patient.allergies}</span>}
        <span className="meta">{c.title}</span>
        <span className="tick">
          {done ? 'closed' : `step ${state.phaseIndex + 1} / ${c.phaseCount}`} · t{state.tick}
        </span>
      </div>

      <p className="vignette">{c.vignette}</p>

      <section className="bedside" aria-label="Bedside 3D view">
        <div className="bedside-head">
          <h4>Bedside</h4>
          <div className="bedside-tabs">
            <button
              className={`pill ${view === 'patient' ? 'good' : ''}`}
              onClick={() => setView('patient')}
              aria-pressed={view === 'patient'}
            >
              patient model
            </button>
            <button
              className={`pill ${view === 'bay' ? 'good' : ''}`}
              onClick={() => setView('bay')}
              aria-pressed={view === 'bay'}
            >
              ward bay
            </button>
          </div>
          <span className="spacer" />
          <span className="asset-tag">
            {view === 'bay'
              ? `${BAY_SCENES['low-acuity'].label} · full bay`
              : `${BAY_SCENES['low-acuity'].label} bay + ${(PATIENT_MODELS[patientKind] || PATIENT_MODELS.male).label} in bed`}
          </span>
        </div>

        <div className="bedside-canvas">
          <SceneErrorBoundary
            resetKey={`${chartId}-${view}`}
            fallback={<p className="empty">The 3D model could not start on this device.</p>}
          >
            <FullCodeModel
            distress={patientDistress(open)}
              patient={patientKind}
              heightM={patientHeight}
              mode={view}
              onStatus={info => setLoaded(prev => ({ ...(prev || {}), [view]: info }))}
            />
          </SceneErrorBoundary>
        </div>

        <div className="bedside-foot">
          <span>
            {formatAssetLine(loaded?.[view])}
          </span>
          <span className="src">drag to orbit · scroll to zoom · original glTF from the Full Code asset pack</span>
        </div>
      </section>

      <div className="chartgrid">
        <div>
          <div className="pane">
            <h4>Vitals</h4>
            <Vitals rows={vitals} />
          </div>
          <div className="pane">
            <h4>Labs</h4>
            <Labs rows={labs} />
          </div>
          <div className="pane">
            <h4>Examination</h4>
            {findings?.length ? findings.map((f, i) => <p key={i} className="finding">{f}</p>) : <p className="empty">Nothing documented yet.</p>}
          </div>
          <div className="pane">
            <h4>Chart notes</h4>
            {timeline?.length ? (
              <div className="tl">
                {timeline.map(e => (
                  <div key={e.seq} className={`e k-${e.kind}`}>
                    <span className="t">t{e.tick}</span>
                    <span className="x">{e.text}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="empty">No orders written yet.</p>
            )}
          </div>
        </div>

        <div>
          <div className="pane pad">
            <h4>{done ? 'Case closed' : phase?.kind === 'prediction' ? 'Assessment' : 'Orders'}</h4>
            {!done && phase && (
              <>
                <h5>{phase.prompt}</h5>
                <div className="opts">
                  {phase.options.map(o => (
                    <button
                      key={o.id}
                      className="obtn"
                      disabled={busy}
                      onClick={() => send({ state, optionId: o.id })}
                    >
                      <span className="verb">{VERB_COPY[o.action] || o.action}</span>
                      <span>{o.label}</span>
                    </button>
                  ))}
                </div>
              </>
            )}
            {done && <p className="empty">No further orders on this chart.</p>}

            {note && note.accepted && (
              <div className={`note ${note.accepted ? '' : 'bad'}`}>
                <p>{note.note}</p>
                {note.matchesTeaching && <p className="teach">this is the taught next step</p>}
                {note.eventsFired?.length > 0 && <p className="ev">new events: {note.eventsFired.join(', ')}</p>}
                {note.claims?.length > 0 && (
                  <div>
                    {note.claims.map(cl => (
                      <div key={cl.id} className="claim">
                        <p className="txt">{cl.text}</p>
                        <div className="tagline">
                          <span>{cl.type}</span>
                          <span>{cl.confidence}</span>
                          {cl.reviewRequired && <span>needs review</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {note && !note.accepted && (
              <div className="note bad">
                <p>{note.note}</p>
                {note.invalidReason && <p className="ev">{note.invalidReason}</p>}
              </div>
            )}
          </div>

          {note?.outcome && (
            <div className="outcome">
              <h3>{note.outcome.bandId.replace(/-/g, ' ')}</h3>
              <p className="org">{note.outcome.organism}</p>
              <p>{note.outcome.narrative}</p>
              <p className="src" style={{ marginTop: 10 }}>{note.outcome.summary}</p>
              {note.outcome.sourceRefs?.length > 0 && (
                <p className="src">source: {note.outcome.sourceRefs.join(' · ')}</p>
              )}
            </div>
          )}

          {error && open && <p className="empty">{error}</p>}

          {checkpoints.length > 0 && (
            <div className="pane" style={{ marginTop: 14 }}>
              <h4>Checkpoints</h4>
              <div className="row" style={{ gap: 8 }}>
                {checkpoints.map((snap, i) => (
                  <button
                    key={i}
                    className="pill"
                    disabled={busy}
                    onClick={() => send({ state, action: 'rewind', snapshotIndex: i })}
                    title={snap.label}
                  >
                    {i + 1}. {snap.label} (t{snap.tick})
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="chartfoot">
        <span className="srcnote">
          Synthetic teaching case. Charts read from the same Stage 2 engine as the classic view; no real
          patient data anywhere in this app.
        </span>
      </div>
    </main>
  )
}
