/** Pure frequency math for the bass test. */

export const BASS_MIN_HZ = 20;
export const BASS_MAX_HZ = 200;
export const BASS_PRESETS = [20, 30, 40, 50, 60, 80, 100, 120, 150, 200];
/** Sweep durations in seconds, slowest first. */
export const SWEEP_SECONDS = [30, 15, 8];
/** Loudest gain the tone generator uses; low tones at full scale can damage small speakers. */
export const MAX_GAIN = 0.8;

/** Bands named in the test, with the tone used to color them. `key` names the i18n label under `bass.bands`. */
export const BASS_BANDS = [
  { key: "subBass", min: 20, max: 60, tone: "error" },
  { key: "bass", min: 60, max: 120, tone: "warning" },
  { key: "lowMid", min: 120, max: 200, tone: "success" },
];

/**
 * Which band a frequency falls in. Band edges belong to the higher band.
 * @param {number} hz
 */
export function bassBand(hz) {
  return BASS_BANDS.find((band) => hz < band.max) || BASS_BANDS[BASS_BANDS.length - 1];
}

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const RATIO = BASS_MAX_HZ / BASS_MIN_HZ;

/**
 * Maps a slider position (0-1) to a frequency on a log scale, the way ears hear pitch,
 * so 20-60 Hz gets as much room as 60-200 Hz.
 * @param {number} position
 */
export function positionToHz(position) {
  return BASS_MIN_HZ * RATIO ** clamp(position, 0, 1);
}

/** @param {number} hz */
export function hzToPosition(hz) {
  return Math.log(clamp(hz, BASS_MIN_HZ, BASS_MAX_HZ) / BASS_MIN_HZ) / Math.log(RATIO);
}

/**
 * Frequency during an exponential sweep from the lowest to the highest tone.
 * Matches Web Audio's exponentialRampToValueAtTime, so the display follows what plays.
 * @param {number} elapsedSeconds
 * @param {number} durationSeconds
 */
export function sweepHz(elapsedSeconds, durationSeconds) {
  return positionToHz(durationSeconds > 0 ? elapsedSeconds / durationSeconds : 1);
}

/**
 * Volume (0-100) to gain. Squared so the slider feels even, since loudness is not linear.
 * @param {number} volume
 */
export function volumeToGain(volume) {
  return (clamp(volume, 0, 100) / 100) ** 2 * MAX_GAIN;
}
