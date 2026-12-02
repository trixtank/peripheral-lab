import { useEffect, useRef, useState } from "react";
import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { Icon } from "@astryxdesign/core/Icon";
import { MetadataList, MetadataListItem } from "@astryxdesign/core/MetadataList";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { HStack, StackItem, VStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { Square, Wand2 } from "lucide-react";
import { GuideCard, GuideList, GuideTerms, GuideText } from "../components/Guide.jsx";
import { TestPage, testPageProps } from "../components/TestPage.jsx";
import { formatTime } from "../lib/audio.js";

// Pure colors on purpose: a stuck or dead sub-pixel only stands out against full-intensity fields.
const PIXEL_COLORS = [
  { id: "black", value: "#000000" },
  { id: "white", value: "#ffffff" },
  { id: "red", value: "#ff0000" },
  { id: "green", value: "#00ff00" },
  { id: "blue", value: "#0000ff" },
  { id: "cyan", value: "#00ffff" },
  { id: "magenta", value: "#ff00ff" },
  { id: "yellow", value: "#ffff00" },
  { id: "gray", value: "#808080" },
];
// Cycled every frame by the pixel fixer to exercise each sub-pixel.
const FIXER_COLORS = ["#ff0000", "#00ff00", "#0000ff", "#ffffff", "#000000"];
const HINT_MS = 2500;
const CENTER = { x: 50, y: 50 };
const NEXT_KEYS = ["ArrowRight", "ArrowDown", " ", "Enter"];
const PREVIOUS_KEYS = ["ArrowLeft", "ArrowUp"];
const DEFECTS = [
  { key: "dead", tone: "error" },
  { key: "stuck", tone: "warning" },
  { key: "hot", tone: "info" },
];
const FIX_ODDS = [
  { key: "stuck", tone: "success" },
  { key: "hot", tone: "warning" },
  { key: "dead", tone: "error" },
];
const STEPS = ["clean", "small", "large", "fixer"];
const TIPS = ["dim", "distance", "allColors", "fixerTime"];
const FAQ = ["spread", "safe", "howLong", "return"];

/** Screen size and pixel ratio, read after mount because the server has no screen. */
function useScreenInfo() {
  const [info, setInfo] = useState(null);
  useEffect(() => {
    const read = () => setInfo({ width: window.screen.width, height: window.screen.height, ratio: window.devicePixelRatio || 1 });
    read();
    window.addEventListener("resize", read);
    return () => window.removeEventListener("resize", read);
  }, []);
  return info;
}

/** Flashes the fixer square every frame and counts the seconds it has run. */
function usePixelFixer(isOn, squareRef) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    if (!isOn) return undefined;
    setSeconds(0);
    let index = 0;
    let frame = 0;
    const tick = () => {
      // Painted through the ref: a React render every frame would be wasteful.
      if (squareRef.current) squareRef.current.style.background = FIXER_COLORS[index % FIXER_COLORS.length];
      index += 1;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    const timer = setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => {
      cancelAnimationFrame(frame);
      clearInterval(timer);
    };
  }, [isOn, squareRef]);
  return seconds;
}

/** Steps through colors with the keyboard; returns true when it handled the key. */
function handleColorKey(event, step) {
  if (NEXT_KEYS.includes(event.key)) step(1);
  else if (PREVIOUS_KEYS.includes(event.key)) step(-1);
  else return false;
  event.preventDefault();
  return true;
}

/** A solid color area. Clicks report where they landed, as percentages, so the fixer can move there. */
function ColorField({ ref, className, color, label, fixerAt, squareRef, onClickAt, onBack, onKeyDown, children }) {
  const onClick = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    onClickAt({ x: ((event.clientX - rect.left) / rect.width) * 100, y: ((event.clientY - rect.top) / rect.height) * 100 });
  };
  return (
    <span
      ref={ref}
      className={className}
      style={{ background: color.value }}
      role="button"
      tabIndex={0}
      aria-label={label}
      onClick={onClick}
      onKeyDown={onKeyDown}
      onContextMenu={(event) => {
        event.preventDefault();
        onBack();
      }}
    >
      {children}
      {fixerAt && <span ref={squareRef} className="pixel-fixer" style={{ left: `${fixerAt.x}%`, top: `${fixerAt.y}%` }} aria-hidden="true" />}
    </span>
  );
}

function ColorPicker({ index, onPick, t }) {
  const color = PIXEL_COLORS[index];
  return (
    <Card padding={5}>
      <VStack gap={3}>
        <Heading level={2}>{t("deadPixel.colors")}</Heading>
        <span className="swatch-grid">
          {PIXEL_COLORS.map((option, optionIndex) => (
            <button
              key={option.id}
              type="button"
              className={`swatch swatch-button${optionIndex === index ? " is-active" : ""}`}
              style={{ background: option.value }}
              aria-label={t(`deadPixel.names.${option.id}`)}
              aria-pressed={optionIndex === index}
              title={t(`deadPixel.names.${option.id}`)}
              onClick={() => onPick(optionIndex)}
            />
          ))}
        </span>
        <Text type="supporting" color="secondary" textWrap="pretty">
          <Text weight="semibold" color="primary">{`${t(`deadPixel.names.${color.id}`)}: `}</Text>
          {t(`deadPixel.reveals.${color.id}`)}
        </Text>
      </VStack>
    </Card>
  );
}

function FixerCard({ isOn, seconds, onToggle, t }) {
  return (
    <Card padding={5}>
      <VStack gap={3}>
        <Heading level={2}>{t("deadPixel.fixer.title")}</Heading>
        <Text type="supporting" color="secondary" textWrap="pretty">{t("deadPixel.fixer.body")}</Text>
        <Banner status="warning" title={t("deadPixel.warningTitle")} description={t("deadPixel.warningBody")} collapsible={false} />
        <HStack gap={3} vAlign="center" wrap="wrap">
          <Button
            variant={isOn ? "destructive" : "secondary"}
            label={isOn ? t("deadPixel.fixer.stop") : t("deadPixel.fixer.start")}
            icon={<Icon icon={isOn ? Square : Wand2} />}
            onClick={onToggle}
          />
          {isOn && <Text type="supporting" color="secondary" hasTabularNumbers>{t("deadPixel.fixer.running", { time: formatTime(seconds) })}</Text>}
        </HStack>
        {isOn && <Text type="supporting" color="secondary">{t("deadPixel.fixer.move")}</Text>}
      </VStack>
    </Card>
  );
}

function ScreenInfo({ t }) {
  const info = useScreenInfo();
  const ratio = info ? Number(info.ratio.toFixed(2)) : null;
  return (
    <Card padding={5}>
      <MetadataList>
        <MetadataListItem label={t("deadPixel.screen.resolution")}>{info ? `${info.width} × ${info.height}` : "—"}</MetadataListItem>
        <MetadataListItem label={t("deadPixel.screen.ratio")}>{ratio ? `${ratio}×` : "—"}</MetadataListItem>
        <MetadataListItem label={t("deadPixel.screen.physical")}>
          {info ? `${Math.round(info.width * info.ratio)} × ${Math.round(info.height * info.ratio)}` : "—"}
        </MetadataListItem>
      </MetadataList>
    </Card>
  );
}

/** Explains pixel defects below the tool; also gives search engines real content. */
function DeadPixelGuide({ t }) {
  const terms = (list, prefix) =>
    list.map((item) => ({ key: item.key, tone: item.tone, term: t(`${prefix}.${item.key}.term`), body: t(`${prefix}.${item.key}.body`) }));
  return (
    <VStack gap={4}>
      <Heading level={2}>{t("deadPixel.guide.title")}</Heading>
      <Grid columns={{ minWidth: 300, max: 2 }} gap={4}>
        <GuideCard title={t("deadPixel.guide.whatTitle")}>
          <GuideText>{t("deadPixel.guide.what")}</GuideText>
        </GuideCard>
        <GuideCard title={t("deadPixel.guide.typesTitle")}>
          <GuideTerms items={terms(DEFECTS, "deadPixel.guide.types")} />
        </GuideCard>
      </Grid>
      <GuideCard title={t("deadPixel.guide.identifyTitle")}>
        <Grid columns={{ minWidth: 200, max: 3 }} gap={3}>
          {PIXEL_COLORS.map((color) => (
            <HStack key={color.id} gap={3} vAlign="center">
              <span className="swatch is-small" style={{ background: color.value }} aria-hidden="true" />
              <VStack gap={0.5}>
                <Text weight="semibold">{t(`deadPixel.names.${color.id}`)}</Text>
                <Text type="supporting" color="secondary">{t(`deadPixel.reveals.${color.id}`)}</Text>
              </VStack>
            </HStack>
          ))}
        </Grid>
      </GuideCard>
      <Grid columns={{ minWidth: 300, max: 2 }} gap={4}>
        <GuideCard title={t("deadPixel.guide.howTitle")}>
          <GuideList prefix="deadPixel.guide.steps" items={STEPS} isNumbered t={t} />
        </GuideCard>
        <GuideCard title={t("deadPixel.guide.fixTitle")}>
          <GuideText>{t("deadPixel.guide.fix")}</GuideText>
          <GuideTerms items={terms(FIX_ODDS, "deadPixel.guide.odds")} />
        </GuideCard>
        <GuideCard title={t("deadPixel.guide.tipsTitle")}>
          <GuideList prefix="deadPixel.guide.tips" items={TIPS} t={t} />
        </GuideCard>
        <GuideCard title={t("deadPixel.guide.faqTitle")}>
          <VStack gap={3}>
            {FAQ.map((item) => (
              <VStack key={item} gap={1}>
                <Text weight="semibold">{t(`deadPixel.guide.faq.${item}.q`)}</Text>
                <GuideText>{t(`deadPixel.guide.faq.${item}.a`)}</GuideText>
              </VStack>
            ))}
          </VStack>
        </GuideCard>
      </Grid>
    </VStack>
  );
}

export function DeadPixelTest({ t }) {
  const [index, setIndex] = useState(0);
  const [view, setView] = useState("small");
  const [isHintVisible, setIsHintVisible] = useState(false);
  const [isFixing, setIsFixing] = useState(false);
  const [fixerAt, setFixerAt] = useState(CENTER);
  const overlayRef = useRef(null);
  const squareRef = useRef(null);
  const fixerSeconds = usePixelFixer(isFixing, squareRef);
  const isLarge = view === "large";
  const color = PIXEL_COLORS[index];

  const step = (delta) => setIndex((current) => (current + delta + PIXEL_COLORS.length) % PIXEL_COLORS.length);
  const onClickAt = (point) => (isFixing ? setFixerAt(point) : step(1));

  useEffect(() => {
    if (!isLarge) return undefined;
    const close = () => setView("small");
    const onKey = (event) => {
      if (event.key === "Escape") close();
      else handleColorKey(event, step);
    };
    const onFullscreenChange = () => {
      if (!document.fullscreenElement) close();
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
  }, [isLarge]);

  const toggleFixer = () => {
    setFixerAt(CENTER);
    setIsFixing((current) => !current);
  };

  let status = { label: t("status.ready"), tone: "neutral" };
  if (isFixing) status = { label: t("deadPixel.fixer.status"), tone: "warn" };
  else if (isLarge) status = { label: t("status.running"), tone: "working" };

  const colorName = t(`deadPixel.names.${color.id}`);
  const fieldProps = { color, label: colorName, squareRef, onClickAt, onBack: () => step(-1) };

  return (
    <TestPage {...testPageProps("dead-pixel-test", t)} status={status}>
      <HStack gap={6} vAlign="start" wrap="wrap">
        <StackItem className="split-main">
          <VStack gap={3}>
            <HStack gap={3} vAlign="center" hAlign="between" wrap="wrap">
              <SegmentedControl label={t("deadPixel.view")} value={view} onChange={setView}>
                <SegmentedControlItem value="small" label={t("deadPixel.small")} />
                <SegmentedControlItem value="large" label={t("deadPixel.start")} />
              </SegmentedControl>
              <Text type="supporting" color="secondary">{t("deadPixel.previewHint")}</Text>
            </HStack>
            <ColorField
              {...fieldProps}
              className={`pixel-screen${isFixing ? " is-fixing" : ""}`}
              fixerAt={isFixing && !isLarge ? fixerAt : null}
              // In full screen the document listener handles keys; handling them here too would skip colors.
              onKeyDown={isLarge ? undefined : (event) => handleColorKey(event, step)}
            >
              <span className="pixel-label">{t("deadPixel.pattern", { name: colorName })}</span>
            </ColorField>
          </VStack>
        </StackItem>
        <StackItem className="split-side">
          <VStack gap={4}>
            <ColorPicker index={index} onPick={setIndex} t={t} />
            <FixerCard isOn={isFixing} seconds={fixerSeconds} onToggle={toggleFixer} t={t} />
            <ScreenInfo t={t} />
          </VStack>
        </StackItem>
      </HStack>

      <DeadPixelGuide t={t} />

      {isLarge && (
        <ColorField
          {...fieldProps}
          ref={overlayRef}
          className={`pixel-overlay${isFixing ? " is-fixing" : ""}`}
          fixerAt={isFixing ? fixerAt : null}
        >
          {isHintVisible && <span className="pixel-hint">{t(isFixing ? "deadPixel.fixer.move" : "deadPixel.hint")}</span>}
        </ColorField>
      )}
    </TestPage>
  );
}
