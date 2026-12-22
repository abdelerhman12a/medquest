/**
 * Deterministic playthrough of both ported cases: preferred path only, printed as a transcript.
 * Doubles as a receipt that the same seed produces the same transcript in separate processes.
 * Run: npm run demo:engine
 */
import {
  applyDecision,
  createSession,
  ehecCase,
  forearmAbscessCase,
  hashState,
  resolveOutcome,
  safeParseCase,
} from '../build/engine/index.js'

for (const doc of [ehecCase, forearmAbscessCase]) {
  console.log(`CASE ${doc.id} | schema: ${safeParseCase(doc).ok ? 'valid' : 'INVALID'}`)
  let state = createSession(doc, 'demo-seed')
  for (const phase of doc.phases) {
    const option = phase.options.find(o => o.preferred)
    const result = applyDecision(doc, state, option.id)
    state = result.state
    console.log(
      `  t${state.tick} ${phase.id} [${phase.kind}] -> ${option.id} preferred=${result.preferred}` +
        ` review=${result.reviewRequired} claims=${result.claimIds.join('+')}` +
        ` events=${result.eventsFired.join(',') || '-'}`,
    )
  }
  const outcome = resolveOutcome(doc, state)
  console.log(`  vitals ${JSON.stringify(state.vitals)} labs ${JSON.stringify(state.labs)}`)
  console.log(`  hash ${hashState(state)} | band ${outcome.outcomeBandId} | prediction matched ${outcome.matchedPreferred}`)
  console.log(`  rng draws ${state.rngCount} trace ${JSON.stringify(state.rngTrace)}`)
  console.log(`  log ${state.log.map(e => `${e.seq}:${e.type}:${e.optionId ?? e.eventId ?? ''}`).join(' ')}`)
  console.log(`  needs clinician review: ${doc.claims.filter(c => c.reviewRequired).map(c => c.id).join(', ')}`)
}

