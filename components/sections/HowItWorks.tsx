'use client'

import { useRef } from 'react'
import type { SiteContent } from '@/content/types'
import { useScrollProgress } from '@/components/motion/useScrollProgress'
import { useReducedMotion } from '@/components/motion/useReducedMotion'
import { Reveal } from '@/components/motion/Reveal'
import { SystemCore } from './SystemCore'
import styles from './HowItWorks.module.css'

/** Callouts appear one at a time as the pinned section scrolls. */
export function calloutVisible(progress: number, index: number): boolean {
  return progress > 0.12 + index * 0.18
}

const POSITION = [styles.c0, styles.c1, styles.c2, styles.c3]

export function HowItWorks({ content }: { content: SiteContent }) {
  if (process.env.NODE_ENV !== 'production' && content.how.callouts.length !== POSITION.length) {
    throw new Error(
      `HowItWorks supports exactly ${POSITION.length} callouts, received ${content.how.callouts.length}. Add a position class to POSITION before adding another callout.`,
    )
  }

  const ref = useRef<HTMLElement | null>(null)
  const progress = useScrollProgress(ref)
  const reduced = useReducedMotion()

  return (
    <section className={styles.pin} id="how" ref={ref}>
      <div className={styles.stage}>
        <Reveal className={styles.head}>
          <p className="kicker">{content.how.kicker}</p>
          <h2>{content.how.title}</h2>
        </Reveal>

        <div className={styles.cluster}>
          <div className={styles.core}>
            <SystemCore progress={reduced ? 1 : progress} label={content.how.diagramLabel} />
          </div>

          {content.how.callouts.map((callout, i) => (
            <div
              key={callout.title}
              className={[
                styles.callout,
                POSITION[i],
                reduced || calloutVisible(progress, i) ? styles.calloutOn : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              <div className={styles.dot} aria-hidden="true" />
              <h3>{callout.title}</h3>
              <p>{callout.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
