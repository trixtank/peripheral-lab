// Scale for the speed test dial. The marks are spread evenly around the dial even though the values
// are not, so everyday home speeds (25–500 Mbps) get most of the sweep instead of bunching at the start.
export const SPEED_MARKS = [0, 5, 10, 25, 50, 100, 250, 500, 1000];

/** The dial sweeps a half circle: 180° at zero (pointing left) to 0° at the top mark (pointing right). */
export const DIAL_SWEEP_DEGREES = 180;

/**
 * Where a speed sits along the dial, from 0 (start) to 1 (top mark).
 * Between two marks the position is linear; anything above the top mark pins to the end.
 * @param {number | null | undefined} mbps
 * @returns {number}
 */
export function speedToFraction(mbps) {
  const value = Number(mbps);
  if (!Number.isFinite(value) || value <= 0) return 0;
  const steps = SPEED_MARKS.length - 1;
  for (let index = 0; index < steps; index += 1) {
    const low = SPEED_MARKS[index];
    const high = SPEED_MARKS[index + 1];
    if (value <= high) return (index + (value - low) / (high - low)) / steps;
  }
  return 1;
}

/**
 * The needle's angle in degrees, measured like a clock hand from pointing straight up:
 * -90 at zero, 0 halfway, +90 at the top mark.
 * @param {number | null | undefined} mbps
 * @returns {number}
 */
export function speedToNeedleDegrees(mbps) {
  return speedToFraction(mbps) * DIAL_SWEEP_DEGREES - DIAL_SWEEP_DEGREES / 2;
}

/**
 * A point on the dial's circle for a position along it (0 = left end, 1 = right end).
 * @param {number} fraction
 * @param {number} radius
 * @param {{ x: number, y: number }} center
 * @returns {{ x: number, y: number }}
 */
export function dialPoint(fraction, radius, center) {
  const radians = Math.PI * (1 - fraction);
  return { x: center.x + Math.cos(radians) * radius, y: center.y - Math.sin(radians) * radius };
}
