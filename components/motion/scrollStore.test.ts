import { afterEach, describe, expect, it, vi } from 'vitest'
import { subscribe } from '@/components/motion/scrollStore'

afterEach(() => {
  vi.restoreAllMocks()
})

describe('scrollStore', () => {
  it('attaches exactly one scroll listener regardless of subscriber count', () => {
    const addSpy = vi.spyOn(window, 'addEventListener')
    const a = subscribe(() => {})
    const b = subscribe(() => {})
    const scrollCalls = addSpy.mock.calls.filter(([type]) => type === 'scroll')
    expect(scrollCalls).toHaveLength(1)
    a()
    b()
  })

  it('notifies every subscriber on scroll', async () => {
    const first = vi.fn()
    const second = vi.fn()
    const unsubA = subscribe(first)
    const unsubB = subscribe(second)

    window.dispatchEvent(new Event('scroll'))
    await new Promise((r) => requestAnimationFrame(() => r(null)))

    expect(first).toHaveBeenCalled()
    expect(second).toHaveBeenCalled()
    unsubA()
    unsubB()
  })

  it('stops notifying after unsubscribe', async () => {
    const fn = vi.fn()
    const unsub = subscribe(fn)
    unsub()

    window.dispatchEvent(new Event('scroll'))
    await new Promise((r) => requestAnimationFrame(() => r(null)))

    expect(fn).not.toHaveBeenCalled()
  })

  it('coalesces bursts of scroll events into one frame', async () => {
    const fn = vi.fn()
    const unsub = subscribe(fn)

    window.dispatchEvent(new Event('scroll'))
    window.dispatchEvent(new Event('scroll'))
    window.dispatchEvent(new Event('scroll'))
    await new Promise((r) => requestAnimationFrame(() => r(null)))

    expect(fn).toHaveBeenCalledTimes(1)
    unsub()
  })
})
