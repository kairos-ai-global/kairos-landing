export const WINDOW_MS = 60_000
export const MAX_PER_WINDOW = 5

// Hard cap on the number of distinct keys tracked at once. Without this, an
// attacker who forces a new key on every request grows this map without
// bound. At roughly 100 bytes per bucket this cap is about 5 MB, and it puts
// the degraded state 50k DISTINCT SOURCE ADDRESSES inside a single 60-second
// window away. That is out of reach for this site, especially because the
// key is the last x-forwarded-for hop, which the platform appends itself
// (see clientIp in app/api/contact/route.ts), so keys cannot be conjured by
// editing a header.
//
// At the cap we EVICT THE OLDEST bucket and record the new key normally.
// sweep() guarantees every resident bucket is under one window old, so
// eviction can never block anyone: the worst case is that one earlier key
// gets a fresh window. This is strictly better than the obvious alternative
// of waving new keys through unrecorded, which leaves every new key
// completely unthrottled for as long as the flood lasts.
export const MAX_TRACKED_KEYS = 50_000

type Bucket = { count: number; startedAt: number }

// Insertion order is deliberately maintained as ascending startedAt: every
// path that (re)starts a window deletes the key before setting it, which
// moves it to the back. That makes the front of the map the oldest bucket
// and eviction O(1) instead of an O(n) scan for the minimum.
const buckets = new Map<string, Bucket>()

let lastSweep = Number.NEGATIVE_INFINITY
let capReported = false

/**
 * Drop any bucket whose window has already elapsed.
 *
 * Throttled to once per window in the normal case. An unconditional sweep is
 * O(tracked keys) on EVERY request, which at a 50k cap is real per-request
 * work to reclaim buckets that are almost never expired yet. When the map is
 * at the cap we sweep regardless, because that is exactly when reclaiming
 * space is what keeps us out of the degraded path.
 */
function sweep(now: number): void {
  if (now - lastSweep < WINDOW_MS && buckets.size < MAX_TRACKED_KEYS) return
  lastSweep = now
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
    // Delete before set so the refreshed key moves to the back of the map
    // and insertion order stays ascending by startedAt.
    if (bucket) buckets.delete(key)

    if (buckets.size >= MAX_TRACKED_KEYS) {
      if (!capReported) {
        capReported = true
        // Once, not per request: this is the signal that the limiter has
        // entered its degraded state, and it would otherwise be invisible.
        console.warn(
          `[rateLimit] tracked-key cap of ${MAX_TRACKED_KEYS} reached; evicting oldest buckets`,
        )
      }

      // See MAX_TRACKED_KEYS. Every resident bucket is under one window old
      // after sweep(), so the evicted key loses at most a partial window.
      const oldest = buckets.keys().next().value
      if (oldest !== undefined) buckets.delete(oldest)

      // Last resort only. Reachable only if eviction somehow freed nothing
      // (an empty map cannot be at a positive cap, so this is defensive).
      // Fail OPEN rather than closed: a flood must not turn into "nobody can
      // submit the contact form," which is a worse outcome for a marketing
      // site than a briefly unthrottled endpoint that only logs.
      if (buckets.size >= MAX_TRACKED_KEYS) return true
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
  lastSweep = Number.NEGATIVE_INFINITY
  capReported = false
}

/** Test hook. Not used in application code. */
export function bucketCount(): number {
  return buckets.size
}
