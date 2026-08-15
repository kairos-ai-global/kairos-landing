import { beforeEach, describe, expect, it } from 'vitest'
import { checkRateLimit, resetRateLimit, WINDOW_MS, MAX_PER_WINDOW } from '@/lib/rateLimit'

beforeEach(() => {
  resetRateLimit()
})

describe('checkRateLimit', () => {
  it('allows requests up to the limit', () => {
    for (let i = 0; i < MAX_PER_WINDOW; i++) {
      expect(checkRateLimit('1.2.3.4', 1000)).toBe(true)
    }
  })

  it('blocks the request after the limit', () => {
    for (let i = 0; i < MAX_PER_WINDOW; i++) checkRateLimit('1.2.3.4', 1000)
    expect(checkRateLimit('1.2.3.4', 1000)).toBe(false)
  })

  it('tracks each key independently', () => {
    for (let i = 0; i < MAX_PER_WINDOW; i++) checkRateLimit('1.2.3.4', 1000)
    expect(checkRateLimit('5.6.7.8', 1000)).toBe(true)
  })

  it('allows again once the window has passed', () => {
    for (let i = 0; i < MAX_PER_WINDOW; i++) checkRateLimit('1.2.3.4', 1000)
    expect(checkRateLimit('1.2.3.4', 1000)).toBe(false)
    expect(checkRateLimit('1.2.3.4', 1000 + WINDOW_MS + 1)).toBe(true)
  })
})
