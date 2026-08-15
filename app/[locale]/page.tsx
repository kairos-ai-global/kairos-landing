import { getContent } from '@/content'
import { isLocale } from '@/lib/locales'
import { notFound } from 'next/navigation'

export default async function LandingPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const content = getContent(locale)

  return <main>{content.hero.titleAccent}</main>
}
