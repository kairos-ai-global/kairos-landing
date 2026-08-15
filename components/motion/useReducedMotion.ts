'use client'

import { useEffect, useState } from 'react'

/**
 * Reduced-motion preference, hydration-safe.
 *
 * Returns false on the first client render so it matches what the server
 * emitted, then updates in an effect. Reading matchMedia during render
 * instead would produce a hydration mismatch for users who have the
 * preference enabled. First paint stays correct regardless, because the
 * prefers-reduced-motion CSS block does not depend on this value.
 */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduced(query.matches)
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches)
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  return reduced
}
