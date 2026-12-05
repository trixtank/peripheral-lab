import { PrivacyPolicy } from "../../components/InfoPages.jsx";
import { SITE_NAME } from "../../lib/tests.js";

export const metadata = {
  title: "Privacy Policy",
  description: `${SITE_NAME} tests your microphone, camera and other devices in your browser. Nothing they capture is uploaded or stored.`,
  alternates: { canonical: "/privacy/" },
};

export default function PrivacyRoute() {
  return <PrivacyPolicy />;
}
