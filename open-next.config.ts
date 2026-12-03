// OpenNext settings for Cloudflare. Every page here is pre-built, so the cache reads the built
// pages from static assets; no extra storage (R2, KV) is needed.
import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
});
