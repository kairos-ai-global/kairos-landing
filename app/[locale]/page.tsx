import { notFound } from 'next/navigation'
import { getContent } from '@/content'
import { isLocale } from '@/lib/locales'
import { Nav } from '@/components/Nav'
import { Footer } from '@/components/Footer'

export default async function LandingPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const content = getContent(locale)

  return (
    <>
      <Nav content={content} locale={locale} />
      <main id="main" />
      <Footer content={content} locale={locale} />
    </>
  )
}
