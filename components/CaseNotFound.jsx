'use client'

// Shown when /case/<id> refers to a case that does not exist. Before this, the page sat on
// "Loading case..." forever with no way out; now it says plainly that the case is missing and
// offers the roster it would have come from.

export default function CaseNotFound({ caseId, roster }) {
  const target = roster && roster.href ? roster : { href: '/#roster', label: 'Back to the case roster' }
  return (
    <div className="page">
      <div className="topbar">
        <a className="brand" href="/"><span className="pulse">🫀</span> MedSim Quest</a>
        <span className="tag">Missing case</span>
      </div>
      <div className="pane" style={{ marginTop: 18, maxWidth: 620 }}>
        <h2 style={{ marginTop: 0 }}>This case does not exist</h2>
        <p className="small" style={{ lineHeight: 1.6 }}>
          No case is stored under <code>{caseId}</code>. The id may be mistyped or belong to a
          case that has since been removed from the roster.
        </p>
        <div className="row" style={{ gap: 10, marginTop: 16, flexWrap: 'wrap' }}>
          <a className="obtn" href={target.href} style={{ textDecoration: 'none', display: 'inline-block' }}>
            {target.label}
          </a>
          <a className="obtn" href="/" style={{ textDecoration: 'none', display: 'inline-block' }}>
            All sections
          </a>
        </div>
      </div>
    </div>
  )
}

