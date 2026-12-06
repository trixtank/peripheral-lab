import { useId } from "react";
import { buttonName } from "../lib/gamepadLayout.js";

// Thin-line outline drawings of the two controller families, in the SVG's own 600 × 400 box.
// Button numbers follow the browser's "standard" gamepad order, which both families share.
const WIDTH = 600;
const MIRROR = `translate(${WIDTH} 0) scale(-1 1)`;
const STICK_RING = 30;
const STICK_CAP = 20;
const STICK_TRAVEL = 10;

const clampUnit = (value) => Math.max(-1, Math.min(1, Number(value) || 0));
const mirrorX = (x) => WIDTH - x;

function PadButton({ isActive, children }) {
  return <g className={isActive ? "pad-button is-active" : "pad-button"}>{children}</g>;
}

function Stick({ cx, cy, stick, isActive, ring = STICK_RING, cap = STICK_CAP }) {
  const x = cx + clampUnit(stick.x) * STICK_TRAVEL;
  const y = cy + clampUnit(stick.y) * STICK_TRAVEL;
  return (
    <g>
      <circle className="pad-ring" cx={cx} cy={cy} r={ring} />
      <PadButton isActive={isActive}>
        <circle className="pad-part" cx={x} cy={y} r={cap} />
        <circle className="pad-detail" cx={x} cy={y} r={cap - 6} />
      </PadButton>
    </g>
  );
}

/** A button drawn on the left and mirrored to the right (bumpers, triggers). */
function MirroredPair({ style, leftIndex, shape, label, labelAngle = 0 }) {
  return [0, 1].map((offset) => {
    const isRight = offset === 1;
    const index = leftIndex + offset;
    const x = isRight ? mirrorX(label.x) : label.x;
    const angle = isRight ? -labelAngle : labelAngle;
    return (
      <PadButton key={index} isActive={shape.isPressed(index)}>
        {shape.render(isRight ? MIRROR : undefined)}
        <text className="pad-label is-small" x={x} y={label.y} transform={angle ? `rotate(${angle} ${x} ${label.y})` : undefined}>
          {buttonName(style, index)}
        </text>
      </PadButton>
    );
  });
}

function FaceButtons({ center, spread, radius, isPressed, renderMark }) {
  const positions = [
    { index: 3, dx: 0, dy: -1 },
    { index: 1, dx: 1, dy: 0 },
    { index: 0, dx: 0, dy: 1 },
    { index: 2, dx: -1, dy: 0 },
  ];
  return positions.map(({ index, dx, dy }) => {
    const x = center.cx + dx * spread;
    const y = center.cy + dy * spread;
    return (
      <PadButton key={index} isActive={isPressed(index)}>
        <circle className="pad-part" cx={x} cy={y} r={radius} />
        {renderMark(index, x, y)}
      </PadButton>
    );
  });
}

/* --------------------------------- Xbox --------------------------------- */

const XBOX_BODY =
  "M300 96 C250 96 200 94 160 100 C120 106 100 120 88 145 C70 185 52 250 44 300 C36 350 50 385 84 388 " +
  "C112 390 130 370 150 340 C168 314 190 298 220 296 L380 296 C410 298 432 314 450 340 " +
  "C470 370 488 390 516 388 C550 385 564 350 556 300 C548 250 530 185 512 145 C500 120 480 106 440 100 " +
  "C400 94 350 96 300 96 Z";
const XBOX_BUMPER = "M228 85 C180 86 120 96 96 132 L108 140 C128 114 165 102 230 98 Z";
const XBOX_PLATE = "M236 97 L252 130 Q256 138 265 138 L335 138 Q344 138 348 130 L364 97";

function DpadCross({ cx, cy, isPressed }) {
  const half = 9;
  const reach = 27;
  const arm = reach - half;
  const outline = `M${cx - half} ${cy - reach} h${half * 2} v${arm} h${arm} v${half * 2} h${-arm} v${arm} h${-half * 2} v${-arm} h${-arm} v${-half * 2} h${arm} Z`;
  const zones = [
    { index: 12, x: cx - half, y: cy - reach, width: half * 2, height: arm },
    { index: 13, x: cx - half, y: cy + half, width: half * 2, height: arm },
    { index: 14, x: cx - reach, y: cy - half, width: arm, height: half * 2 },
    { index: 15, x: cx + half, y: cy - half, width: arm, height: half * 2 },
  ];
  return (
    <g>
      <path className="pad-part" d={outline} />
      {zones.map(({ index, ...zone }) => (
        <PadButton key={index} isActive={isPressed(index)}>
          <rect className="pad-zone" rx="2" {...zone} />
        </PadButton>
      ))}
    </g>
  );
}

function XboxController({ isPressed, sticks }) {
  const trigger = { isPressed, render: (transform) => <rect className="pad-part" transform={transform} x="148" y="52" width="60" height="27" rx="11" /> };
  const bumper = { isPressed, render: (transform) => <path className="pad-part" transform={transform} d={XBOX_BUMPER} /> };
  return (
    <>
      <MirroredPair style="xbox" leftIndex={6} shape={trigger} label={{ x: 178, y: 69 }} />
      <path className="pad-body" d={XBOX_BODY} />
      <MirroredPair style="xbox" leftIndex={4} shape={bumper} label={{ x: 160, y: 101 }} labelAngle={-16} />
      <path className="pad-line" d={XBOX_PLATE} />
      <PadButton isActive={isPressed(16)}>
        <circle className="pad-part" cx="300" cy="118" r="12" />
        <text className="pad-caption" x="300" y="121">HOME</text>
      </PadButton>
      <Stick cx={165} cy={190} stick={sticks.left} isActive={isPressed(10)} />
      <Stick cx={368} cy={258} stick={sticks.right} isActive={isPressed(11)} />
      <DpadCross cx={232} cy={258} isPressed={isPressed} />
      {[8, 9].map((index) => {
        const x = index === 8 ? 258 : 342;
        return (
          <PadButton key={index} isActive={isPressed(index)}>
            <circle className="pad-part" cx={x} cy="190" r="9" />
            <text className="pad-caption" x={x} y="212">{buttonName("xbox", index).toUpperCase()}</text>
          </PadButton>
        );
      })}
      <FaceButtons
        center={{ cx: 420, cy: 190 }}
        spread={28}
        radius={13}
        isPressed={isPressed}
        renderMark={(index, x, y) => <text className="pad-label" x={x} y={y + 4.5}>{buttonName("xbox", index)}</text>}
      />
    </>
  );
}

/* ------------------------------ PlayStation ------------------------------ */

const PS_BODY =
  "M300 104 C250 104 190 102 150 104 C120 106 104 114 96 128 C84 160 68 205 60 250 C50 300 46 350 70 372 " +
  "C92 396 126 392 140 370 C156 346 176 306 200 300 L400 300 C424 306 444 346 460 370 " +
  "C474 392 508 396 530 372 C554 350 550 300 540 250 C532 205 516 160 504 128 C496 114 480 106 450 104 " +
  "C410 102 350 104 300 104 Z";
// Darker grip ends, cut to the body's outline.
const PS_GRIP_SHADE = "M0 296 C70 330 150 345 230 332 L230 420 L0 420 Z";

function arrowPaths({ cx, cy }) {
  const half = 9;
  const reach = 32;
  const tip = 4;
  const run = reach - tip - half;
  return [
    { index: 12, d: `M${cx - half} ${cy - reach} h${half * 2} v${run} l${-half} ${half} l${-half} ${-half} Z` },
    { index: 13, d: `M${cx - half} ${cy + reach} h${half * 2} v${-run} l${-half} ${-half} l${-half} ${half} Z` },
    { index: 14, d: `M${cx - reach} ${cy - half} v${half * 2} h${run} l${half} ${-half} l${-half} ${-half} Z` },
    { index: 15, d: `M${cx + reach} ${cy - half} v${half * 2} h${-run} l${-half} ${-half} l${half} ${-half} Z` },
  ];
}

// Outline symbols drawn rather than typed, so they look the same in every font.
function FaceSymbol({ index, x, y }) {
  if (index === 3) return <path className="pad-symbol" d={`M${x} ${y - 6.5} L${x + 6.5} ${y + 4.5} L${x - 6.5} ${y + 4.5} Z`} />;
  if (index === 1) return <circle className="pad-symbol" cx={x} cy={y} r="5.5" />;
  if (index === 0) return <path className="pad-symbol" d={`M${x - 5} ${y - 5} L${x + 5} ${y + 5} M${x + 5} ${y - 5} L${x - 5} ${y + 5}`} />;
  return <rect className="pad-symbol" x={x - 5} y={y - 5} width="10" height="10" />;
}

const SPEAKER_DOTS = Array.from({ length: 15 }, (_, i) => ({ x: 288 + (i % 5) * 6, y: 220 + Math.floor(i / 5) * 5 }));

function PlayStationController({ isPressed, sticks }) {
  const clipId = useId();
  const trigger = { isPressed, render: (transform) => <rect className="pad-part" transform={transform} x="122" y="62" width="58" height="20" rx="8" /> };
  const bumper = { isPressed, render: (transform) => <rect className="pad-part" transform={transform} x="116" y="88" width="70" height="12" rx="5" /> };
  return (
    <>
      <MirroredPair style="playstation" leftIndex={6} shape={trigger} label={{ x: 151, y: 75 }} />
      <MirroredPair style="playstation" leftIndex={4} shape={bumper} label={{ x: 151, y: 97 }} />
      <clipPath id={clipId}>
        <path d={PS_BODY} />
      </clipPath>
      <path className="pad-body" d={PS_BODY} />
      <g clipPath={`url(#${clipId})`}>
        <path className="pad-grip" d={PS_GRIP_SHADE} />
        <path className="pad-grip" d={PS_GRIP_SHADE} transform={MIRROR} />
      </g>
      <path className="pad-line" d={PS_BODY} />
      <PadButton isActive={isPressed(17)}>
        <rect className="pad-part" x="228" y="112" width="144" height="74" rx="8" />
      </PadButton>
      {[8, 9].map((index) => {
        const x = index === 8 ? 206 : 394;
        return (
          <PadButton key={index} isActive={isPressed(index)}>
            <rect className="pad-part" x={x - 4.5} y="124" width="9" height="20" rx="4.5" />
            <text className="pad-caption" x={x} y="119">{buttonName("playstation", index).toUpperCase()}</text>
          </PadButton>
        );
      })}
      <circle className="pad-ring" cx="150" cy="182" r="42" />
      {arrowPaths({ cx: 150, cy: 182 }).map(({ index, d }) => (
        <PadButton key={index} isActive={isPressed(index)}>
          <path className="pad-part" d={d} />
        </PadButton>
      ))}
      <circle className="pad-ring" cx="450" cy="182" r="44" />
      <FaceButtons
        center={{ cx: 450, cy: 182 }}
        spread={27}
        radius={13}
        isPressed={isPressed}
        renderMark={(index, x, y) => <FaceSymbol index={index} x={x} y={y} />}
      />
      {SPEAKER_DOTS.map((dot) => (
        <circle key={`${dot.x}-${dot.y}`} className="pad-dot" cx={dot.x} cy={dot.y} r="1.4" />
      ))}
      <Stick cx={232} cy={262} stick={sticks.left} isActive={isPressed(10)} ring={28} cap={19} />
      <Stick cx={368} cy={262} stick={sticks.right} isActive={isPressed(11)} ring={28} cap={19} />
      <PadButton isActive={isPressed(16)}>
        <circle className="pad-part" cx="300" cy="262" r="10" />
        <text className="pad-caption" x="300" y="265">PS</text>
      </PadButton>
    </>
  );
}

/**
 * A live drawing of the connected controller.
 * @param {{
 *   style: "xbox" | "playstation",
 *   isPressed: (index: number) => boolean,
 *   sticks: { left: { x: number, y: number }, right: { x: number, y: number } },
 *   label: string,
 * }} props
 */
export function ControllerArt({ style, isPressed, sticks, label }) {
  const Drawing = style === "playstation" ? PlayStationController : XboxController;
  return (
    <svg className="pad-art" viewBox="24 44 552 356" role="img" aria-label={label} data-style={style}>
      <Drawing isPressed={isPressed} sticks={sticks} />
    </svg>
  );
}
