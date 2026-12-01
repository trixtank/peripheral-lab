// Pure decision logic for the hardware tests. Components collect raw events;
// these functions turn timings and counts into results, so they can be unit tested.

/**
 * True when a repeat arrived faster than a person can press: a double-click fault
 * (time between presses) or key chatter (time from release to the next press).
 * @param {number | null | undefined} gapMs
 * @param {number} thresholdMs
 */
export function isTooFast(gapMs, thresholdMs) {
  return typeof gapMs === "number" && gapMs >= 0 && gapMs < thresholdMs;
}

/**
 * A scroll step is a skip when it reverses a steady direction within `windowMs`.
 * @param {"up" | "down"} direction
 * @param {number} time
 * @param {Array<{ direction: "up" | "down", time: number }>} history Most recent first.
 * @param {number} [windowMs]
 */
export function isScrollSkip(direction, time, history, windowMs = 150) {
  const [last, beforeLast] = history;
  if (!last || !beforeLast) return false;
  return last.direction === beforeLast.direction && last.direction !== direction && time - last.time < windowMs;
}

/**
 * Classifies sensor movement reported while the mouse sat still.
 * @param {number} movementCounts
 * @param {number} [minorLimit] Counts treated as an accidental bump rather than drift.
 * @returns {"none" | "minor" | "drift"}
 */
export function driftLevel(movementCounts, minorLimit = 3) {
  if (movementCounts <= 0) return "none";
  if (movementCounts <= minorLimit) return "minor";
  return "drift";
}

/**
 * Counts per inch for a horizontal move of a known distance.
 * @param {number} counts Signed sum of movementX.
 * @param {number} inches Distance moved.
 */
export function dpiFromCounts(counts, inches) {
  if (!(inches > 0)) throw new RangeError("Distance must be greater than zero");
  return Math.round(Math.abs(counts) / inches);
}

/** Median gap between consecutive timestamps, ignoring duplicates; 0 when there are none. */
export function medianInterval(stamps) {
  const gaps = stamps
    .slice(1)
    .map((stamp, index) => stamp - stamps[index])
    .filter((gap) => gap > 0)
    .sort((a, b) => a - b);
  return gaps.length ? gaps[Math.floor(gaps.length / 2)] : 0;
}

/** Events per second for a given interval in milliseconds; 0 for no interval. */
export function hzFromInterval(intervalMs) {
  return intervalMs > 0 ? Math.round(1000 / intervalMs) : 0;
}

const POLLING_RATES = [125, 250, 500, 1000, 2000, 4000, 8000];

/** The standard mouse polling rate closest to a measured rate (compared on a log scale), or null. */
export function nearestPollingRate(hz) {
  if (!(hz > 0)) return null;
  return POLLING_RATES.reduce((best, rate) =>
    Math.abs(Math.log(rate / hz)) < Math.abs(Math.log(best / hz)) ? rate : best,
  );
}

const DISPLAY_RATES = [30, 48, 50, 60, 72, 75, 90, 100, 120, 144, 165, 170, 175, 180, 200, 240, 280, 300, 360, 480, 500];

/** A standard display refresh rate within `tolerance` of the measured rate, or null. */
export function nearestDisplayHz(hz, tolerance = 0.04) {
  if (!(hz > 0)) return null;
  return DISPLAY_RATES.find((rate) => Math.abs(rate - hz) / rate <= tolerance) ?? null;
}

function gamepadIdentity(pad) {
  const match = pad.id.match(/Vendor:\s*([0-9a-f]+)\s*Product:\s*([0-9a-f]+)/i);
  if (match) return `${match[1].toLowerCase()}:${match[2].toLowerCase()}`;
  return pad.id.replace(/\s+/g, " ").trim().toLowerCase();
}

/**
 * Some browsers expose one controller twice under different id strings (for example an XInput
 * entry and a raw HID entry). For each physical model keep only the id with the most buttons.
 * Controllers that share the exact same id are separate devices of the same model, so all stay.
 */
export function uniqueGamepads(pads) {
  const preferredId = new Map();
  pads.forEach((pad) => {
    const key = gamepadIdentity(pad);
    const best = preferredId.get(key);
    if (!best || pad.buttons.length > best.buttons) preferredId.set(key, { id: pad.id, buttons: pad.buttons.length });
  });
  return pads.filter((pad) => preferredId.get(gamepadIdentity(pad)).id === pad.id);
}

/** Compact fingerprint of what a controller shows, so the UI only re-renders when something changed. */
export function gamepadSignature(pads) {
  return pads
    .map((pad) => {
      const buttons = pad.buttons.map((button) => `${button.pressed ? 1 : 0}${button.value.toFixed(2)}`).join(",");
      const axes = pad.axes.map((value) => Number(value).toFixed(3)).join(",");
      return `${pad.index}:${buttons}:${axes}`;
    })
    .join("|");
}

/** Distance of an analog stick from center, 0 to about 1.41. */
export function stickMagnitude(x, y) {
  return Math.hypot(x, y);
}

/**
 * Classifies the largest stick offset seen while untouched.
 * @returns {"noDrift" | "withinDeadzone" | "drift"}
 */
export function stickDriftLevel(peak, deadzone, noDriftLimit = 0.03) {
  if (peak < noDriftLimit) return "noDrift";
  if (peak < deadzone) return "withinDeadzone";
  return "drift";
}
