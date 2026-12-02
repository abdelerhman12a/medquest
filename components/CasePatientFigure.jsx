'use client'
import { casePatientStudy } from '../lib/casePatientStudy'

// Flat, non-graphic case patient study. Every mark comes from lib/casePatientStudy, which
// reads only the case's own authored `presentation` field. No WebGL and no download, so it
// also serves as the fallback when the 3D scene cannot start.
const SITE_XY = {
  'forearm-left': [66, 158],
  'forearm-right': [154, 158],
  'hand-left': [66, 194],
  'hand-right': [154, 194],
  'foot-left': [96, 312],
  'foot-right': [124, 312],
}

const SCATTER = [
  [0, 0],
  [7, -5],
  [-6, 6],
  [5, 8],
  [-8, -4],
  [2, 10],
]

function spots(x, y, color, spread) {
  return SCATTER.map((d, i) => (
    <circle key={i} cx={x + d[0] * spread} cy={y + d[1] * spread} r={i % 3 === 0 ? 3.4 : 2.4} fill={color} opacity={0.72} />
  ))
}

function SignLayer({ sign, tone }) {
  const t = sign.t
  if (t === 'abscess') {
    const [x, y] = SITE_XY[sign.site] || SITE_XY['forearm-left']
    return (
      <g>
        <circle cx={x} cy={y} r={11} fill="#c65445" opacity={0.38} />
        <circle cx={x} cy={y} r={6.5} fill="#c65445" opacity={0.78} />
        <circle cx={x - 1} cy={y - 2} r={2.4} fill="#ece0b4" />
      </g>
    )
  }
  if (t === 'purpura') {
    const sites = Array.isArray(sign.sites) && sign.sites.length ? sign.sites : ['foot-left', 'foot-right']
    return (
      <g>
        {sites.filter((s) => SITE_XY[s]).map((s) => (
          <g key={s}>{spots(SITE_XY[s][0], SITE_XY[s][1], '#5d2e42', s.indexOf('foot') === 0 ? 0.8 : 0.55)}</g>
        ))}
      </g>
    )
  }
  if (t === 'bull-neck') {
    return (
      <g>
        <ellipse cx={95} cy={96} rx={10} ry={13} fill={tone} stroke="#b98274" strokeWidth={1.2} />
        <ellipse cx={125} cy={96} rx={10} ry={13} fill={tone} stroke="#b98274" strokeWidth={1.2} />
        <ellipse cx={110} cy={93} rx={13} ry={9} fill={tone} stroke="#b98274" strokeWidth={1.2} />
      </g>
    )
  }
  if (t === 'lymph-nodes') {
    return (
      <g>
        <circle cx={96} cy={101} r={7} fill={tone} stroke="#b98274" strokeWidth={1.2} />
        <circle cx={124} cy={101} r={7} fill={tone} stroke="#b98274" strokeWidth={1.2} />
      </g>
    )
  }
  if (t === 'rose-spots') {
    // The vignette places these on the abdomen, which is where they are drawn here even
    // though the gown covers that region in the 3D room. They are not moved to the arms.
    return (
      <g>
        <g>{spots(96, 170, '#d98d94', 0.8)}</g>
        <g>{spots(124, 160, '#d98d94', 0.8)}</g>
      </g>
    )
  }
  if (t === 'sunken-eyes') {
    return (
      <g>
        <ellipse cx={99} cy={62} rx={8.5} ry={6.5} fill="#8a6350" opacity={0.4} />
        <ellipse cx={121} cy={62} rx={8.5} ry={6.5} fill="#8a6350" opacity={0.4} />
      </g>
    )
  }
  if (t === 'skin-tent') {
    const [x, y] = SITE_XY[sign.site] || SITE_XY['forearm-right']
    return <path d={'M' + (x - 7) + ' ' + (y + 4) + ' L' + x + ' ' + (y - 7) + ' L' + (x + 7) + ' ' + (y + 4) + ' Z'} fill={tone} stroke="#b98274" strokeWidth={1.2} />
  }
  if (t === 'sweat') {
    return (
      <g>
        {[[104, 44], [110, 41], [116, 44], [107, 50]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={2} fill="#cfe6ff" stroke="#a8c9e8" strokeWidth="0.8" />
        ))}
      </g>
    )
  }
  if (t === 'burn-blue-green') {
    const [x, y] = SITE_XY[sign.site] || SITE_XY['forearm-right']
    return (
      <g>
        <ellipse cx={x} cy={y} rx={11} ry={8} fill="#a95a48" opacity={0.72} />
        <circle cx={x - 3} cy={y - 1} r={2} fill="#5f9c82" />
        <circle cx={x + 3} cy={y + 2} r={1.6} fill="#5f9c82" />
        <circle cx={x} cy={y + 4} r={1.4} fill="#5f9c82" />
      </g>
    )
  }
  return null
}

export default function CasePatientFigure({ presentation, title = 'Case patient', source = '', compact = false }) {
  const study = casePatientStudy(presentation)
  const tone = study.tone
  const torsoW = study.cachexia ? 60 : 68
  const armW = study.cachexia ? 12 : 15
  const rightGuard = study.posture === 'guarding-right-flank'
  const bellyGuard = study.posture === 'guarding-abdomen'
  const arched = study.posture === 'arched'
  const label = study.shown.length
    ? title + ': ' + study.shown.join(', ')
    : title + ': no visible surface sign is stated in this case'

  return (
    <div style={{ marginTop: compact ? 0 : 12 }}>
      <div className="gamelabel">Case patient study - flat illustration, synthetic and illustrative, not a validated patient image</div>
      <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', flexWrap: 'wrap', marginTop: 6 }}>
        <svg viewBox="0 0 220 340" role="img" aria-label={label}
          style={{ width: 168, maxWidth: '45%', height: 'auto', flex: '0 0 auto', borderRadius: 14, background: '#0e1a30' }}>
          <g transform={study.build === 'child' ? 'translate(110 336) scale(' + (study.heightM / 1.80).toFixed(3) + ') translate(-110 -336)' : undefined}>
            <rect x="44" y="324" width="132" height="8" rx="4" fill="#20304f" />
            {/* legs and feet */}
            <rect x="86" y="200" width="20" height="104" rx="9" fill={tone} />
            <rect x="114" y="200" width="20" height="104" rx="9" fill={tone} />
            <ellipse cx="96" cy="312" rx="12" ry="8" fill={tone} />
            <ellipse cx="124" cy="312" rx="12" ry="8" fill={tone} />
            {arched ? <path d="M84 104 Q72 148 84 196" stroke="#8fb4de" strokeWidth="2" strokeDasharray="5 5" fill="none" opacity="0.7" /> : null}
            {/* arms: straight alongside, or guarding the area the case states */}
            {rightGuard || bellyGuard ? (
              <path d="M66 118 Q62 150 88 166" stroke={tone} strokeWidth={armW} strokeLinecap="round" fill="none" />
            ) : (
              <rect x={66 - armW / 2} y="108" width={armW} height="78" rx={armW / 2} fill={tone} />
            )}
            <circle cx={rightGuard || bellyGuard ? 90 : 66} cy={rightGuard || bellyGuard ? 168 : 192} r="9" fill={tone} />
            {bellyGuard ? (
              <path d="M154 118 Q158 150 130 162" stroke={tone} strokeWidth={armW} strokeLinecap="round" fill="none" />
            ) : (
              <rect x={154 - armW / 2} y="108" width={armW} height="78" rx={armW / 2} fill={tone} />
            )}
            <circle cx={bellyGuard ? 128 : 154} cy={bellyGuard ? 164 : 192} r="9" fill={tone} />
            {/* gown torso */}
            <rect x={110 - torsoW / 2} y="102" width={torsoW} height="100" rx="18" fill="#a9c8e8" />
            <path d="M96 104 L110 122 L124 104" stroke={tone} strokeWidth={10} strokeLinecap="round" fill="none" />
            {/* neck and head */}
            <rect x="100" y="86" width="20" height="18" fill={tone} />
            <circle cx="110" cy="62" r="27" fill={tone} />
            <ellipse cx="110" cy="44" rx="27" ry="16" fill="#3a2c22" />
            <ellipse cx="99" cy="62" rx="4" ry="3" fill="#2b2b2b" />
            <ellipse cx="121" cy="62" rx="4" ry="3" fill="#2b2b2b" />
            {study.face === 'grin' ? (
              <g>
                <path d="M96 76 Q110 88 124 76" stroke="#7a4a3c" strokeWidth="3" fill="none" strokeLinecap="round" />
                <path d="M95 75 L91 71" stroke="#7a4a3c" strokeWidth="2.4" strokeLinecap="round" />
                <path d="M125 75 L129 71" stroke="#7a4a3c" strokeWidth="2.4" strokeLinecap="round" />
              </g>
            ) : study.face === 'open-mouth-membrane' ? (
              <g>
                <ellipse cx="110" cy="79" rx="8" ry="6" fill="#4a2c28" />
                <ellipse cx="110" cy="79" rx="5" ry="3.6" fill="#b8b4ac" />
              </g>
            ) : (
              <rect x="104" y="78" width="12" height="2.6" rx="1.3" fill="#8a5a4a" />
            )}
            {study.signs.map((s, i) => <SignLayer key={i} sign={s} tone={tone} />)}
          </g>
        </svg>
        <div style={{ flex: '1 1 200px', minWidth: 170 }}>
          <p className="small" style={{ margin: '0 0 6px' }}>{title}</p>
          {study.shown.length ? (
            <ul className="small" style={{ margin: 0, paddingLeft: 16 }}>
              {study.shown.map((s, i) => <li key={i}>{s}</li>)}
            </ul>
          ) : (
            <p className="small" style={{ margin: 0 }}>This case text states no visible surface sign, so the study shows the plain figure only and adds none.</p>
          )}
        </div>
      </div>
      <div className="gamelabel">{study.notes.join(' ')}</div>
      {source ? <div className="small" style={{ marginTop: 4 }}>Source: {source}</div> : null}
    </div>
  )
}

