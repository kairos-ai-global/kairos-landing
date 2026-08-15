export const WINDOW_MS = 60_000
export const MAX_PER_WINDOW = 5

type Bucket = { count: number; startedAt: number }

const buckets = new Map<string, Bucket>()

/**
 * Fixed-window limiter.
 *
 * This is deliberately in-memory: it resets on every deploy and does not
 * coordinate across instances. It is a speed bump against casual scraping,
 * not a security control. If the site ever runs on more than one instance,
 * replace this with something shared rather than trusting it.
 */
export function checkRateLimit(key: string, now: number = Date.now()): boolean {
  const bucket = buckets.get(key)

  if (!bucket || now - bucket.startedAt > WINDOW_MS) {
    buckets.set(key, { count: 1, startedAt: now })
    return true
  }

  if (bucket.count >= MAX_PER_WINDOW) return false

  bucket.count += 1
  return true
}

/** Test hook. Not used in application code. */
export function resetRateLimit(): void {
  buckets.clear()
}
