// Formatting for the 3D model status line.
//
// The status line used to be assembled inline in the chart client, which appended " m" to a
// size string that already carried its own unit. That produced the literal text
// "patient 1.75 m m" under the bay view. The formatting lives here now: a caller may pass a
// size that already ends in a unit or a bare number, and the unit is appended exactly once.

export function formatAssetLine(loaded) {
  if (!loaded) return 'loading the exported Full Code asset...'
  if (loaded.error) return `model failed to load: ${loaded.error}`
  const bits = []
  if (loaded.meshes !== undefined && loaded.meshes !== null) bits.push(`${loaded.meshes} meshes`)
  if (loaded.materials !== undefined && loaded.materials !== null) bits.push(`${loaded.materials} materials`)
  if (loaded.clips !== undefined && loaded.clips !== null) bits.push(`${loaded.clips} clips`)
  if (loaded.playing) bits.push(`playing ${loaded.playing}`)
  const size = formatSize(loaded.sizeM)
  if (size) bits.push(size)
  if (loaded.bones !== undefined && loaded.bones !== null) bits.push(`${loaded.bones} bones`)
  return bits.length ? bits.join(' · ') : 'model loaded'
}

export function formatSize(sizeM) {
  if (!sizeM) return ''
  const text = String(sizeM).trim()
  // Already carries a unit at the end: keep it, never append a second one.
  if (/(\s|^)(m|cm|mm)$/i.test(text)) return text
  return `${text} m`
}

// Size text the 3D model reports, deliberately with no trailing unit so that a single
// formatter decides whether "m" is shown.
export function modelSizeLabel(heightM, alt = 'LowAcuity') {
  const h = Number(heightM) > 0 ? Number(heightM) : 1.75
  return `bay ${alt} · patient ${h.toFixed(2)}`
}

