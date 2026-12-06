import { HStack, VStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { SPEED_MARKS, dialPoint, speedToNeedleDegrees } from "../lib/speedometer.js";

// Drawing coordinates inside the SVG's own 300 × 166 box; the SVG scales to the space it is given.
const CENTER = { x: 150, y: 150 };
const FACE_RADIUS = 136;
const TICK_OUTER = 120;
const TICK_INNER = 102;
const LABEL_RADIUS = 84;
const NEEDLE_LENGTH = 104;
const NEEDLE_HALF_WIDTH = 7;

const TICKS = SPEED_MARKS.map((mark, index) => {
  const fraction = index / (SPEED_MARKS.length - 1);
  return {
    mark,
    isMajor: index % 2 === 0,
    outer: dialPoint(fraction, TICK_OUTER, CENTER),
    inner: dialPoint(fraction, TICK_INNER, CENTER),
    label: dialPoint(fraction, LABEL_RADIUS, CENTER),
  };
});

// The 0 and top marks lie flat along the dial's bottom edge, so the face runs a little below the
// hub to keep their full thickness inside it.
const FACE_BASE = 12;
const FACE_PATH = [
  `M ${CENTER.x - FACE_RADIUS} ${CENTER.y + FACE_BASE}`,
  `L ${CENTER.x - FACE_RADIUS} ${CENTER.y}`,
  `A ${FACE_RADIUS} ${FACE_RADIUS} 0 0 1 ${CENTER.x + FACE_RADIUS} ${CENTER.y}`,
  `L ${CENTER.x + FACE_RADIUS} ${CENTER.y + FACE_BASE}`,
  "Z",
].join(" ");
// Drawn pointing straight up from the hub, then turned to the speed.
const NEEDLE_POINTS = [
  `${CENTER.x - NEEDLE_HALF_WIDTH},${CENTER.y}`,
  `${CENTER.x},${CENTER.y - NEEDLE_LENGTH}`,
  `${CENTER.x + NEEDLE_HALF_WIDTH},${CENTER.y}`,
].join(" ");

/**
 * A cartoon speedometer dial for the speed test.
 * @param {{ value: number | null, caption: string, label: string }} props
 *   value: speed in Mbps (null before a test); caption: what is being measured ("Download");
 *   label: the full spoken description for screen readers.
 */
export function Speedometer({ value, caption, label }) {
  const hasValue = value !== null && value !== undefined;

  return (
    <VStack gap={2} hAlign="center">
      <svg className="speedometer" viewBox="0 0 300 166" role="img" aria-label={label}>
        <path className="speedometer-face" d={FACE_PATH} />
        {TICKS.map((tick) => (
          <line
            key={tick.mark}
            className={tick.isMajor ? "speedometer-tick" : "speedometer-tick is-minor"}
            x1={tick.outer.x.toFixed(1)}
            y1={tick.outer.y.toFixed(1)}
            x2={tick.inner.x.toFixed(1)}
            y2={tick.inner.y.toFixed(1)}
          />
        ))}
        {TICKS.map((tick) => (
          <text key={tick.mark} className="speedometer-mark" x={tick.label.x.toFixed(1)} y={(tick.label.y + 4).toFixed(1)}>
            {tick.mark}
          </text>
        ))}
        <text className="speedometer-unit" x={CENTER.x} y={CENTER.y - 46}>Mbps</text>
        <polygon
          className="speedometer-needle"
          points={NEEDLE_POINTS}
          style={{ transform: `rotate(${speedToNeedleDegrees(value).toFixed(1)}deg)` }}
        />
        <circle className="speedometer-hub" cx={CENTER.x} cy={CENTER.y} r="15" />
        <circle className="speedometer-cap" cx={CENTER.x} cy={CENTER.y} r="7" />
      </svg>
      <HStack gap={1} vAlign="end">
        <Text type="display-2" hasTabularNumbers color={hasValue ? "primary" : "disabled"}>
          {hasValue ? Math.round(value) : "—"}
        </Text>
        <Text color="secondary">{`Mbps · ${caption}`}</Text>
      </HStack>
    </VStack>
  );
}
