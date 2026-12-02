import { useEffect, useRef, useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { Icon } from "@astryxdesign/core/Icon";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { Selector } from "@astryxdesign/core/Selector";
import { Slider } from "@astryxdesign/core/Slider";
import { HStack, StackItem, VStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { Maximize, Mic, MicOff, RotateCcw } from "lucide-react";
import { AccessBanner, TestPage, testPageProps } from "../components/TestPage.jsx";
import {
  DBFS_FLOOR,
  DEFAULT_SPL_OFFSET,
  EMPTY_STATS,
  SOUND_REFERENCES,
  addReading,
  averageOf,
  dbfsToSpl,
  loudnessCategory,
  rms,
  rmsToDbfs,
  scalePercent,
  smooth,
} from "../lib/decibels.js";
import { accessStatusFromError, deviceOptions } from "../lib/media.js";

const UI_INTERVAL_MS = 100;
const HISTORY_POINTS = 150; // 15 seconds at one point per UI update.
const CALIBRATION_RANGE = 20;
const STATUS_TONE = { waiting: "neutral", requesting: "working", live: "ok", paused: "neutral", denied: "bad", unavailable: "bad" };
const UNITS = {
  spl: { range: [20, 110], ticks: [30, 40, 50, 60, 70, 80, 90, 100] },
  dbfs: { range: [-90, 0], ticks: [-80, -70, -60, -50, -40, -30, -20, -10] },
};
const GRAPH = { width: 600, height: 120 };
const INITIAL_READING = { dbfs: null, history: [], stats: EMPTY_STATS };

// A meter must hear the room as it is, so the browser's voice processing is turned off.
const RAW_AUDIO = { echoCancellation: false, noiseSuppression: false, autoGainControl: false };

/** Owns the microphone stream and turns it into smoothed dBFS readings, history and stats. */
function useSoundLevel(refreshDevices) {
  const [statusKey, setStatusKey] = useState("waiting");
  const [reading, setReading] = useState(INITIAL_READING);
  const streamRef = useRef(null);
  const contextRef = useRef(null);
  const rafRef = useRef(0);
  const smoothedRef = useRef(null);
  // Bumped on every start, pause and unmount, so a late permission answer cannot revive the mic.
  const requestRef = useRef(0);

  const release = () => {
    cancelAnimationFrame(rafRef.current);
    contextRef.current?.close();
    contextRef.current = null;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  };

  const listen = (stream) => {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    const context = new AudioContextClass();
    contextRef.current = context;
    const analyser = context.createAnalyser();
    analyser.fftSize = 2048;
    context.createMediaStreamSource(stream).connect(analyser);
    const samples = new Float32Array(analyser.fftSize);
    let lastPaint = 0;

    const tick = (now) => {
      analyser.getFloatTimeDomainData(samples);
      const level = rmsToDbfs(rms(samples));
      // Pure digital silence means no audio has arrived yet, not a quiet room; it would pin the minimum at 0.
      if (level > DBFS_FLOOR) smoothedRef.current = smooth(smoothedRef.current, level);
      if (smoothedRef.current !== null && now - lastPaint >= UI_INTERVAL_MS) {
        lastPaint = now;
        const value = smoothedRef.current;
        setReading((current) => ({
          dbfs: value,
          history: [...current.history.slice(1 - HISTORY_POINTS), value],
          stats: addReading(current.stats, value),
        }));
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  const start = async (deviceId) => {
    const request = ++requestRef.current;
    release();
    setStatusKey("requesting");
    try {
      const audio = deviceId ? { ...RAW_AUDIO, deviceId: { exact: deviceId } } : RAW_AUDIO;
      const stream = await navigator.mediaDevices.getUserMedia({ audio });
      const isStale = () => request !== requestRef.current;
      if (isStale()) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = stream;
      await refreshDevices();
      if (isStale()) return; // A newer request (or unmount) already released this stream.
      listen(stream);
      setStatusKey("live");
    } catch (error) {
      if (request === requestRef.current) setStatusKey(accessStatusFromError(error));
    }
  };

  const pause = () => {
    requestRef.current += 1;
    release();
    setStatusKey("paused");
  };

  const reset = () => {
    smoothedRef.current = null;
    setReading(INITIAL_READING);
  };

  useEffect(
    () => () => {
      requestRef.current += 1;
      release();
    },
    [],
  );

  return { statusKey, reading, start, pause, reset };
}

/** Colored scale with the unreached part dimmed. */
function LevelScale({ value, unit, label }) {
  const { range, ticks } = UNITS[unit];
  const percent = value === null ? 0 : scalePercent(value, range);
  return (
    <span
      className="db-scale"
      role="meter"
      aria-label={label}
      aria-valuemin={range[0]}
      aria-valuemax={range[1]}
      aria-valuenow={value === null ? range[0] : Math.round(value)}
    >
      <span className="db-scale-bar">
        <span className="db-scale-dim" style={{ "--db-level": `${percent}%` }} />
      </span>
      {ticks.map((tick) => (
        <span key={tick} className="db-scale-tick" style={{ "--db-pos": `${scalePercent(tick, range)}%` }}>
          {tick}
        </span>
      ))}
    </span>
  );
}

/** Line graph of the last 15 seconds. */
function HistoryGraph({ values, unit, label }) {
  const { range } = UNITS[unit];
  const toY = (value) => GRAPH.height - (scalePercent(value, range) / 100) * GRAPH.height;
  const step = GRAPH.width / (HISTORY_POINTS - 1);
  const offset = (HISTORY_POINTS - values.length) * step;
  const points = values.map((value, index) => `${(offset + index * step).toFixed(1)},${toY(value).toFixed(1)}`).join(" ");
  return (
    <svg
      className="db-graph"
      viewBox={`0 0 ${GRAPH.width} ${GRAPH.height}`}
      preserveAspectRatio="none"
      role="img"
      aria-label={label}
    >
      {[0.25, 0.5, 0.75].map((fraction) => (
        <line key={fraction} className="db-graph-grid" x1="0" x2={GRAPH.width} y1={GRAPH.height * fraction} y2={GRAPH.height * fraction} />
      ))}
      {values.length > 1 && <polyline className="db-graph-line" points={points} />}
    </svg>
  );
}

function StatTile({ label, value, unit }) {
  return (
    <Card variant="muted" padding={4}>
      <VStack gap={1} hAlign="center">
        <Text type="label" color="secondary">{label}</Text>
        <Text type="display-3" hasTabularNumbers color={value === null ? "disabled" : "primary"}>
          {value === null ? "—" : Math.round(value)}
        </Text>
        <Text type="supporting" color="secondary">{unit}</Text>
      </VStack>
    </Card>
  );
}

function ReferenceList({ t }) {
  return (
    <Card padding={5}>
      <VStack gap={4}>
        <Heading level={2}>{t("decibel.reference")}</Heading>
        <VStack gap={3} as="ul" className="plain-list">
          {SOUND_REFERENCES.map((ref) => (
            <HStack key={ref.key} gap={3} vAlign="center" as="li">
              <span className={`tone-dot is-${ref.tone}`} aria-hidden="true" />
              <Text type="code" color="secondary" hasTabularNumbers>{`${ref.db} dB`}</Text>
              <Text>{t(`decibel.refs.${ref.key}`)}</Text>
            </HStack>
          ))}
        </VStack>
      </VStack>
    </Card>
  );
}

function TipsCard({ unit, offset, onOffsetChange, t }) {
  return (
    <Card padding={5}>
      <VStack gap={4}>
        <Heading level={2}>{t("decibel.tips")}</Heading>
        <VStack gap={2} as="ul" className="plain-list">
          {["position", "closeApps", "relative"].map((tip) => (
            <HStack key={tip} as="li" className="list-tip">
              <Text type="supporting" color="secondary" textWrap="pretty">
                {t(`decibel.tipList.${tip}`)}
              </Text>
            </HStack>
          ))}
        </VStack>
        {unit === "spl" && (
          <VStack gap={1}>
            <Slider
              label={t("decibel.calibration")}
              min={-CALIBRATION_RANGE}
              max={CALIBRATION_RANGE}
              value={offset}
              onChange={onOffsetChange}
            />
            <Text type="supporting" color="secondary">
              {t("decibel.calibrationHint", { value: offset > 0 ? `+${offset}` : offset })}
            </Text>
          </VStack>
        )}
      </VStack>
    </Card>
  );
}

export function DecibelMeter({ devices, refreshDevices, t }) {
  const { statusKey, reading, start, pause, reset } = useSoundLevel(refreshDevices);
  const [selected, setSelected] = useState("");
  const [unit, setUnit] = useState("spl");
  const [calibration, setCalibration] = useState(0);
  const meterRef = useRef(null);

  useEffect(() => {
    start();
    // Start once on mount; device changes go through the selector handler.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toDisplay = (dbfs) => {
    if (dbfs === null) return null;
    return unit === "spl" ? dbfsToSpl(dbfs, DEFAULT_SPL_OFFSET + calibration) : dbfs;
  };
  const current = toDisplay(reading.dbfs);
  const { stats } = reading;
  const unitLabel = unit === "spl" ? "dB SPL" : "dBFS";
  const category = current !== null && unit === "spl" ? loudnessCategory(current) : null;
  const options = deviceOptions(devices, t("mic.inputDevice"));
  const isListening = statusKey === "live" || statusKey === "requesting";

  const enterFullscreen = () => {
    meterRef.current?.requestFullscreen?.().catch(() => {
      // Fullscreen refused (for example inside a frame); the meter stays where it is.
    });
  };

  return (
    <TestPage {...testPageProps("decibel-meter", t)} status={{ label: t(`status.${statusKey}`), tone: STATUS_TONE[statusKey] }}>
      <AccessBanner statusKey={statusKey} onRetry={() => start(selected)} permission="microphone" t={t} />

      <HStack gap={3} vAlign="end" wrap="wrap">
        <SegmentedControl label={t("decibel.unit")} value={unit} onChange={setUnit}>
          <SegmentedControlItem value="spl" label="SPL" />
          <SegmentedControlItem value="dbfs" label="dBFS" />
        </SegmentedControl>
        <StackItem size="fill">
          <Selector
            label={t("mic.inputDevice")}
            options={options}
            value={selected || options[0]?.value || undefined}
            placeholder={t("common.noDevices")}
            isDisabled={options.length === 0}
            width="100%"
            onChange={(id) => {
              setSelected(id);
              start(id);
            }}
          />
        </StackItem>
        <Button label={t("common.reset")} icon={<Icon icon={RotateCcw} />} onClick={reset} />
        <Button
          label={isListening ? t("decibel.pause") : t("decibel.resume")}
          icon={<Icon icon={isListening ? MicOff : Mic} />}
          variant={isListening ? "secondary" : "primary"}
          onClick={isListening ? pause : () => start(selected)}
        />
        <Button label={t("decibel.fullscreen")} icon={<Icon icon={Maximize} />} onClick={enterFullscreen} />
      </HStack>

      <HStack gap={6} vAlign="start" wrap="wrap">
        <StackItem className="split-main">
          <VStack gap={4}>
            <StackItem className="db-meter" ref={meterRef}>
              <Card padding={6}>
                <VStack gap={5}>
                  <VStack gap={2} hAlign="center">
                    <VStack hAlign="center" className={`db-value is-${category?.tone || "neutral"}`}>
                      <Text type="display-1" hasTabularNumbers color={current === null ? "disabled" : "inherit"}>
                        {current === null ? "—" : Math.round(current)}
                      </Text>
                    </VStack>
                    <Text type="large" color="secondary">
                      {unitLabel}
                      {unit === "spl" && <Text type="supporting" color="secondary">{` ${t("decibel.estimated")}`}</Text>}
                    </Text>
                    {category && <span className={`tone-pill is-${category.tone}`}>{t(`decibel.levels.${category.key}`)}</span>}
                  </VStack>
                  <LevelScale value={current} unit={unit} label={t("decibel.level")} />
                  <HistoryGraph values={reading.history.map(toDisplay)} unit={unit} label={t("decibel.history")} />
                </VStack>
              </Card>
            </StackItem>
            <Grid columns={{ minWidth: 140, max: 3 }} gap={4}>
              <StatTile label={t("decibel.peak")} value={toDisplay(stats.max)} unit="dB" />
              <StatTile label={t("decibel.average")} value={toDisplay(averageOf(stats))} unit="dB" />
              <StatTile label={t("decibel.minimum")} value={toDisplay(stats.min)} unit="dB" />
            </Grid>
          </VStack>
        </StackItem>
        <StackItem className="split-side">
          <VStack gap={4}>
            <ReferenceList t={t} />
            <TipsCard unit={unit} offset={calibration} onOffsetChange={setCalibration} t={t} />
          </VStack>
        </StackItem>
      </HStack>
    </TestPage>
  );
}
