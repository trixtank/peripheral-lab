import { describe, expect, it } from "vitest";
import { TEST_ALIASES, aliasRedirects } from "../../src/lib/aliases.js";
import { TEST_IDS } from "../../src/lib/tests.js";

const RESERVED = ["api", "privacy", "icons", "audio", "_next", "sitemap.xml", "robots.txt", "manifest.webmanifest"];
const allAliases = Object.values(TEST_ALIASES).flat();

describe("test aliases", () => {
  it("only point at tests that exist", () => {
    Object.keys(TEST_ALIASES).forEach((id) => expect(TEST_IDS, id).toContain(id));
  });

  it("never reuse a name, a real test address or a reserved path", () => {
    expect(new Set(allAliases).size).toBe(allAliases.length);
    allAliases.forEach((alias) => {
      expect(TEST_IDS, alias).not.toContain(alias);
      expect(RESERVED, alias).not.toContain(alias);
      expect(alias, alias).toMatch(/^[a-z0-9-]+$/);
    });
  });

  it("redirects each alias permanently to the test page", () => {
    const rules = aliasRedirects();
    expect(rules).toHaveLength(allAliases.length);
    expect(rules).toContainEqual({ source: "/mic-test/", destination: "/mic/", permanent: true });
    expect(rules).toContainEqual({ source: "/mic-check/", destination: "/mic/", permanent: true });
    expect(rules).toContainEqual({ source: "/speedtest/", destination: "/speed/", permanent: true });
  });
});
