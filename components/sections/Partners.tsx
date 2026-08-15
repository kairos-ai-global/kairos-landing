import type { SiteContent } from '@/content/types'
import { Reveal } from '@/components/motion/Reveal'
import styles from './Partners.module.css'

export function Partners({ content }: { content: SiteContent }) {
  const { partners } = content
  if (partners.names.length === 0) return null

  return (
    <section className={styles.partners}>
      <div className="wrap">
        <Reveal>
          <p className={styles.partnersKicker}>{partners.kicker}</p>
          <ul className={styles.names}>
            {partners.names.map((name) => (
              <li key={name} className={styles.name}>
                {name}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  )
}
