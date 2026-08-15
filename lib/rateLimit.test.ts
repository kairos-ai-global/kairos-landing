import { beforeEach, describe, expect, it } from 'vitest'
import {
  checkRateLimit,
  resetRateLimit,
  bucketCount,
  WINDOW_MS,
  MAX_PER_WINDOW,
  MAX_TRACKED_KEYS,
} from '@/lib/rateLimit'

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

  it('evicts expired buckets instead of growing without bound', () => {
    checkRateLimit('1.2.3.4', 1000)
    checkRateLimit('5.6.7.8', 1000)
    expect(bucketCount()).toBe(2)

    // A call far enough past the window sweeps every stale bucket,
    // including ones it did not itself touch, before recording its own.
    checkRateLimit('9.9.9.9', 1000 + WINDOW_MS + 1)
    expect(bucketCount()).toBe(1)
  })

  it('fails open on a brand new key once the tracked-key cap is hit', () => {
    for (let i = 0; i < MAX_TRACKED_KEYS; i++) {
      expect(checkRateLimit(`key-${i}`, 1000)).toBe(true)
    }
    expect(bucketCount()).toBe(MAX_TRACKED_KEYS)

    // The map is full and this key has never been seen. Rather than block
    // it (fail closed) or evict an existing tracked key, the limiter lets
    // it through and does not grow the map further.
    expect(checkRateLimit('overflow-key', 1000)).toBe(true)
    expect(bucketCount()).toBe(MAX_TRACKED_KEYS)
  })
})
