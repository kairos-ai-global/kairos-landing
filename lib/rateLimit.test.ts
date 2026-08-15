import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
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

// Restore here, not with a trailing warn.mockRestore() inside each test: a
// failing assertion aborts the test body, so an inline restore would be
// skipped and the console.warn spy would leak into every later test in the
// file, turning one real failure into a cascade of confusing ones.
afterEach(() => {
  vi.restoreAllMocks()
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

  it('evicts the oldest bucket and RECORDS the new key once the cap is hit', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})

    for (let i = 0; i < MAX_TRACKED_KEYS; i++) {
      expect(checkRateLimit(`key-${i}`, 1000)).toBe(true)
    }
    expect(bucketCount()).toBe(MAX_TRACKED_KEYS)

    // The map is full and this key has never been seen. It is admitted, the
    // oldest resident is evicted to make room, and the map does not grow.
    expect(checkRateLimit('overflow-key', 1000)).toBe(true)
    expect(bucketCount()).toBe(MAX_TRACKED_KEYS)

    // The point of the change: the new key is TRACKED, not waved through
    // unrecorded, so it is still subject to the limit.
    for (let i = 1; i < MAX_PER_WINDOW; i++) {
      expect(checkRateLimit('overflow-key', 1000)).toBe(true)
    }
    expect(checkRateLimit('overflow-key', 1000)).toBe(false)
  })

  it('evicts the OLDEST key, not an arbitrary one', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})

    // key-0 is inserted first, so it is the oldest resident.
    for (let i = 0; i < MAX_TRACKED_KEYS; i++) checkRateLimit(`key-${i}`, 1000)
    // Exhaust the newest key's allowance so a surviving bucket is provable.
    for (let i = 1; i < MAX_PER_WINDOW; i++) {
      checkRateLimit(`key-${MAX_TRACKED_KEYS - 1}`, 1000)
    }

    checkRateLimit('overflow-key', 1000)

    // key-0 was evicted: it gets a brand new window rather than resuming a
    // spent one, so all MAX_PER_WINDOW attempts are available again.
    for (let i = 0; i < MAX_PER_WINDOW; i++) {
      expect(checkRateLimit('key-0', 1000)).toBe(true)
    }
    // The newest key was NOT evicted: its exhausted bucket survived.
    expect(checkRateLimit(`key-${MAX_TRACKED_KEYS - 1}`, 1000)).toBe(false)
  })

  it('warns exactly once when the cap is first reached', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

    for (let i = 0; i < MAX_TRACKED_KEYS; i++) checkRateLimit(`key-${i}`, 1000)
    expect(warn).not.toHaveBeenCalled()

    checkRateLimit('overflow-a', 1000)
    checkRateLimit('overflow-b', 1000)
    checkRateLimit('overflow-c', 1000)

    expect(warn).toHaveBeenCalledTimes(1)
  })

  it('recovers to normal capacity once the flood stops and windows expire', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})

    for (let i = 0; i < MAX_TRACKED_KEYS; i++) checkRateLimit(`key-${i}`, 1000)
    expect(bucketCount()).toBe(MAX_TRACKED_KEYS)

    // One call past the window sweeps every stale bucket before recording.
    expect(checkRateLimit('after-flood', 1000 + WINDOW_MS + 1)).toBe(true)
    expect(bucketCount()).toBe(1)
  })
})
