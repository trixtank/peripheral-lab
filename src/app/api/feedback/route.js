import { appendFile, stat } from "node:fs/promises";
import path from "node:path";
import { clientKey, createRateLimiter, isSameOrigin, jsonResponse, readBodyWithLimit } from "../../../lib/apiGuards.js";

// Local fallback only: when NEXT_PUBLIC_WEB3FORMS_KEY is set (as on the hosted site) the browser
// sends feedback to Web3Forms and never calls this route. Hosts like Cloudflare have no lasting
// disk, so a write there fails and the route answers 500.
export const runtime = "nodejs";

const FEEDBACK_FILE = process.env.FEEDBACK_FILE || path.join(process.cwd(), "feedback.jsonl");
const MAX_BODY_BYTES = 20_000;
const MAX_MESSAGE_LENGTH = 5000;
const MAX_PAGE_LENGTH = 200;
const MAX_FILE_BYTES = 50_000_000;
const SITE_PATH = /^\/[a-z0-9\-/]*$/i;
const limiter = createRateLimiter({ limit: 5, windowMs: 60_000 });

/** Validates the parsed body and returns `{ message, page }` or `{ error }`. */
function validateFeedback(parsed) {
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return { error: "Invalid feedback payload" };
  const message = typeof parsed.message === "string" ? parsed.message.trim() : "";
  if (!message) return { error: "Feedback is empty" };
  if (message.length > MAX_MESSAGE_LENGTH) return { error: "Feedback is too long" };
  const page = typeof parsed.page === "string" && SITE_PATH.test(parsed.page) ? parsed.page.slice(0, MAX_PAGE_LENGTH) : "";
  return { message, page };
}

function parseJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

async function isFileFull() {
  try {
    // turbopackIgnore: the path is chosen at run time, so don't bundle the whole project for it.
    return (await stat(/* turbopackIgnore: true */ FEEDBACK_FILE)).size > MAX_FILE_BYTES;
  } catch {
    return false; // No file yet.
  }
}

export async function POST(request) {
  if (!isSameOrigin(request)) return jsonResponse({ error: "Forbidden" }, 403);
  if (!limiter.check(clientKey(request))) return jsonResponse({ error: "Too many requests" }, 429);
  if (!(request.headers.get("content-type") || "").includes("application/json")) {
    return jsonResponse({ error: "Expected JSON" }, 415);
  }
  if (Number(request.headers.get("content-length") || 0) > MAX_BODY_BYTES) {
    return jsonResponse({ error: "Feedback is too long" }, 413);
  }

  const body = await readBodyWithLimit(request, MAX_BODY_BYTES);
  if (!body.ok) return jsonResponse({ error: "Feedback is too long" }, 413);

  const result = validateFeedback(parseJson(body.text));
  if (result.error) return jsonResponse({ error: result.error }, 400);
  if (await isFileFull()) return jsonResponse({ error: "Feedback is unavailable" }, 503);

  // One JSON object per line: newlines inside the message are escaped, so entries cannot be forged.
  const entry = `${JSON.stringify({ time: new Date().toISOString(), page: result.page, message: result.message })}\n`;
  try {
    await appendFile(/* turbopackIgnore: true */ FEEDBACK_FILE, entry, "utf8");
    return jsonResponse({ ok: true }, 200);
  } catch (error) {
    console.error("Could not save feedback", error);
    return jsonResponse({ error: "Could not save feedback" }, 500);
  }
}
