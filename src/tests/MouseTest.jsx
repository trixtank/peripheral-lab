import { useEffect, useRef, useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Icon } from "@astryxdesign/core/Icon";
import { MetadataList, MetadataListItem } from "@astryxdesign/core/MetadataList";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { MousePointer2, RotateCcw } from "lucide-react";
import { TestPage } from "../components/TestPage.jsx";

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

function MouseDiagram({ pressed, tested, wheel }) {
  return (
    <svg className="mouse-art" viewBox="80 100 610 450" role="img" aria-label="Mouse diagram">
      <path
        className="mouse-shell"
        d="M108 348 C193 223 316 126 434 120 C539 114 629 178 658 279 C679 351 646 405 577 440 C505 476 437 518 367 535 C312 526 252 510 188 489 C158 462 134 435 118 410 C110 387 107 366 108 348 Z"
      />
      <path
        className={part("mouse-part", pressed.has(0), tested.has(0))}
        d="M111 348 C176 245 269 164 354 136 C396 123 440 122 460 137 C470 145 468 156 453 165 C407 192 370 232 337 288 L246 426 C222 439 195 448 165 452 C142 436 126 421 118 410 C110 387 107 366 111 348 Z"
      />
      <path
        className={part("mouse-part", pressed.has(2), tested.has(2))}
        d="M460 137 C542 141 614 197 642 279 C624 318 586 374 527 431 C490 454 452 477 413 497 C384 493 354 487 323 478 C333 392 337 321 337 288 C376 220 414 176 460 137 Z"
      />
      <path
        className={part("mouse-part", pressed.has(1) || Boolean(wheel), tested.has(1) || tested.has("wheel"))}
        d="M230 375 C230 331 264 295 302 292 C323 309 322 349 297 384 C270 421 239 415 230 375 Z"
      />
      <path
        className={part("mouse-part", pressed.has(3), tested.has(3))}
        d="M472 453 C486 415 501 382 518 354 L534 364 C520 402 504 436 486 467 C481 464 476 459 472 453 Z"
      />
      <path
        className={part("mouse-part", pressed.has(4), tested.has(4))}
        d="M522 344 C539 303 558 270 578 240 L594 251 C578 286 559 322 537 360 Z"
      />
      <path className="mouse-line" d="M461 137 C414 174 376 220 337 288" />
      <path className="mouse-line" d="M165 452 C194 467 258 488 365 533" />
      <path className="mouse-line" d="M323 478 C391 466 459 450 526 433" />
      <path className="mouse-line" d="M245 428 C263 454 292 471 323 478" />
      <path className={wheel === "up" ? "mouse-arrow is-active" : "mouse-arrow"} d="M178 430 L226 368 L240 379 L192 441 L217 447 L154 486 L170 414 Z" />
      <path className={wheel === "down" ? "mouse-arrow is-active" : "mouse-arrow"} d="M322 291 L284 349 L270 339 L308 280 L285 276 L346 240 L334 308 Z" />
    </svg>
  );
}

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
    const release = () => {
      setIsDragging(false);
      setPressed(new Set());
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
      title={t("tests.mouse.label")}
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
          onMouseLeave={() => setIsDragging(false)}
          onDoubleClick={() => setDoubleClicks((count) => count + 1)}
        >
          <MouseDiagram pressed={pressed} tested={tested} wheel={wheel} />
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
