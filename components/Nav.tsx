'use client'

import { useEffect, useState } from 'react'
import type { SiteContent } from '@/content/types'
import type { Locale } from '@/lib/locales'
import { subscribe } from '@/components/motion/scrollStore'
import { BrandMark } from './BrandMark'
import { LocaleToggle } from './LocaleToggle'
import styles from './Nav.module.css'

export function Nav({ content, locale }: { content: SiteContent; locale: Locale }) {
  const [solid, setSolid] = useState(false)

  useEffect(() => {
    const update = () => setSolid(window.scrollY > 12)
    update()
    return subscribe(update)
  }, [])

  return (
    <header className={`${styles.nav} ${solid ? styles.solid : ''}`}>
      <div className={`wrap ${styles.inner}`}>
        <a className={styles.skip} href="#main">
          {content.nav.skipToContent}
        </a>
        <span className={styles.brand}>
          <BrandMark className={styles.mark} />
          Kairos
        </span>
        <div className={styles.right}>
          <LocaleToggle locale={locale} />
          <a className={styles.mini} href="#contact">
            {content.nav.cta}
          </a>
        </div>
      </div>
    </header>
  )
}
