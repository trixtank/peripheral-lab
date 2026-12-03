import "@astryxdesign/core/reset.css";
import "@astryxdesign/core/astryx.css";
import "../styles.css";
import { AppFrame } from "../components/AppFrame.jsx";
import { SITE_URL } from "../lib/tests.js";

const SITE_NAME = "Peripheral Lab";
const SITE_DESCRIPTION =
  "Free online hardware tests: check your microphone, headphones, speakers, webcam, keyboard, mouse, gamepad and internet speed in your browser.";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} – Free Online Hardware Tests`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  // favicon.ico, icon.svg and apple-icon.png in this folder are picked up automatically, as are the
  // opengraph-image files that draw the link preview pictures.
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: `${SITE_NAME} – Free Online Hardware Tests`,
    description: SITE_DESCRIPTION,
  },
  twitter: { card: "summary_large_image" },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AppFrame>{children}</AppFrame>
      </body>
    </html>
  );
}
