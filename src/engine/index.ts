// Public surface of the MedQuest causal engine. Pure TypeScript: no React, no Three, no DOM,
// no network, no wall clock. Importing anything from here is safe on the server.
export * from './types.js'
export { createRng, hashSeed, type Rng } from './prng.js'
export { createQueue, stepModifiers, modifierFactor, type Queue } from './queue.js'
export { createLog, appendEntry, assertAppendOnly, decisionsOf, countRewinds } from './log.js'
export { parseCase, safeParseCase, caseDocumentSchema } from './schema.js'
export {
  applyDecision,
  claimById,
  claimsFor,
  createSession,
  currentPhase,
  decisionCount,
  hashState,
  resolveOutcome,
  rewindToCheckpoint,
  takeSnapshot,
  type PredictionOutcome,
} from './engine.js'
export { ehecCase } from './data/ehec.js'
export { forearmAbscessCase } from './data/forearm-abscess.js'

