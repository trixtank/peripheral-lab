import { describe, expect, it } from "vitest";
import robots from "../../src/app/robots.js";
import sitemap from "../../src/app/sitemap.js";
import { GUIDES } from "../../src/content/guides.js";
import { LANGUAGES, createTranslator, testHeading } from "../../src/i18n.js";
import { SECTIONS, SITE_NAME, SITE_URL, TEST_IDS, TESTS, getTest } from "../../src/lib/tests.js";

const SEO_TITLE_MAX = 70;
const SEO_DESCRIPTION_RANGE = [70, 170];

describe("test catalog", () => {
  it("has unique ids and paths that match them", () => {
    expect(new Set(TEST_IDS).size).toBe(TEST_IDS.length);
    TESTS.forEach((test) => {
      expect(test.path).toBe(`/${test.id}/`);
      expect(test.id).toMatch(/^[a-z0-9-]+$/);
    });
  });

  it("places every test in a known section, and every section has a test", () => {
    TESTS.forEach((test) => expect(SECTIONS).toContain(test.section));
    SECTIONS.forEach((section) => expect(TESTS.some((test) => test.section === section)).toBe(true));
  });

  it("gives every test an icon and search-friendly title and description", () => {
    TESTS.forEach((test) => {
      expect(test.icon).toBeTruthy();
      expect(test.seoTitle.length).toBeLessThanOrEqual(SEO_TITLE_MAX);
      expect(test.seoDescription.length).toBeGreaterThanOrEqual(SEO_DESCRIPTION_RANGE[0]);
      expect(test.seoDescription.length).toBeLessThanOrEqual(SEO_DESCRIPTION_RANGE[1]);
    });
  });

  it("has unique search titles", () => {
    const titles = TESTS.map((test) => test.seoTitle);
    expect(new Set(titles).size).toBe(titles.length);
  });

  it("features a short list of core tests on the homepage", () => {
    const featured = TESTS.filter((test) => test.isFeatured).map((test) => test.id);
    expect(featured).toEqual(["mic", "audio", "webcam", "dead-pixel-test", "keyboard", "mouse", "gamepad", "speed"]);
  });

  it("looks tests up by id", () => {
    expect(getTest("mic")?.path).toBe("/mic/");
    expect(getTest("does-not-exist")).toBeUndefined();
  });
});

describe("English text", () => {
  const t = createTranslator("en");

  it("covers every test's label, heading, purpose and instructions", () => {
    TEST_IDS.forEach((id) => {
      ["label", "heading", "does", "instructions"].forEach((field) => {
        const path = `tests.${id}.${field}`;
        expect(t.has(path), path).toBe(true);
        expect(t(path).length, path).toBeGreaterThan(0);
      });
    });
  });

  it("names every sidebar section", () => {
    SECTIONS.forEach((section) => expect(t.has(`app.sections.${section}`)).toBe(true));
  });

  it("uses the descriptive heading in English", () => {
    expect(testHeading(t, "mouse-dpi-test")).toBe("Mouse DPI test");
  });
});

describe("translator", () => {
  it("fills placeholders", () => {
    const t = createTranslator("en");
    expect(t("mic.recording", { seconds: 4 })).toBe("Recording… 4s");
  });

  it("leaves unknown placeholders untouched", () => {
    const t = createTranslator("en");
    expect(t("mic.recording", { other: 1 })).toBe("Recording… {seconds}s");
  });

  it("uses the chosen language where translated", () => {
    expect(createTranslator("es")("tests.mic.label")).toBe("Micrófono");
  });

  it("falls back to English where a language has no translation", () => {
    const t = createTranslator("ja");
    expect(t.has("speed.start")).toBe(false);
    expect(t("speed.start")).toBe("Start test");
  });

  it("falls back to English for an unknown language", () => {
    expect(createTranslator("xx")("app.name")).toBe(SITE_NAME);
  });

  it("returns the path for a missing string so gaps are visible", () => {
    expect(createTranslator("en")("no.such.key")).toBe("no.such.key");
  });

  it("uses the translated short label as the heading when a language has no heading", () => {
    expect(testHeading(createTranslator("es"), "mic")).toBe("Micrófono");
  });

  it("offers every listed language", () => {
    LANGUAGES.forEach(({ id }) => expect(createTranslator(id)("app.name")).toBeTruthy());
  });
});

describe("guides", () => {
  // These two pages render their own translated guide inside the test.
  const OWN_GUIDES = ["bass-test", "dead-pixel-test"];

  it("gives every other test a guide with a title and at least two sections", () => {
    TEST_IDS.filter((id) => !OWN_GUIDES.includes(id)).forEach((id) => {
      const guide = GUIDES[id];
      expect(guide, id).toBeDefined();
      expect(guide.title.length, id).toBeGreaterThan(0);
      expect(guide.sections.length, id).toBeGreaterThanOrEqual(2);
    });
  });

  it("only has guides for real tests, with content in every section", () => {
    Object.entries(GUIDES).forEach(([id, guide]) => {
      expect(TEST_IDS, id).toContain(id);
      guide.sections.forEach((section) => {
        const hasContent = Boolean(section.text || section.items?.length || section.steps?.length || section.terms?.length);
        expect(hasContent, `${id}: ${section.title}`).toBe(true);
      });
    });
  });
});

describe("sitemap and robots", () => {
  it("lists the homepage and every test page", () => {
    const urls = sitemap().map((entry) => entry.url);
    expect(urls).toContain(`${SITE_URL}/`);
    TESTS.forEach((test) => expect(urls).toContain(`${SITE_URL}${test.path}`));
    expect(urls).toContain(`${SITE_URL}/privacy/`);
    expect(urls).toHaveLength(TESTS.length + 2);
  });

  it("allows pages, blocks the API and points to the sitemap", () => {
    const rules = robots();
    expect(rules.rules).toMatchObject({ userAgent: "*", allow: "/", disallow: "/api/" });
    expect(rules.sitemap).toBe(`${SITE_URL}/sitemap.xml`);
  });
});
