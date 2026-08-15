import styles from './Pillars.module.css'

export function PrivateVisual({ boundaryLabel }: { boundaryLabel: string }) {
  return (
    <div className={`${styles.visual} ${styles.dark}`} data-visual aria-hidden="true">
      <div className={styles.boundary}>
        <span className={styles.boundaryLabel}>{boundaryLabel}</span>
        <div className={styles.nodes}>
          <span className={styles.node} />
          <span className={styles.node} />
          <span className={styles.node} />
        </div>
      </div>
    </div>
  )
}
