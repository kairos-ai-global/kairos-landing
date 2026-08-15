import type { SiteContent } from '@/content/types'
import type { Locale } from '@/lib/locales'
import { BrandMark } from './BrandMark'
import { LocaleToggle } from './LocaleToggle'
import styles from './Footer.module.css'

export function Footer({ content, locale }: { content: SiteContent; locale: Locale }) {
  return (
    <footer className={styles.footer}>
      <div className={`wrap ${styles.inner}`}>
        <span className={styles.brand}>
          <BrandMark className={styles.mark} />
          Kairos
        </span>
        <span className={styles.tagline}>{content.footer.tagline}</span>
        <span className={styles.site}>aikairos.co</span>
        <LocaleToggle locale={locale} />
      </div>
    </footer>
  )
}
