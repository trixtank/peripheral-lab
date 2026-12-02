/** Pure frame-timing math for the refresh rate and ghosting tests. */
import { hzFromInterval } from "./detectors.js";

/** A frame counts as steady when it lands within this share of the median frame time. */
const STEADY_TOLERANCE = 0.1;

/**
 * Summarizes recent frame intervals.
 * @param {number[]} deltas frame intervals in ms
 * @returns {{ hz: number, frameTime: number, jitter: number, confidence: number } | null}
 *   jitter is the variance of the intervals (ms²); confidence is the % of steady frames.
 */
export function frameStats(deltas) {
  if (!deltas.length) return null;
  const sorted = [...deltas].sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)];
  const mean = deltas.reduce((sum, delta) => sum + delta, 0) / deltas.length;
  const jitter = deltas.reduce((sum, delta) => sum + (delta - mean) ** 2, 0) / deltas.length;
  const steady = deltas.filter((delta) => Math.abs(delta - median) <= median * STEADY_TOLERANCE).length;
  return {
    hz: hzFromInterval(median),
    frameTime: median,
    jitter,
    confidence: Math.round((steady / deltas.length) * 100),
  };
}

const TIERS = [
  { max: 55, key: "low", tone: "error" },
  { max: 80, key: "standard", tone: "info" },
  { max: 130, key: "smooth", tone: "success" },
  { max: 200, key: "high", tone: "success" },
  { max: Infinity, key: "esports", tone: "success" },
];

/**
 * How a refresh rate is usually described. `key` names the i18n label under `refresh.tiers`.
 * @param {number} hz
 * @returns {{ key: string, tone: string } | null}
 */
export function refreshTier(hz) {
  if (!(hz > 0)) return null;
  const { key, tone } = TIERS.find((tier) => hz < tier.max);
  return { key, tone };
}

/** Common monitor refresh rates shown for comparison. `key` names the label under `refresh.uses`. */
export const COMMON_RATES = [
  { hz: 60, key: "office" },
  { hz: 75, key: "office" },
  { hz: 120, key: "smooth" },
  { hz: 144, key: "gaming" },
  { hz: 165, key: "gaming" },
  { hz: 240, key: "competitive" },
  { hz: 360, key: "esports" },
];

/**
 * Whether a measured rate reaches a nominal one, allowing for timing noise.
 * @param {number} measured
 * @param {number} nominal
 */
export function reachesRate(measured, nominal) {
  return measured >= nominal * 0.96;
}

/**
 * The common rate closest to a measurement, to mark "yours" in the comparison list.
 * @param {number} hz
 * @returns {number | null}
 */
export function closestCommonRate(hz) {
  if (!(hz > 0)) return null;
  return COMMON_RATES.reduce((best, rate) => (Math.abs(rate.hz - hz) < Math.abs(best - hz) ? rate.hz : best), COMMON_RATES[0].hz);
}
