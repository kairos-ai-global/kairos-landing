import { describe, expect, it } from 'vitest'
import { progressFor } from '@/components/motion/useScrollProgress'

describe('progressFor', () => {
  const VH = 800
  const SECTION = 2400 // 300vh, travel distance is 2400 - 800 = 1600

  it('is 0 before the section reaches the top of the viewport', () => {
    expect(progressFor(1200, SECTION, VH)).toBe(0)
    expect(progressFor(0, SECTION, VH)).toBe(0)
  })

  it('is 0.5 at the midpoint of the travel', () => {
    expect(progressFor(-800, SECTION, VH)).toBeCloseTo(0.5)
  })

  it('is 1 once the section has fully passed', () => {
    expect(progressFor(-1600, SECTION, VH)).toBe(1)
    expect(progressFor(-99999, SECTION, VH)).toBe(1)
  })

  it('clamps to 0..1', () => {
    const values = [-99999, -1600, -800, 0, 1200].map((t) => progressFor(t, SECTION, VH))
    for (const v of values) {
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThanOrEqual(1)
    }
  })

  it('returns 0 rather than dividing by zero when the section is shorter than the viewport', () => {
    expect(progressFor(-100, 600, VH)).toBe(0)
    expect(progressFor(-100, VH, VH)).toBe(0)
  })
})
