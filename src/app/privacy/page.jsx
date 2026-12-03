import { PrivacyPolicy } from "../../components/InfoPages.jsx";

export const metadata = {
  title: "Privacy Policy",
  description: "Peripheral Lab tests your microphone, camera and other devices in your browser. Nothing they capture is uploaded or stored.",
  alternates: { canonical: "/privacy/" },
};

export default function PrivacyRoute() {
  return <PrivacyPolicy />;
}
