/**
 * Sends feedback from the visitor's browser.
 *
 * With a Web3Forms access key (set NEXT_PUBLIC_WEB3FORMS_KEY when deploying) the message goes straight
 * to Web3Forms, which emails it to you. Their free plan only accepts submissions sent from the browser,
 * and their docs state the key is public, so it is safe to ship in the page. Without a key, for example
 * when running locally, the message goes to this site's /api/feedback/ route, which saves it to a file.
 */

import { SITE_NAME } from "./tests.js";

export const WEB3FORMS_URL = "https://api.web3forms.com/submit";
export const LOCAL_FEEDBACK_URL = "/api/feedback/";
export const FEEDBACK_MAX_LENGTH = 5000;

// Read as a literal so Next.js can inline it into the browser bundle at build time.
const DEFAULT_KEY = process.env.NEXT_PUBLIC_WEB3FORMS_KEY || "";

/**
 * Builds the request for one feedback message.
 * @param {{ message: string, page: string, accessKey?: string }} input
 * @returns {{ url: string, init: RequestInit, isWeb3Forms: boolean }}
 */
export function buildFeedbackRequest({ message, page, accessKey = DEFAULT_KEY }) {
  const headers = { "Content-Type": "application/json", Accept: "application/json" };
  if (!accessKey) {
    return { url: LOCAL_FEEDBACK_URL, init: { method: "POST", headers, body: JSON.stringify({ message, page }) }, isWeb3Forms: false };
  }
  const body = {
    access_key: accessKey,
    subject: `${SITE_NAME} feedback (${page || "/"})`,
    from_name: SITE_NAME,
    page: page || "/",
    message,
  };
  return { url: WEB3FORMS_URL, init: { method: "POST", headers, body: JSON.stringify(body) }, isWeb3Forms: true };
}

/**
 * Checks and sends one feedback message.
 * @param {{ message: string, page: string, accessKey?: string, fetcher?: typeof fetch }} input
 * @returns {Promise<{ ok: true } | { ok: false, reason: "empty" | "tooLong" | "failed" }>}
 */
export async function sendFeedback({ message, page, accessKey = DEFAULT_KEY, fetcher = fetch }) {
  const text = typeof message === "string" ? message.trim() : "";
  if (!text) return { ok: false, reason: "empty" };
  if (text.length > FEEDBACK_MAX_LENGTH) return { ok: false, reason: "tooLong" };

  const { url, init, isWeb3Forms } = buildFeedbackRequest({ message: text, page, accessKey });
  try {
    const response = await fetcher(url, init);
    if (!response.ok) return { ok: false, reason: "failed" };
    if (!isWeb3Forms) return { ok: true };
    // Web3Forms reports the outcome in the body as { success: boolean }.
    const result = await response.json().catch(() => null);
    return result?.success ? { ok: true } : { ok: false, reason: "failed" };
  } catch {
    return { ok: false, reason: "failed" };
  }
}
