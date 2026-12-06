import { HomeOverview } from "../components/Screens.jsx";
import { websiteData, toJsonLd } from "../lib/structuredData.js";
import { SITE_URL } from "../lib/tests.js";

export const metadata = {
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(websiteData(SITE_URL)) }} />
      <HomeOverview />
    </>
  );
}
