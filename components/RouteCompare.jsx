'use client'

// End-of-case comparison: every phase side by side with the authored correct route.
//
// The rows come from buildComparison() on the server (lib/compare.js), so this component
// only has to render, never to guess. A missing comparison, a missing phase or a phase the
// learner never answered each degrade to a readable line instead of a blank panel, and the
// whole block is a labelled list so a screen reader reads phase -> yours -> correct -> why.

function Chosen({ row }) {
  if (!row || !row.recorded || !row.chosen) {
    return <span className="cmp-none">not recorded</span>
  }
  return (
    <span>
      {row.chosen.text}
      <span className={`cmp-tag ${row.chosen.correct ? 'ok' : 'no'}`}>
        {row.chosen.correct ? (row.firstTry === false ? 'correct, second try' : 'correct') : 'different from the correct route'}
      </span>
    </span>
  )
}

export default function RouteCompare({ comparison, title = 'Your route vs the correct route' }) {
  if (!comparison || !Array.isArray(comparison.phases) || comparison.phases.length === 0) {
    return (
      <section className="cmp" aria-labelledby="cmp-title">
        <h3 id="cmp-title">{title}</h3>
        <p className="cmp-empty">A phase-by-phase comparison is not available for this run. The case summary above is complete; reloading the case and playing it again will produce a comparison.</p>
      </section>
    )
  }

  const { phases, matched, total } = comparison
  const detoured = comparison.detoured || 0
  const head = comparison.complete
    ? `You took the correct route on all ${total} phases, first try.`
    : `${matched} of ${total} phases matched the correct route on the first try${detoured ? `; ${detoured} phase${detoured === 1 ? ' reached the right answer' : 's reached the right answer'} after exploring a detour` : ''}.`

  return (
    <section className="cmp" aria-labelledby="cmp-title">
      <h3 id="cmp-title">{title}</h3>
      <p className="cmp-head">{head}</p>
      <ol className="cmp-list">
        {phases.map((row) => (
          <li className={`cmp-row ${row.matched ? 'same' : 'diff'}`} key={row.id || row.n}>
            <div className="cmp-phaseline">
              <span className="cmp-n">Phase {row.n}</span>
              <span className="cmp-label">{row.label}</span>
              <span className={`pill ${row.matched ? (row.firstTry === false ? 'warn' : 'done') : 'locked'}`}>
                {row.matched ? (row.firstTry === false ? 'right after a detour' : 'matched') : 'differs'}
              </span>
            </div>
            <div className="cmp-pair">
              <div className="cmp-cell">
                <span className="cmp-k">You chose</span>
                <Chosen row={row} />
              </div>
              <div className="cmp-cell">
                <span className="cmp-k">Correct</span>
                {row.correct ? row.correct.text : <span className="cmp-none">not available</span>}
              </div>
            </div>
            <p className="cmp-diff"><span className="cmp-k">Difference</span> {row.difference}</p>
            {row.explored && row.explored.length > 0 && (
              <p className="cmp-explored">Also explored on this phase: {row.explored.join(' | ')}</p>
            )}
          </li>
        ))}
      </ol>
    </section>
  )
}

