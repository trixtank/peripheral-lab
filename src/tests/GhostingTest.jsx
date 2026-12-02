import { useEffect, useRef, useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Icon } from "@astryxdesign/core/Icon";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { HStack, StackItem, VStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { Maximize, Pause, Play } from "lucide-react";
import { TestPage, testPageProps } from "../components/TestPage.jsx";
import { useFrameStats } from "../lib/useFrameStats.js";

const MODES = ["chase", "compare", "mouse", "text", "color"];
const SPEEDS = { slow: 480, medium: 960, fast: 1440, extreme: 1920 };
const SHAPES = ["block", "bar", "dot", "ring"];
const SIZES = { s: 32, m: 56, l: 88 };
// Fixed test colors: ghosting depends on the exact color transition, so theme colors would skew it.
const MARKER_COLORS = [
  { id: "cyan", value: "#00ffff" },
  { id: "magenta", value: "#ff00ff" },
  { id: "yellow", value: "#ffff00" },
  { id: "white", value: "#ffffff" },
];
const BACKGROUNDS = { dark: "#1a1a1a", black: "#000000", gray: "#7f7f7f", light: "#e6e6e6" };
const COMPARE_FACTORS = [0.5, 1, 1.5];
const TEXT_LINES = [
  { text: "HEADSHOT +100", size: 44, factor: 1, row: 0.4 },
  { text: "The quick brown fox jumps over the lazy dog", size: 24, factor: 0.6, row: 0.68 },
];
// Slow on purpose (two changes a second) so the color mode never becomes a fast flash.
const COLOR_SWITCH_SECONDS = 0.5;
const FONT = "system-ui, sans-serif";
const DEFAULT_SETTINGS = { mode: "chase", speed: "medium", shape: "block", size: "m", color: "cyan", background: "dark", isPlaying: true };

/** Rounded block with three slits in the background color; smearing and halos show up at every slit edge. */
function drawBlock(context, x, y, size, color, background) {
  const half = size / 2;
  context.fillStyle = color;
  context.beginPath();
  // Older browsers lack roundRect; a square still shows ghosting.
  if (context.roundRect) context.roundRect(x - half, y - half, size, size, size * 0.2);
  else context.rect(x - half, y - half, size, size);
  context.fill();
  const slit = Math.max(3, size / 12);
  const inset = size * 0.22;
  context.fillStyle = background;
  [0.25, 0.5, 0.75].forEach((ratio) => context.fillRect(x - half + size * ratio - slit / 2, y - half + inset, slit, size - inset * 2));
}

function drawMarker(context, shape, x, y, size, color, background) {
  const half = size / 2;
  const line = Math.max(3, size / 10);
  context.fillStyle = color;
  context.strokeStyle = color;
  context.lineWidth = line;
  context.beginPath();
  if (shape === "block") {
    drawBlock(context, x, y, size, color, background);
  } else if (shape === "bar") {
    // A tall thin bar: the simplest edge for judging trail length.
    context.fillRect(x - size / 8, y - size * 0.75, size / 4, size * 1.5);
  } else if (shape === "dot") {
    context.arc(x, y, half, 0, Math.PI * 2);
    context.fill();
  } else {
    context.arc(x, y, half - line / 2, 0, Math.PI * 2);
    context.stroke();
  }
}

/** Position of something that enters on the left, crosses, and wraps around. */
const wrapX = (distance, width, size) => (distance % (width + size * 2)) - size;

const SCENES = {
  chase: (context, scene) => {
    drawMarker(context, scene.shape, wrapX(scene.travel, scene.width, scene.size), scene.height / 2, scene.size, scene.color, scene.background);
  },
  compare: (context, scene) => {
    const lane = scene.height / COMPARE_FACTORS.length;
    const size = Math.min(scene.size, lane * 0.7);
    COMPARE_FACTORS.forEach((factor, index) => {
      drawMarker(context, scene.shape, wrapX(scene.travel * factor, scene.width, size), lane * index + lane / 2, size, scene.color, scene.background);
      context.fillStyle = scene.labelColor;
      context.font = `600 12px ${FONT}`;
      context.fillText(`${Math.round(scene.speed * factor)} px/s`, 10, lane * index + 18);
    });
  },
  mouse: (context, scene) => {
    const point = scene.pointer || { x: scene.width / 2, y: scene.height / 2 };
    drawMarker(context, scene.shape, point.x, point.y, scene.size, scene.color, scene.background);
  },
  text: (context, scene) => {
    context.fillStyle = scene.color;
    context.textBaseline = "middle";
    TEXT_LINES.forEach((line) => {
      context.font = `800 ${line.size}px ${FONT}`;
      const width = context.measureText(line.text).width;
      const x = ((scene.travel * line.factor) % (scene.width + width)) - width;
      context.fillText(line.text, x, scene.height * line.row);
    });
  },
  color: (context, scene) => {
    const isOn = Math.floor(scene.clock / COLOR_SWITCH_SECONDS) % 2 === 0;
    const size = Math.min(scene.height * 0.45, scene.width / 4.5);
    [scene.background, "#000000", "#ffffff"].forEach((offColor, index) => {
      context.fillStyle = isOn ? scene.color : offColor;
      context.fillRect((scene.width * (index + 1)) / 4 - size / 2, scene.height / 2 - size / 2, size, size);
    });
  },
};

/** Runs the animation; reads settings from a ref so changing a control never restarts the loop. */
function useGhostCanvas(canvasRef, settingsRef, pointerRef) {
  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!context) return undefined;
    let frame = 0;
    let last = 0;
    let clock = 0;
    let travel = 0;

    const resize = () => {
      const ratio = window.devicePixelRatio || 1;
      canvas.width = Math.round(canvas.clientWidth * ratio);
      canvas.height = Math.round(canvas.clientHeight * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    const draw = (now) => {
      const settings = settingsRef.current;
      const seconds = last ? (now - last) / 1000 : 0;
      last = now;
      if (settings.isPlaying) {
        clock += seconds;
        travel += seconds * SPEEDS[settings.speed];
      }
      const background = BACKGROUNDS[settings.background];
      const scene = {
        width: canvas.clientWidth,
        height: canvas.clientHeight,
        travel,
        clock,
        speed: SPEEDS[settings.speed],
        shape: settings.shape,
        size: SIZES[settings.size],
        color: MARKER_COLORS.find((option) => option.id === settings.color).value,
        background,
        labelColor: settings.background === "light" ? "#000000" : "#ffffff",
        pointer: pointerRef.current,
      };
      context.fillStyle = background;
      context.fillRect(0, 0, scene.width, scene.height);
      SCENES[settings.mode](context, scene);
      frame = requestAnimationFrame(draw);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [canvasRef, settingsRef, pointerRef]);
}

function OptionCard({ title, aside, children }) {
  return (
    <Card padding={4}>
      <VStack gap={3}>
        <HStack hAlign="between" vAlign="center">
          <Text type="label" color="secondary">{title}</Text>
          {aside}
        </HStack>
        {children}
      </VStack>
    </Card>
  );
}

function Options({ settings, update, hz, t }) {
  const pxPerFrame = hz ? (SPEEDS[settings.speed] / hz).toFixed(1) : null;
  return (
    <VStack gap={3}>
      <OptionCard title={t("ghosting.detected")} aside={<Text weight="semibold" hasTabularNumbers color="accent">{hz ? `${hz} Hz` : "—"}</Text>}>
        <Text type="supporting" color="secondary">{pxPerFrame ? t("ghosting.perFrame", { px: pxPerFrame }) : t("checks.measuring")}</Text>
      </OptionCard>
      <OptionCard title={t("ghosting.speed")} aside={<Text type="supporting" hasTabularNumbers color="accent">{`${SPEEDS[settings.speed]} px/s`}</Text>}>
        <SegmentedControl label={t("ghosting.speed")} value={settings.speed} onChange={(value) => update({ speed: value })} layout="fill" size="sm">
          {Object.keys(SPEEDS).map((id) => (
            <SegmentedControlItem key={id} value={id} label={t(`ghosting.speeds.${id}`)} />
          ))}
        </SegmentedControl>
      </OptionCard>
      <OptionCard title={t("ghosting.marker")}>
        <SegmentedControl label={t("ghosting.shape")} value={settings.shape} onChange={(value) => update({ shape: value })} layout="fill" size="sm">
          {SHAPES.map((id) => (
            <SegmentedControlItem key={id} value={id} label={t(`ghosting.shapes.${id}`)} />
          ))}
        </SegmentedControl>
        <SegmentedControl label={t("ghosting.size")} value={settings.size} onChange={(value) => update({ size: value })} layout="fill" size="sm">
          {Object.keys(SIZES).map((id) => (
            <SegmentedControlItem key={id} value={id} label={id.toUpperCase()} />
          ))}
        </SegmentedControl>
        <span className="swatch-grid">
          {MARKER_COLORS.map((option) => (
            <button
              key={option.id}
              type="button"
              className={`swatch swatch-button${settings.color === option.id ? " is-active" : ""}`}
              style={{ background: option.value }}
              aria-label={t(`deadPixel.names.${option.id}`)}
              aria-pressed={settings.color === option.id}
              onClick={() => update({ color: option.id })}
            />
          ))}
        </span>
      </OptionCard>
      <OptionCard title={t("ghosting.background")}>
        <SegmentedControl label={t("ghosting.background")} value={settings.background} onChange={(value) => update({ background: value })} layout="fill" size="sm">
          {Object.keys(BACKGROUNDS).map((id) => (
            <SegmentedControlItem key={id} value={id} label={t(`ghosting.${id}`)} />
          ))}
        </SegmentedControl>
      </OptionCard>
    </VStack>
  );
}

export function GhostingTest({ t }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const { stats } = useFrameStats();
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const settingsRef = useRef(settings);
  const pointerRef = useRef(null);
  useGhostCanvas(canvasRef, settingsRef, pointerRef);

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  const update = (patch) => setSettings((current) => ({ ...current, ...patch }));
  const enterFullscreen = () => {
    stageRef.current?.requestFullscreen?.().catch(() => {
      // Fullscreen refused (for example inside a frame); the test keeps running in the page.
    });
  };
  const trackPointer = (event) => {
    pointerRef.current = { x: event.nativeEvent.offsetX, y: event.nativeEvent.offsetY };
  };
  const { mode, isPlaying } = settings;
  const usesSpeed = mode !== "mouse" && mode !== "color";
  const label = usesSpeed ? `${t(`ghosting.modes.${mode}`)} · ${SPEEDS[settings.speed]} px/s` : t(`ghosting.modes.${mode}`);

  return (
    <TestPage
      {...testPageProps("monitor-ghosting-test", t)}
      status={{ label: t(isPlaying ? "status.running" : "ghosting.paused"), tone: isPlaying ? "working" : "neutral" }}
    >
      <HStack gap={6} vAlign="start" wrap="wrap">
        <StackItem className="split-main">
          <VStack gap={3}>
            <span ref={stageRef} className="ghost-stage">
              <canvas
                ref={canvasRef}
                className={`ghost-canvas${mode === "mouse" ? " is-pointer" : ""}`}
                aria-label={t("tests.monitor-ghosting-test.label")}
                onPointerMove={trackPointer}
                onPointerLeave={() => {
                  pointerRef.current = null;
                }}
              />
              <span className="pixel-label">{label}</span>
            </span>
            <HStack gap={3} vAlign="center" hAlign="between" wrap="wrap">
              <SegmentedControl label={t("ghosting.mode")} value={mode} onChange={(value) => update({ mode: value })} size="sm">
                {MODES.map((id) => (
                  <SegmentedControlItem key={id} value={id} label={t(`ghosting.modes.${id}`)} />
                ))}
              </SegmentedControl>
              <HStack gap={2}>
                <Button
                  size="sm"
                  label={isPlaying ? t("ghosting.pause") : t("ghosting.play")}
                  icon={<Icon icon={isPlaying ? Pause : Play} />}
                  onClick={() => update({ isPlaying: !isPlaying })}
                />
                <Button size="sm" variant="primary" label={t("decibel.fullscreen")} icon={<Icon icon={Maximize} />} onClick={enterFullscreen} />
              </HStack>
            </HStack>
            <Text type="supporting" color="secondary" textWrap="pretty">{t(`ghosting.modeHints.${mode}`)}</Text>
          </VStack>
        </StackItem>
        <StackItem className="split-side">
          <Options settings={settings} update={update} hz={stats?.hz} t={t} />
        </StackItem>
      </HStack>
    </TestPage>
  );
}
