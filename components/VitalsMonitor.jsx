'use client'
import { useEffect, useRef } from 'react'
import { motionAllowed } from '../lib/motion'
import { useReducedMotion } from '../lib/useReducedMotion'
import { ecgSample, staticTrace } from '../lib/ecg'

// Fix 69: unit spacing. A rate and a percentage are read glued to the number (40/min, 94%),
// while a measured quantity keeps its space (72 bpm, 118/76 mmHg, 40.0 °C). One helper keeps
// every caller from having to remember which is which.
const GLUED_UNITS = ['/min', '%']

function Vital({ name, value, unit, status }) {
  const glued = GLUED_UNITS.includes(unit)
  return (
    <div className="vital">
      {status?.label ? <span className={`badge ${status.level}`}>{status.label}</span> : null}
      <div className="name">{name}</div>
      <div className="val">{value}{glued ? '' : ' '}<span className="unit">{unit}</span></div>
    </div>
  )
}

export function bpStatus(sys, lowAt = 100, hypoAt = 90) {
  // Adult defaults preserved; preschool child ~80/<70 so a normal-for-age 95/60 is not mislabeled.
  const s = Number(sys)
  if (s < hypoAt) return { label: 'HYPOTENSION', level: 'bad' }
  if (s < lowAt) return { label: 'LOW', level: 'warn' }
  return { label: 'NORMAL', level: 'ok' }
}

export default function VitalsMonitor({ vitals, statuses, hr = 70, bpLow = 100, bpHypo = 90, bpNeutral = false }) {
  const canvasRef = useRef(null)
  const hrRef = useRef(hr)
  hrRef.current = hr
  // Respect the user's motion setting: the trace still exists and still shows the same
  // complexes, it just does not scroll. See lib/motion.js / lib/useReducedMotion.js.
  const reduced = useReducedMotion()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const ctx = canvas.getContext('2d')
    let raf
    let stopped = false
    const points = []
    let t = 0
    // A canvas with no layout width (hidden tab, collapsed panel) must not blank the strip.
    const size = () => {
      const w = (canvas.width = Math.max(1, (canvas.clientWidth || 260) * 2))
      const h = (canvas.height = Math.max(1, (canvas.clientHeight || 64) * 2))
      return { w, h }
    }
    const grid = (w, h) => {
      ctx.fillStyle = '#04120c'
      ctx.fillRect(0, 0, w, h)
      ctx.strokeStyle = '#123524'
      ctx.lineWidth = 1
      for (let gy = 0; gy < h; gy += 18) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke() }
    }
    const stroke = (w, h, values) => {
      ctx.strokeStyle = '#3ee6c4'
      ctx.lineWidth = 2.6
      ctx.shadowColor = '#3ee6c4'
      ctx.shadowBlur = 6
      ctx.beginPath()
      const step = values.length > 1 ? w / (values.length - 1) : w
      values.forEach((v, i) => {
        const x = i * step
        const y = h * 0.55 - v * h * 0.42
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
      })
      ctx.stroke()
      ctx.shadowBlur = 0
    }

    if (!motionAllowed(!reduced)) {
      // prefers-reduced-motion: one still strip of complete complexes, no animation loop.
      const { w, h } = size()
      grid(w, h)
      stroke(w, h, staticTrace(hrRef.current, Math.max(2, Math.round(w / 2))))
      return undefined
    }

    // The strip shows a fixed 8 s sweep window: the same span a bedside monitor shows, so the
    // trace scrolls at a readable rate and the number of complexes on screen matches the rate.
    const SWEEP_MS = 8000
    const SAMPLE_MS = 16
    const WINDOW_SAMPLES = Math.round(SWEEP_MS / SAMPLE_MS)

    const draw = () => {
      if (stopped) return
      const { w, h } = size()
      t += SAMPLE_MS
      points.push(ecgSample(hrRef.current, t))
      while (points.length > WINDOW_SAMPLES) points.shift()
      grid(w, h)
      stroke(w, h, points)
      raf = requestAnimationFrame(draw)
    }
    draw()
    return () => { stopped = true; cancelAnimationFrame(raf) }
  }, [reduced])

  return (
    <div>
      <div className="vitals">
        <Vital name="Heart Rate" value={vitals.hr} unit="bpm" status={statuses.hr} />
        <Vital name="Blood Press." value={`${vitals.bpSys}/${vitals.bpDia}`} unit="mmHg" status={bpNeutral ? null : bpStatus(vitals.bpSys, bpLow, bpHypo)} />
        <Vital name="Resp. Rate" value={vitals.rr} unit="/min" status={statuses.rr} />
        <Vital name="Temp" value={vitals.temp} unit="°C" status={statuses.temp} />
        {vitals.spo2 !== undefined && vitals.spo2 !== null ? (
          <Vital name="SpO₂" value={vitals.spo2} unit="%" status={statuses.spo2} />
        ) : null}
      </div>
      <canvas ref={canvasRef} className="ecg" style={{ marginTop: 8 }} />
    </div>
  )
}

