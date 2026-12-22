// Deterministic option ordering.
//
// The authored case data lists the correct option first (`id: 'a'`, correct: true), so the
// rendered order used to give the answer away: the right choice was always the A button.
// Here the order is shuffled with a seed derived from the case id and the phase number, which
// means: the same case + the same phase always renders the same order on every server, in
// every session, after any reload (so no flicker, no re-learning the layout), but different
// phases of the same case and different cases get different positions for the correct answer.
//
// Only the presentation order changes. Option ids are untouched, so the engine still scores
// the same ids and the authored data (and the exported source) stays readable.

// FNV-1a 32-bit string hash - small, stable across runtimes, no dependency.
export function hashSeed(str) {
  let h = 0x811c9dc5
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return h >>> 0
}

// mulberry32 PRNG: given the same seed, the same sequence of numbers.
export function mulberry32(seed) {
  let a = seed >>> 0
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Fisher-Yates with a seeded PRNG. Returns a new array; never mutates the input.
export function seededShuffle(list, seedString) {
  const out = [...list]
  const rand = mulberry32(hashSeed(String(seedString)))
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    const tmp = out[i]
    out[i] = out[j]
    out[j] = tmp
  }
  return out
}

// The order used everywhere a stage's options are shown to a learner.
export function orderOptions(caseId, stageIndex, options) {
  const list = Array.isArray(options) ? options : []
  if (list.length < 2) return [...list]
  return seededShuffle(list, `${caseId}#phase-${stageIndex + 1}`)
}

