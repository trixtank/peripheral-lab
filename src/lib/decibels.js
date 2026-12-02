/** Pure sound-level math for the decibel meter. */

/** Quietest level reported, so silence reads as a number instead of -Infinity. */
export const DBFS_FLOOR = -100;

/**
 * Browser microphones are uncalibrated. Adding this to dBFS gives a typical estimate of
 * sound pressure level (a quiet room near 35 dB, normal speech near 60 dB).
 */
export const DEFAULT_SPL_OFFSET = 94;

export const SPL_RANGE = [0, 130];

/** Reference sounds, loudest first. `key` names the i18n label under `decibel.refs`. */
export const SOUND_REFERENCES = [
  { db: 120, key: "pain", tone: "error" },
  { db: 100, key: "concert", tone: "error" },
  { db: 80, key: "traffic", tone: "warning" },
  { db: 60, key: "conversation", tone: "success" },
  { db: 40, key: "quietRoom", tone: "info" },
  { db: 20, key: "whisper", tone: "info" },
];

/**
 * Root-mean-square of float samples in [-1, 1].
 * @param {ArrayLike<number>} samples
 * @returns {number}
 */
export function rms(samples) {
  if (!samples.length) return 0;
  let sum = 0;
  for (let index = 0; index < samples.length; index += 1) sum += samples[index] * samples[index];
  return Math.sqrt(sum / samples.length);
}

/**
 * Level relative to digital full scale; 0 dBFS is the loudest the mic can report.
 * @param {number} value RMS in [0, 1]
 * @returns {number}
 */
export function rmsToDbfs(value) {
  if (!(value > 0)) return DBFS_FLOOR;
  return Math.max(DBFS_FLOOR, Math.min(0, 20 * Math.log10(value)));
}

/**
 * Estimated sound pressure level, clamped to a sensible range.
 * @param {number} dbfs
 * @param {number} offset calibration offset in dB
 * @returns {number}
 */
export function dbfsToSpl(dbfs, offset = DEFAULT_SPL_OFFSET) {
  return Math.max(SPL_RANGE[0], Math.min(SPL_RANGE[1], dbfs + offset));
}

/**
 * Exponential smoothing in the dB domain, so the big number does not flicker.
 * @param {number | null} previous
 * @param {number} next
 * @param {number} factor 0 keeps the old value, 1 takes the new one
 */
export function smooth(previous, next, factor = 0.25) {
  if (previous === null || !Number.isFinite(previous)) return next;
  return previous + (next - previous) * factor;
}

const CATEGORY_LIMITS = [
  { max: 30, key: "veryQuiet", tone: "info" },
  { max: 50, key: "quiet", tone: "info" },
  { max: 70, key: "moderate", tone: "success" },
  { max: 85, key: "loud", tone: "warning" },
  { max: 100, key: "veryLoud", tone: "error" },
  { max: Infinity, key: "dangerous", tone: "error" },
];

/**
 * How loud an SPL reading is, for the label under the number.
 * @param {number} spl
 * @returns {{ key: string, tone: string }}
 */
export function loudnessCategory(spl) {
  const { key, tone } = CATEGORY_LIMITS.find((category) => spl < category.max);
  return { key, tone };
}

export const EMPTY_STATS = { min: null, max: null, sum: 0, count: 0 };

/**
 * Adds one reading to running min / max / average without mutating the old stats.
 * @param {typeof EMPTY_STATS} stats
 * @param {number} value
 */
export function addReading(stats, value) {
  return {
    min: stats.min === null ? value : Math.min(stats.min, value),
    max: stats.max === null ? value : Math.max(stats.max, value),
    sum: stats.sum + value,
    count: stats.count + 1,
  };
}

/** @param {typeof EMPTY_STATS} stats */
export function averageOf(stats) {
  return stats.count ? stats.sum / stats.count : null;
}

/**
 * Where a value sits on a scale, as a percentage from 0 to 100.
 * @param {number} value
 * @param {[number, number]} range
 */
export function scalePercent(value, [low, high]) {
  return Math.max(0, Math.min(100, ((value - low) / (high - low)) * 100));
}
