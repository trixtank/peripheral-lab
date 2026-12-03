import { SITE_URL, TESTS } from "../lib/tests.js";

export default function sitemap() {
  const lastModified = new Date();
  return [
    { url: `${SITE_URL}/`, lastModified, changeFrequency: "monthly", priority: 1 },
    ...TESTS.map((test) => ({
      url: `${SITE_URL}${test.path}`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    })),
    { url: `${SITE_URL}/privacy/`, lastModified, changeFrequency: "yearly", priority: 0.2 },
  ];
}
