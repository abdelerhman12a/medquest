'use client'
import { useMemo, useState } from 'react'

// Plain-text shell for /audit. No WebGL, no drei, no scene: just a filter box, an index and one
// monospace block per scenario. The case text itself is built server-side in
// lib/quantaray/audit.js, so what a reviewer reads here is byte-identical to what the
// generated-content test checks.
export default function AuditView({ records }) {
  const [q, setQ] = useState('')
  const needle = q.trim().toLowerCase()
  const shown = useMemo(
    () => (needle ? records.filter(r => r.haystack.includes(needle)) : records),
    [records, needle],
  )

  return (
    <div className="page" style={{ maxWidth: 1180 }}>
      <div className="topbar">
        <a className="brand" href="/">
          <span className="pulse">+</span> MedSim Quest
        </a>
        <span className="tag">Answer-key audit</span>
        <a className="pill" href="/">
          back to roster
        </a>
      </div>

      <div className="hero">
        <h1>Quantaray bacteriology: all 30 scenarios</h1>
        <p>
          Reviewer view. Every scenario below shows the stem, all four phases, every option, the correct
          answer, the reason each wrong option is wrong, the phase takeaway, the teaching pearls and the
          bacterial strain. Organisms and answers are shown on purpose here; the learner
          <code> /case/&lt;id&gt; </code> routes still scrub phases 1 and 2.
        </p>
      </div>

      <div className="row" style={{ margin: '18px 0 6px', gap: 10 }}>
        <input
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder="filter by strain, title, phase wording or option text"
          aria-label="filter the audit"
          style={{
            flex: '1 1 320px',
            minWidth: 240,
            padding: '10px 12px',
            borderRadius: 10,
            border: '1px solid var(--line)',
            background: 'var(--panel)',
            color: 'var(--ink)',
            font: 'inherit',
          }}
        />
        <span className="pill">
          {shown.length} of {records.length} cases
        </span>
      </div>

      <div className="card" style={{ margin: '14px 0 22px' }}>
        <h3 style={{ marginBottom: 10 }}>Index</h3>
        <ol style={{ display: 'grid', gap: 6, paddingLeft: 22, fontSize: 13.5, lineHeight: 1.5 }}>
          {records.map(r => (
            <li key={r.id} id={`idx-${r.anchor}`}>
              <a href={`#${r.anchor}`} style={{ color: 'var(--accent2)' }}>
                {r.title}
              </a>{' '}
              <span style={{ color: 'var(--dim)' }}>&middot; {r.organism}</span>
            </li>
          ))}
        </ol>
      </div>

      {shown.length === 0 ? (
        <p style={{ color: 'var(--dim)' }}>No case matches that filter.</p>
      ) : null}

      {shown.map(r => (
        <section key={r.id} id={r.anchor} style={{ marginBottom: 26 }}>
          <h2 style={{ fontSize: 16, marginBottom: 8 }}>
            {String(r.n).padStart(2, '0')}. {r.title}
            <span style={{ color: 'var(--dim)', fontWeight: 400 }}> &middot; {r.organism}</span>
          </h2>
          <pre
            style={{
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              background: 'var(--panel)',
              border: '1px solid var(--line)',
              borderRadius: 14,
              padding: '16px 18px',
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
              fontSize: 12.5,
              lineHeight: 1.55,
              color: 'var(--ink)',
              overflowX: 'auto',
            }}
          >
            {r.text}
          </pre>
        </section>
      ))}

      <p style={{ color: 'var(--dim)', fontSize: 12.5 }}>
        Educational use only. Answers and organisms are shown here because this page is the answer key.
      </p>
    </div>
  )
}

