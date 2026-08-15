import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { Geist, Geist_Mono } from 'next/font/google'
import { notFound } from 'next/navigation'
import { getContent } from '@/content'
import { LOCALES, isLocale } from '@/lib/locales'
import '../globals.css'

const geist = Geist({ subsets: ['latin'], variable: '--font-geist', display: 'swap' })
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono', display: 'swap' })

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }))
}

// generateStaticParams above returns only 'es' and 'en'. With this set,
// any other segment (e.g. /fr) is rejected by routing before this layout
// ever renders, so the broken "notFound() from inside the component that
// owns <html>/<body>" path never happens. The isLocale guard and notFound()
// call below stay as defence in depth; dynamicParams=false makes them
// unreachable in practice.
export const dynamicParams = false

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const metadataBase = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.aikairos.co')

  if (!isLocale(locale)) {
    // A 404 should not be indexable.
    return { metadataBase, robots: { index: false, follow: false } }
  }
  const content = getContent(locale)

  return {
    metadataBase,
    title: content.meta.title,
    description: content.meta.description,
    // This is a public marketing site. Never carry the design system's
    // noindex across from decks and client landings.
    robots: { index: true, follow: true },
    alternates: {
      canonical: `/${locale}`,
      languages: { es: '/es', en: '/en', 'x-default': '/es' },
    },
    openGraph: {
      title: content.meta.title,
      description: content.meta.description,
      locale: locale === 'es' ? 'es_CO' : 'en_US',
      type: 'website',
    },
  }
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  // Unreachable with dynamicParams=false; kept as defence in depth. If an
  // in-locale notFound() ever becomes reachable, this still can't style or
  // lang it correctly — that needs Next's experimental global-not-found.tsx.
  if (!isLocale(locale)) notFound()
  return (
    <html lang={locale} className={`${geist.variable} ${geistMono.variable}`}>
      <body>{children}</body>
    </html>
  )
}
