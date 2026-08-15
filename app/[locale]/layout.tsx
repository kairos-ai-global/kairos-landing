import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { notFound } from 'next/navigation'
import { getContent } from '@/content'
import { LOCALES, isLocale } from '@/lib/locales'

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const content = getContent(locale)

  return {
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
    <>
      {/* The root layout renders <html lang="es"> and cannot see the locale
          param, so English pages would otherwise be mislabelled to screen
          readers and translation tools. This corrects the attribute for /en.
          The content is a locale string from a closed union, not user input. */}
      <script
        dangerouslySetInnerHTML={{
          __html: `document.documentElement.lang=${JSON.stringify(locale)}`,
        }}
      />
      {children}
    </>
  )
}
