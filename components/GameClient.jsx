'use client'
import { useEffect, useMemo, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import VitalsMonitor from './VitalsMonitor'
import ConsequencePanel from './ConsequencePanel'
import CaseNotFound from './CaseNotFound'
import RouteCompare from './RouteCompare'
import { buildComparison } from '../lib/compare'
import { heightForAgeYears } from '../lib/heightForAge'
import { saveResult } from '../lib/progress'
import { vitalStatus, ageOf, DEFAULT_AGE_YEARS, bandForAge, bandNote } from '../lib/vitalStatus'
import { BUILD_LABEL } from '../lib/buildInfo'

const CaseStage3D = dynamic(() => import('./CaseStage3D'), { ssr: false })

const KEYS = ['A', 'B', 'C', 'D']

export default function GameClient({ caseId }) {
  const [data, setData] = useState(null)
  const [session, setSession] = useState(null)
  const [missing, setMissing] = useState(null)
  const [picked, setPicked] = useState(null)   // {optionId, correct, feedback}
  const [busy, setBusy] = useState(false)
  const [finished, setFinished] = useState(null)
  const [reveal, setReveal] = useState(null)
  const [caption, setCaption] = useState(null)
  const [scene3d, setScene3d] = useState(null)
  // The panel keeps showing the stage the player answered until Continue is pressed;
  // session.stageIndex advances server-side on a correct answer, so the view tracks
  // its own index to keep question, options and feedback in sync.
  const [viewStage, setViewStage] = useState(0)

  // Fix 65: answering a question disabled the button that had keyboard focus, so focus fell
  // back to <body> and the next Tab started again at the top of the page. Focus now moves to
  // the control the learner needs next: Continue on a correct answer, "try another path" on a
  // wrong one, the result banner once the case is won, and back to the first still-open option
  // when the decision point is re-entered.
  const continueRef = useRef(null)
  const exploreRef = useRef(null)
  const bannerRef = useRef(null)
  const optionsRef = useRef(null)
  const focusOptions = useRef(0)

  useEffect(() => {
    if (!picked) {
      // Returning to the same decision point (after a wrong path or a Continue): land the
      // keyboard on the first option that is still open instead of the page top.
      if (!focusOptions.current) return
      focusOptions.current = 0
      const first = optionsRef.current?.querySelector('button.opt:not([disabled])')
      if (first) first.focus()
      return
    }
    if (session?.state === 'won') { bannerRef.current?.focus(); return }
    if (picked.correct) continueRef.current?.focus()
    else exploreRef.current?.focus()
  }, [picked, session?.state])

  useEffect(() => {
    let alive = true
    // A 404 used to leave this screen on "Loading case..." forever, because the fetch body
    // was stored whether or not the case existed. Track a real missing state instead.
    fetch(`/api/case/${caseId}`)
      .then(async (r) => ({ ok: r.ok, body: await r.json().catch(() => null) }))
      .then(({ ok, body }) => {
        if (!alive) return
        if (!ok || !body || body.error || !body.case || !body.session) {
          setMissing({ roster: body?.roster || null })
          return
        }
        setData(body)
        setSession(body.session)
      })
      .catch(() => {
        if (alive) setMissing({ roster: null })
      })
    return () => {
      alive = false
    }
  }, [caseId])

  const stage = useMemo(() => {
    if (!data || !session) return null
    return data.case.stages[Math.min(viewStage, data.case.stages.length - 1)] || null
  }, [data, session, viewStage])

  // Wrong paths already walked on THIS stage, straight from the session the server keeps.
  // So pressing "explore another path" (or reloading) returns to the same decision with
  // the same options and the same record of what was tried.
  const exploredHere = useMemo(() => {
    if (!session || !stage) return new Set()
    return new Set((session.explored || [])
      .filter(k => k.startsWith(stage.id + ':'))
      .map(k => k.slice(stage.id.length + 1)))
  }, [session, stage])

  // Narrative status layer for the 3D patient: exploring a hypothetical path does not
  // harm the patient, so the scene holds its baseline until the case is actually won.
  const condition = useMemo(() => (session?.state === 'won' ? 0.05 : 0.3), [session])

  // The comparison is built from the case plus the session (the session carries every pick
  // in order), so it survives a reload of a finished case and does not depend on the
  // response that closed it. The server sends the same structure on the winning answer; use
  // that when present and rebuild locally otherwise.
  const comparison = useMemo(() => {
    if (!data?.case || !session || session.state !== 'won') return null
    return finished?.comparison || buildComparison(data.case, session)
  }, [data, session, finished])

  async function choose(optionId) {
    if (busy || !session || session.state !== 'playing' || exploredHere.has(optionId)) return
    setBusy(true)
    const res = await fetch(`/api/case/${caseId}/answer`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ session, optionId }),
    }).then(r => r.json())
    setBusy(false)
    if (res.error) { console.error('answer error', res.error); return }
    setPicked({ optionId, correct: res.correct, feedback: res.feedback, explain: res.explain, consequenceNote: res.consequenceNote || null })
    setScene3d(res.consequence || null)
    if (res.reveal) setReveal(res.reveal)
    if (res.summary?.organism) setReveal({ organism: res.summary.organism, family: res.summary.family })
    setSession(res.session)
    if (res.caseDone && res.session.state === 'won') {
      setFinished({ state: 'won', summary: res.summary, comparison: res.comparison || null })
      saveResult(caseId, res.session)
    }
  }

  // The safe-exploration control: closes the consequence/teaching panel and puts the
  // learner back on the exact same decision point. Stage, XP, earned observations and the
  // record of explored paths all live in the session, so nothing is reset or restarted.
  function exploreAnother() {
    focusOptions.current = 1
    setPicked(null)
    setCaption(null)
    setScene3d(null)
  }

  function nextStage() { focusOptions.current = 1; setPicked(null); setCaption(null); setScene3d(null); setViewStage(v => v + 1) }

  // Fix 68: direct keyboard picking. v0.14 lost it, so a learner had to Tab to an option and
  // press Enter. Digit 1-3 (or 1-4) picks by position, and the letter shown on the option
  // (A-A/B/C/D) picks by its visible key, so the shortcut always matches what is on screen -
  // including after the seeded shuffle. Ignored while typing in a field and while busy.
  const optionsNow = useMemo(() => (stage?.options || []), [stage])
  useEffect(() => {
    function onKeyDown(e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const tag = (e.target?.tagName || '').toLowerCase()
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target?.isContentEditable) return
      if (!stage || !session || session.state !== 'playing' || picked || busy) return
      let index = -1
      if (/^[1-9]$/.test(e.key)) index = Number(e.key) - 1
      else if (/^[a-zA-Z]$/.test(e.key)) index = KEYS.indexOf(e.key.toUpperCase())
      if (index < 0 || index >= optionsNow.length) return
      const option = optionsNow[index]
      if (!option || exploredHere.has(option.id)) return
      e.preventDefault()
      choose(option.id)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  if (missing) return <CaseNotFound caseId={caseId} roster={missing.roster} />
  if (!data || !session) return <div className="page"><p className="small">Loading case...</p></div>
  const c = data.case
  const isChild = c?.presentation?.build === 'child'
  // The improved patient model is one adult-male mesh; flag every place it stands in
  // for a different body, and every authored finding it cannot render yet.
  const pr = c?.presentation || {}
  const statedAge = ageOf(c)
  const ageYears = statedAge === null ? DEFAULT_AGE_YEARS : statedAge
  const band = bandForAge(ageYears)
  const isFemale = c?.id === 'upec-pyelonephritis'
  // Same mesh and camera as the chart route. A paediatric case is scaled to the WHO median
  // height for its age so the body on screen is child-sized, proportions still adult.
  const heightM = isChild && Number(pr.ageYears) > 0 ? heightForAgeYears(Number(pr.ageYears)) : 1.75
  const unrendered = []
  if (pr.face === 'grin') unrendered.push('fixed drawn-back grin')
  if (pr.cachexia) unrendered.push('marked weight loss')
  if ((pr.signs || []).some((s) => s.t === 'rose-spots')) unrendered.push('rose spots on the abdomen (covered by clothing on this model)')
  // The grey pharyngeal membrane and the tripod posture ARE rendered now: the child is posed
  // sitting forward on his hands and the membrane is a dot on the face you can open. Neither
  // belongs in this list any more.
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
          <span className="pill">{session.stageResults.length}/{data.case.stages.length} decisions earned</span>
          {session.explorations ? <span className="pill">explored {session.explorations} path{session.explorations === 1 ? '' : 's'}</span> : null}
          <span className="xp">{session.xp} XP</span>
        </div>
      </div>

      {/* Age-adjusted bands: a 3-year-old's HR 152 / RR 40 is tachycardic for that age, but a
          newborn's RR 40 is normal, so the table used is the patient's own. */}
      <VitalsMonitor vitals={session.vitals} statuses={{
        hr: statusOf('hr', session.vitals.hr, ageYears),
        rr: statusOf('rr', session.vitals.rr, ageYears),
        temp: statusOf('temp', session.vitals.temp, ageYears),
        spo2: statusOf('spo2', session.vitals.spo2, ageYears),
      }} hr={session.vitals.hr} bpLow={band.systolicHypotension + 10} bpHypo={band.systolicHypotension} />
      <p className="small" style={{ marginTop: 6 }}>{bandNote(ageYears)}</p>

      <div className="gamewrap" style={{ marginTop: 14 }}>
        <div className="viewportcol">
        <div className="viewport3d">
          <CaseStage3D
            caseId={c.id}
            presentation={c.presentation || null}
            heightM={heightM}
            posture={pr.posture || 'supine'}
            distress={condition} />
          <div className="hud">
            <div className="phase"><b>{session.state === 'playing' ? `Phase ${viewStage + 1}/${data.case.stages.length}` : (session.state === 'won' ? 'Complete' : 'Case')}</b><br />{stage?.label || 'Case complete'}</div>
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
        </div>

        <div className="stagepanel">
          {session.state === 'playing' && stage && (
            <>
              <h2>{stage.label}</h2>
              {viewStage === 0 && !picked && <p className="vignette">{c.vignette}</p>}
              <p className="prompt">{stage.prompt}</p>
              <div ref={optionsRef}>
              {stage.options.map((o, i) => {
                let cls = 'opt'
                if (picked && picked.optionId === o.id) cls += picked.correct ? ' correct' : ' wrong'
                else if (exploredHere.has(o.id)) cls += ' explored'
                return (
                  <button key={o.id} className={cls}
                    aria-label={`Option ${KEYS[i]}. ${o.text}${picked && picked.optionId === o.id ? (picked.correct ? ' (chosen, correct)' : ' (chosen, wrong)') : exploredHere.has(o.id) ? ' (already explored)' : ''}`}
                    disabled={busy || (picked && picked.correct) || exploredHere.has(o.id)}
                    onClick={() => choose(o.id)}>
                    <span className="key">{KEYS[i]}</span>{o.text}
                  </button>
                )
              })}
              </div>
              {!picked && stage.options.length > 0 && (
                <p className="small keyhelp" style={{ marginTop: 6, opacity: 0.75 }}>
                  {stage.options.length === 3
                    ? 'Keyboard: press 1-3 to pick an option, or A-C'
                    : `Keyboard: press 1-${stage.options.length} to pick an option, or A-${KEYS[stage.options.length - 1]}`}
                </p>
              )}
              {!picked && exploredHere.size > 0 && (
                <p className="small explore-note">
                  Path{exploredHere.size === 1 ? '' : 's'} already explored on this step are marked. Nothing is lost - pick any other option, or explore a path you have not tried yet.
                </p>
              )}
              {picked && (
                <div className={`feedback ${picked.correct ? 'good' : 'bad'}`}>
                  <h4>{picked.correct ? 'Correct decision' : 'What that choice would do'}</h4>
                  <div>{picked.feedback}</div>
                  {picked.correct && picked.explain && <div className="small" style={{ marginTop: 8 }}>{picked.explain}</div>}
                  {!picked.correct && picked.consequenceNote && (
                    <div className="small" style={{ marginTop: 8 }}>{picked.consequenceNote}</div>
                  )}
                  {!picked.correct && (
                    <button className="btn explore" style={{ marginTop: 12 }} onClick={exploreAnother} ref={exploreRef}
                      aria-label="Retry from this phase: try another path, back to this same decision">
                      ← Retry from this phase (another path, same decision)
                    </button>
                  )}
                  {picked.correct && session.state === 'playing' && (
                    <button className="btn" style={{ marginTop: 12 }} onClick={nextStage} ref={continueRef}>Continue to next stage →</button>
                  )}
                </div>
              )}
            </>
          )}

          {session.state === 'won' && finished && (
            <div className="result-banner" ref={bannerRef} tabIndex={-1}>
              <h2>🏆 Patient Stabilized</h2>
              <p className="small">{`Case complete • ${session.xp} XP earned`}</p>
              {finished.summary?.outcome && <p className="small" style={{ fontStyle: 'italic', marginTop: 8 }}>The outcome below is illustrative narrative written for this case, not a prediction or a sourced fact.</p>}
              {finished.summary?.outcome && <p className="prompt" style={{ textAlign: 'left' }}>{finished.summary.outcome}</p>}
              {finished.summary?.pearls && (
                <ul className="pearls">
                  {finished.summary.pearls.map((p, i) => <li key={i} style={{ listStyle: 'none' }}>• {p}</li>)}
                </ul>
              )}
              {finished.summary?.source && <p className="srcnote">Source: {finished.summary.source}</p>}
              <div className="row" style={{ justifyContent: 'center', marginTop: 16 }}>
                <button className="btn" onClick={() => window.location.reload()}>Replay case</button>
                <a className="btn ghost" href={`/section/${c.sectionId}`}>Case roster</a>
                <a className="btn ghost" href="/">Home</a>
              </div>
            </div>
          )}

          {/* Route comparison: one row per phase with the learner's own choice next to the
              authored correct one, so the case ends with a debrief rather than a score. */}
          {session.state === 'won' && comparison && (
            <div style={{ marginTop: finished ? 18 : 0 }}>
              <RouteCompare comparison={comparison} />
            </div>
          )}
        </div>
      </div>

      <p className="casenote" style={{ marginTop: 10 }}>Condition display is a narrative scoring element, not a physiological model.</p>
      <p className="small buildstamp" style={{ marginTop: 4, opacity: 0.65 }}>{BUILD_LABEL}</p>

      <details className="casenotes">
        <summary>Case notes and disclaimers</summary>
        <p>Educational simulation with synthetic patients only. Wrong choices never end a case here: each one shows what it would do and returns you to the same decision with every finding kept. {c.deterioratesOnError ? 'This case is time-critical in real life, so the feedback says what delay would cost - nothing is done to the simulated patient while you explore. ' : ''}The vitals are not a validated physiological model. Not for clinical care or diagnosis of real patients.</p>
        <p>Answers and explanations follow the cited textbook pages; current clinical guidelines and local protocols may differ. Progress (XP, completed cases) is saved on this browser only. Findings shown on the 3D model are representative depictions of each case description - real patients vary, and not every patient shows every sign.</p>
        {isChild ? <p>Pediatric patient - heart rate, respiratory rate and blood pressure are interpreted against age-specific reference bands for this patient's age group, not the adult table. The bands are shown under the vitals monitor.</p> : null}
        {(isChild || isFemale) ? <p>Patient model note: the patient model is a single adult-male mesh used as a visual stand-in for this {isChild ? 'child' : 'female'} patient - it is not an anatomically correct {isChild ? "child's" : "woman's"} body.{isChild && typeof pr.ageYears === 'number' ? ' It is scaled to ' + heightForAgeYears(pr.ageYears).toFixed(2) + ' m, the WHO median height for a ' + pr.ageYears + '-year-old boy; proportions stay adult.' : ''}</p> : null}
        {unrendered.length ? <p>Not rendered on the patient model yet: {unrendered.join(', ')} - described in the case text and findings list.</p> : null}
        {illustrativeMotion ? <p>Motion note: the patient's {illustrativeMotion} motion is a limited illustration, not a clinically accurate gesture.</p> : null}
        {c.contentStatus === 'demo' ? <p>This is placeholder demo content pending textbook-grounded cases.</p> : null}
      </details>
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

function statusOf(key, value, ageYears = DEFAULT_AGE_YEARS) {
  // Delegates to the age-banded table in lib/vitalStatus.js. A child is no longer left
  // unlabelled: a toddler with HR 152 and RR 40 is tachycardic and tachypnoeic for that age,
  // while a newborn with RR 40 is normal. 'abnormal' renders red, 'warn' amber.
  const s = vitalStatus(key, value, ageYears)
  if (!s.label) return null
  return { label: s.label, level: s.level === 'abnormal' ? 'bad' : s.level === 'warn' ? 'warn' : 'ok' }
}

