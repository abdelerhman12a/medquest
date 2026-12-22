'use client'
import { useEffect, useState } from 'react'
import { REDUCED_MOTION_QUERY, readReducedMotionPreference } from './motion'

// Live prefers-reduced-motion for the React side.
//
// Starts false (the server and the first client render agree, so no hydration mismatch), then
// snycs to the real setting on mount and follows every change - a user who flips the OS switch
// mid-case stops the ECG and the idle animation right away, without reloading.
export function useReducedMotion() {
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined
    setReduced(readReducedMotionPreference(window))
    const mql = window.matchMedia(REDUCED_MOTION_QUERY)
    const onChange = (e) => setReduced(!!e.matches)
    // Older Safari only has the deprecated addListener; try both rather than pinning one.
    if (typeof mql.addEventListener === 'function') {
      mql.addEventListener('change', onChange)
      return () => mql.removeEventListener('change', onChange)
    }
    if (typeof mql.addListener === 'function') {
      mql.addListener(onChange)
      return () => mql.removeListener(onChange)
    }
    return undefined
  }, [])

  return reduced
}

export default useReducedMotion

