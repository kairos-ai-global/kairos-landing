'use client'

import { useMemo, useRef } from 'react'
import type { SiteContent } from '@/content/types'
import { useScrollProgress } from '@/components/motion/useScrollProgress'
import { prefersReducedMotion } from '@/components/motion/scrollStore'
import styles from './Statement.module.css'

export function litCount(progress: number, total: number): number {
  return Math.max(0, Math.min(total, Math.round(progress * total)))
}

type Word = { text: string; accent: boolean }

function toWords(lead: string, accent: string, tail: string): Word[] {
  const part = (text: string, isAccent: boolean): Word[] =>
    text
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => ({ text: w, accent: isAccent }))

  return [...part(lead, false), ...part(accent, true), ...part(tail, false)]
}

export function Statement({ content }: { content: SiteContent }) {
  const ref = useRef<HTMLElement | null>(null)
  const progress = useScrollProgress(ref)
  const { lead, accent, tail } = content.statement

  const words = useMemo(() => toWords(lead, accent, tail), [lead, accent, tail])
  const sentence = `${lead}${accent}${tail}`.replace(/\s+/g, ' ').trim()

  const reduced = prefersReducedMotion()
  const lit = reduced ? words.length : litCount(progress, words.length)

  return (
    <section className={styles.fill} ref={ref}>
      <div className={styles.stage}>
        {/* aria-label carries the whole sentence so assistive technology reads
            it as prose rather than as a list of disconnected words. */}
        <h2 className={styles.line} aria-label={sentence}>
          <span aria-hidden="true">
            {words.map((word, i) => (
              <span
                key={`${word.text}-${i}`}
                className={[
                  styles.word,
                  word.accent ? styles.statementAccent : '',
                  i < lit ? styles.lit : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                {word.text}
                {i < words.length - 1 ? ' ' : ''}
              </span>
            ))}
          </span>
        </h2>
      </div>
    </section>
  )
}
