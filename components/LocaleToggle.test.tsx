import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { LocaleToggle, swapLocale } from '@/components/LocaleToggle'

vi.mock('next/navigation', () => ({
  usePathname: () => '/es',
}))

describe('LocaleToggle', () => {
  it('links to the other locale', () => {
    render(<LocaleToggle locale="es" />)
    expect(screen.getByRole('link', { name: /english/i })).toHaveAttribute('href', '/en')
  })

  it('marks the current locale for assistive technology', () => {
    render(<LocaleToggle locale="es" />)
    expect(screen.getByRole('link', { name: /english/i })).toHaveAttribute('lang', 'en')
  })
})

describe('swapLocale', () => {
  it('swaps the locale segment of a bare locale root', () => {
    expect(swapLocale('/es', 'en')).toBe('/en')
  })

  it('swaps the locale segment and preserves the rest of the path', () => {
    expect(swapLocale('/es/foo', 'en')).toBe('/en/foo')
  })

  it('swaps back to the other direction', () => {
    expect(swapLocale('/en/foo', 'es')).toBe('/es/foo')
  })

  it('falls back to the other locale root when the path has no locale segment', () => {
    expect(swapLocale('/', 'en')).toBe('/en')
  })
})
