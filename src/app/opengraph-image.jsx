import { CARD_SIZE, renderSocialCard } from "../lib/socialCard.jsx";

export const alt = "Peripheral Lab – free online hardware tests";
export const size = CARD_SIZE;
export const contentType = "image/png";

export default function Image() {
  return renderSocialCard({
    title: "Test your hardware in the browser",
    subtitle: "Microphone, headphones, webcam, monitor, keyboard, mouse, controller and internet speed.",
  });
}
