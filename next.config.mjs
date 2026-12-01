/** @type {import('next').NextConfig} */
const nextConfig = {
  // Keep the existing /mic/, /audio/ ... URLs.
  trailingSlash: true,
  // Strict mode mounts components twice in development, which starts the mic and camera twice.
  reactStrictMode: false,
  poweredByHeader: false,
};

export default nextConfig;
