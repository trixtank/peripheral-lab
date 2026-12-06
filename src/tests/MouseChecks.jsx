import { useEffect, useRef, useState } from "react";
import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Icon } from "@astryxdesign/core/Icon";
import { MetadataList, MetadataListItem } from "@astryxdesign/core/MetadataList";
import { ProgressBar } from "@astryxdesign/core/ProgressBar";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { Play, RotateCcw } from "lucide-react";
import { TestPage, nextKey, testPageProps } from "../components/TestPage.jsx";
import {
  dpiFromCounts,
  driftLevel,
  hzFromInterval,
  isScrollSkip,
  isTooFast,
  medianInterval,
  nearestPollingRate,
} from "../lib/detectors.js";

const preventDefault = (event) => event.preventDefault();

function ResetButton({ t, onClick }) {
  return <Button label={t("common.reset")} icon={<Icon icon={RotateCcw} />} onClick={onClick} />;
}

function Verdict({ status, title, body }) {
  return <Banner status={status} title={title} description={body} collapsible={false} />;
}

/** Requests pointer lock, asking for raw (unaccelerated) input when `isRaw` is set. Resolves to whether raw input is on. */
async function lockPointer(element, isRaw) {
  if (isRaw) {
    try {
      const pending = element.requestPointerLock({ unadjustedMovement: true });
      // Browsers that ignore the option return nothing, so raw input cannot be confirmed.
      if (!pending?.then) return false;
      await pending;
      return true;
    } catch {
      // Raw input unsupported here; fall back to a normal lock below.
    }
  }
  const pending = element.requestPointerLock();
  if (pending?.then) await pending;
  return false;
}

/* ---------------------------- Double-click ---------------------------- */

const CLICK_THRESHOLDS = [60, 80, 100];
const CLICKS_FOR_PASS = 20;
const RECENT_LIMIT = 24;

export function DoubleClickTest({ t }) {
  const [threshold, setThreshold] = useState(80);
  const [stats, setStats] = useState({});
  const [recent, setRecent] = useState([]);
  const lastDownRef = useRef({});
  const names = t("mouse.names");

  const handleMouseDown = (event) => {
    event.preventDefault();
    const { button, timeStamp } = event;
    const previous = lastDownRef.current[button];
    lastDownRef.current = { ...lastDownRef.current, [button]: timeStamp };
    const interval = previous === undefined ? null : timeStamp - previous;
    const isFault = isTooFast(interval, threshold);
    setStats((current) => {
      const entry = current[button] || { clicks: 0, faults: 0 };
      return { ...current, [button]: { clicks: entry.clicks + 1, faults: entry.faults + (isFault ? 1 : 0) } };
    });
    if (interval !== null) {
      setRecent((current) =>
        [{ id: nextKey(), interval: Math.round(interval), isFault }, ...current].slice(0, RECENT_LIMIT),
      );
    }
  };

  const reset = () => {
    setStats({});
    setRecent([]);
    lastDownRef.current = {};
  };

  const totals = Object.values(stats).reduce(
    (sum, entry) => ({ clicks: sum.clicks + entry.clicks, faults: sum.faults + entry.faults }),
    { clicks: 0, faults: 0 },
  );
  const status = totals.faults
    ? { label: t("checks.issues"), tone: "warn" }
    : totals.clicks >= CLICKS_FOR_PASS
      ? { label: t("checks.pass"), tone: "ok" }
      : { label: t(totals.clicks ? "status.running" : "status.ready"), tone: totals.clicks ? "working" : "neutral" };

  return (
    <TestPage {...testPageProps("mouse-double-click-test", t)} status={status}>
      {totals.faults > 0 && (
        <Verdict
          status="warning"
          title={t("doubleClick.faultTitle", { count: totals.faults })}
          body={t("doubleClick.faultBody", { ms: threshold })}
        />
      )}
      {totals.faults === 0 && totals.clicks >= CLICKS_FOR_PASS && (
        <Verdict status="success" title={t("doubleClick.passTitle", { count: totals.clicks })} body={t("doubleClick.passBody")} />
      )}
      <Card padding={6}>
        <VStack gap={5}>
          <HStack gap={4} hAlign="between" vAlign="center" wrap="wrap">
            <SegmentedControl label={t("checks.threshold")} value={String(threshold)} onChange={(value) => setThreshold(Number(value))}>
              {CLICK_THRESHOLDS.map((ms) => (
                <SegmentedControlItem key={ms} value={String(ms)} label={`${ms} ms`} />
              ))}
            </SegmentedControl>
            <ResetButton t={t} onClick={reset} />
          </HStack>
          <span
            className="test-pad"
            role="application"
            aria-label={t("checks.clickHere")}
            onMouseDown={handleMouseDown}
            onMouseUp={preventDefault}
            onContextMenu={preventDefault}
          >
            <span className="test-pad-prompt">{t("checks.clickHere")}</span>
          </span>
          <MetadataList orientation="horizontal">
            {names.map((name, button) => (
              <MetadataListItem key={name} label={name}>
                {t("doubleClick.perButton", { clicks: stats[button]?.clicks || 0, faults: stats[button]?.faults || 0 })}
              </MetadataListItem>
            ))}
          </MetadataList>
          <VStack gap={2}>
            <Text type="label">{t("doubleClick.recent")}</Text>
            <span className="chip-row">
              {recent.map((item) => (
                <span key={item.id} className={item.isFault ? "chip is-bad" : "chip"}>{`${item.interval} ms`}</span>
              ))}
            </span>
          </VStack>
        </VStack>
      </Card>
    </TestPage>
  );
}

/* ---------------------------- Scroll wheel ---------------------------- */

const SKIP_WINDOW_MS = 150;
const STEPS_FOR_PASS = 40;
const STRIP_LIMIT = 64;

export function ScrollTest({ t }) {
  const [counts, setCounts] = useState({ up: 0, down: 0, skips: 0 });
  const [steps, setSteps] = useState([]);
  const padRef = useRef(null);
  const historyRef = useRef([]);

  useEffect(() => {
    const pad = padRef.current;
    if (!pad) return undefined;
    // Native listener so preventDefault can stop the page itself from scrolling.
    const onWheel = (event) => {
      event.preventDefault();
      if (event.deltaY === 0) return;
      const direction = event.deltaY < 0 ? "up" : "down";
      const isSkip = isScrollSkip(direction, event.timeStamp, historyRef.current, SKIP_WINDOW_MS);
      historyRef.current = [{ direction, time: event.timeStamp }, historyRef.current[0]].filter(Boolean);
      setCounts((current) => ({ ...current, [direction]: current[direction] + 1, skips: current.skips + (isSkip ? 1 : 0) }));
      setSteps((current) => [...current, { id: nextKey(), direction, isSkip }].slice(-STRIP_LIMIT));
    };
    pad.addEventListener("wheel", onWheel, { passive: false });
    return () => pad.removeEventListener("wheel", onWheel);
  }, []);

  const reset = () => {
    setCounts({ up: 0, down: 0, skips: 0 });
    setSteps([]);
    historyRef.current = [];
  };

  const total = counts.up + counts.down;
  const status = counts.skips
    ? { label: t("checks.issues"), tone: "warn" }
    : total >= STEPS_FOR_PASS
      ? { label: t("checks.pass"), tone: "ok" }
      : { label: t(total ? "status.running" : "status.ready"), tone: total ? "working" : "neutral" };

  return (
    <TestPage {...testPageProps("mouse-scroll-test", t)} status={status}>
      {counts.skips > 0 && (
        <Verdict status="warning" title={t("scroll.skipTitle", { count: counts.skips })} body={t("scroll.skipBody")} />
      )}
      {counts.skips === 0 && total >= STEPS_FOR_PASS && (
        <Verdict status="success" title={t("scroll.passTitle", { count: total })} />
      )}
      <Card padding={6}>
        <VStack gap={5}>
          <span ref={padRef} className="test-pad" role="application" aria-label={t("scroll.pad")}>
            <span className="scroll-strip" aria-hidden="true">
              {steps.map((step) => (
                <i key={step.id} className={`is-${step.direction}${step.isSkip ? " is-skip" : ""}`} />
              ))}
            </span>
            {steps.length === 0 && <span className="test-pad-prompt">{t("scroll.pad")}</span>}
          </span>
          <HStack gap={4} hAlign="between" vAlign="start" wrap="wrap">
            <MetadataList orientation="horizontal">
              <MetadataListItem label={t("scroll.up")}>{counts.up}</MetadataListItem>
              <MetadataListItem label={t("scroll.down")}>{counts.down}</MetadataListItem>
              <MetadataListItem label={t("scroll.skips")}>{counts.skips}</MetadataListItem>
            </MetadataList>
            <ResetButton t={t} onClick={reset} />
          </HStack>
        </VStack>
      </Card>
    </TestPage>
  );
}

/* ---------------------------- Sensor drift ---------------------------- */

const DRIFT_MS = 10_000;
const MINOR_DRIFT_COUNTS = 3;

const DRIFT_VERDICTS = {
  none: { status: "success", title: "drift.passTitle", body: "drift.passBody" },
  minor: { status: "info", title: "drift.minorTitle", body: "drift.minorBody" },
  drift: { status: "warning", title: "drift.failTitle", body: "drift.failBody" },
};

function driftVerdict(movement, t) {
  const verdict = DRIFT_VERDICTS[driftLevel(movement, MINOR_DRIFT_COUNTS)];
  return { status: verdict.status, title: t(verdict.title), body: t(verdict.body) };
}

export function DriftTest({ t }) {
  const [phase, setPhase] = useState("idle");
  const [reading, setReading] = useState({ movement: 0, events: 0, progress: 0 });
  const padRef = useRef(null);
  const runRef = useRef({ isRunning: false, movement: 0, events: 0, startedAt: 0, frame: 0 });

  useEffect(() => {
    const run = runRef.current;
    const finish = (nextPhase) => {
      run.isRunning = false;
      cancelAnimationFrame(run.frame);
      setPhase(nextPhase);
      if (document.pointerLockElement) document.exitPointerLock();
    };
    const tick = () => {
      const elapsed = performance.now() - run.startedAt;
      setReading({ movement: run.movement, events: run.events, progress: Math.min(100, (elapsed / DRIFT_MS) * 100) });
      if (elapsed >= DRIFT_MS) finish("done");
      else run.frame = requestAnimationFrame(tick);
    };
    const onLockChange = () => {
      const isLocked = document.pointerLockElement === padRef.current;
      if (isLocked && !run.isRunning) {
        Object.assign(run, { isRunning: true, movement: 0, events: 0, startedAt: performance.now() });
        setPhase("running");
        run.frame = requestAnimationFrame(tick);
      } else if (!isLocked && run.isRunning) {
        finish("cancelled");
      }
    };
    const onMove = (event) => {
      if (!run.isRunning) return;
      run.movement += Math.abs(event.movementX) + Math.abs(event.movementY);
      run.events += 1;
    };
    const onLockError = () => setPhase("unsupported");
    document.addEventListener("pointerlockchange", onLockChange);
    document.addEventListener("pointerlockerror", onLockError);
    document.addEventListener("mousemove", onMove);
    return () => {
      document.removeEventListener("pointerlockchange", onLockChange);
      document.removeEventListener("pointerlockerror", onLockError);
      document.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(run.frame);
      run.isRunning = false;
    };
  }, []);

  const start = async () => {
    try {
      await lockPointer(padRef.current, false);
    } catch {
      setPhase("unsupported");
    }
  };

  const verdict = phase === "done" ? driftVerdict(reading.movement, t) : null;
  const statusByPhase = {
    running: { label: t("checks.measuring"), tone: "working" },
    done: verdict?.status === "warning" ? { label: t("checks.issues"), tone: "warn" } : { label: t("checks.pass"), tone: "ok" },
  };

  return (
    <TestPage {...testPageProps("mouse-drift-test", t)} status={statusByPhase[phase] || { label: t("status.ready"), tone: "neutral" }}>
      {verdict && <Verdict {...verdict} />}
      {phase === "cancelled" && <Verdict status="warning" title={t("status.failed")} body={t("drift.cancelled")} />}
      {phase === "unsupported" && <Verdict status="error" title={t("status.unavailable")} body={t("checks.notSupported")} />}
      <Card padding={6}>
        <VStack gap={5}>
          <HStack gap={4} hAlign="between" vAlign="center" wrap="nowrap">
            {phase === "running" ? (
              <Text weight="semibold" textWrap="pretty">{t("drift.handsOff")}</Text>
            ) : (
              <Text color="secondary">{t("drift.idleHint")}</Text>
            )}
            <Button
              variant="primary"
              label={t("checks.start")}
              icon={<Icon icon={Play} />}
              isDisabled={phase === "running"}
              onClick={start}
            />
          </HStack>
          <span ref={padRef} className={phase === "running" ? "test-pad is-active" : "test-pad"}>
            <span className="test-pad-value">{t("drift.counts", { count: reading.movement })}</span>
          </span>
          {phase === "running" && <ProgressBar label={t("checks.measuring")} value={reading.progress} hasValueLabel />}
          <MetadataList orientation="horizontal">
            <MetadataListItem label={t("drift.movement")}>{t("drift.counts", { count: reading.movement })}</MetadataListItem>
            <MetadataListItem label={t("drift.events")}>{reading.events}</MetadataListItem>
          </MetadataList>
        </VStack>
      </Card>
    </TestPage>
  );
}

/* -------------------------------- DPI -------------------------------- */

const CM_PER_INCH = 2.54;
const DPI_DISTANCES = [
  { id: "2in", label: "2 in", inches: 2 },
  { id: "4in", label: "4 in", inches: 4 },
  { id: "5cm", label: "5 cm", inches: 5 / CM_PER_INCH },
  { id: "10cm", label: "10 cm", inches: 10 / CM_PER_INCH },
];
const DPI_HISTORY = 3;

export function DpiTest({ t }) {
  const [distanceId, setDistanceId] = useState("2in");
  const [isMeasuring, setIsMeasuring] = useState(false);
  const [counts, setCounts] = useState(0);
  const [isRaw, setIsRaw] = useState(null);
  const [results, setResults] = useState([]);
  const [hasLockFailed, setHasLockFailed] = useState(false);
  const padRef = useRef(null);
  const runRef = useRef({ isRunning: false, sumX: 0, inches: 2 });

  useEffect(() => {
    const run = runRef.current;
    const onMove = (event) => {
      if (!run.isRunning) return;
      run.sumX += event.movementX;
      setCounts(Math.abs(run.sumX));
    };
    const onDown = () => {
      if (!run.isRunning) return;
      run.isRunning = false;
      const dpi = dpiFromCounts(run.sumX, run.inches);
      setResults((current) => [dpi, ...current].slice(0, DPI_HISTORY));
      setIsMeasuring(false);
      document.exitPointerLock();
    };
    const onLockChange = () => {
      if (document.pointerLockElement !== padRef.current && run.isRunning) {
        run.isRunning = false;
        setIsMeasuring(false);
      }
    };
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mousedown", onDown);
    const onLockError = () => setHasLockFailed(true);
    document.addEventListener("pointerlockchange", onLockChange);
    document.addEventListener("pointerlockerror", onLockError);
    return () => {
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("pointerlockchange", onLockChange);
      document.removeEventListener("pointerlockerror", onLockError);
    };
  }, []);

  const start = async () => {
    const distance = DPI_DISTANCES.find((item) => item.id === distanceId);
    setHasLockFailed(false);
    try {
      const raw = await lockPointer(padRef.current, true);
      Object.assign(runRef.current, { isRunning: true, sumX: 0, inches: distance.inches });
      setIsRaw(raw);
      setCounts(0);
      setIsMeasuring(true);
    } catch {
      setIsRaw(null);
      setHasLockFailed(true);
    }
  };

  const latest = results[0];
  const average = results.length ? Math.round(results.reduce((sum, value) => sum + value, 0) / results.length) : null;

  return (
    <TestPage
      {...testPageProps("mouse-dpi-test", t)}
      status={isMeasuring ? { label: t("checks.measuring"), tone: "working" } : { label: t(latest ? "status.complete" : "status.ready"), tone: latest ? "ok" : "neutral" }}
    >
      {hasLockFailed && <Verdict status="error" title={t("status.unavailable")} body={t("checks.notSupported")} />}
      <Card padding={6}>
        <VStack gap={5}>
          <HStack gap={4} hAlign="between" vAlign="center" wrap="wrap">
            <SegmentedControl label={t("dpi.distance")} value={distanceId} onChange={setDistanceId} isDisabled={isMeasuring}>
              {DPI_DISTANCES.map((item) => (
                <SegmentedControlItem key={item.id} value={item.id} label={item.label} />
              ))}
            </SegmentedControl>
            <Button variant="primary" label={t("checks.start")} icon={<Icon icon={Play} />} isDisabled={isMeasuring} onClick={start} />
          </HStack>
          <span ref={padRef} className={isMeasuring ? "test-pad is-active" : "test-pad"}>
            <VStack gap={1} hAlign="center">
              <Text type="display-1" hasTabularNumbers>{latest ?? "—"}</Text>
              <Text color="secondary">{isMeasuring ? t("dpi.clickToStop") : t("dpi.result")}</Text>
            </VStack>
          </span>
          <MetadataList orientation="horizontal">
            <MetadataListItem label={t("dpi.counts")}>{counts}</MetadataListItem>
            <MetadataListItem label={t("dpi.average", { count: results.length || 1 })}>{average ?? "—"}</MetadataListItem>
            <MetadataListItem label={t("dpi.rawInput")}>
              {isRaw === null ? "—" : t(isRaw ? "dpi.rawOn" : "dpi.rawOff")}
            </MetadataListItem>
          </MetadataList>
        </VStack>
      </Card>
    </TestPage>
  );
}

/* ---------------------------- Polling rate ---------------------------- */

const POLL_WINDOW_MS = 500;
const POLL_IDLE_MS = 300;
const POLL_MIN_SAMPLES = 10;
const POLL_REFRESH_MS = 250;
// The test starts with the first movement over the pad and stops by itself after this long.
const POLL_SESSION_MS = 5_000;
const POLL_INITIAL = { current: 0, peak: 0, progress: 0, isDone: false };

export function PollingTest({ t }) {
  const [reading, setReading] = useState(POLL_INITIAL);
  const padRef = useRef(null);
  const stampsRef = useRef([]);
  const sessionRef = useRef({ startedAt: null, isDone: false });

  useEffect(() => {
    const pad = padRef.current;
    if (!pad) return undefined;
    const session = sessionRef.current;
    // pointerrawupdate fires for every report the mouse sends; pointermove is batched per frame.
    const hasRaw = "onpointerrawupdate" in window;
    const eventName = hasRaw ? "pointerrawupdate" : "pointermove";
    const onPointer = (event) => {
      if (session.isDone) return;
      if (session.startedAt === null) session.startedAt = performance.now();
      const batch = !hasRaw && event.getCoalescedEvents ? event.getCoalescedEvents() : [event];
      stampsRef.current.push(...batch.map((item) => item.timeStamp));
    };
    const timer = setInterval(() => {
      if (session.startedAt === null || session.isDone) return;
      const now = performance.now();
      const elapsed = now - session.startedAt;
      const stamps = stampsRef.current.filter((stamp) => now - stamp < POLL_WINDOW_MS);
      stampsRef.current = stamps;
      const isIdle = !stamps.length || now - stamps[stamps.length - 1] > POLL_IDLE_MS;
      const hz = stamps.length >= POLL_MIN_SAMPLES && !isIdle ? hzFromInterval(medianInterval(stamps)) : 0;
      const isDone = elapsed >= POLL_SESSION_MS;
      if (isDone) {
        session.isDone = true;
        stampsRef.current = [];
      }
      setReading((current) => ({
        current: isDone ? 0 : hz,
        peak: Math.max(current.peak, hz),
        progress: Math.min(100, (elapsed / POLL_SESSION_MS) * 100),
        isDone,
      }));
    }, POLL_REFRESH_MS);
    pad.addEventListener(eventName, onPointer);
    return () => {
      clearInterval(timer);
      pad.removeEventListener(eventName, onPointer);
    };
  }, []);

  const reset = () => {
    Object.assign(sessionRef.current, { startedAt: null, isDone: false });
    stampsRef.current = [];
    setReading(POLL_INITIAL);
  };

  const likely = nearestPollingRate(reading.peak);
  const isRunning = reading.progress > 0 && !reading.isDone;
  const secondsLeft = Math.ceil(((100 - reading.progress) / 100) * (POLL_SESSION_MS / 1000));
  const status = isRunning
    ? { label: t("checks.measuring"), tone: "working" }
    : { label: t(reading.isDone ? "status.complete" : "status.ready"), tone: reading.isDone ? "ok" : "neutral" };
  const headline = reading.isDone ? (reading.peak ? `${reading.peak} Hz` : "—") : reading.current ? `${reading.current} Hz` : "—";
  const prompt = reading.isDone ? `${t("polling.done")} · ${t("polling.again")}` : t("polling.pad");

  return (
    <TestPage {...testPageProps("mouse-polling-rate-test", t)} status={status}>
      <Card padding={6}>
        <VStack gap={5}>
          <span ref={padRef} className={isRunning ? "test-pad is-active" : "test-pad"} role="application" aria-label={t("polling.pad")}>
            <VStack gap={1} hAlign="center">
              <Text type="display-1" hasTabularNumbers>{headline}</Text>
              <Text color="secondary">{prompt}</Text>
            </VStack>
          </span>
          {isRunning && (
            <ProgressBar label={`${t("polling.timeLeft")}: ${secondsLeft} s`} value={reading.progress} hasValueLabel />
          )}
          <HStack gap={4} hAlign="between" vAlign="start" wrap="wrap">
            <MetadataList orientation="horizontal">
              <MetadataListItem label={t("polling.current")}>{reading.current ? `${reading.current} Hz` : "—"}</MetadataListItem>
              <MetadataListItem label={t("polling.peak")}>{reading.peak ? `${reading.peak} Hz` : "—"}</MetadataListItem>
              <MetadataListItem label={t("polling.likely")}>{likely ? `${likely} Hz` : "—"}</MetadataListItem>
            </MetadataList>
            <ResetButton t={t} onClick={reset} />
          </HStack>
          <Text type="supporting" color="secondary">{t("polling.limitNote")}</Text>
        </VStack>
      </Card>
    </TestPage>
  );
}
