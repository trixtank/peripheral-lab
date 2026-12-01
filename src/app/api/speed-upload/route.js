// Upload speed samples are 2 MB; anything much larger is not from the speed test.
const MAX_UPLOAD_BYTES = 4_000_000;

function json(body, status) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

/** Reads and discards the upload, counting bytes so the client can time the transfer. */
export async function POST(request) {
  const declaredLength = Number(request.headers.get("content-length") || 0);
  if (declaredLength > MAX_UPLOAD_BYTES) return json({ error: "Upload too large" }, 413);
  if (!request.body) return json({ bytes: 0 }, 200);

  const reader = request.body.getReader();
  let bytes = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > MAX_UPLOAD_BYTES) {
      await reader.cancel();
      return json({ error: "Upload too large" }, 413);
    }
  }
  return json({ bytes }, 200);
}
