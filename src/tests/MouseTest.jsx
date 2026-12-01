import { memo, useEffect, useRef, useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Icon } from "@astryxdesign/core/Icon";
import { MetadataList, MetadataListItem } from "@astryxdesign/core/MetadataList";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { MousePointer2, RotateCcw } from "lucide-react";
import { TestPage } from "../components/TestPage.jsx";
import { testHeading } from "../i18n.js";

const WHEEL_FLASH_MS = 260;
const BUTTON_COUNT = 5;
/** MouseEvent.buttons bit -> MouseEvent.button index. */
const BUTTON_BITS = [
  [1, 0],
  [4, 1],
  [2, 2],
  [8, 3],
  [16, 4],
];

function buttonsFromBitmask(bitmask) {
  return new Set(BUTTON_BITS.filter(([bit]) => (bitmask & bit) === bit).map(([, button]) => button));
}

function part(base, isActive, isTested) {
  if (isActive) return `${base} is-active`;
  if (isTested) return `${base} is-tested`;
  return base;
}

/**
 * Top-down mouse: each part lights up while pressed and stays tinted once tested.
 * Memoized so pointer movement (which only changes the coordinates) does not redraw it.
 */
const MouseDiagram = memo(function MouseDiagram({ pressed, tested, wheel, label }) {
  const isWheelActive = pressed.has(1) || Boolean(wheel);
  const isWheelTested = tested.has(1) || tested.has("wheel");
  return (
    <svg className="mouse-art" viewBox="-50 0 400 440" role="img" aria-label={label}>
      <path
        className="mouse-shell"
        d="M150 18 C226 18 264 80 264 172 V300 C264 372 216 422 150 422 C84 422 36 372 36 300 V172 C36 80 74 18 150 18 Z"
      />
      <path className={part("mouse-part", pressed.has(0), tested.has(0))} d="M145 22 C80 26 42 84 41 168 V194 H145 Z" />
      <path className={part("mouse-part", pressed.has(2), tested.has(2))} d="M155 22 C220 26 258 84 259 168 V194 H155 Z" />
      <text className="mouse-label" x="98" y="128">L</text>
      <text className="mouse-label" x="202" y="128">R</text>

      <rect className={part("mouse-part", isWheelActive, isWheelTested)} x="134" y="58" width="32" height="76" rx="16" />
      <path className="mouse-ridges" d="M142 80 H158 M142 92 H158 M142 104 H158 M142 116 H158" />

      <rect className={part("mouse-part", pressed.has(4), tested.has(4))} x="24" y="214" width="16" height="50" rx="8" />
      <rect className={part("mouse-part", pressed.has(3), tested.has(3))} x="24" y="272" width="16" height="50" rx="8" />
      <text className="mouse-side-label" x="14" y="244">Fwd</text>
      <text className="mouse-side-label" x="14" y="302">Back</text>

      <path className="mouse-line" d="M118 370 Q150 384 182 370" />

      <path className={wheel === "up" ? "mouse-arrow is-active" : "mouse-arrow"} d="M302 66 L322 92 H282 Z" />
      <path className={wheel === "down" ? "mouse-arrow is-active" : "mouse-arrow"} d="M302 126 L322 100 H282 Z" />
    </svg>
  );
});

export function MouseTest({ t }) {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [pressed, setPressed] = useState(() => new Set());
  const [tested, setTested] = useState(() => new Set());
  const [wheel, setWheel] = useState("");
  const [lastWheel, setLastWheel] = useState("");
  const [doubleClicks, setDoubleClicks] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const wheelTimerRef = useRef(0);
  const padRef = useRef(null);
  const names = t("mouse.names");

  const markTested = (items) => {
    setTested((current) => {
      const missing = [...items].filter((item) => !current.has(item));
      return missing.length ? new Set([...current, ...missing]) : current;
    });
  };

  useEffect(() => {
    // Buttons still held after this release stay lit (e.g. let go of Left while holding Right).
    const release = (event) => {
      const stillHeld = buttonsFromBitmask(event.buttons);
      setIsDragging(stillHeld.size > 0);
      setPressed(stillHeld);
    };
    // Registered natively so preventDefault can stop the page from scrolling while testing the wheel.
    const onWheel = (event) => {
      event.preventDefault();
      const direction = event.deltaY < 0 ? "up" : "down";
      setWheel(direction);
      setLastWheel(direction);
      markTested(["wheel"]);
      clearTimeout(wheelTimerRef.current);
      wheelTimerRef.current = setTimeout(() => setWheel(""), WHEEL_FLASH_MS);
    };
    const pad = padRef.current;
    document.addEventListener("mouseup", release);
    pad?.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      document.removeEventListener("mouseup", release);
      pad?.removeEventListener("wheel", onWheel);
      clearTimeout(wheelTimerRef.current);
    };
  }, []);

  const track = (event) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    setPosition({ x: Math.round(event.clientX - bounds.left), y: Math.round(event.clientY - bounds.top) });
  };

  const handleMouseDown = (event) => {
    event.preventDefault();
    track(event);
    const next = buttonsFromBitmask(event.buttons);
    next.add(event.button);
    setPressed(next);
    markTested(next);
    setIsDragging(true);
  };

  const reset = () => {
    setPressed(new Set());
    setTested(new Set());
    setLastWheel("");
    setDoubleClicks(0);
  };

  const pressedNames = [...pressed].map((button) => names[button] || `#${button}`);
  const testedButtons = [...tested].filter((item) => item !== "wheel").length;
  const isActive = pressed.size > 0 || Boolean(wheel);

  return (
    <TestPage
      icon={MousePointer2}
      title={testHeading(t, "mouse")}
      description={t("tests.mouse.does")}
      instructions={t("tests.mouse.instructions")}
      howToLabel={t("app.howTo")}
      status={{ label: t(isActive ? "status.running" : "status.ready"), tone: isActive ? "working" : "neutral" }}
    >
      <Card padding={0}>
        <span
          ref={padRef}
          className={isDragging ? "mouse-pad is-dragging" : "mouse-pad"}
          role="application"
          aria-label={t("mouse.pad")}
          onContextMenu={(event) => event.preventDefault()}
          onMouseDown={handleMouseDown}
          onMouseMove={track}
          onMouseUp={(event) => event.preventDefault()}
          onMouseLeave={() => setIsDragging(false)}
          onDoubleClick={() => setDoubleClicks((count) => count + 1)}
        >
          <MouseDiagram pressed={pressed} tested={tested} wheel={wheel} label={t("mouse.diagram")} />
          <span className="mouse-coords">{`${position.x}, ${position.y}`}</span>
        </span>
      </Card>
      <Card padding={6}>
        <HStack gap={4} hAlign="between" vAlign="start" wrap="wrap">
          <MetadataList orientation="horizontal">
            <MetadataListItem label={t("mouse.buttons")}>{pressedNames.length ? pressedNames.join(", ") : "—"}</MetadataListItem>
            <MetadataListItem label={t("mouse.tested")}>{`${testedButtons} / ${BUTTON_COUNT}`}</MetadataListItem>
            <MetadataListItem label={t("mouse.wheel")}>
              {lastWheel ? t(lastWheel === "up" ? "mouse.wheelUp" : "mouse.wheelDown") : t("mouse.noScroll")}
            </MetadataListItem>
            <MetadataListItem label={t("mouse.doubleClicks")}>{doubleClicks}</MetadataListItem>
          </MetadataList>
          <VStack>
            <Button label={t("common.reset")} icon={<Icon icon={RotateCcw} />} onClick={reset} />
          </VStack>
        </HStack>
      </Card>
    </TestPage>
  );
}
