import Image from 'next/image'
import type { SiteContent } from '@/content/types'
import { Reveal } from '@/components/motion/Reveal'
import styles from './ProductTour.module.css'

export function ProductTour({ content }: { content: SiteContent }) {
  const { product } = content

  return (
    <section className={styles.tour} id="product">
      <div className="wrap">
        <Reveal className={styles.head}>
          <p className="kicker">{product.kicker}</p>
          <h2>{product.title}</h2>
          <p>{product.sub}</p>
        </Reveal>

        {product.steps.map((step, i) => (
          <div
            key={step.step}
            className={`${styles.step} ${i % 2 === 1 ? styles.flip : ''}`}
          >
            <Reveal>
              <figure className={styles.window}>
                <div className={styles.chrome} aria-hidden="true">
                  <span className={styles.dot} />
                  <span className={styles.dot} />
                  <span className={styles.dot} />
                </div>
                <Image
                  className={styles.shot}
                  src={step.image}
                  alt={step.alt}
                  width={step.width}
                  height={step.height}
                  sizes="(max-width: 900px) 100vw, 60vw"
                />
              </figure>
            </Reveal>

            <Reveal delay={100}>
              <p className={styles.num}>{step.step}</p>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </Reveal>
          </div>
        ))}
      </div>
    </section>
  )
}
