import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

// Vitest runs from the project root. `__dirname` does not exist in ESM.
const css = readFileSync(resolve(process.cwd(), 'app/globals.css'), 'utf8')

function tokenValue(name: string): string {
  const match = css.match(new RegExp(`--${name}\\s*:\\s*([^;]+);`))
  if (!match) throw new Error(`token --${name} not found in globals.css`)
  return match[1].trim()
}

function channel(v: number): number {
  const s = v / 255
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
}

function luminance(hex: string): number {
  const h = hex.replace('#', '')
  const r = parseInt(h.slice(0, 2), 16)
  const g = parseInt(h.slice(2, 4), 16)
  const b = parseInt(h.slice(4, 6), 16)
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

function reducedMotionBlock(): string {
  const match = css.match(/@media\s*\(prefers-reduced-motion\s*:\s*reduce\)\s*\{([\s\S]*?)\n\}/)
  if (!match) throw new Error('prefers-reduced-motion block not found in globals.css')
  return match[1]
}

describe('design tokens', () => {
  it('defines the Kairos brand blue', () => {
    expect(tokenValue('brand').toLowerCase()).toBe('#469dd8')
  })

  it('accent passes WCAG AA for body text on white', () => {
    expect(contrast(tokenValue('accent'), '#ffffff')).toBeGreaterThanOrEqual(4.5)
  })

  it('accent-deep passes WCAG AA for body text on white', () => {
    expect(contrast(tokenValue('accent-deep'), '#ffffff')).toBeGreaterThanOrEqual(4.5)
  })

  it('body ink passes WCAG AA on the light canvas', () => {
    expect(contrast(tokenValue('ink'), tokenValue('bg'))).toBeGreaterThanOrEqual(4.5)
  })

  it('secondary ink passes WCAG AA on the light canvas', () => {
    expect(contrast(tokenValue('ink-2'), tokenValue('bg'))).toBeGreaterThanOrEqual(4.5)
  })

  it('ships the reduced-motion kill switch', () => {
    expect(css).toMatch(/prefers-reduced-motion\s*:\s*reduce/)
  })

  it('reduced-motion kill switch neutralises transitions, not only animations', () => {
    // animation-duration alone does not stop CSS transitions (.cta:hover,
    // .card:hover, .link:hover .chev all animate via `transition`, not
    // `animation`), so the kill switch must also override transition-duration.
    expect(reducedMotionBlock()).toMatch(/transition-duration\s*:\s*\.01ms\s*!important/)
  })
})
