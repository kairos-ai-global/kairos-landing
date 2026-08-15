export const WINDOW_MS = 60_000
export const MAX_PER_WINDOW = 5

// Hard cap on the number of distinct keys tracked at once. Without this, an
// attacker who spoofs a new key on every request (see clientIp in
// app/api/contact/route.ts for why the key is not simply "whatever the
// client claims") grows this map without bound. Once the cap is hit, a
// never-seen-before key is let through rather than blocked: failing open
// keeps a flood of spoofed keys from turning into "nobody can submit the
// contact form," which would be a worse outcome for a marketing site than
// a temporarily unthrottled endpoint.
export const MAX_TRACKED_KEYS = 5_000

type Bucket = { count: number; startedAt: number }

const buckets = new Map<string, Bucket>()

/** Drop any bucket whose window has already elapsed. */
function sweep(now: number): void {
  for (const [key, bucket] of buckets) {
    if (now - bucket.startedAt > WINDOW_MS) buckets.delete(key)
  }
}

/**
 * Fixed-window limiter.
 *
 * This is deliberately in-memory: it resets on every deploy and does not
 * coordinate across instances. It is a speed bump against casual scraping,
 * not a security control. If the site ever runs on more than one instance,
 * replace this with something shared rather than trusting it.
 */
export function checkRateLimit(key: string, now: number = Date.now()): boolean {
  sweep(now)

  const bucket = buckets.get(key)

  if (!bucket || now - bucket.startedAt > WINDOW_MS) {
    if (!buckets.has(key) && buckets.size >= MAX_TRACKED_KEYS) {
      // See MAX_TRACKED_KEYS: fail open on a brand new key once the map is
      // full, rather than blocking it or evicting someone else's bucket.
      return true
    }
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

/** Test hook. Not used in application code. */
export function bucketCount(): number {
  return buckets.size
}
