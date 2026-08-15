import type { Locale } from '@/lib/locales'
import { es } from './es'
import { en } from './en'
import type { SiteContent } from './types'

const DICTIONARIES: Record<Locale, SiteContent> = { es, en }

export function getContent(locale: Locale): SiteContent {
  return DICTIONARIES[locale]
}

export type { SiteContent }
