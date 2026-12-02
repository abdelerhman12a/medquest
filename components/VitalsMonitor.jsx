'use client'
import { useEffect, useRef } from 'react'

function Vital({ name, value, unit, status }) {
  return (
    <div className="vital">
      {status?.label ? <span className={`badge ${status.level}`}>{status.label}</span> : null}
      <div className="name">{name}</div>
      <div className="val">{value} <span className="unit">{unit}</span></div>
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

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let raf
    const points = []
    let t = 0
    const wave = (x) => {
      // synthetic ECG-like waveform: small p, sharp QRS spike, t wave - a visual game element, not real telemetry
      const period = Math.max(1400 - hrRef.current * 8, 420)
      const ph = (x % period) / period
      if (ph < 0.1) return Math.sin((ph / 0.1) * Math.PI) * 0.08
      if (ph < 0.16) return -0.12
      if (ph < 0.22) return ((ph - 0.16) / 0.06) * 1.0 - 0.12
      if (ph < 0.28) return 0.88 - ((ph - 0.22) / 0.06) * 1.1
      if (ph < 0.34) return -0.22 + ((ph - 0.28) / 0.06) * 0.22
      if (ph < 0.55) return 0
      if (ph < 0.75) return Math.sin(((ph - 0.55) / 0.2) * Math.PI) * 0.15
      return 0
    }
    const draw = () => {
      const w = (canvas.width = canvas.clientWidth * 2)
      const h = (canvas.height = canvas.clientHeight * 2)
      t += 16
      points.push(wave(t))
      if (points.length > w / 2) points.shift()
      ctx.fillStyle = '#04120c'
      ctx.fillRect(0, 0, w, h)
      ctx.strokeStyle = '#123524'
      ctx.lineWidth = 1
      for (let gy = 0; gy < h; gy += 18) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke() }
      ctx.strokeStyle = '#3ee6c4'
      ctx.lineWidth = 2.6
      ctx.shadowColor = '#3ee6c4'
      ctx.shadowBlur = 6
      ctx.beginPath()
      points.forEach((v, i) => {
        const x = i * 2
        const y = h * 0.55 - v * h * 0.42
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
      })
      ctx.stroke()
      raf = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(raf)
  }, [])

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
