import styles from './Pillars.module.css'

const BARS = [0.35, 0.62, 0.48, 0.8, 0.55, 0.72, 0.4, 0.66, 0.5, 0.78, 0.44, 0.6]

export function TelemetryVisual({ liveLabel }: { liveLabel: string }) {
  return (
    <div className={`${styles.visual} ${styles.soft}`} data-visual aria-hidden="true">
      <div className={styles.bars}>
        {BARS.map((height, i) => (
          <span
            key={i}
            className={styles.bar}
            style={{ height: `${height * 100}%`, animationDelay: `${i * 0.12}s` }}
          />
        ))}
      </div>
      <div className={styles.liveTag}>
        <span className={styles.pulse} />
        {liveLabel}
      </div>
    </div>
  )
}
