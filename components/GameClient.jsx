'use client'
import { useEffect, useMemo, useState } from 'react'
import dynamic from 'next/dynamic'
import VitalsMonitor from './VitalsMonitor'
import ConsequencePanel from './ConsequencePanel'
import CasePatientFigure from './CasePatientFigure'
import { heightForAgeYears } from '../lib/heightForAge'
import { saveResult, loadProgress } from '../lib/progress'

const ExamRoom = dynamic(() => import('./ExamRoom'), { ssr: false })

const KEYS = ['A', 'B', 'C', 'D']

export default function GameClient({ caseId }) {
  const [data, setData] = useState(null)
  const [session, setSession] = useState(null)
  const [picked, setPicked] = useState(null)   // {optionId, correct, feedback}
  const [busy, setBusy] = useState(false)
  const [finished, setFinished] = useState(null)
  const [roomReady, setRoomReady] = useState(false)
  const [reveal, setReveal] = useState(null)
  const [caption, setCaption] = useState(null)
  const [scene3d, setScene3d] = useState(null)
  // The panel keeps showing the stage the player answered until Continue is pressed;
  // session.stageIndex advances server-side on a correct answer, so the view tracks
  // its own index to keep question, options and feedback in sync.
  const [viewStage, setViewStage] = useState(0)
  const [tried, setTried] = useState([])

  useEffect(() => {
    fetch(`/api/case/${caseId}`).then(r => r.json()).then(d => {
      setData(d); setSession(d.session)
    })
  }, [caseId])

  const stage = useMemo(() => {
    if (!data || !session) return null
    return data.case.stages[Math.min(viewStage, data.case.stages.length - 1)] || null
  }, [data, session, viewStage])

  const condition = useMemo(() => {
    if (!session) return 0.8
    if (session.state === 'won') return 0.05
    return 0.25 + (3 - session.hearts) * 0.22 + (session.attemptsThisStage * 0.08)
  }, [session])

  async function choose(optionId) {
    if (busy || !session || session.state !== 'playing' || tried.includes(optionId)) return
    setBusy(true)
    const res = await fetch(`/api/case/${caseId}/answer`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ session, optionId }),
    }).then(r => r.json())
    setBusy(false)
    if (res.error) { console.error('answer error', res.error); return }
    setPicked({ optionId, correct: res.correct, feedback: res.feedback, explain: res.explain })
    setScene3d(res.consequence || null)
    if (!res.correct) setTried(t => [...t, optionId])
    if (res.reveal) setReveal(res.reveal)
    if (res.summary?.organism) setReveal({ organism: res.summary.organism, family: res.summary.family })
    setSession(res.session)
    if (res.caseDone) {
      setFinished({ state: res.session.state, summary: res.summary })
      saveResult(caseId, res.session)
    }
  }

  function nextStage() { setPicked(null); setCaption(null); setTried([]); setScene3d(null); setViewStage(v => v + 1) }
  function retry() { window.location.reload() }

  if (!data || !session) return <div className="page"><p className="small">Loading case...</p></div>
  const c = data.case
  const isChild = c?.presentation?.build === 'child'
  // The improved patient model is one adult-male mesh; flag every place it stands in
  // for a different body, and every authored finding it cannot render yet.
  const pr = c?.presentation || {}
  const isFemale = c?.id === 'upec-pyelonephritis'
  const unrendered = []
  if (pr.face === 'grin') unrendered.push('fixed drawn-back grin')
  if (pr.face === 'open-mouth-membrane') unrendered.push('grey pharyngeal membrane')
  if (pr.posture === 'guarding-right-flank') unrendered.push('right-flank guarding')
  if (pr.cachexia) unrendered.push('marked weight loss')
  if ((pr.signs || []).some((s) => s.t === 'rose-spots')) unrendered.push('rose spots on the abdomen (covered by clothing on this model)')
  // Motions the Grab pipeline renders as limited illustrations (not clinically accurate gestures)
  const illustrativeMotion = pr.posture === 'arched' ? 'arching spasm' : pr.shivering ? 'shivering' : null

  return (
    <div className="page">
      <div className="topbar">
        <a className="brand" href="/"><span className="pulse">🫀</span> MedSim Quest</a>
        <span className="tag">Interactive</span>
        <span className="pill">{c.section}</span>
      </div>

      <div className="row spread" style={{ marginBottom: 14 }}>
        <div>
          <h1 style={{ fontSize: 22 }}>{c.title}</h1>
          <div className="small">{reveal ? `${reveal.family} • ${reveal.organism}` : 'Organism unknown - reach the diagnosis stage to identify it'}</div>
        </div>
        <div className="row">
          <span className="hearts">{'❤️'.repeat(Math.max(session.hearts, 0))}{'🖤'.repeat(3 - Math.max(session.hearts, 0))}</span>
          <span className="xp">{session.xp} XP</span>
        </div>
      </div>

      <div className="gamelabel">Condition display below is a narrative game element - scoring feedback, not a physiological model</div>
      <VitalsMonitor vitals={session.vitals} statuses={{
        hr: statusOf('hr', session.vitals.hr, isChild), rr: statusOf('rr', session.vitals.rr, isChild), temp: statusOf('temp', session.vitals.temp),
        spo2: statusOf('spo2', session.vitals.spo2, isChild),
      }} hr={session.vitals.hr} bpNeutral={isChild} />
      {isChild ? <div className="gamelabel">Pediatric patient - heart rate, respiratory rate and blood pressure shown as measured values only; this simulator does not apply age-specific interpretation bands.</div> : null}
      {(isChild || isFemale) ? <div className="gamelabel">Patient model note: the improved patient model is a single adult-male mesh used as a visual stand-in for this {isChild ? 'child' : 'female'} patient - it is not an anatomically correct {isChild ? "child's" : "woman's"} body.{isChild && typeof pr.ageYears === 'number' ? ' It is scaled to ' + heightForAgeYears(pr.ageYears).toFixed(2) + ' m, the WHO median height for a ' + pr.ageYears + '-year-old boy; proportions stay adult.' : ''}</div> : null}
      {unrendered.length ? <div className="gamelabel">Not rendered on the new patient model yet: {unrendered.join(', ')} - described in the case text and findings list.</div> : null}
      {illustrativeMotion ? <div className="gamelabel">Motion note: the patient's {illustrativeMotion} motion is a limited illustration, not a clinically accurate gesture.</div> : null}

      <div className="gamewrap" style={{ marginTop: 14 }}>
        <div className="viewportcol">
        <div className="viewport3d">
          <ExamRoom condition={condition}
            caseId={c.id}
            title={c.title}
            source={c.source}
            presentation={c.presentation || null}
            rr={session.vitals?.rr}
            hotspot={session.state === 'playing' ? (stage?.hotspot || null) : null}
            hotspotLabel={stage?.hotspot ? HOTSPOT_LABELS[stage.hotspot] : ''}
            onHotspot={() => setCaption(stage?.hotspot ? captionFor(c, stage.hotspot) : null)}
            consequence={scene3d} />
          <div className="hud">
            <div className="phase"><b>{session.state === 'playing' ? `PHASE ${viewStage + 1}/${data.case.stages.length}` : session.state.toUpperCase()}</b><br />{stage?.label || 'Case complete'}</div>
          </div>
          <div className="hint">Drag to orbit • Scroll to zoom</div>
        </div>
        {session.state === 'playing' && stage?.hotspot && (
          <button type="button" className="focuschip" style={{ fontFamily: 'inherit', textAlign: 'left' }}
            onClick={() => setCaption(captionFor(c, stage.hotspot))}>
            Focus: {HOTSPOT_LABELS[stage.hotspot]} - tap the marker, or press here to inspect
          </button>
        )}
        {caption && (
          <button type="button" className="caption" style={{ fontFamily: 'inherit' }} onClick={() => setCaption(null)}>
            {caption}
          </button>
        )}
        <ConsequencePanel scene={scene3d} />
        <CasePatientFigure presentation={c.presentation || null} title={c.title} source={c.source} />
        </div>

        <div className="stagepanel">
          {session.state === 'playing' && stage && (
            <>
              <h2>{stage.label}</h2>
              {viewStage === 0 && !picked && <p className="vignette">{c.vignette}</p>}
              <p className="prompt">{stage.prompt}</p>
              {stage.options.map((o, i) => {
                let cls = 'opt'
                if (picked && picked.optionId === o.id) cls += picked.correct ? ' correct' : ' wrong'
                return (
                  <button key={o.id} className={cls} disabled={busy || (picked && picked.correct) || tried.includes(o.id)}
                    onClick={() => choose(o.id)}>
                    <span className="key">{KEYS[i]}</span>{o.text}
                  </button>
                )
              })}
              {picked && (
                <div className={`feedback ${picked.correct ? 'good' : 'bad'}`}>
                  <h4>{picked.correct ? 'Correct decision' : (c.deterioratesOnError ? 'Not the best decision - patient deteriorating' : 'Not the best decision - valuable time lost')}</h4>
                  <div>{picked.feedback}</div>
                  {picked.correct && picked.explain && <div className="small" style={{ marginTop: 8 }}>{picked.explain}</div>}
                  {picked.correct && session.state === 'playing' && (
                    <button className="btn" style={{ marginTop: 12 }} onClick={nextStage}>Continue to next stage →</button>
                  )}
                </div>
              )}
            </>
          )}

          {session.state !== 'playing' && finished && (
            <div className="result-banner">
              <h2>{session.state === 'won' ? '🏆 Patient Stabilized' : '💔 Case Failed'}</h2>
              <p className="small">{session.state === 'won' ? `Case complete • ${session.xp} XP earned` : 'The patient deteriorated beyond recovery. Review the case and retry.'}</p>
              {finished.summary?.outcome && <p className="small" style={{ fontStyle: 'italic', marginTop: 8 }}>The outcome below is illustrative narrative written for this case, not a prediction or a sourced fact.</p>}
              {finished.summary?.outcome && <p className="prompt" style={{ textAlign: 'left' }}>{finished.summary.outcome}</p>}
              {finished.summary?.pearls && (
                <ul className="pearls">
                  {finished.summary.pearls.map((p, i) => <li key={i} style={{ listStyle: 'none' }}>• {p}</li>)}
                </ul>
              )}
              {finished.summary?.source && <p className="srcnote">Source: {finished.summary.source}</p>}
              <div className="row" style={{ justifyContent: 'center', marginTop: 16 }}>
                <button className="btn" onClick={retry}>Retry case</button>
                <a className="btn ghost" href={`/section/${c.sectionId}`}>Case roster</a>
                <a className="btn ghost" href="/">Home</a>
              </div>
            </div>
          )}
        </div>
      </div>

      <p className="footer-note">
        Educational simulation with synthetic patients only. Wrong choices cost hearts; in time-critical cases the patient's condition also worsens as a narrative game mechanic - these vitals are not a validated physiological model. Not for clinical care or diagnosis of real patients.
        Answers and explanations follow the cited textbook pages; current clinical guidelines and local protocols may differ. Progress (XP, completed cases) is saved on this browser only. Findings shown on the 3D model are representative depictions of each case description - real patients vary, and not every patient shows every sign. {c.contentStatus === 'demo' ? 'This is placeholder demo content pending textbook-grounded cases.' : ''}
      </p>
    </div>
  )
}

const HOTSPOT_LABELS = {
  patient: 'Examine the patient',
  monitor: 'Review investigations',
  iv: 'Treatment corner',
  cabinet: 'Reference cabinet',
}
function captionFor(c, hotspot) {
  if (hotspot === 'patient' && c.presentation?.inspection?.length)
    return 'Inspection: ' + c.presentation.inspection.join(' • ')
  return HOTSPOT_CAPTIONS[hotspot]
}

const HOTSPOT_CAPTIONS = {
  patient: 'You move to the bedside. Use the clinical picture in the stage panel to answer this step.',
  monitor: 'You review the results panel. Pick the investigation or reading that fits.',
  iv: 'Treatment time. Choose the management step you would start.',
  cabinet: 'You check the references. Reason through the options in the panel.',
}

function statusOf(key, value, isChild = false) {
  // Child cases: NO interpretive HR/RR badge. Adult thresholds would mislabel children, and
  // healthy-population centiles (Fleming 2011, PMC3789232) are not diagnostic cut-offs; a PALS
  // hypotension screen (AHA: sys < 70 + 2*age for 1-10y) is not proof of normality. Values are
  // shown as measured, with a caption. Temp labels stay: fever definition is age-independent.
  if (isChild && (key === 'hr' || key === 'rr')) return null
  if (key === 'hr') {
    if (value > 100) return { label: 'TACHYCARDIA', level: 'bad' }
    if (value < 60) return { label: 'BRADYCARDIA', level: 'warn' }
    return { label: 'NORMAL', level: 'ok' }
  }
  if (key === 'rr') {
    if (value > 22) return { label: 'TACHYPNEA', level: 'bad' }
    return { label: 'NORMAL', level: 'ok' }
  }
  if (key === 'spo2') {
    // Oxygen saturation bands are age-independent in the adult range used here; SpO2 is
    // only rendered when the case actually records it (see VitalsMonitor).
    if (value === undefined || value === null) return null
    if (value < 92) return { label: 'HYPOXIA', level: 'bad' }
    if (value < 95) return { label: 'LOW', level: 'warn' }
    return { label: 'NORMAL', level: 'ok' }
  }
  if (key === 'temp') {
    if (value >= 38.3) return { label: 'PYREXIA', level: 'bad' }
    if (value >= 37.6) return { label: 'FEBRILE', level: 'warn' }
    return { label: 'NORMAL', level: 'ok' }
  }
  return { label: '', level: 'ok' }
}



