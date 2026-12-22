// Deterministic seeded PRNG. No Math.random anywhere in the engine.
// mulberry32 is a small, well-known 32-bit generator: same seed => same stream,
// which is what makes a replay of a case byte-identical.

export interface Rng {
  readonly seed: string
  readonly count: number
  next(): number
  int(maxExclusive: number): number
  pick<T>(items: readonly T[]): T
  between(min: number, max: number): number
}

// cyrb128: string -> four 32-bit words, used as the mulberry32 state seed.
export function hashSeed(seed: string): [number, number, number, number] {
  let h1 = 1779033703
  let h2 = 3144134277
  let h3 = 1013904242
  let h4 = 2773480762
  for (let i = 0; i < seed.length; i++) {
    const k = seed.charCodeAt(i)
    h1 = h2 ^ Math.imul(h1 ^ k, 597399067)
    h2 = h3 ^ Math.imul(h2 ^ k, 2869860233)
    h3 = h4 ^ Math.imul(h3 ^ k, 951274213)
    h4 = h1 ^ Math.imul(h4 ^ k, 2716044179)
  }
  h1 = Math.imul(h3 ^ (h1 >>> 18), 597399067)
  h2 = Math.imul(h4 ^ (h2 >>> 22), 2869860233)
  h3 = Math.imul(h1 ^ (h3 >>> 17), 951274213)
  h4 = Math.imul(h2 ^ (h4 >>> 19), 2716044179)
  return [(h1 ^ h2 ^ h3 ^ h4) >>> 0, (h2 ^ h1) >>> 0, (h3 ^ h1) >>> 0, (h4 ^ h1) >>> 0]
}

export function createRng(seed: string): Rng {
  const [a] = hashSeed(seed)
  let state = a >>> 0
  let count = 0
  const next = (): number => {
    count += 1
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  return {
    seed,
    get count() {
      return count
    },
    next,
    int(maxExclusive: number): number {
      if (!Number.isInteger(maxExclusive) || maxExclusive <= 0) {
        throw new Error(`int(): maxExclusive must be a positive integer, got ${maxExclusive}`)
      }
      return Math.floor(next() * maxExclusive)
    },
    pick<T>(items: readonly T[]): T {
      if (items.length === 0) throw new Error('pick(): empty array')
      const item = items[Math.floor(next() * items.length)]
      // items.length > 0 and next() < 1, so item is always defined.
      return item as T
    },
    between(min: number, max: number): number {
      if (!(max >= min)) throw new Error(`between(): max (${max}) < min (${min})`)
      return min + next() * (max - min)
    },
  }
}

