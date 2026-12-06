import { notFound } from "next/navigation";
import { TestScreen } from "../../components/Screens.jsx";
import { SITE_URL, TESTS, getTest } from "../../lib/tests.js";
import { testPageData, toJsonLd } from "../../lib/structuredData.js";

// Only the known tests exist; every other path is a 404 rather than a runtime render.
export const dynamicParams = false;

export function generateStaticParams() {
  return TESTS.map((test) => ({ test: test.id }));
}

export async function generateMetadata({ params }) {
  const { test } = await params;
  const definition = getTest(test);
  if (!definition) return {};
  return {
    title: definition.seoTitle,
    description: definition.seoDescription,
    alternates: { canonical: definition.path },
    openGraph: {
      title: definition.seoTitle,
      description: definition.seoDescription,
      url: definition.path,
    },
  };
}

export default async function TestRoute({ params }) {
  const { test } = await params;
  const definition = getTest(test);
  if (!definition) notFound();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(testPageData(definition, SITE_URL)) }} />
      <TestScreen id={test} />
    </>
  );
}
