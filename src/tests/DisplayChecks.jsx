import { useEffect, useRef, useState } from "react";
import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Icon } from "@astryxdesign/core/Icon";
import { MetadataList, MetadataListItem } from "@astryxdesign/core/MetadataList";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { Maximize, Pause, Play } from "lucide-react";
import { TestPage, testPageProps } from "../components/TestPage.jsx";
import { hzFromInterval, nearestDisplayHz } from "../lib/detectors.js";

/* ------------------------------ Dead pixels ------------------------------ */

// Pure colors on purpose: a stuck or dead sub-pixel only stands out against full-intensity fields.
const PIXEL_COLORS = [
  { id: "black", value: "#000000" },
  { id: "white", value: "#ffffff" },
  { id: "red", value: "#ff0000" },
  { id: "green", value: "#00ff00" },
  { id: "blue", value: "#0000ff" },
  { id: "gray", value: "#808080" },
];
const HINT_MS = 2500;

export function DeadPixelTest({ t }) {
  const [isRunning, setIsRunning] = useState(false);
  const [index, setIndex] = useState(0);
  const [isHintVisible, setIsHintVisible] = useState(false);
  const overlayRef = useRef(null);

  const step = (delta) => setIndex((current) => (current + delta + PIXEL_COLORS.length) % PIXEL_COLORS.length);

  useEffect(() => {
    if (!isRunning) return undefined;
    const stop = () => setIsRunning(false);
    const onKey = (event) => {
      if (["ArrowRight", "ArrowDown", " ", "Enter"].includes(event.key)) {
        event.preventDefault();
        step(1);
      } else if (["ArrowLeft", "ArrowUp"].includes(event.key)) {
        event.preventDefault();
        step(-1);
      } else if (event.key === "Escape") {
        stop();
      }
    };
    const onFullscreenChange = () => {
      if (!document.fullscreenElement) stop();
    };
    overlayRef.current?.requestFullscreen?.().catch(() => {
      // Fullscreen refused (e.g. inside a frame); the overlay still covers the window.
    });
    setIsHintVisible(true);
    const hintTimer = setTimeout(() => setIsHintVisible(false), HINT_MS);
    document.addEventListener("keydown", onKey);
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => {
      clearTimeout(hintTimer);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("fullscreenchange", onFullscreenChange);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    };
  }, [isRunning]);

  const start = () => {
    setIndex(0);
    setIsRunning(true);
  };

  return (
    <TestPage {...testPageProps("dead-pixel-test", t)} status={{ label: t(isRunning ? "status.running" : "status.ready"), tone: isRunning ? "working" : "neutral" }}>
      <Card padding={6}>
        <VStack gap={5}>
          <VStack gap={2}>
            <Text type="label">{t("deadPixel.colors")}</Text>
            <span className="swatch-row">
              {PIXEL_COLORS.map((color) => (
                <span key={color.id} className="swatch" style={{ background: color.value }} title={t(`deadPixel.names.${color.id}`)} />
              ))}
            </span>
          </VStack>
          <Text type="supporting" color="secondary">{t("deadPixel.tips")}</Text>
          <HStack>
            <Button variant="primary" size="lg" label={t("deadPixel.start")} icon={<Icon icon={Maximize} />} onClick={start} />
          </HStack>
        </VStack>
      </Card>
      {isRunning && (
        <span
          ref={overlayRef}
          className="pixel-overlay"
          style={{ background: PIXEL_COLORS[index].value }}
          role="button"
          tabIndex={-1}
          aria-label={t(`deadPixel.names.${PIXEL_COLORS[index].id}`)}
          onClick={() => step(1)}
          onContextMenu={(event) => {
            event.preventDefault();
            step(-1);
          }}
        >
          {isHintVisible && <span className="pixel-hint">{t("deadPixel.hint")}</span>}
        </span>
      )}
    </TestPage>
  );
}

/* ------------------------------ Refresh rate ------------------------------ */

const FRAME_SAMPLES = 120;
const MIN_FRAME_SAMPLES = 30;
const READING_REFRESH_MS = 250;
const MARKER_SPEED_PX = 6;

export function RefreshRateTest({ t }) {
  const [reading, setReading] = useState({ hz: 0, frameTime: 0 });
  const [isHidden, setIsHidden] = useState(false);
  const markerRef = useRef(null);
  const trackRef = useRef(null);

  useEffect(() => {
    let frame = 0;
    let last = 0;
    let count = 0;
    let travel = 1;
    const deltas = [];
    // Measured on resize only: reading layout inside the frame loop would skew the frame timing.
    const measure = () => {
      if (trackRef.current && markerRef.current) {
        travel = Math.max(1, trackRef.current.clientWidth - markerRef.current.clientWidth);
      }
    };
    const observer = new ResizeObserver(measure);
    if (trackRef.current) observer.observe(trackRef.current);
    measure();
    const loop = (now) => {
      if (last) {
        deltas.push(now - last);
        if (deltas.length > FRAME_SAMPLES) deltas.shift();
      }
      last = now;
      count += 1;
      if (markerRef.current) {
        markerRef.current.style.transform = `translateX(${(count * MARKER_SPEED_PX) % travel}px)`;
      }
      frame = requestAnimationFrame(loop);
    };
    const timer = setInterval(() => {
      if (deltas.length < MIN_FRAME_SAMPLES) return;
      const sorted = [...deltas].sort((a, b) => a - b);
      const median = sorted[Math.floor(sorted.length / 2)];
      setReading({ hz: hzFromInterval(median), frameTime: median });
    }, READING_REFRESH_MS);
    const onVisibility = () => {
      setIsHidden(document.visibilityState === "hidden");
      deltas.length = 0;
      last = 0;
    };
    setIsHidden(document.visibilityState === "hidden");
    frame = requestAnimationFrame(loop);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(frame);
      clearInterval(timer);
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const likely = nearestDisplayHz(reading.hz);

  return (
    <TestPage
      {...testPageProps("refresh-rate-test", t)}
      status={reading.hz ? { label: `${reading.hz} Hz`, tone: "ok" } : { label: t("checks.measuring"), tone: "working" }}
    >
      {isHidden && <Banner status="warning" title={t("refresh.hidden")} collapsible={false} />}
      <Card padding={6}>
        <VStack gap={6}>
          <VStack gap={1} hAlign="center">
            <Text type="display-1" hasTabularNumbers>{reading.hz ? `${reading.hz} Hz` : "—"}</Text>
            <Text color="secondary">{t("refresh.rate")}</Text>
          </VStack>
          <span ref={trackRef} className="refresh-track" aria-hidden="true">
            <i ref={markerRef} />
          </span>
          <MetadataList orientation="horizontal">
            <MetadataListItem label={t("refresh.frameTime")}>
              {reading.frameTime ? `${reading.frameTime.toFixed(2)} ms` : "—"}
            </MetadataListItem>
            <MetadataListItem label={t("refresh.likely")}>{likely ? `${likely} Hz` : "—"}</MetadataListItem>
          </MetadataList>
          <Text type="supporting" color="secondary">{t("refresh.note")}</Text>
        </VStack>
      </Card>
    </TestPage>
  );
}

/* -------------------------------- Ghosting -------------------------------- */

const GHOST_SPEEDS = [480, 960, 1440];
// Fixed test luminances: ghosting depends on the exact gray-to-gray transition, so theme colors would skew it.
const GHOST_BACKGROUNDS = { gray: "#7f7f7f", dark: "#121212", light: "#e6e6e6" };
const GHOST_SHAPES = ["#ffffff", "#000000", "#2f8cff"];
const LANE_HEIGHT = 120;
const SHAPE_SIZE = 72;
const SHAPE_RADIUS = 14;

function drawShape(context, x, y, fill, background) {
  context.fillStyle = fill;
  context.beginPath();
  // Older browsers lack roundRect; a square still shows ghosting.
  if (context.roundRect) context.roundRect(x, y, SHAPE_SIZE, SHAPE_SIZE, SHAPE_RADIUS);
  else context.rect(x, y, SHAPE_SIZE, SHAPE_SIZE);
  context.fill();
  // Three slits in the background color make smearing and overshoot easy to see.
  context.fillStyle = background;
  [0.25, 0.5, 0.75].forEach((ratio) => context.fillRect(x + SHAPE_SIZE * ratio - 3, y + 16, 6, SHAPE_SIZE - 32));
}

export function GhostingTest({ t }) {
  const [speed, setSpeed] = useState(960);
  const [background, setBackground] = useState("gray");
  const [isPlaying, setIsPlaying] = useState(true);
  const canvasRef = useRef(null);
  const settingsRef = useRef({ speed, background, isPlaying });

  useEffect(() => {
    settingsRef.current = { speed, background, isPlaying };
  }, [speed, background, isPlaying]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!context) return undefined;
    let frame = 0;
    let offset = 0;
    let last = 0;

    const resize = () => {
      const ratio = window.devicePixelRatio || 1;
      canvas.width = Math.round(canvas.clientWidth * ratio);
      canvas.height = Math.round(LANE_HEIGHT * GHOST_SHAPES.length * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    const draw = (now) => {
      const { speed: pxPerSecond, background: backgroundId, isPlaying: playing } = settingsRef.current;
      if (last && playing) offset += (pxPerSecond * (now - last)) / 1000;
      last = now;
      const width = canvas.clientWidth;
      const fill = GHOST_BACKGROUNDS[backgroundId];
      context.fillStyle = fill;
      context.fillRect(0, 0, width, LANE_HEIGHT * GHOST_SHAPES.length);
      GHOST_SHAPES.forEach((shapeColor, lane) => {
        const x = (offset % (width + SHAPE_SIZE)) - SHAPE_SIZE;
        drawShape(context, x, lane * LANE_HEIGHT + (LANE_HEIGHT - SHAPE_SIZE) / 2, shapeColor, fill);
      });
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
  }, []);

  return (
    <TestPage {...testPageProps("monitor-ghosting-test", t)} status={{ label: t(isPlaying ? "status.running" : "status.ready"), tone: isPlaying ? "working" : "neutral" }}>
      <Card padding={6}>
        <VStack gap={5}>
          <HStack gap={4} hAlign="between" vAlign="center" wrap="wrap">
            <HStack gap={3} wrap="wrap">
              <SegmentedControl label={t("ghosting.speed")} value={String(speed)} onChange={(value) => setSpeed(Number(value))}>
                {GHOST_SPEEDS.map((value) => (
                  <SegmentedControlItem key={value} value={String(value)} label={`${value} px/s`} />
                ))}
              </SegmentedControl>
              <SegmentedControl label={t("ghosting.background")} value={background} onChange={setBackground}>
                {Object.keys(GHOST_BACKGROUNDS).map((id) => (
                  <SegmentedControlItem key={id} value={id} label={t(`ghosting.${id}`)} />
                ))}
              </SegmentedControl>
            </HStack>
            <Button
              label={isPlaying ? t("ghosting.pause") : t("ghosting.play")}
              icon={<Icon icon={isPlaying ? Pause : Play} />}
              onClick={() => setIsPlaying((current) => !current)}
            />
          </HStack>
          <canvas ref={canvasRef} className="ghost-canvas" aria-label={t("tests.monitor-ghosting-test.label")} />
        </VStack>
      </Card>
    </TestPage>
  );
}
