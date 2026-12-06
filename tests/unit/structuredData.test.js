import { describe, expect, it } from "vitest";
import { testPageData, toJsonLd, websiteData } from "../../src/lib/structuredData.js";
import { SITE_NAME, TESTS } from "../../src/lib/tests.js";

const SITE = "https://isdeviceworking.com";

describe("structured data", () => {
  it("describes the site on the home page", () => {
    const data = websiteData(SITE);
    expect(data["@type"]).toBe("WebSite");
    expect(data.name).toBe(SITE_NAME);
    expect(data.url).toBe(`${SITE}/`);
  });

  it("describes every test page as a free web app at its own address", () => {
    for (const test of TESTS) {
      const data = testPageData(test, SITE);
      expect(data["@type"]).toBe("WebApplication");
      expect(data.url).toBe(`${SITE}${test.path}`);
      expect(data.name.length).toBeGreaterThan(0);
      expect(data.name).not.toContain("–");
      expect(data.isAccessibleForFree).toBe(true);
      expect(data.offers.price).toBe("0");
    }
  });

  it("shortens the search title to the tool's name", () => {
    expect(testPageData({ path: "/mic/", seoTitle: "Mic Test – Free Online Microphone Check", seoDescription: "x" }, SITE).name).toBe("Mic Test");
  });

  it("escapes < so a value cannot close the script tag", () => {
    const json = toJsonLd({ name: "</script><script>alert(1)</script>" });
    expect(json).not.toContain("<");
    expect(JSON.parse(json).name).toBe("</script><script>alert(1)</script>");
  });
});
