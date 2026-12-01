import { beforeEach, describe, expect, it, vi } from "vitest";

// Never touch the real feedback.txt: the route's file calls go to these fakes.
const fsMocks = vi.hoisted(() => ({ appendFile: vi.fn(), stat: vi.fn() }));
vi.mock("node:fs/promises", () => fsMocks);

const { POST: postFeedback } = await import("../../src/app/api/feedback/route.js");
const { POST: postUpload } = await import("../../src/app/api/speed-upload/route.js");
const { createRateLimiter, clientKey, isSameOrigin, readBodyWithLimit } = await import("../../src/lib/apiGuards.js");

const HOST = "127.0.0.1:5190";
let ipCounter = 0;
/** Each test gets its own client address so rate limits from other tests never interfere. */
const freshIp = () => `10.0.0.${++ipCounter}`;

function feedbackRequest(body, { headers = {}, ip = freshIp() } = {}) {
  return new Request(`http://${HOST}/api/feedback/`, {
    method: "POST",
    headers: { "content-type": "application/json", host: HOST, "x-forwarded-for": ip, ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

function streamOf(totalBytes, chunkBytes = 64 * 1024) {
  let sent = 0;
  return new ReadableStream({
    pull(controller) {
      if (sent >= totalBytes) return controller.close();
      const size = Math.min(chunkBytes, totalBytes - sent);
      sent += size;
      controller.enqueue(new Uint8Array(size));
    },
  });
}

function uploadRequest(bytes, { headers = {}, ip = freshIp(), stream = false } = {}) {
  return new Request(`http://${HOST}/api/speed-upload/`, {
    method: "POST",
    headers: { "content-type": "application/octet-stream", host: HOST, "x-forwarded-for": ip, ...headers },
    body: stream ? streamOf(bytes) : new Uint8Array(bytes),
    ...(stream ? { duplex: "half" } : {}),
  });
}

beforeEach(() => {
  fsMocks.appendFile.mockReset().mockResolvedValue(undefined);
  fsMocks.stat.mockReset().mockResolvedValue({ size: 0 });
});

describe("POST /api/feedback/", () => {
  it("saves valid feedback as one JSON line", async () => {
    const response = await postFeedback(feedbackRequest({ message: "  Keyboard map is great  ", page: "/keyboard/" }));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(fsMocks.appendFile).toHaveBeenCalledTimes(1);
    const [, written] = fsMocks.appendFile.mock.calls[0];
    expect(written.endsWith("\n")).toBe(true);
    const entry = JSON.parse(written);
    expect(entry).toMatchObject({ page: "/keyboard/", message: "Keyboard map is great" });
    expect(Number.isNaN(Date.parse(entry.time))).toBe(false);
  });

  it("cannot forge extra entries with newlines", async () => {
    const forged = "real text\n---\nTime: 2020-01-01\nFeedback:\nfake";
    await postFeedback(feedbackRequest({ message: forged, page: "/mic/\nPage: /fake/" }));
    const [, written] = fsMocks.appendFile.mock.calls[0];
    expect(written.split("\n").filter(Boolean)).toHaveLength(1);
    expect(JSON.parse(written).message).toBe(forged);
  });

  it("drops a page value that is not a site path", async () => {
    await postFeedback(feedbackRequest({ message: "hi", page: "javascript:alert(1)" }));
    const [, written] = fsMocks.appendFile.mock.calls[0];
    expect(JSON.parse(written).page).toBe("");
  });

  it.each([
    ["empty message", { message: "   " }],
    ["missing message", { page: "/mic/" }],
    ["non-string message", { message: 42 }],
    ["JSON null", "null"],
    ["JSON number", "5"],
    ["malformed JSON", "{not json"],
  ])("rejects %s with 400", async (_label, body) => {
    const response = await postFeedback(feedbackRequest(body));
    expect(response.status).toBe(400);
    expect(fsMocks.appendFile).not.toHaveBeenCalled();
  });

  it("rejects a message over 5,000 characters", async () => {
    const response = await postFeedback(feedbackRequest({ message: "x".repeat(5001) }));
    expect(response.status).toBe(400);
  });

  it("rejects a declared body over the size limit with 413", async () => {
    const response = await postFeedback(feedbackRequest({ message: "hi" }, { headers: { "content-length": "999999" } }));
    expect(response.status).toBe(413);
  });

  it("rejects an oversized body even without a declared length", async () => {
    const request = new Request(`http://${HOST}/api/feedback/`, {
      method: "POST",
      headers: { "content-type": "application/json", host: HOST, "x-forwarded-for": freshIp() },
      body: streamOf(50_000),
      duplex: "half",
    });
    expect((await postFeedback(request)).status).toBe(413);
  });

  it("rejects non-JSON content with 415", async () => {
    const response = await postFeedback(feedbackRequest("message=hi", { headers: { "content-type": "text/plain" } }));
    expect(response.status).toBe(415);
  });

  it("rejects requests from another website with 403", async () => {
    const response = await postFeedback(feedbackRequest({ message: "hi" }, { headers: { origin: "https://evil.example" } }));
    expect(response.status).toBe(403);
    expect(fsMocks.appendFile).not.toHaveBeenCalled();
  });

  it("accepts requests from its own origin", async () => {
    const response = await postFeedback(feedbackRequest({ message: "hi" }, { headers: { origin: `http://${HOST}` } }));
    expect(response.status).toBe(200);
  });

  it("limits each visitor to a few messages a minute", async () => {
    const ip = freshIp();
    const statuses = [];
    for (let attempt = 0; attempt < 6; attempt += 1) {
      statuses.push((await postFeedback(feedbackRequest({ message: `note ${attempt}` }, { ip }))).status);
    }
    expect(statuses.slice(0, 5)).toEqual([200, 200, 200, 200, 200]);
    expect(statuses[5]).toBe(429);
  });

  it("stops writing when the feedback file is full", async () => {
    fsMocks.stat.mockResolvedValue({ size: 60_000_000 });
    const response = await postFeedback(feedbackRequest({ message: "hi" }));
    expect(response.status).toBe(503);
    expect(fsMocks.appendFile).not.toHaveBeenCalled();
  });

  it("returns 500 without details when saving fails", async () => {
    const errorLog = vi.spyOn(console, "error").mockImplementation(() => {});
    fsMocks.appendFile.mockRejectedValue(new Error("EROFS: read-only file system"));
    const response = await postFeedback(feedbackRequest({ message: "hi" }));
    expect(response.status).toBe(500);
    expect(JSON.stringify(await response.json())).not.toContain("EROFS");
    expect(errorLog).toHaveBeenCalled();
    errorLog.mockRestore();
  });
});

describe("POST /api/speed-upload/", () => {
  it("counts the bytes of a 2 MB sample", async () => {
    const response = await postUpload(uploadRequest(2_000_000));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ bytes: 2_000_000 });
    expect(response.headers.get("cache-control")).toBe("no-store");
  });

  it("rejects a declared upload over 4 MB", async () => {
    const response = await postUpload(uploadRequest(10, { headers: { "content-length": "5000000" } }));
    expect(response.status).toBe(413);
  });

  it("stops reading a streamed upload once it passes 4 MB", async () => {
    const response = await postUpload(uploadRequest(5_000_000, { stream: true }));
    expect(response.status).toBe(413);
  });

  it("rejects uploads from another website", async () => {
    const response = await postUpload(uploadRequest(1000, { headers: { origin: "https://evil.example" } }));
    expect(response.status).toBe(403);
  });

  it("limits how many uploads one visitor can send per minute", async () => {
    const ip = freshIp();
    let lastStatus = 0;
    for (let attempt = 0; attempt < 41; attempt += 1) {
      lastStatus = (await postUpload(uploadRequest(10, { ip }))).status;
    }
    expect(lastStatus).toBe(429);
  });
});

describe("API guards", () => {
  it("allows requests up to the limit, then blocks until the window resets", () => {
    const limiter = createRateLimiter({ limit: 2, windowMs: 1000 });
    expect(limiter.check("a", 0)).toBe(true);
    expect(limiter.check("a", 10)).toBe(true);
    expect(limiter.check("a", 20)).toBe(false);
    expect(limiter.check("b", 20)).toBe(true);
    expect(limiter.check("a", 1001)).toBe(true);
  });

  it("forgets expired visitors so memory stays bounded", () => {
    const limiter = createRateLimiter({ limit: 1, windowMs: 100, maxKeys: 2 });
    limiter.check("a", 0);
    limiter.check("b", 0);
    limiter.check("c", 500);
    expect(limiter.size()).toBe(1);
  });

  it("identifies the client from proxy headers", () => {
    const headers = (values) => new Request(`http://${HOST}/`, { headers: values });
    expect(clientKey(headers({ "x-forwarded-for": "1.2.3.4, 10.0.0.1" }))).toBe("1.2.3.4");
    expect(clientKey(headers({ "x-real-ip": "5.6.7.8" }))).toBe("5.6.7.8");
    expect(clientKey(headers({}))).toBe("unknown");
  });

  it("treats a missing or matching Origin as same-origin", () => {
    const request = (origin) => new Request(`http://${HOST}/`, { headers: { host: HOST, ...(origin ? { origin } : {}) } });
    expect(isSameOrigin(request())).toBe(true);
    expect(isSameOrigin(request(`http://${HOST}`))).toBe(true);
    expect(isSameOrigin(request("https://evil.example"))).toBe(false);
    expect(isSameOrigin(request("not a url"))).toBe(false);
  });

  it("reads a body within the byte limit and reports overflow", async () => {
    const small = new Request(`http://${HOST}/`, { method: "POST", body: "hello" });
    expect(await readBodyWithLimit(small, 10)).toEqual({ ok: true, text: "hello", bytes: 5 });
    const large = new Request(`http://${HOST}/`, { method: "POST", body: "x".repeat(20) });
    expect(await readBodyWithLimit(large, 10)).toMatchObject({ ok: false });
    const empty = new Request(`http://${HOST}/`, { method: "POST" });
    expect(await readBodyWithLimit(empty, 10)).toEqual({ ok: true, text: "", bytes: 0 });
  });
});
