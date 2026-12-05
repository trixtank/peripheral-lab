import { createTranslator, testHeading } from "../../i18n.js";
import { CARD_SIZE, renderSocialCard } from "../../lib/socialCard.jsx";
import { SITE_NAME, TESTS, getTest } from "../../lib/tests.js";

export const alt = `${SITE_NAME} hardware test`;
export const size = CARD_SIZE;
export const contentType = "image/png";
export const dynamicParams = false;

export function generateStaticParams() {
  return TESTS.map((test) => ({ test: test.id }));
}

const t = createTranslator("en");

/** A link preview per test, titled with the test's name and purpose. */
export default async function Image({ params }) {
  const { test } = await params;
  const definition = getTest(test);
  return renderSocialCard({
    title: testHeading(t, definition.id),
    subtitle: t(`tests.${definition.id}.does`),
  });
}
