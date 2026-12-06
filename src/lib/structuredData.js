// schema.org data that tells search engines what each page is: the site itself on the home
// page, and a free in-browser tool on every test page.
import { SITE_NAME } from "./tests.js";

const BROWSER_PLATFORM = "Any (runs in a web browser)";

/**
 * The site as a whole, for the home page.
 * @param {string} siteUrl  Public origin without a trailing slash.
 */
export function websiteData(siteUrl) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: `${siteUrl}/`,
    description: "Free online hardware tests for your microphone, headphones, webcam, screen, keyboard, mouse, gamepad and internet speed.",
    inLanguage: "en",
  };
}

/**
 * One test page as a free web application.
 * @param {{ path: string, seoTitle: string, seoDescription: string }} test
 * @param {string} siteUrl  Public origin without a trailing slash.
 */
export function testPageData(test, siteUrl) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    // "Mic Test – Free Online Microphone Check" → "Mic Test"
    name: test.seoTitle.split(" – ")[0],
    url: `${siteUrl}${test.path}`,
    description: test.seoDescription,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: BROWSER_PLATFORM,
    browserRequirements: "Requires a modern web browser with JavaScript.",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    isPartOf: { "@type": "WebSite", name: SITE_NAME, url: `${siteUrl}/` },
  };
}

/**
 * JSON for a <script type="application/ld+json"> tag. "<" is escaped so no value can close
 * the script element early.
 * @param {object} data
 * @returns {string}
 */
export function toJsonLd(data) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
