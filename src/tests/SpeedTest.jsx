import { useEffect, useRef, useState } from "react";
import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Grid } from "@astryxdesign/core/Grid";
import { Icon } from "@astryxdesign/core/Icon";
import { ProgressBar } from "@astryxdesign/core/ProgressBar";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { ArrowDown, ArrowUp, Gauge, Play, Timer, X } from "lucide-react";
import { TestPage } from "../components/TestPage.jsx";
import { testHeading } from "../i18n.js";

const TEST_MS = 15_000;
const DOWNLOAD_MS = 9_000;
const UPLOAD_BYTES = 2_000_000;
const PROGRESS_THROTTLE_MS = 150;
const PAUSE_MS = 350;

const DOWNLOAD_SOURCES = [
  { name: "Cloudflare", size: 5_000_000, url: () => `https://speed.cloudflare.com/__down?bytes=5000000&cachebust=${Date.now()}` },
  { name: "Wikimedia", size: null, url: () => `https://upload.wikimedia.org/wikipedia/commons/3/3f/Fronalpstock_big.jpg?cachebust=${Date.now()}` },
];

const INITIAL = { phase: "idle", download: null, upload: null, latency: null, progress: 0, samples: 0 };

const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const average = (values) => values.reduce((sum, value) => sum + value, 0) / values.length;

async function timedFetch(url, timeout, signal) {
  // An abort listener added after cancelling would never fire, so don't start a request at all.
  signal.throwIfAborted();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  const abort = () => controller.abort();
  signal.addEventListener("abort", abort);
  try {
    return await fetch(url, { cache: "no-store", signal: controller.signal });
  } finally {
    clearTimeout(timer);
    signal.removeEventListener("abort", abort);
  }
}

const UPLOAD_TIMEOUT_MS = 8000;

// Uploads go to Cloudflare so this site's hosting carries no speed-test traffic. The site's own
// endpoint is only a fallback for networks that block Cloudflare.
const UPLOAD_TARGETS = [
  { name: "Cloudflare", url: () => `https://speed.cloudflare.com/__up?cachebust=${Date.now()}` },
  { name: "This site", url: () => "/api/speed-upload/" },
];

/**
 * Sends one upload sample, trying targets from `startIndex` on.
 * @returns {Promise<{ seconds: number, index: number }>} Transfer time and the target that worked.
 */
async function sendUploadSample(payload, signal, startIndex) {
  for (let index = startIndex; index < UPLOAD_TARGETS.length; index += 1) {
    const started = performance.now();
    try {
      const response = await fetch(UPLOAD_TARGETS[index].url(), {
        method: "POST",
        body: payload,
        cache: "no-store",
        signal: AbortSignal.any([signal, AbortSignal.timeout(UPLOAD_TIMEOUT_MS)]),
      });
      if (response.ok) return { seconds: Math.max(0.1, (performance.now() - started) / 1000), index };
    } catch (error) {
      if (signal.aborted) throw error;
    }
  }
  throw new Error("Upload endpoint unavailable");
}

async function fetchDownloadSource(signal) {
  for (const source of DOWNLOAD_SOURCES) {
    try {
      const response = await timedFetch(source.url(), 6500, signal);
      if (response.ok) return { response, source };
    } catch (error) {
      if (signal.aborted) throw error;
    }
  }
  throw new Error("Speed endpoint unavailable");
}

function ResultTile({ icon, label, value, unit }) {
  const hasValue = value !== null && value !== undefined;
  return (
    <Card variant="muted" padding={5}>
      <VStack gap={3}>
        <HStack gap={2} vAlign="center">
          <Icon icon={icon} size="sm" color="secondary" />
          <Text type="label" color="secondary">{label}</Text>
        </HStack>
        <HStack gap={1} vAlign="end">
          <Text type="display-2" hasTabularNumbers color={hasValue ? "primary" : "disabled"}>
            {hasValue ? value : "—"}
          </Text>
          <Text color="secondary">{unit}</Text>
        </HStack>
      </VStack>
    </Card>
  );
}

export function SpeedTest({ t }) {
  const [state, setState] = useState(INITIAL);
  const controllerRef = useRef(null);

  useEffect(() => () => controllerRef.current?.abort(), []);

  const run = async () => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    const { signal } = controller;
    const startedAt = performance.now();
    const elapsedPercent = () => ((performance.now() - startedAt) / TEST_MS) * 100;
    const downloads = [];
    const uploads = [];
    const update = (patch) => {
      if (!signal.aborted) setState((current) => ({ ...current, ...patch }));
    };

    setState({ ...INITIAL, phase: "preparing", progress: 2 });
    try {
      let latency = null;
      try {
        const pingStart = performance.now();
        await timedFetch(`https://speed.cloudflare.com/__down?bytes=128&cachebust=${Date.now()}`, 3500, signal);
        latency = Math.round(performance.now() - pingStart);
      } catch (error) {
        if (signal.aborted) throw error;
      }
      update({ latency, phase: "downloading", progress: 6 });

      while (performance.now() - startedAt < DOWNLOAD_MS) {
        const { response, source } = await fetchDownloadSource(signal);
        const sampleStart = performance.now();
        let loaded = 0;
        let lastPaint = 0;
        const reader = response.body?.getReader?.();
        if (reader) {
          for (;;) {
            const { done, value } = await reader.read();
            if (done) break;
            loaded += value.length;
            // On slow links one sample can outlast the download budget; stop and use what arrived.
            if (performance.now() - startedAt >= DOWNLOAD_MS) {
              await reader.cancel();
              break;
            }
            if (performance.now() - lastPaint > PROGRESS_THROTTLE_MS) {
              lastPaint = performance.now();
              update({ progress: Math.min(72, elapsedPercent()) });
            }
          }
        } else {
          loaded = (await response.arrayBuffer()).byteLength || source.size || 0;
        }
        const seconds = Math.max(0.1, (performance.now() - sampleStart) / 1000);
        downloads.push((loaded * 8) / seconds / 1_000_000);
        update({ download: average(downloads).toFixed(1), samples: downloads.length });
      }

      update({ phase: "uploading", progress: 74 });
      let uploadTarget = 0;
      while (performance.now() - startedAt < TEST_MS) {
        const payload = new Uint8Array(UPLOAD_BYTES);
        crypto.getRandomValues(payload.subarray(0, 65_536));
        const sample = await sendUploadSample(payload, signal, uploadTarget);
        uploadTarget = sample.index; // Stick with whichever target worked.
        uploads.push((UPLOAD_BYTES * 8) / sample.seconds / 1_000_000);
        update({
          upload: average(uploads).toFixed(1),
          samples: downloads.length + uploads.length,
          progress: Math.min(99, elapsedPercent()),
        });
        await pause(PAUSE_MS);
      }
      update({ phase: "done", progress: 100 });
    } catch {
      update({ phase: "failed", progress: 0 });
    }
  };

  /** Stops every request at once and keeps whatever was measured so far. */
  const cancel = () => {
    controllerRef.current?.abort();
    setState((current) => ({ ...current, phase: "cancelled", progress: 0 }));
  };

  const { phase } = state;
  const isRunning = phase === "preparing" || phase === "downloading" || phase === "uploading";
  const statusByPhase = {
    idle: { label: t("status.ready"), tone: "neutral" },
    done: { label: t("status.complete"), tone: "ok" },
    failed: { label: t("status.failed"), tone: "bad" },
    cancelled: { label: t("status.cancelled"), tone: "neutral" },
  };
  const status = statusByPhase[phase] || { label: t("status.running"), tone: "working" };
  const progressLabel = phase === "done" ? t("speed.done", { samples: state.samples }) : t(`speed.${phase}`);

  return (
    <TestPage
      icon={Gauge}
      title={testHeading(t, "speed")}
      description={t("tests.speed.does")}
      instructions={t("tests.speed.instructions")}
      howToLabel={t("app.howTo")}
      status={status}
    >
      {phase === "failed" && <Banner status="error" title={t("speed.failedTitle")} description={t("speed.failedBody")} collapsible={false} />}
      <Card padding={6}>
        <VStack gap={6}>
          <Grid columns={{ minWidth: 180, max: 3 }} gap={4}>
            <ResultTile icon={ArrowDown} label={t("speed.download")} value={state.download} unit="Mbps" />
            <ResultTile icon={ArrowUp} label={t("speed.upload")} value={state.upload} unit="Mbps" />
            <ResultTile icon={Timer} label={t("speed.latency")} value={state.latency} unit="ms" />
          </Grid>
          {(isRunning || phase === "done") && (
            <ProgressBar
              label={progressLabel}
              value={state.progress}
              hasValueLabel={isRunning}
              variant={phase === "done" ? "success" : "accent"}
            />
          )}
          <HStack gap={4} vAlign="center" wrap="wrap">
            <Button
              variant="primary"
              size="lg"
              label={phase === "idle" ? t("speed.start") : t("speed.again")}
              icon={<Icon icon={Play} />}
              isLoading={isRunning}
              onClick={run}
            />
            {isRunning && (
              <Button variant="secondary" size="lg" label={t("speed.cancel")} icon={<Icon icon={X} />} onClick={cancel} />
            )}
            <Text type="supporting" color="secondary">
              {phase === "cancelled" ? t("speed.cancelledNote") : t("speed.note")}
            </Text>
          </HStack>
        </VStack>
      </Card>
    </TestPage>
  );
}
