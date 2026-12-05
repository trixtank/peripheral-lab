import { aliasRedirects } from "./src/lib/aliases.js";

const isDev = process.env.NODE_ENV !== "production";

// One public address: the www version and the old workers.dev address forward to the main domain,
// so visitors and search engines always end up on the same URL. Other hosts (localhost) are untouched.
const CANONICAL_ORIGIN = "https://isdeviceworking.com";
const ALTERNATE_HOSTS = "(?:www\\.isdeviceworking\\.com|peripheral-lab\\.anush360\\.workers\\.dev)";

// The speed test downloads from these hosts; everything else is same-origin.
const SPEED_TEST_HOSTS = "https://speed.cloudflare.com https://upload.wikimedia.org";
// The feedback form posts here from the browser when NEXT_PUBLIC_WEB3FORMS_KEY is set.
const FEEDBACK_HOST = "https://api.web3forms.com";
// Cloudflare Web Analytics (cookie-free): Cloudflare adds its beacon script to every page at the edge,
// loaded from the first host, and the beacon reports page views to the second.
const ANALYTICS_SCRIPT_HOST = "https://static.cloudflareinsights.com";
const ANALYTICS_REPORT_HOST = "https://cloudflareinsights.com";

const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  // Next.js injects small inline bootstrap scripts; dev mode also needs eval for fast refresh.
  `script-src 'self' 'unsafe-inline' ${ANALYTICS_SCRIPT_HOST}${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  // Generated test tones are blob: URLs; the webcam preview is a media stream.
  "media-src 'self' blob: mediastream:",
  `connect-src 'self' ${SPEED_TEST_HOSTS} ${FEEDBACK_HOST} ${ANALYTICS_REPORT_HOST}${isDev ? " ws:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const SECURITY_HEADERS = [
  { key: "Content-Security-Policy", value: CONTENT_SECURITY_POLICY },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // The tests need these on this site only; nothing else may use them.
  {
    key: "Permissions-Policy",
    value: "camera=(self), microphone=(self), fullscreen=(self), gamepad=(self), geolocation=(), payment=(), usb=()",
  },
  // Tells browsers to use HTTPS only for a year. Browsers ignore it over plain HTTP, so local runs are unaffected.
  // Not sent in development, where a stray HTTPS proxy could otherwise pin localhost to HTTPS.
  ...(isDev ? [] : [{ key: "Strict-Transport-Security", value: "max-age=31536000" }]),
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Keep the existing /mic/, /audio/ ... URLs.
  trailingSlash: true,
  // Strict mode mounts components twice in development, which starts the mic and camera twice.
  reactStrictMode: false,
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: SECURITY_HEADERS }];
  },
  // Short and alternative addresses (/mic-test/, /speedtest/ ...) forward to each test's real page.
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: ALTERNATE_HOSTS }],
        destination: `${CANONICAL_ORIGIN}/:path*`,
        permanent: true,
      },
      ...aliasRedirects(),
    ];
  },
};

export default nextConfig;
