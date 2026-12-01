import { defineConfig, devices } from "@playwright/test";

const BASE_URL = "http://127.0.0.1:5190";

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: BASE_URL,
    // Uses the Microsoft Edge already installed on Windows, so no browser download is needed.
    channel: "msedge",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1280, height: 860 } }, testIgnore: /mobile\.spec\.js/ },
    { name: "phone", use: { ...devices["Pixel 7"], channel: "msedge" }, testMatch: /mobile\.spec\.js/ },
  ],
  webServer: {
    // Builds and serves the production site unless one is already running on the port.
    command: "npm run build && npm run start",
    url: BASE_URL,
    reuseExistingServer: true,
    timeout: 180_000,
  },
});
