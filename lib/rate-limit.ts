/**
 * Tiny in-memory rate limiter for route handlers.
 *
 * Serverless instances are short-lived, so this is a speed bump rather than a
 * hard guarantee. It is enough to stop a page or script hammering the AI
 * endpoints (and a visitor's own BYOK quota) in a single instance.
 */

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();
const MAX_KEYS = 2000;

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") ?? request.headers.get("cf-connecting-ip") ?? "local";
}

export interface RateLimitOptions {
  limit?: number;
  windowMs?: number;
  scope?: string;
}

export function rateLimit(request: Request, { limit = 20, windowMs = 60_000, scope = "api" }: RateLimitOptions = {}) {
  const key = `${scope}:${clientIp(request)}`;
  const now = Date.now();

  if (buckets.size > MAX_KEYS) {
    for (const [entryKey, bucket] of buckets) if (bucket.resetAt < now) buckets.delete(entryKey);
    if (buckets.size > MAX_KEYS) buckets.clear();
  }

  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1, retryAfter: 0 };
  }

  bucket.count += 1;
  if (bucket.count > limit) {
    return { allowed: false, remaining: 0, retryAfter: Math.ceil((bucket.resetAt - now) / 1000) };
  }
  return { allowed: true, remaining: limit - bucket.count, retryAfter: 0 };
}

export function tooManyRequests(retryAfter: number) {
  return Response.json(
    { error: "Too many requests. Give it a moment and try again." },
    { status: 429, headers: { "Retry-After": String(retryAfter), "Cache-Control": "no-store" } },
  );
}
