import { notFound } from 'next/navigation'
import { getContent } from '@/content'
import { isLocale } from '@/lib/locales'
import { Nav } from '@/components/Nav'
import { Footer } from '@/components/Footer'
import { Hero } from '@/components/sections/Hero'
import { Partners } from '@/components/sections/Partners'
import { Statement } from '@/components/sections/Statement'
import { HowItWorks } from '@/components/sections/HowItWorks'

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
      <main id="main">
        <Hero content={content} />
        <Partners content={content} />
        <Statement content={content} />
        <HowItWorks content={content} />
      </main>
      <Footer content={content} locale={locale} />
    </>
  )
}
