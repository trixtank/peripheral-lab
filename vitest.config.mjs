import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/unit/**/*.test.js"],
    coverage: {
      provider: "v8",
      reporter: ["text", "html"],
      // Logic, content and API code. React components are covered by the Playwright tests in tests/e2e.
      include: ["src/lib/**/*.js", "src/i18n.js", "src/app/api/**/*.js", "src/app/sitemap.js", "src/app/robots.js"],
      thresholds: { lines: 80, functions: 80, branches: 80, statements: 80 },
    },
  },
});
