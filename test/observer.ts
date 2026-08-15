import { vi } from 'vitest'

class MockIntersectionObserver {
  callback: IntersectionObserverCallback
  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback
    observers.push(this)
  }
  observe = vi.fn()
  unobserve = vi.fn()
  disconnect = vi.fn()
  takeRecords = vi.fn(() => [])
  root = null
  rootMargin = ''
  thresholds = []
}

export const observers: MockIntersectionObserver[] = []

/** Clear observers accumulated by previous tests in this file. */
export function resetObservers() {
  observers.length = 0
}

/** Fire an intersection for every element observed by every observer. */
export function triggerIntersection(isIntersecting: boolean) {
  for (const o of observers) {
    const targets = o.observe.mock.calls.map((c) => c[0] as Element)
    if (targets.length === 0) continue
    o.callback(
      targets.map((target) => ({ target, isIntersecting })) as IntersectionObserverEntry[],
      o as unknown as IntersectionObserver,
    )
  }
}

export function installBrowserMocks() {
  vi.stubGlobal('IntersectionObserver', MockIntersectionObserver)
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: false,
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
