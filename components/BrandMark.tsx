import Image from 'next/image'

/** Intrinsic size of public/kairos-isotipo.png. Not square. */
const WIDTH = 256
const HEIGHT = 243

/**
 * The Kairos isotipo, the real brand asset rather than a redrawing of it.
 *
 * Dimensions are passed explicitly instead of relying on a static import,
 * so the component does not depend on the bundler injecting image metadata.
 * That keeps it renderable in the unit test environment as well as in Next.
 *
 * Decorative here: every call site renders the "Kairos" wordmark as text
 * immediately beside it, so the mark is aria-hidden to stop screen readers
 * announcing the name twice.
 */
export function BrandMark({ className }: { className?: string }) {
  return (
    <Image
      className={className}
      src="/kairos-isotipo.png"
      alt=""
      aria-hidden="true"
      width={WIDTH}
      height={HEIGHT}
      priority
    />
  )
}
