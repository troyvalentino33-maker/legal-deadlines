// A small in-memory rate limiter that slows down password guessing and signup
// spam. State lives in this one server instance, so it is a speed bump rather
// than a hard wall — enough to make brute force impractical without adding
// extra infrastructure (a shared store would be the next step when we host it).

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();
const MAX_KEYS = 5000;

/** Returns true when the action is allowed, false once the caller is over the limit. */
export function allow(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();

  // Keep the map from growing without bound.
  if (buckets.size > MAX_KEYS) {
    for (const [k, b] of buckets) if (b.resetAt <= now) buckets.delete(k);
  }

  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (bucket.count >= limit) return false;

  bucket.count += 1;
  return true;
}
