import Image from 'next/image'
import type { SiteContent } from '@/content/types'
import { Reveal } from '@/components/motion/Reveal'
import styles from './Partners.module.css'

export function Partners({ content }: { content: SiteContent }) {
  const { partners } = content
  if (partners.items.length === 0) return null

  return (
    <section className={styles.partners}>
      <div className="wrap">
        <Reveal>
          <p className={styles.partnersKicker}>{partners.kicker}</p>
          <ul className={styles.logos}>
            {partners.items.map((partner) => (
              <li key={partner.name}>
                {/* The partner's own mark, at their own colors. A logo is not
                    ours to recolor, so this is the one place the monochrome
                    plus single accent rule does not apply. */}
                <Image
                  className={styles.logo}
                  src={partner.logo}
                  alt={partner.name}
                  width={300}
                  height={77}
                />
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  )
}
