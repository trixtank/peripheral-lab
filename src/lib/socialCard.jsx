import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { SITE_NAME } from "./tests.js";

/** Link preview size used by Facebook, WhatsApp, X, Discord and LinkedIn. */
export const CARD_SIZE = { width: 1200, height: 630 };

// Fixed brand colors: the card is an image, so theme tokens don't apply.
const COLORS = { background: "#0b0f19", panel: "#151b2b", text: "#f5f7fb", muted: "#9aa4b8", accent: "#10b981" };

async function logoDataUrl() {
  // Runs at build time, when the preview images are pre-rendered.
  const svg = await readFile(/* turbopackIgnore: true */ path.join(process.cwd(), "public", "peripheral-lab-icon.svg"));
  return `data:image/svg+xml;base64,${svg.toString("base64")}`;
}

/**
 * Renders a 1200×630 link preview.
 * @param {{ title: string, subtitle: string }} content
 */
export async function renderSocialCard({ title, subtitle }) {
  const logo = await logoDataUrl();
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: COLORS.background,
          color: COLORS.text,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <img src={logo} width={72} height={72} alt="" />
          <div style={{ fontSize: 34, fontWeight: 700 }}>{SITE_NAME}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 72, fontWeight: 800, lineHeight: 1.1, letterSpacing: -1 }}>{title}</div>
          <div style={{ fontSize: 32, color: COLORS.muted, lineHeight: 1.35 }}>{subtitle}</div>
        </div>
        <div style={{ display: "flex", gap: 16, fontSize: 26 }}>
          {["Free", "In your browser", "No download"].map((label) => (
            <div
              key={label}
              style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 22px", borderRadius: 999, background: COLORS.panel, color: COLORS.text }}
            >
              {/* A drawn dot, not a ✓ character: the built-in font has no check mark glyph. */}
              <div style={{ width: 12, height: 12, borderRadius: 999, background: COLORS.accent }} />
              {label}
            </div>
          ))}
        </div>
      </div>
    ),
    CARD_SIZE,
  );
}
