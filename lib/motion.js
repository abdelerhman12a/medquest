// prefers-reduced-motion helpers.
//
// The preference is a user's own setting (OS or browser): when it is set, decorative motion
// stops and nothing is lost - the ECG trace still shows a full complex, the patient is still
// rendered, the findings still open. This module holds the pure part so it can be tested in
// node; the React hook lives in ./useReducedMotion.js.
//
// It is deliberately free of imports and of any DOM access at module scope, so the server
// render and the test suite can both use it.
export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

// A MediaQueryList (or anything with a boolean `matches`) -> does the user want less motion?
// Anything missing or unreadable counts as "no preference", which is the default behaviour.
export function prefersReducedMotion(mediaQueryList) {
  return !!(mediaQueryList && mediaQueryList.matches)
}

// Should an animation loop be allowed to run? One place to ask, so no component invents its
// own reading of the preference.
export function motionAllowed(reduced) {
  return !reduced
}

// Reads the preference off a window-like object. Safe when there is no window (SSR, tests),
// and safe when matchMedia is missing or throws (locked-down embedded browsers).
export function readReducedMotionPreference(win) {
  try {
    if (!win || typeof win.matchMedia !== 'function') return false
    return prefersReducedMotion(win.matchMedia(REDUCED_MOTION_QUERY))
  } catch {
    return false
  }
}

