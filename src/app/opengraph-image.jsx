import { CARD_SIZE, renderSocialCard } from "../lib/socialCard.jsx";
import { SITE_NAME } from "../lib/tests.js";

export const alt = `${SITE_NAME} – free online hardware tests`;
export const size = CARD_SIZE;
export const contentType = "image/png";

export default function Image() {
  return renderSocialCard({
    title: "Is your device working? Find out in seconds",
    subtitle: "Microphone, headphones, webcam, monitor, keyboard, mouse, controller and internet speed.",
  });
}
