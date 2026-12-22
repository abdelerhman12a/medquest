// The bedside ECG trace, kept as pure functions so its shape can be tested without a canvas.
//
// It is a synthetic ECG-*like* waveform for the case panel, not telemetry: a small P, a sharp
// QRS spike and a T wave, repeating at a period pulled from the heart rate. Under
// prefers-reduced-motion the same complex is drawn once, statically, instead of scrolling.
const MIN_PERIOD = 420
const MAX_PERIOD = 1400

export function ecgPeriod(hr) {
  const h = Number(hr)
  const rate = Number.isFinite(h) && h > 0 ? Math.min(h, 220) : 70
  return Math.max(MAX_PERIOD - rate * 8, MIN_PERIOD)
}

// One sample of the waveform at pixel/time position x.
export function ecgSample(hr, x) {
  const period = ecgPeriod(hr)
  const ph = (((x % period) + period) % period) / period
  if (ph < 0.1) return Math.sin((ph / 0.1) * Math.PI) * 0.08
  if (ph < 0.16) return -0.12
  if (ph < 0.22) return ((ph - 0.16) / 0.06) * 1.0 - 0.12
  if (ph < 0.28) return 0.88 - ((ph - 0.22) / 0.06) * 1.1
  if (ph < 0.34) return -0.22 + ((ph - 0.28) / 0.06) * 0.22
  if (ph < 0.55) return 0
  if (ph < 0.75) return Math.sin(((ph - 0.55) / 0.2) * Math.PI) * 0.15
  return 0
}

// A still trace spanning the whole strip: the reduced-motion picture. Same complexes, same
// amplitude, no scroll - so a student who asked for less motion still sees rate and rhythm at
// a glance.
export function staticTrace(hr, width = 520) {
  const n = Math.max(2, Math.round(Number(width) || 520))
  const period = ecgPeriod(hr)
  const out = new Array(n)
  // Fit whole complexes across the strip (at least one) so the still picture never shows half
  // a QRS cut off at the edge.
  const beats = Math.max(1, Math.round(n / (period / 2)))
  const span = period * beats
  for (let i = 0; i < n; i++) out[i] = ecgSample(hr, (i / (n - 1)) * span)
  return out
}

