const WINDOW_MS = 60_000;
export const RATE_LIMIT_MAX_REQUESTS = 5;
const MAX_TRACKED_KEYS = 5_000;

const hits = new Map<string, number[]>();

export interface RateLimitResult {
  limited: boolean;
  remaining: number;
  resetAt: number;
}

function pruneStaleEntries(now: number) {
  if (hits.size <= MAX_TRACKED_KEYS) return;
  for (const [key, timestamps] of hits) {
    const active = timestamps.filter((t) => now - t < WINDOW_MS);
    if (active.length === 0) {
      hits.delete(key);
    } else {
      hits.set(key, active);
    }
  }
}

export function checkRateLimit(ip: string): RateLimitResult {
  const now = Date.now();
  pruneStaleEntries(now);

  const timestamps = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);

  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    hits.set(ip, timestamps);
    const oldest = timestamps[0] ?? now;
    return {
      limited: true,
      remaining: 0,
      resetAt: oldest + WINDOW_MS,
    };
  }

  timestamps.push(now);
  hits.set(ip, timestamps);

  return {
    limited: false,
    remaining: Math.max(0, RATE_LIMIT_MAX_REQUESTS - timestamps.length),
    resetAt: (timestamps[0] ?? now) + WINDOW_MS,
  };
}
