import type { SiteContent } from '@/content/types'
import { Reveal } from '@/components/motion/Reveal'
import styles from './Hero.module.css'

export function Hero({ content }: { content: SiteContent }) {
  const { hero } = content

  return (
    <header className={styles.hero}>
      <div className={styles.glow} aria-hidden="true" />
      <div className={`wrap ${styles.inner}`}>
        <Reveal className={styles.eyebrow}>
          <span className={styles.dot} aria-hidden="true" />
          {hero.eyebrow}
        </Reveal>

        <Reveal delay={80}>
          <h1 className={styles.title}>
            {hero.titleLead}
            <span>{hero.titleAccent}</span>
            {hero.titleTail}
          </h1>
        </Reveal>

        <Reveal delay={160}>
          <p className={styles.sub}>{hero.sub}</p>
        </Reveal>

        <Reveal delay={240} className={styles.ctaRow}>
          <a className="cta" href="#contact">
            {hero.ctaPrimary}
          </a>
          <a className="cta cta-ghost" href="#product">
            {hero.ctaSecondary}
          </a>
        </Reveal>
      </div>
    </header>
  )
}
