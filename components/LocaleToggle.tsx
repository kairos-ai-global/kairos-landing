'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { Locale } from '@/lib/locales'
import styles from './LocaleToggle.module.css'

const LABEL: Record<Locale, string> = { es: 'Español', en: 'English' }

export function swapLocale(pathname: string, other: Locale): string {
  const match = pathname.match(/^\/(es|en)(\/.*)?$/)
  return `/${other}${match?.[2] ?? ''}`
}

export function LocaleToggle({ locale }: { locale: Locale }) {
  const pathname = usePathname()
  const other: Locale = locale === 'es' ? 'en' : 'es'
  const href = swapLocale(pathname, other)

  return (
    <Link className={styles.toggle} href={href} lang={other} hrefLang={other}>
      {LABEL[other]}
    </Link>
  )
}
