type Subscriber = () => void

const subscribers = new Set<Subscriber>()
let listening = false
let ticking = false

function flush() {
  ticking = false
  for (const fn of subscribers) fn()
}

function onScroll() {
  if (ticking) return
  ticking = true
  requestAnimationFrame(flush)
}

/**
 * Subscribe to scroll and resize, throttled to one callback per animation
 * frame and sharing a single listener across every subscriber.
 * Returns an unsubscribe function.
 */
export function subscribe(fn: Subscriber): () => void {
  subscribers.add(fn)

  if (!listening) {
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    listening = true
  }

  return () => {
    subscribers.delete(fn)
    if (subscribers.size === 0 && listening) {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      listening = false
    }
  }
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
