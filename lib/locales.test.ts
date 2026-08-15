import { describe, expect, it } from 'vitest'
import { DEFAULT_LOCALE, isLocale, negotiateLocale } from '@/lib/locales'

describe('isLocale', () => {
  it('accepts supported locales', () => {
    expect(isLocale('es')).toBe(true)
    expect(isLocale('en')).toBe(true)
  })

  it('rejects anything else', () => {
    expect(isLocale('fr')).toBe(false)
    expect(isLocale('')).toBe(false)
    expect(isLocale('ES')).toBe(false)
  })
})

describe('negotiateLocale', () => {
  it('defaults to Spanish', () => {
    expect(DEFAULT_LOCALE).toBe('es')
  })

  it('matches a regional Spanish tag', () => {
    expect(negotiateLocale('es-CO,es;q=0.9,en;q=0.8')).toBe('es')
  })

  it('matches a regional English tag', () => {
    expect(negotiateLocale('en-US,en;q=0.9')).toBe('en')
  })

  it('honours quality values over document order', () => {
    expect(negotiateLocale('en;q=0.8,es;q=0.9')).toBe('es')
    expect(negotiateLocale('es;q=0.3,en;q=0.7')).toBe('en')
  })

  it('skips unsupported languages and takes the next best', () => {
    expect(negotiateLocale('fr-FR,fr;q=0.9,en;q=0.5')).toBe('en')
  })

  it('falls back to the default for unsupported or absent headers', () => {
    expect(negotiateLocale('fr-FR,de;q=0.9')).toBe('es')
    expect(negotiateLocale(null)).toBe('es')
    expect(negotiateLocale('')).toBe('es')
  })

  it('treats a malformed quality value as q=1', () => {
    expect(negotiateLocale('en;q=banana')).toBe('en')
  })
})
