import { ImageResponse } from 'next/og'
import { getContent } from '@/content'
import { LOCALES, isLocale, DEFAULT_LOCALE } from '@/lib/locales'

export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export const alt = 'Kairos'

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }))
}

export default async function OpengraphImage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const content = getContent(isLocale(locale) ? locale : DEFAULT_LOCALE)

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: '#ffffff',
          padding: '84px 88px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          {/* Brand mark. Decoration only, it never carries text. */}
          <svg width="64" height="64" viewBox="0 0 32 32" fill="none">
            <path d="M4 3 L14 16 L4 29 L10.5 29 L20.5 16 L10.5 3 Z" fill="#469DD8" />
            <path d="M18.5 16 L28 3 L21.5 3 L15.5 11.2 Z" fill="#469DD8" fillOpacity="0.55" />
            <path d="M15.5 20.8 L21.5 29 L28 29 L18.5 16 Z" fill="#469DD8" fillOpacity="0.55" />
          </svg>
          <div style={{ fontSize: 52, fontWeight: 700, color: '#1d1d1f', letterSpacing: '-0.02em' }}>
            Kairos
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            fontSize: 72,
            fontWeight: 700,
            color: '#1d1d1f',
            letterSpacing: '-0.03em',
            lineHeight: 1.1,
          }}
        >
          {content.meta.title}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div style={{ width: 96, height: 4, background: '#0F6BA8' }} />
          <div style={{ fontSize: 30, color: '#6e6e73' }}>{content.footer.tagline}</div>
        </div>
      </div>
    ),
    size,
  )
}
