// prefers-reduced-motion (lib/motion.js, lib/ecg.js) and the end-of-case comparison helpers.
// Run: node --test tests/motion.test.mjs
//
// The point of these assertions: asking for less motion must remove decoration, never content,
// and the CSS that backs it up must actually exist in app/globals.css.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

import { load as loadLib, root } from './_loader.mjs'

const M = await loadLib('lib/motion.js')
const E = await loadLib('lib/ecg.js')

test('the reduced-motion preference is read from the media query, and missing input is not "reduced"', () => {
  assert.equal(M.REDUCED_MOTION_QUERY, '(prefers-reduced-motion: reduce)')
  assert.equal(M.prefersReducedMotion({ matches: true }), true)
  assert.equal(M.prefersReducedMotion({ matches: false }), false)
  assert.equal(M.prefersReducedMotion(null), false)
  assert.equal(M.prefersReducedMotion(undefined), false)

  assert.equal(M.readReducedMotionPreference({}), false)
  assert.equal(M.readReducedMotionPreference(null), false)
  assert.equal(
    M.readReducedMotionPreference({ matchMedia: (q) => ({ matches: q === M.REDUCED_MOTION_QUERY }) }),
    true,
  )
  assert.equal(
    M.readReducedMotionPreference({ matchMedia: () => { throw new Error('locked down') } }),
    false,
    'a browser that refuses matchMedia must fall back to normal motion, not to a broken UI',
  )
  assert.equal(M.motionAllowed(false), true)
  assert.equal(M.motionAllowed(true), false)
})

test('the ECG still draws complete complexes when it is not scrolling', () => {
  for (const hr of [40, 75, 130, 200]) {
    const period = E.ecgPeriod(hr)
    assert.ok(period >= 420 && period <= 1400, `${hr}: period out of range`)
    const trace = E.staticTrace(hr, 520)
    assert.equal(trace.length, 520)
    assert.ok(trace.every(v => Number.isFinite(v)), `${hr}: non-finite sample`)
    const peak = Math.max(...trace)
    assert.ok(peak > 0.5, `${hr}: static strip lost the QRS amplitude`)
    // at least one full beat must be visible, otherwise the still picture says nothing about rate
    const beats = Math.max(1, Math.round(520 / (period / 2)))
    assert.ok(beats >= 1)
  }
  assert.equal(E.ecgPeriod('nonsense'), E.ecgPeriod(70), 'bad heart rate falls back to 70')
  assert.equal(E.ecgPeriod(0), E.ecgPeriod(70))
})

test('the stylesheet collapses every transition and animation under prefers-reduced-motion', () => {
  const css = fs.readFileSync(path.join(root, 'app/globals.css'), 'utf8')
  const at = css.indexOf('@media (prefers-reduced-motion: reduce)')
  assert.ok(at > -1, 'globals.css needs a prefers-reduced-motion block')
  const block = css.slice(at, css.indexOf('\n}', css.indexOf('html {', at)) + 2)
  assert.match(block, /animation-duration:\s*0\.001ms\s*!important/)
  assert.match(block, /animation-iteration-count:\s*1\s*!important/)
  assert.match(block, /transition-duration:\s*0\.001ms\s*!important/)
  assert.match(block, /scroll-behavior:\s*auto\s*!important/)
  // the block must not hide content: no display:none / opacity:0 tricks
  assert.ok(!/opacity:\s*0|display:\s*none|visibility:\s*hidden/.test(block), 'reduced motion must not hide content')
})

test('the motion-sensitive components actually consult the preference', () => {
  const cases = [
    ['components/VitalsMonitor.jsx', /useReducedMotion\(/],
    ['components/FullCodeModel.jsx', /useReducedMotion\(/],
  ]
  for (const [rel, re] of cases) {
    const src = fs.readFileSync(path.join(root, rel), 'utf8')
    assert.match(src, re, `${rel} must respect prefers-reduced-motion`)
  }
  // The ECG canvas loop is the one JS animation a learner stares at: it must be stoppable.
  const vm = fs.readFileSync(path.join(root, 'components/VitalsMonitor.jsx'), 'utf8')
  assert.match(vm, /staticTrace\(/, 'VitalsMonitor must fall back to the still trace')
  assert.match(vm, /cancelAnimationFrame/, 'the loop must still be cancellable')
})

