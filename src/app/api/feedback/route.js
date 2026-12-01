import { appendFile } from "node:fs/promises";
import path from "node:path";

// Writes to the local filesystem, so this route needs the Node.js runtime.
export const runtime = "nodejs";

const FEEDBACK_FILE = path.join(process.cwd(), "feedback.txt");
const MAX_BODY_BYTES = 20_000;
const MAX_MESSAGE_LENGTH = 5000;
const MAX_PAGE_LENGTH = 200;

function json(body, status) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

/** Validates the request body and returns `{ message, page }`, or an error string. */
function parseFeedback(raw) {
  let parsed;
  try {
    parsed = JSON.parse(raw || "{}");
  } catch {
    return { error: "Invalid feedback payload" };
  }
  const message = typeof parsed.message === "string" ? parsed.message.trim() : "";
  if (!message) return { error: "Feedback is empty" };
  if (message.length > MAX_MESSAGE_LENGTH) return { error: "Feedback is too long" };
  const page = typeof parsed.page === "string" ? parsed.page.slice(0, MAX_PAGE_LENGTH) : "";
  return { message, page };
}

export async function POST(request) {
  const declaredLength = Number(request.headers.get("content-length") || 0);
  if (declaredLength > MAX_BODY_BYTES) return json({ error: "Feedback is too long" }, 413);

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) return json({ error: "Feedback is too long" }, 413);

  const result = parseFeedback(raw);
  if (result.error) return json({ error: result.error }, 400);

  const entry = [`Time: ${new Date().toISOString()}`, `Page: ${result.page}`, "Feedback:", result.message, "---", ""].join("\n");
  try {
    await appendFile(FEEDBACK_FILE, entry, "utf8");
    return json({ ok: true }, 200);
  } catch (error) {
    console.error("Could not save feedback", error);
    return json({ error: "Could not save feedback" }, 500);
  }
}
