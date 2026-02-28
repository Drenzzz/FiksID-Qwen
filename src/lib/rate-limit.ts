import { ApiError } from "@/lib/api-errors";

interface RateLimitOptions {
  windowMs: number;
  limit: number;
}

interface RateLimitResult {
  count: number;
  resetAt: number;
}

const hitStore = new Map<string, RateLimitResult>();

export function enforceRateLimit(req: Request, scope: string, options: RateLimitOptions): void {
  const now = Date.now();
  pruneExpiredEntries(now);

  const clientId = getClientId(req);
  const key = `${scope}:${clientId}`;
  const existing = hitStore.get(key);

  if (!existing || existing.resetAt <= now) {
    hitStore.set(key, { count: 1, resetAt: now + options.windowMs });
    return;
  }

  if (existing.count >= options.limit) {
    throw new ApiError("Rate limit exceeded.", 429, "RATE_LIMITED", true, {
      retryAfterMs: existing.resetAt - now,
      scope,
    });
  }

  existing.count += 1;
}

function pruneExpiredEntries(now: number): void {
  for (const [key, value] of hitStore.entries()) {
    if (value.resetAt <= now) {
      hitStore.delete(key);
    }
  }
}

function getClientId(req: Request): string {
  const forwardedFor = req.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const firstIp = forwardedFor.split(",")[0]?.trim();
    if (firstIp) {
      return firstIp;
    }
  }

  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) {
    return realIp;
  }

  return "unknown";
}
