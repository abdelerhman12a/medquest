// Global not-found page. Next renders this with an HTTP 404 status whenever a route calls
// notFound(), and it is the only way an unknown case id can answer 404 instead of 200 with a
// client-side "Loading case..." screen. It always offers a way back to the roster.
export const metadata = {
  title: 'Not found - MedSim Quest',
}

export default function NotFound() {
  return (
    <div className="page">
      <div className="topbar">
        <a className="brand" href="/"><span className="pulse">🫀</span> MedSim Quest</a>
        <span className="tag">Missing page</span>
      </div>
      <div className="pane" style={{ marginTop: 18, maxWidth: 620 }}>
        <h2 style={{ marginTop: 0 }}>This page does not exist</h2>
        <p className="small" style={{ lineHeight: 1.6 }}>
          There is nothing stored at this address. The case id may be mistyped, or it may belong
          to a case that has since been removed from the roster.
        </p>
        <div className="row" style={{ gap: 10, marginTop: 16, flexWrap: 'wrap' }}>
          <a className="obtn" href="/#roster" style={{ textDecoration: 'none', display: 'inline-block' }}>
            Back to the case roster
          </a>
          <a className="obtn" href="/" style={{ textDecoration: 'none', display: 'inline-block' }}>
            All sections
          </a>
        </div>
      </div>
    </div>
  )
}

