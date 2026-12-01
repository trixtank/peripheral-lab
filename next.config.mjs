const isDev = process.env.NODE_ENV !== "production";

// The speed test downloads from these hosts; everything else is same-origin.
const SPEED_TEST_HOSTS = "https://speed.cloudflare.com https://upload.wikimedia.org";

const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  // Next.js injects small inline bootstrap scripts; dev mode also needs eval for fast refresh.
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  // Generated test tones are blob: URLs; the webcam preview is a media stream.
  "media-src 'self' blob: mediastream:",
  `connect-src 'self' ${SPEED_TEST_HOSTS}${isDev ? " ws:" : ""}`,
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
};

export default nextConfig;
