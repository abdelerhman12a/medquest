'use client'

// Decision-consequence panel: shown after the player commits to a choice on a stage
// that carries consequence3d data. It names the branch, explains the mechanism, and
// draws a QUALITATIVE monitoring timecourse (direction only, no numeric scale).
// Everything here is an illustrative hypothetical - never a prediction for a patient.

const PATHS = {
  up: 'M4,64 C30,60 55,36 116,26',
  flat: 'M4,46 C40,45 80,47 116,46',
  down: 'M4,26 C30,32 60,56 116,64',
}

function Trend({ s }) {
  const color = s.good ? '#3ee6c4' : '#ff4d6a'
  return (
    <div className="ctrend">
      <svg viewBox="0 0 120 74" width="120" height="74" aria-hidden="true">
        <line x1="4" y1="4" x2="4" y2="70" stroke="#2a3f6e" strokeWidth="1" />
        <line x1="4" y1="70" x2="118" y2="70" stroke="#2a3f6e" strokeWidth="1" />
        <path d={PATHS[s.dir] || PATHS.flat} fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" />
      </svg>
      <div className="ctrendname">{s.name}</div>
    </div>
  )
}

export default function ConsequencePanel({ scene }) {
  if (!scene) return null
  const risk = scene.tone === 'risk'
  return (
    <div className={`consequence ${risk ? 'crisk' : 'csupport'}`}>
      <div className="chead">
        <span className="cbadge">{risk ? 'Raised-risk branch' : 'Supportive-care branch'}</span>
        <b>{scene.title}</b>
      </div>
      <p className="cbody">{scene.caption}</p>
      {scene.monitoring ? <p className="cmon"><b>Monitoring:</b> {scene.monitoring}</p> : null}
      {scene.series?.length ? (
        <div className="ctrends">
          {scene.series.map((s) => <Trend key={s.name} s={s} />)}
        </div>
      ) : null}
      <p className="clabel">{scene.trendLabel || 'Illustrative hypothetical course - not a prediction.'} Days run left to right; curves show direction only. Clinical risk here is expressed as raised or lowered probability, never a certain outcome.</p>
    </div>
  )
}

