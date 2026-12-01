import { Camera, Gamepad2, Gauge, Headphones, Keyboard, Mic, MousePointer2 } from "lucide-react";

/** Public origin used for canonical URLs and the sitemap. Set NEXT_PUBLIC_SITE_URL when deploying. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://127.0.0.1:5190").replace(/\/+$/, "");

export const SECTIONS = ["media", "input", "network"];

/**
 * Every test page. `seoTitle` and `seoDescription` are the English search-result
 * title and snippet; on-page text comes from i18n so it follows the language menu.
 */
export const TESTS = [
  {
    id: "mic",
    path: "/mic/",
    section: "media",
    icon: Mic,
    seoTitle: "Microphone Test – Check Your Mic Online",
    seoDescription:
      "Free online microphone test. See a live input level, record a short sample, and play it back to hear how you sound. No download needed.",
  },
  {
    id: "audio",
    path: "/audio/",
    section: "media",
    icon: Headphones,
    seoTitle: "Audio Test – Left/Right Headphone & Stereo Speaker Test",
    seoDescription:
      "Check that your headphones or speakers play the left and right channels correctly, run a stereo sweep, and test balance with music tracks.",
  },
  {
    id: "webcam",
    path: "/webcam/",
    section: "media",
    icon: Camera,
    seoTitle: "Webcam Test – Check Your Camera Online",
    seoDescription:
      "Free online webcam test. See a live camera preview, switch between cameras, and check the resolution and frame rate your camera delivers.",
  },
  {
    id: "keyboard",
    path: "/keyboard/",
    section: "input",
    icon: Keyboard,
    seoTitle: "Keyboard Tester – Check Every Key Online",
    seoDescription:
      "Press keys and watch them light up on a full keyboard layout. Find dead keys, check modifiers and key repeat, and track every key you have tested.",
  },
  {
    id: "mouse",
    path: "/mouse/",
    section: "input",
    icon: MousePointer2,
    seoTitle: "Mouse Tester – Test Buttons, Scroll Wheel & Double-Click",
    seoDescription:
      "Test left, right, middle, back and forward mouse buttons, the scroll wheel, and double-click in your browser. Each tested part stays highlighted.",
  },
  {
    id: "gamepad",
    path: "/gamepad/",
    section: "input",
    icon: Gamepad2,
    seoTitle: "Gamepad Tester – Test Controller Buttons, Sticks & Vibration",
    seoDescription:
      "Connect a controller and test every button, both analog sticks, triggers and vibration on a live diagram. Works with Xbox, PlayStation and more.",
  },
  {
    id: "speed",
    path: "/speed/",
    section: "network",
    icon: Gauge,
    seoTitle: "Internet Speed Test – Download, Upload & Latency",
    seoDescription:
      "Measure your internet download speed, upload speed and latency in about 15 seconds, averaged over several samples for a steadier result.",
  },
];

export const TEST_IDS = TESTS.map((test) => test.id);

/** @param {string} id */
export function getTest(id) {
  return TESTS.find((test) => test.id === id);
}
