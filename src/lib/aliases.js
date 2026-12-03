/**
 * Other addresses people type or share for each test. Each one permanently redirects (308) to the
 * test's real page, so visitors land in the right place and search engines treat them as one page.
 *
 * Plain data with no imports, because next.config.mjs reads it before the app is built.
 * Keys are test ids from src/lib/tests.js; tests/unit/aliases.test.js checks they all exist.
 */
export const TEST_ALIASES = {
  mic: ["mic-test", "mic-check", "microphone", "microphone-test", "microphone-check", "test-mic", "test-microphone"],
  "decibel-meter": ["decibel", "db-meter", "decibel-test", "sound-meter", "noise-meter", "sound-level-meter", "noise-level-meter"],
  audio: ["audio-test", "sound-test", "speaker-test", "speakers", "headphone-test", "headphones-test", "left-right-test", "stereo-test"],
  "bass-test": ["bass", "subwoofer-test", "sub-test", "low-frequency-test"],
  webcam: ["webcam-test", "camera-test", "cam-test", "test-webcam", "test-camera", "camera"],
  "dead-pixel-test": ["dead-pixel", "dead-pixels", "stuck-pixel-test", "pixel-test", "dead-pixel-fixer", "stuck-pixel-fixer", "screen-test"],
  "refresh-rate-test": ["refresh-rate", "hz-test", "monitor-hz-test", "monitor-refresh-rate-test", "screen-refresh-rate-test"],
  "monitor-ghosting-test": ["ghosting-test", "ghosting", "motion-blur-test", "response-time-test", "monitor-response-time-test"],
  keyboard: ["keyboard-test", "keyboard-tester", "key-test", "key-tester", "test-keyboard"],
  "keyboard-chatter-test": ["chatter-test", "key-chatter-test", "double-typing-test", "keyboard-double-typing-test"],
  "keyboard-ghosting-test": ["nkro-test", "rollover-test", "key-rollover-test", "anti-ghosting-test", "n-key-rollover-test"],
  mouse: ["mouse-test", "mouse-tester", "mouse-button-test", "click-test", "test-mouse"],
  "mouse-double-click-test": ["double-click-test", "double-click", "mouse-double-clicking-test"],
  "mouse-scroll-test": ["scroll-test", "scroll-wheel-test", "mouse-wheel-test"],
  "mouse-drift-test": ["mouse-drift", "sensor-drift-test", "cursor-drift-test"],
  "mouse-dpi-test": ["dpi-test", "dpi", "dpi-checker", "dpi-analyzer", "cpi-test", "mouse-dpi"],
  "mouse-polling-rate-test": ["polling-rate-test", "polling-rate", "mouse-hz-test", "mouse-polling-rate", "polling-rate-checker"],
  gamepad: ["gamepad-test", "gamepad-tester", "controller-test", "controller-tester", "joystick-test", "xbox-controller-test", "ps5-controller-test", "ps4-controller-test"],
  "stick-drift-test": ["stick-drift", "controller-drift-test", "joystick-drift-test", "drift-test"],
  speed: ["speed-test", "speedtest", "internet-speed-test", "internet-speed", "wifi-speed-test", "ping-test"],
};

/**
 * Redirect rules for next.config.mjs. Only the trailing-slash form is needed: with `trailingSlash`
 * on, Next.js first sends /mic-test to /mic-test/, and this rule then sends that to /mic/.
 * @returns {{ source: string, destination: string, permanent: true }[]}
 */
export function aliasRedirects() {
  return Object.entries(TEST_ALIASES).flatMap(([id, aliases]) =>
    aliases.map((alias) => ({ source: `/${alias}/`, destination: `/${id}/`, permanent: true })),
  );
}
