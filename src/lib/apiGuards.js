// Small guards shared by the API routes: rate limiting, origin checks and bounded body reads.

/**
 * Fixed-window rate limiter kept in memory. Per instance only: on serverless hosting each
 * instance has its own counts, so use a shared store (e.g. Redis) for a strict global limit.
 * @param {{ limit: number, windowMs: number, maxKeys?: number }} options
 */
export function createRateLimiter({ limit, windowMs, maxKeys = 10_000 }) {
  const windows = new Map();

  const prune = (now) => {
    windows.forEach((entry, key) => {
      if (entry.resetAt <= now) windows.delete(key);
    });
  };

  return {
    /** Records a request and returns whether it is allowed. */
    check(key, now = Date.now()) {
      if (windows.size >= maxKeys) prune(now);
      const entry = windows.get(key);
      if (!entry || entry.resetAt <= now) {
        windows.set(key, { count: 1, resetAt: now + windowMs });
        return true;
      }
      entry.count += 1;
      return entry.count <= limit;
    },
    size: () => windows.size,
  };
}

/**
 * Best-effort client identifier from proxy headers. Only trustworthy behind a proxy that
 * sets these headers (Vercel, Netlify, Cloudflare); a client can forge them otherwise.
 */
export function clientKey(request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

/** True when the request has no Origin header (same-origin GET-style clients) or one matching the host. */
export function isSameOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  const host = request.headers.get("host") || new URL(request.url).host;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/**
 * Reads the request body as text, stopping as soon as it passes `maxBytes`.
 * @returns {Promise<{ ok: true, text: string, bytes: number } | { ok: false, bytes: number }>}
 */
export async function readBodyWithLimit(request, maxBytes) {
  if (!request.body) return { ok: true, text: "", bytes: 0 };
  const reader = request.body.getReader();
  const chunks = [];
  let bytes = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > maxBytes) {
      await reader.cancel();
      return { ok: false, bytes };
    }
    chunks.push(value);
  }
  const text = new TextDecoder().decode(Buffer.concat(chunks.map((chunk) => Buffer.from(chunk))));
  return { ok: true, text, bytes };
}

/** JSON response that is never cached. */
export function jsonResponse(body, status) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}
