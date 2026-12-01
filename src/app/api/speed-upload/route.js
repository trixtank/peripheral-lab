import { clientKey, createRateLimiter, isSameOrigin, jsonResponse } from "../../../lib/apiGuards.js";

// Upload speed samples are 2 MB; anything much larger is not from the speed test.
const MAX_UPLOAD_BYTES = 4_000_000;
// One speed test sends a few dozen samples at most.
const limiter = createRateLimiter({ limit: 40, windowMs: 60_000 });

/** Reads and discards the upload, counting bytes so the client can time the transfer. */
export async function POST(request) {
  if (!isSameOrigin(request)) return jsonResponse({ error: "Forbidden" }, 403);
  if (!limiter.check(clientKey(request))) return jsonResponse({ error: "Too many requests" }, 429);
  if (Number(request.headers.get("content-length") || 0) > MAX_UPLOAD_BYTES) {
    return jsonResponse({ error: "Upload too large" }, 413);
  }
  if (!request.body) return jsonResponse({ bytes: 0 }, 200);

  const reader = request.body.getReader();
  let bytes = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > MAX_UPLOAD_BYTES) {
      await reader.cancel();
      return jsonResponse({ error: "Upload too large" }, 413);
    }
  }
  return jsonResponse({ bytes }, 200);
}
