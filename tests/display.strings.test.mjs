// Chart display strings: the bedside footer must never print a duplicated unit
// ("patient 1.75 m m" was on /chart/bay-2 before this).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { formatAssetLine, formatSize, modelSizeLabel } from '../lib/modelStatus.js'

test('formatAssetLine prints the patient size with exactly one unit', () => {
  const line = formatAssetLine({
    meshes: 120, materials: 8, clips: 3, playing: 'idle', bones: 118,
    sizeM: modelSizeLabel(1.75), error: null,
  })
  assert.match(line, /bay LowAcuity · patient 1\.75 m/)
  assert.doesNotMatch(line, /m m/)
  assert.equal((line.match(/ m\b/g) || []).length, 1)
})

test('formatSize never doubles a unit that is already present', () => {
  assert.equal(formatSize('patient 1.75 m'), 'patient 1.75 m')
  assert.equal(formatSize('patient 175 cm'), 'patient 175 cm')
  assert.equal(formatSize('patient 1.75'), 'patient 1.75 m')
  assert.equal(formatSize(1.75), '1.75 m')
  assert.equal(formatSize(null), '')
})

test('modelSizeLabel carries no unit of its own', () => {
  assert.equal(modelSizeLabel(1.75), 'bay LowAcuity · patient 1.75')
  assert.doesNotMatch(modelSizeLabel(1.68), / m/)
  // A missing height falls back to the asset native 1.75 m rather than printing NaN.
  assert.match(modelSizeLabel(undefined), /patient 1\.75$/)
})

test('the chart footer is built only through the shared formatter', async () => {
  const src = await readFile(new URL('../app/chart/[chartId]/chart-client.jsx', import.meta.url), 'utf8')
  assert.match(src, /formatAssetLine\(/)
  // No inline string that appends " m" to the model's own size text.
  assert.doesNotMatch(src, /sizeM\}\s*m`/)
})

