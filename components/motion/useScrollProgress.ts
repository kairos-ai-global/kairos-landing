'use client'

import { type RefObject, useEffect, useState } from 'react'
import { subscribe } from './scrollStore'

/**
 * How far a section has travelled through the viewport, 0 to 1.
 * `top` is the section's bounding-rect top, negative once it scrolls past.
 */
export function progressFor(top: number, sectionHeight: number, viewportHeight: number): number {
  const travel = sectionHeight - viewportHeight
  if (travel <= 0) return 0
  const raw = -top / travel
  return Math.max(0, Math.min(1, raw))
}

export function useScrollProgress(ref: RefObject<HTMLElement | null>): number {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const update = () => {
      const el = ref.current
      if (!el) return
      setProgress(progressFor(el.getBoundingClientRect().top, el.offsetHeight, window.innerHeight))
    }

    update()
    return subscribe(update)
  }, [ref])

  return progress
}
