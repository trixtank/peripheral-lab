import { useEffect, useRef, useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { Icon } from "@astryxdesign/core/Icon";
import { MetadataList, MetadataListItem } from "@astryxdesign/core/MetadataList";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { ProgressBar } from "@astryxdesign/core/ProgressBar";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { Gamepad2, Play } from "lucide-react";
import { TestPage, testPageProps } from "../components/TestPage.jsx";
import { gamepadSignature, stickDriftLevel, stickMagnitude, uniqueGamepads } from "../lib/detectors.js";
import { testHeading } from "../i18n.js";

const PRESS_THRESHOLD = 0.55;
const STICK_TRAVEL = 28;
const RUMBLE_MS = 1000;

function isPressed(pad, index) {
  const button = pad.buttons[index];
  return Boolean(button?.pressed || button?.value > PRESS_THRESHOLD);
}

function axis(pad, index) {
  return Number(pad.axes[index] || 0);
}

function stickOffset(value) {
  return Math.max(-1, Math.min(1, value)) * STICK_TRAVEL;
}

function readPads() {
  return navigator.getGamepads ? uniqueGamepads([...navigator.getGamepads()].filter(Boolean)) : [];
}

async function rumble(index, duration) {
  const pad = navigator.getGamepads?.()[index];
  const actuator = pad?.vibrationActuator || pad?.hapticActuators?.[0];
  try {
    if (actuator?.playEffect) {
      await actuator.playEffect("dual-rumble", { duration, strongMagnitude: 1, weakMagnitude: 0.65 });
    } else if (actuator?.pulse) {
      await actuator.pulse(1, duration);
    }
  } catch {
    // The controller rejected the effect; nothing else to do.
  }
}

function cls(base, isActive) {
  return isActive ? `${base} is-active` : base;
}

function ControllerDiagram({ pad, label }) {
  const left = { x: stickOffset(axis(pad, 0)), y: stickOffset(axis(pad, 1)) };
  const right = { x: stickOffset(axis(pad, 2)), y: stickOffset(axis(pad, 3)) };
  const face = [
    { index: 3, x: 480, y: 166, label: "Y" },
    { index: 1, x: 522, y: 208, label: "B" },
    { index: 0, x: 480, y: 250, label: "A" },
    { index: 2, x: 438, y: 208, label: "X" },
  ];
  const dpad = [
    { index: 12, d: "M292 225 l16 16 l-14 14 l-16-16 Z" },
    { index: 13, d: "M292 281 l16-16 l-14-14 l-16 16 Z" },
    { index: 14, d: "M264 253 l16-16 l14 14 l-16 16 Z" },
    { index: 15, d: "M320 253 l-16-16 l-14 14 l16 16 Z" },
  ];

  return (
    <svg className="pad-art" viewBox="70 40 540 360" role="img" aria-label={label}>
      <path
        className="pad-body"
        d="M164 120 C220 76 460 76 516 120 C559 154 610 292 574 360 C552 402 497 402 462 360 L420 311 C404 292 386 287 340 287 C294 287 276 292 260 311 L218 360 C183 402 128 402 106 360 C70 292 121 154 164 120 Z"
      />
      <path className={cls("pad-part", isPressed(pad, 6))} d="M224 66 h48 a13 13 0 0 1 13 13 v31 h-74 V79 a13 13 0 0 1 13-13 Z" />
      <path className={cls("pad-part", isPressed(pad, 7))} d="M408 66 h48 a13 13 0 0 1 13 13 v31 h-74 V79 a13 13 0 0 1 13-13 Z" />
      <rect className={cls("pad-part", isPressed(pad, 4))} x="204" y="113" width="92" height="22" rx="11" />
      <rect className={cls("pad-part", isPressed(pad, 5))} x="384" y="113" width="92" height="22" rx="11" />
      <circle className="pad-well" cx="218" cy="202" r="43" />
      <circle className={cls("pad-part", isPressed(pad, 10))} cx={218 + left.x} cy={202 + left.y} r="24" />
      <circle className="pad-well" cx="400" cy="280" r="43" />
      <circle className={cls("pad-part", isPressed(pad, 11))} cx={400 + right.x} cy={280 + right.y} r="24" />
      <circle className={cls("pad-part", isPressed(pad, 8))} cx="300" cy="205" r="11" />
      <circle className={cls("pad-part", isPressed(pad, 9))} cx="380" cy="205" r="11" />
      <circle className={cls("pad-part", isPressed(pad, 16))} cx="340" cy="240" r="13" />
      {dpad.map((part) => (
        <path key={part.index} className={cls("pad-part", isPressed(pad, part.index))} d={part.d} />
      ))}
      {face.map((button) => (
        <g key={button.index}>
          <circle className={cls("pad-part", isPressed(pad, button.index))} cx={button.x} cy={button.y} r="18" />
          <text className="pad-label" x={button.x} y={button.y + 5}>{button.label}</text>
        </g>
      ))}
    </svg>
  );
}

function StickReadout({ label, x, y }) {
  return (
    <HStack gap={3} vAlign="center">
      <span className="stick-dot" aria-hidden="true">
        <i style={{ transform: `translate(${stickOffset(x) / 2}px, ${stickOffset(y) / 2}px)` }} />
      </span>
      <VStack gap={0.5}>
        <Text type="label">{label}</Text>
        <Text type="code" color="secondary" hasTabularNumbers>{`X ${x.toFixed(2)}  Y ${y.toFixed(2)}`}</Text>
      </VStack>
    </HStack>
  );
}

function ControllerCard({ pad, isRumbling, onRumbleOnce, onToggleRumble, t }) {
  const canVibrate = Boolean(pad.vibrationActuator || pad.hapticActuators?.length);
  return (
    <Card padding={6}>
      <VStack gap={5}>
        <Heading level={2} maxLines={2}>{pad.id}</Heading>
        <MetadataList orientation="horizontal">
          <MetadataListItem label={t("gamepad.buttons")}>{pad.buttons.length}</MetadataListItem>
          <MetadataListItem label={t("gamepad.axes")}>{pad.axes.length}</MetadataListItem>
          <MetadataListItem label={t("gamepad.vibration")}>
            {canVibrate ? t("gamepad.supported") : t("gamepad.notSupported")}
          </MetadataListItem>
        </MetadataList>
        <Grid columns={{ minWidth: 260, max: 2 }} gap={6} align="center">
          <ControllerDiagram pad={pad} label={t("gamepad.diagram")} />
          <VStack gap={4}>
            <StickReadout label={t("gamepad.leftStick")} x={axis(pad, 0)} y={axis(pad, 1)} />
            <StickReadout label={t("gamepad.rightStick")} x={axis(pad, 2)} y={axis(pad, 3)} />
            <HStack gap={2} wrap="wrap">
              <Button label={t("gamepad.rumbleOnce")} isDisabled={!canVibrate} onClick={onRumbleOnce} />
              <Button
                variant={isRumbling ? "destructive" : "secondary"}
                label={isRumbling ? t("gamepad.rumbleOff") : t("gamepad.rumbleOn")}
                isDisabled={!canVibrate}
                onClick={onToggleRumble}
              />
            </HStack>
          </VStack>
        </Grid>
        <VStack gap={2}>
          <Text type="label">{t("gamepad.rawButtons")}</Text>
          <span className="raw-buttons">
            {pad.buttons.map((button, index) => (
              <span key={index} className={cls("raw-button", button.pressed)}>
                <b>{`B${index}`}</b>
                <small>{button.value.toFixed(2)}</small>
              </span>
            ))}
          </span>
        </VStack>
      </VStack>
    </Card>
  );
}

export function GamepadTest({ t }) {
  const [pads, setPads] = useState([]);
  const [rumblingIndex, setRumblingIndex] = useState(null);
  const rumbleTimerRef = useRef(0);

  useEffect(() => {
    let frame = 0;
    let lastSignature = "";
    const poll = () => {
      const next = readPads();
      // Only re-render when a button, stick or the set of controllers actually changed.
      const signature = gamepadSignature(next);
      if (signature !== lastSignature) {
        lastSignature = signature;
        setPads(next);
      }
      frame = requestAnimationFrame(poll);
    };
    poll();
    return () => {
      cancelAnimationFrame(frame);
      clearInterval(rumbleTimerRef.current);
    };
  }, []);

  const toggleRumble = (index) => {
    clearInterval(rumbleTimerRef.current);
    if (rumblingIndex === index) {
      setRumblingIndex(null);
      return;
    }
    setRumblingIndex(index);
    rumble(index, RUMBLE_MS - 100);
    rumbleTimerRef.current = setInterval(() => {
      // Stop the repeating effect if the controller was unplugged.
      if (!navigator.getGamepads?.()[index]) {
        clearInterval(rumbleTimerRef.current);
        setRumblingIndex(null);
        return;
      }
      rumble(index, RUMBLE_MS - 100);
    }, RUMBLE_MS);
  };

  const isDetected = pads.length > 0;

  return (
    <TestPage
      icon={Gamepad2}
      title={testHeading(t, "gamepad")}
      description={t("tests.gamepad.does")}
      instructions={t("tests.gamepad.instructions")}
      howToLabel={t("app.howTo")}
      status={{ label: t(isDetected ? "status.detected" : "status.notDetected"), tone: isDetected ? "ok" : "neutral" }}
    >
      {isDetected ? (
        pads.map((pad) => (
          <ControllerCard
            key={pad.index}
            pad={pad}
            isRumbling={rumblingIndex === pad.index}
            onRumbleOnce={() => rumble(pad.index, RUMBLE_MS)}
            onToggleRumble={() => toggleRumble(pad.index)}
            t={t}
          />
        ))
      ) : (
        <NoController t={t} />
      )}
    </TestPage>
  );
}

function NoController({ t }) {
  return (
    <Card padding={10}>
      <EmptyState icon={<Icon icon={Gamepad2} size="lg" />} title={t("gamepad.emptyTitle")} description={t("gamepad.emptyBody")} />
    </Card>
  );
}

/* ------------------------------ Stick drift ------------------------------ */

const DEADZONES = [0.05, 0.1, 0.15];
const DRIFT_MEASURE_MS = 5000;
const PLOT_RADIUS = 60;

function StickPlot({ label, x, y, deadzone, peak, t }) {
  const magnitude = stickMagnitude(x, y);
  const level = peak === null ? null : stickDriftLevel(peak, deadzone);
  return (
    <Card variant="muted" padding={5}>
      <VStack gap={3} hAlign="center">
        <Text type="label">{label}</Text>
        <svg className="stick-plot" viewBox="-70 -70 140 140" role="img" aria-label={label}>
          <circle className="stick-ring" r={PLOT_RADIUS} />
          <circle className="stick-deadzone" r={PLOT_RADIUS * deadzone} />
          <path className="stick-cross" d="M-60 0 H60 M0 -60 V60" />
          {peak !== null && peak > 0 && <circle className="stick-peak" r={Math.min(PLOT_RADIUS, PLOT_RADIUS * peak)} />}
          <circle className={magnitude > deadzone ? "stick-pos is-bad" : "stick-pos"} cx={x * PLOT_RADIUS} cy={y * PLOT_RADIUS} r="6" />
        </svg>
        <MetadataList orientation="horizontal">
          <MetadataListItem label={t("stickDrift.resting")}>{magnitude.toFixed(3)}</MetadataListItem>
          <MetadataListItem label={t("stickDrift.peak")}>{peak === null ? "—" : peak.toFixed(3)}</MetadataListItem>
        </MetadataList>
        {level && (
          <span className={level === "drift" ? "chip is-bad" : "chip is-good"}>{t(`stickDrift.${level}`)}</span>
        )}
      </VStack>
    </Card>
  );
}

export function StickDriftTest({ t }) {
  const [axes, setAxes] = useState(null);
  const [deadzone, setDeadzone] = useState(0.1);
  const [phase, setPhase] = useState("idle");
  const [progress, setProgress] = useState(0);
  const [peaks, setPeaks] = useState({ left: null, right: null });
  const runRef = useRef({ isRunning: false, startedAt: 0, left: 0, right: 0 });

  useEffect(() => {
    let frame = 0;
    let lastAxesKey = "";
    const run = runRef.current;
    const poll = () => {
      const pad = readPads()[0];
      if (pad) {
        const next = [axis(pad, 0), axis(pad, 1), axis(pad, 2), axis(pad, 3)];
        // Re-render only when a stick moved by a visible amount.
        const axesKey = next.map((value) => value.toFixed(3)).join(",");
        if (axesKey !== lastAxesKey) {
          lastAxesKey = axesKey;
          setAxes(next);
        }
        if (run.isRunning) {
          run.left = Math.max(run.left, stickMagnitude(next[0], next[1]));
          run.right = Math.max(run.right, stickMagnitude(next[2], next[3]));
          const elapsed = performance.now() - run.startedAt;
          setProgress(Math.min(100, Math.floor((elapsed / DRIFT_MEASURE_MS) * 100)));
          if (elapsed >= DRIFT_MEASURE_MS) {
            run.isRunning = false;
            setPeaks({ left: run.left, right: run.right });
            setPhase("done");
          }
        }
      } else {
        lastAxesKey = "";
        setAxes((current) => (current === null ? current : null));
        // A controller unplugged mid-check would otherwise finish on partial data after reconnecting.
        if (run.isRunning) {
          run.isRunning = false;
          setPhase("idle");
        }
      }
      frame = requestAnimationFrame(poll);
    };
    poll();
    return () => cancelAnimationFrame(frame);
  }, []);

  const start = () => {
    Object.assign(runRef.current, { isRunning: true, startedAt: performance.now(), left: 0, right: 0 });
    setPeaks({ left: null, right: null });
    setProgress(0);
    setPhase("measuring");
  };

  const hasDrift =
    phase === "done" && [peaks.left, peaks.right].some((peak) => stickDriftLevel(peak, deadzone) === "drift");
  const status = !axes
    ? { label: t("status.notDetected"), tone: "neutral" }
    : phase === "measuring"
      ? { label: t("checks.measuring"), tone: "working" }
      : phase === "done"
        ? { label: t(hasDrift ? "checks.issues" : "checks.pass"), tone: hasDrift ? "warn" : "ok" }
        : { label: t("status.detected"), tone: "ok" };

  return (
    <TestPage {...testPageProps("stick-drift-test", t)} status={status}>
      {!axes ? (
        <NoController t={t} />
      ) : (
        <Card padding={6}>
          <VStack gap={5}>
            <HStack gap={4} hAlign="between" vAlign="center" wrap="wrap">
              <SegmentedControl label={t("stickDrift.deadzone")} value={String(deadzone)} onChange={(value) => setDeadzone(Number(value))}>
                {DEADZONES.map((value) => (
                  <SegmentedControlItem key={value} value={String(value)} label={`${Math.round(value * 100)}%`} />
                ))}
              </SegmentedControl>
              <Button
                variant="primary"
                label={t("stickDrift.measure")}
                icon={<Icon icon={Play} />}
                isDisabled={phase === "measuring"}
                onClick={start}
              />
            </HStack>
            {phase === "measuring" && <ProgressBar label={t("checks.measuring")} value={progress} hasValueLabel />}
            <Grid columns={{ minWidth: 220, max: 2 }} gap={4}>
              <StickPlot label={t("stickDrift.leftStick")} x={axes[0]} y={axes[1]} deadzone={deadzone} peak={peaks.left} t={t} />
              <StickPlot label={t("stickDrift.rightStick")} x={axes[2]} y={axes[3]} deadzone={deadzone} peak={peaks.right} t={t} />
            </Grid>
          </VStack>
        </Card>
      )}
    </TestPage>
  );
}
