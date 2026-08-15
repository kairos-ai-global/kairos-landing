import type { SiteContent } from '@/content/types'
import { Reveal } from '@/components/motion/Reveal'
import { TelemetryVisual } from './TelemetryVisual'
import { PrivateVisual } from './PrivateVisual'
import styles from './Pillars.module.css'

const VISUALS = [
  (visuals: SiteContent['visuals']) => <TelemetryVisual liveLabel={visuals.liveLabel} />,
  (visuals: SiteContent['visuals']) => <PrivateVisual boundaryLabel={visuals.boundaryLabel} />,
]

export function Pillars({ content }: { content: SiteContent }) {
  if (process.env.NODE_ENV !== 'production' && content.pillars.length !== VISUALS.length) {
    throw new Error(
      `Pillars supports exactly ${VISUALS.length} pillars, received ${content.pillars.length}. Add a matching visual to VISUALS before adding another pillar.`,
    )
  }

  return (
    <section className={styles.pillarsBand}>
      <div className="wrap">
        {content.pillars.map((pillar, i) => {
          const renderVisual = VISUALS[i]
          return (
            <div
              key={pillar.title}
              className={`${styles.pillar} ${i % 2 === 1 ? styles.flip : ''}`}
            >
              <Reveal>{renderVisual(content.visuals)}</Reveal>
              <Reveal delay={100}>
                <p className="kicker">{pillar.kicker}</p>
                <h3>{pillar.title}</h3>
                <p className={styles.lead}>{pillar.body}</p>
              </Reveal>
            </div>
          )
        })}
      </div>
    </section>
  )
}
