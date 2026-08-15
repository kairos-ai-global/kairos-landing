import { renderHook } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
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

function Probe() {
  const reduced = useReducedMotion()
  return <>{String(reduced)}</>
}

describe('useReducedMotion', () => {
  afterEach(() => {
    // Restore the harness default (matches: false) instead of
    // vi.unstubAllGlobals(), which would also strip the IntersectionObserver
    // stub installed globally in test/observer.ts with nothing in this file
    // reinstating it for later tests.
    stubMatchMedia(false)
  })

  it('renders false server-side even when the OS preference is on, because renderToString never runs effects', () => {
    // The server has no window to read a preference from. This stub reports
    // matches: true purely to prove the render path itself never consults
    // matchMedia: if the hook regressed to reading it during render (e.g.
    // useState(() => window.matchMedia(...).matches)), this would render
    // "true" and the assertion below would fail.
    stubMatchMedia(true)

    const html = renderToString(<Probe />)

    expect(html).toContain('false')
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
