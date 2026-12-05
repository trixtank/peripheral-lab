import { describe, expect, it, vi } from "vitest";
import { FEEDBACK_MAX_LENGTH, LOCAL_FEEDBACK_URL, WEB3FORMS_URL, buildFeedbackRequest, sendFeedback } from "../../src/lib/feedback.js";

const KEY = "test-access-key";
const reply = (status, body) => ({ ok: status >= 200 && status < 300, status, json: async () => body });

describe("buildFeedbackRequest", () => {
  it("posts to this site when no Web3Forms key is set", () => {
    const request = buildFeedbackRequest({ message: "Hi", page: "/mic/", accessKey: "" });
    expect(request.url).toBe(LOCAL_FEEDBACK_URL);
    expect(request.isWeb3Forms).toBe(false);
    expect(JSON.parse(request.init.body)).toEqual({ message: "Hi", page: "/mic/" });
  });

  it("posts JSON to Web3Forms with the key, page and a subject when a key is set", () => {
    const request = buildFeedbackRequest({ message: "Hi", page: "/mic/", accessKey: KEY });
    expect(request.url).toBe(WEB3FORMS_URL);
    expect(request.isWeb3Forms).toBe(true);
    expect(request.init.headers["Content-Type"]).toBe("application/json");
    expect(JSON.parse(request.init.body)).toMatchObject({
      access_key: KEY,
      message: "Hi",
      page: "/mic/",
      subject: "Is Device Working? feedback (/mic/)",
    });
  });
});

describe("sendFeedback", () => {
  it("rejects empty and overlong messages without sending", async () => {
    const fetcher = vi.fn();
    expect(await sendFeedback({ message: "   ", page: "/", accessKey: KEY, fetcher })).toEqual({ ok: false, reason: "empty" });
    const long = "x".repeat(FEEDBACK_MAX_LENGTH + 1);
    expect(await sendFeedback({ message: long, page: "/", accessKey: KEY, fetcher })).toEqual({ ok: false, reason: "tooLong" });
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("trims the message before sending", async () => {
    const fetcher = vi.fn().mockResolvedValue(reply(200, { success: true }));
    await sendFeedback({ message: "  Great site  ", page: "/", accessKey: KEY, fetcher });
    expect(JSON.parse(fetcher.mock.calls[0][1].body).message).toBe("Great site");
  });

  it("succeeds only when Web3Forms reports success", async () => {
    const ok = vi.fn().mockResolvedValue(reply(200, { success: true }));
    expect(await sendFeedback({ message: "Hi", page: "/", accessKey: KEY, fetcher: ok })).toEqual({ ok: true });
    const refused = vi.fn().mockResolvedValue(reply(200, { success: false }));
    expect(await sendFeedback({ message: "Hi", page: "/", accessKey: KEY, fetcher: refused })).toEqual({ ok: false, reason: "failed" });
  });

  it("fails on an error status, a bad body or a network error", async () => {
    const limited = vi.fn().mockResolvedValue(reply(429, { success: false }));
    expect((await sendFeedback({ message: "Hi", page: "/", accessKey: KEY, fetcher: limited })).ok).toBe(false);
    const badJson = vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => Promise.reject(new Error("bad")) });
    expect((await sendFeedback({ message: "Hi", page: "/", accessKey: KEY, fetcher: badJson })).ok).toBe(false);
    const offline = vi.fn().mockRejectedValue(new TypeError("Failed to fetch"));
    expect((await sendFeedback({ message: "Hi", page: "/", accessKey: KEY, fetcher: offline })).ok).toBe(false);
  });

  it("treats any OK reply from this site's route as success", async () => {
    const fetcher = vi.fn().mockResolvedValue(reply(200, { ok: true }));
    expect(await sendFeedback({ message: "Hi", page: "/", accessKey: "", fetcher })).toEqual({ ok: true });
    expect(fetcher.mock.calls[0][0]).toBe(LOCAL_FEEDBACK_URL);
  });
});
