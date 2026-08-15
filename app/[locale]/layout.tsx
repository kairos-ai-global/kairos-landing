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

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const metadataBase = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'https://aikairos.co')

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
  if (!isLocale(locale)) notFound()
  return (
    <html lang={locale} className={`${geist.variable} ${geistMono.variable}`}>
      <body>{children}</body>
    </html>
  )
}
