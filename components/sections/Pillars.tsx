import type { SiteContent } from '@/content/types'
import { Reveal } from '@/components/motion/Reveal'
import { TelemetryVisual } from './TelemetryVisual'
import { PrivateVisual } from './PrivateVisual'
import styles from './Pillars.module.css'

// Array order is semantically load-bearing: it must line up positionally
// with `content.pillars`. Index 0 is the real-time coaching pillar and
// renders the telemetry card; index 1 is the infrastructure pillar and
// renders the privacy card. A third pillar needs a third entry here, in
// the same position, before the invariant check below will let it render.
const VISUALS = [
  (visualLabel: string) => <TelemetryVisual liveLabel={visualLabel} />,
  (visualLabel: string) => <PrivateVisual boundaryLabel={visualLabel} />,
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
              <Reveal>{renderVisual(pillar.visualLabel)}</Reveal>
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
