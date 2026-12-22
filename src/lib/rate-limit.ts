export type RateLimitDecision = {
  allowed: boolean;
  retryAfterSeconds: number;
};

type Bucket = {
  count: number;
  resetAt: number;
};

const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 5;
const MAX_TRACKED_KEYS = 10_000;

const buckets = new Map<string, Bucket>();

function evictExpired(now: number) {
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) {
      buckets.delete(key);
    }
  }
}

export function getRateLimitKey(request: Request): string {
  const headers = request.headers;
  const ip =
    headers.get("cf-connecting-ip") ??
    headers.get("x-real-ip") ??
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown";

  return ip;
}

export function checkRateLimit(
  key: string,
  now = Date.now(),
): RateLimitDecision {
  if (buckets.size > MAX_TRACKED_KEYS) {
    evictExpired(now);
    if (buckets.size > MAX_TRACKED_KEYS) {
      buckets.clear();
    }
  }

  const bucket = buckets.get(key);

  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  bucket.count += 1;

  if (bucket.count > MAX_REQUESTS_PER_WINDOW) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
    };
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

export function resetRateLimits() {
  buckets.clear();
}

// ---- Shared counter -----------------------------------------------------------
// The Map above lives in one isolate. Cloudflare runs many isolates per colo and
// gives each its own copy, so a flood spread across them gets five attempts per
// isolate, not five in total. The platform's own rate limiter counts in one place;
// the Map stays as the fallback for local dev and for any build without the binding.

type CloudflareRateLimiter = { limit(options: { key: string }): Promise<{ success: boolean }> };

export function getRateLimiter(environment: unknown, binding: string): CloudflareRateLimiter | undefined {
  const value = (environment as Record<string, unknown> | undefined)?.[binding];
  return value && typeof (value as CloudflareRateLimiter).limit === "function" ? value as CloudflareRateLimiter : undefined;
}

export async function checkSharedRateLimit(
  key: string,
  limiter: CloudflareRateLimiter | undefined,
  now = Date.now(),
): Promise<RateLimitDecision> {
  if (!limiter) return checkRateLimit(key, now);
  try {
    const { success } = await limiter.limit({ key });
    // The platform counts in a fixed window it does not expose, so the window
    // length is the honest thing to tell the client to wait.
    return success ? { allowed: true, retryAfterSeconds: 0 } : { allowed: false, retryAfterSeconds: WINDOW_MS / 1000 };
  } catch {
    // A binding that errors must not take the form down with it.
    return checkRateLimit(key, now);
  }
}
