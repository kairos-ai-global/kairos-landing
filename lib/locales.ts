export const LOCALES = ['es', 'en'] as const

export type Locale = (typeof LOCALES)[number]

export const DEFAULT_LOCALE: Locale = 'es'

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value)
}

/**
 * Pick the best supported locale from an Accept-Language header.
 * Falls back to DEFAULT_LOCALE when nothing matches.
 */
export function negotiateLocale(acceptLanguage: string | null): Locale {
  if (!acceptLanguage) return DEFAULT_LOCALE

  const ranked = acceptLanguage
    .split(',')
    .map((part) => {
      const [tag, ...params] = part.trim().split(';')
      const qParam = params.find((p) => p.trim().startsWith('q='))
      const parsed = qParam ? Number.parseFloat(qParam.trim().slice(2)) : 1
      const q = Number.isFinite(parsed) ? parsed : 1
      return { base: tag.trim().toLowerCase().split('-')[0], q }
    })
    .filter((entry) => entry.base.length > 0)
    .sort((a, b) => b.q - a.q)

  for (const entry of ranked) {
    if (isLocale(entry.base)) return entry.base
  }

  return DEFAULT_LOCALE
}
