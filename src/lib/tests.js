import {
  Activity,
  ArrowUpDown,
  AudioLines,
  Camera,
  Crosshair,
  Gamepad2,
  Gauge,
  Ghost,
  Grid3x3,
  Headphones,
  Keyboard,
  Layers,
  Mic,
  MonitorPlay,
  MousePointer2,
  MousePointerClick,
  Move,
  Repeat,
  Ruler,
  Speaker,
} from "lucide-react";

/** The site's name, shown in the menu, page titles, link previews and feedback emails. */
export const SITE_NAME = "Is Device Working?";

/** Public origin used for canonical URLs and the sitemap. Set NEXT_PUBLIC_SITE_URL when deploying. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://127.0.0.1:5190").replace(/\/+$/, "");

export const SECTIONS = ["media", "display", "keyboard", "mouse", "gamepad", "network"];

/**
 * Every test page. `seoTitle` and `seoDescription` are the English search-result
 * title and snippet; on-page text comes from i18n so it follows the language menu.
 */
export const TESTS = [
  {
    id: "mic",
    isFeatured: true,
    path: "/mic/",
    section: "media",
    icon: Mic,
    seoTitle: "Mic Test – Free Online Microphone Check",
    seoDescription:
      "Free online mic test and microphone check. See a live input level, record a short sample and play it back to hear how you sound. No download needed.",
  },
  {
    id: "decibel-meter",
    path: "/decibel-meter/",
    section: "media",
    icon: AudioLines,
    seoTitle: "Decibel Meter Online – Free Sound Level Meter (dB)",
    seoDescription:
      "Free online decibel meter and noise level meter. See live dB, peak, average and minimum readings from your microphone, with a 15-second history and loudness guide.",
  },
  {
    id: "audio",
    isFeatured: true,
    path: "/audio/",
    section: "media",
    icon: Headphones,
    seoTitle: "Speaker & Headphone Test – Left/Right Audio Test",
    seoDescription:
      "Free left/right speaker and headphone test. Check each audio channel plays from the correct side, run a stereo sweep and test balance with music tracks.",
  },
  {
    id: "bass-test",
    path: "/bass-test/",
    section: "media",
    icon: Speaker,
    seoTitle: "Bass Test – Subwoofer & Low Frequency Test (20–200 Hz)",
    seoDescription:
      "Play bass tones from 20 to 200 Hz or sweep the whole range to check your subwoofer, speakers or headphones for weak spots, rattles and missing sub-bass.",
  },
  {
    id: "webcam",
    isFeatured: true,
    path: "/webcam/",
    section: "media",
    icon: Camera,
    seoTitle: "Webcam Test – Free Online Camera Check",
    seoDescription:
      "Free online webcam test and camera check. See a live preview, switch between cameras, and check the resolution and frame rate your camera delivers.",
  },
  {
    id: "dead-pixel-test",
    isFeatured: true,
    path: "/dead-pixel-test/",
    section: "display",
    icon: Grid3x3,
    seoTitle: "Dead Pixel Test – Find Dead, Stuck & Hot Pixels",
    seoDescription:
      "Fill your screen with solid black, white, red, green and blue to spot dead, stuck or hot pixels and backlight bleed. Full screen, free, no download.",
  },
  {
    id: "refresh-rate-test",
    path: "/refresh-rate-test/",
    section: "display",
    icon: MonitorPlay,
    seoTitle: "Refresh Rate Test – Check Your Monitor Hz (60–360 Hz)",
    seoDescription:
      "Free monitor Hz test. Measure your display's real refresh rate and confirm your 60, 120, 144, 165 or 240 Hz screen runs at the speed you paid for.",
  },
  {
    id: "monitor-ghosting-test",
    path: "/monitor-ghosting-test/",
    section: "display",
    icon: Ghost,
    seoTitle: "Monitor Ghosting Test – Motion Blur & Response Time Check",
    seoDescription:
      "Watch shapes move across your screen at different speeds and backgrounds to spot ghosting, inverse ghosting (overshoot) and motion blur.",
  },
  {
    id: "keyboard",
    isFeatured: true,
    path: "/keyboard/",
    section: "keyboard",
    icon: Keyboard,
    seoTitle: "Keyboard Test – Free Online Key Tester",
    seoDescription:
      "Free online keyboard tester. Press keys and watch them light up on a full layout to find dead keys, check modifiers and key repeat, and track every key.",
  },
  {
    id: "keyboard-chatter-test",
    path: "/keyboard-chatter-test/",
    section: "keyboard",
    icon: Repeat,
    seoTitle: "Keyboard Chatter Test – Find Keys That Double Type",
    seoDescription:
      "Find keys that type twice from one press. Press each key and see which ones chatter, with an adjustable threshold and a per-key report.",
  },
  {
    id: "keyboard-ghosting-test",
    path: "/keyboard-ghosting-test/",
    section: "keyboard",
    icon: Layers,
    seoTitle: "Keyboard Ghosting Test – Check Key Rollover (NKRO)",
    seoDescription:
      "Hold several keys at once to see how many your keyboard can register together and which key combinations it blocks. Test for ghosting and NKRO.",
  },
  {
    id: "mouse",
    isFeatured: true,
    path: "/mouse/",
    section: "mouse",
    icon: MousePointer2,
    seoTitle: "Mouse Test – Free Online Mouse Button & Click Tester",
    seoDescription:
      "Free online mouse tester. Check left, right, middle, back and forward buttons, the scroll wheel and double-click. Each tested part stays highlighted.",
  },
  {
    id: "mouse-double-click-test",
    path: "/mouse-double-click-test/",
    section: "mouse",
    icon: MousePointerClick,
    seoTitle: "Mouse Double-Click Test – Check for Double Clicking",
    seoDescription:
      "Is your mouse double-clicking on its own? Click normally and this test flags any press that registers twice, for every mouse button.",
  },
  {
    id: "mouse-scroll-test",
    path: "/mouse-scroll-test/",
    section: "mouse",
    icon: ArrowUpDown,
    seoTitle: "Mouse Scroll Wheel Test – Find Skipping & Jumping",
    seoDescription:
      "Scroll in one direction and see every wheel step. The test flags steps that jump the wrong way, a common sign of a worn scroll wheel encoder.",
  },
  {
    id: "mouse-drift-test",
    path: "/mouse-drift-test/",
    section: "mouse",
    icon: Move,
    seoTitle: "Mouse Drift Test – Does Your Cursor Move on Its Own?",
    seoDescription:
      "Leave your mouse still and measure whether the sensor reports movement anyway. Find sensor drift and jitter caused by dirt, surfaces or faults.",
  },
  {
    id: "mouse-dpi-test",
    path: "/mouse-dpi-test/",
    section: "mouse",
    icon: Ruler,
    seoTitle: "Mouse DPI Test – Measure Your Real Mouse DPI",
    seoDescription:
      "Move your mouse a measured distance and get its real DPI (CPI), using raw input where your browser supports it. Check against the advertised DPI.",
  },
  {
    id: "mouse-polling-rate-test",
    path: "/mouse-polling-rate-test/",
    section: "mouse",
    icon: Activity,
    seoTitle: "Mouse Polling Rate Test – Check Your Mouse Hz",
    seoDescription:
      "Move your mouse and see how many times per second it reports, from 125 Hz to 8000 Hz. Check that your gaming mouse runs at its set polling rate.",
  },
  {
    id: "gamepad",
    isFeatured: true,
    path: "/gamepad/",
    section: "gamepad",
    icon: Gamepad2,
    seoTitle: "Controller Tester – Gamepad Test for Xbox, PS5 & PC",
    seoDescription:
      "Free online controller and gamepad tester. Test every button, both sticks, triggers and vibration on a live diagram. Works with Xbox, PlayStation and more.",
  },
  {
    id: "stick-drift-test",
    path: "/stick-drift-test/",
    section: "gamepad",
    icon: Crosshair,
    seoTitle: "Stick Drift Test – Check Your Controller for Drift",
    seoDescription:
      "Measure how far your controller's analog sticks report movement while untouched, and compare it with a dead zone to see if you have stick drift.",
  },
  {
    id: "speed",
    isFeatured: true,
    path: "/speed/",
    section: "network",
    icon: Gauge,
    seoTitle: "Internet Speed Test – Check Download, Upload & Ping",
    seoDescription:
      "Free internet speed test. Measure your download speed, upload speed and ping (latency) in about 15 seconds, averaged over several samples for accuracy.",
  },
];

export const TEST_IDS = TESTS.map((test) => test.id);

/** @param {string} id */
export function getTest(id) {
  return TESTS.find((test) => test.id === id);
}
