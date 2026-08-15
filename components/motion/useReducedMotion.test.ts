import { renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useReducedMotion } from '@/components/motion/useReducedMotion'

function stubMatchMedia(matches: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  )
}

describe('useReducedMotion', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('returns false on the initial render', () => {
    // Default test harness stub already reports matches: false; the
    // hook's own initial state (before any effect runs) is also false,
    // which is the hydration-safety property this hook exists for.
    const { result } = renderHook(() => useReducedMotion())
    expect(result.current).toBe(false)
  })

  it('reflects a true matchMedia preference after effects flush', () => {
    stubMatchMedia(true)

    // renderHook wraps the initial render (and its effects) in act(),
    // the same flush mechanism Reveal.test.tsx uses explicitly for
    // its intersection callback.
    const { result } = renderHook(() => useReducedMotion())

    expect(result.current).toBe(true)
  })
})
