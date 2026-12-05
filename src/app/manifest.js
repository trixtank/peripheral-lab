import { SITE_NAME } from "../lib/tests.js";

/** Lets phones add the site to the home screen with a proper name and icon. */
export default function manifest() {
  return {
    name: `${SITE_NAME} – Free Online Hardware Tests`,
    // Home screens cut labels after about 12 characters.
    short_name: "Device Test",
    description: "Test your microphone, headphones, webcam, monitor, keyboard, mouse, controller and internet speed in your browser.",
    start_url: "/",
    display: "standalone",
    background_color: "#0b0f19",
    theme_color: "#0b0f19",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
