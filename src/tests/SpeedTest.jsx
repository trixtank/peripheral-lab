import { useEffect, useRef, useState } from "react";
import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Grid } from "@astryxdesign/core/Grid";
import { Icon } from "@astryxdesign/core/Icon";
import { ProgressBar } from "@astryxdesign/core/ProgressBar";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { ArrowDown, ArrowUp, Eye, EyeOff, Gauge, Network, Play, Server, Timer, X } from "lucide-react";
import { Speedometer } from "../components/Speedometer.jsx";
import { TestPage } from "../components/TestPage.jsx";
import { testHeading } from "../i18n.js";
import { TRACE_URL, parseTrace, serverName } from "../lib/speedServer.js";

const TEST_MS = 15_000;
const DOWNLOAD_MS = 9_000;
const UPLOAD_BYTES = 2_000_000;
const PROGRESS_THROTTLE_MS = 150;
const PAUSE_MS = 350;
// The first request also sets up the secure connection, which takes several round trips, so it is
// only a warm-up; latency is the middle value of the requests after it.
const LATENCY_SAMPLES = 5;
const LATENCY_TIMEOUT_MS = 3500;
const TRACE_TIMEOUT_MS = 4000;

const DOWNLOAD_SOURCES = [
  { name: "Cloudflare", size: 5_000_000, url: () => `https://speed.cloudflare.com/__down?bytes=5000000&cachebust=${Date.now()}` },
  { name: "Wikimedia", size: null, url: () => `https://upload.wikimedia.org/wikipedia/commons/3/3f/Fronalpstock_big.jpg?cachebust=${Date.now()}` },
];

const INITIAL = { phase: "idle", download: null, upload: null, latency: null, live: null, progress: 0, samples: 0 };

const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
};
const toMbps = (bytes, seconds) => (bytes * 8) / Math.max(0.1, seconds) / 1_000_000;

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

/**
 * Round-trip time to the speed test server in ms, or null if it can't be reached.
 * @param {AbortSignal} signal
 * @returns {Promise<number | null>}
 */
async function measureLatency(signal) {
  const ping = async () => {
    const started = performance.now();
    await timedFetch(`https://speed.cloudflare.com/__down?bytes=0&cachebust=${Date.now()}`, LATENCY_TIMEOUT_MS, signal);
    return performance.now() - started;
  };
  try {
    await ping();
    const times = [];
    for (let index = 0; index < LATENCY_SAMPLES; index += 1) times.push(await ping());
    return Math.round(median(times));
  } catch (error) {
    if (signal.aborted) throw error;
    return null;
  }
}

/**
 * Which Cloudflare data center is running the test, and over which IP version. Optional extra:
 * any failure just leaves the server line out.
 * @param {AbortSignal} signal
 * @returns {Promise<{ code: string | null, ip: string | null, ipVersion: 4 | 6 | null } | null>}
 */
async function fetchServer(signal) {
  try {
    const response = await timedFetch(TRACE_URL, TRACE_TIMEOUT_MS, signal);
    return response.ok ? parseTrace(await response.text()) : null;
  } catch {
    return null;
  }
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

/**
 * The test server's city and the connection's IP version. The visitor's IP address stays hidden
 * until they ask for it, so a screenshot or screen share doesn't give it away.
 */
function ServerDetails({ t, server, isIpShown, onToggleIp }) {
  return (
    <VStack gap={2}>
      <HStack gap={2} vAlign="center">
        <Icon icon={Server} size="sm" color="secondary" />
        <Text color="secondary">{t("speed.server", { name: serverName(server.code) })}</Text>
      </HStack>
      {server.ipVersion && (
        <HStack gap={2} vAlign="center">
          <Icon icon={Network} size="sm" color="secondary" />
          <Text color="secondary">{t("speed.connectedVia", { version: `IPv${server.ipVersion}` })}</Text>
        </HStack>
      )}
      {server.ip && (
        <HStack gap={2} vAlign="center" wrap="wrap">
          <Icon icon={isIpShown ? Eye : EyeOff} size="sm" color="secondary" />
          <Text color="secondary">
            {t("speed.yourIp", { ip: isIpShown ? server.ip : t("speed.ipHidden") })}
          </Text>
          <Button
            variant="ghost"
            size="sm"
            label={isIpShown ? t("speed.hideIp") : t("speed.showIp")}
            onClick={onToggleIp}
          />
        </HStack>
      )}
    </VStack>
  );
}

export function SpeedTest({ t }) {
  const [state, setState] = useState(INITIAL);
  const [server, setServer] = useState(null);
  const [isIpShown, setIsIpShown] = useState(false);
  const controllerRef = useRef(null);

  useEffect(() => () => controllerRef.current?.abort(), []);

  const run = async () => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    const { signal } = controller;
    const update = (patch) => {
      if (!signal.aborted) setState((current) => ({ ...current, ...patch }));
    };
    // Speeds are total data over total transfer time, which keeps the needle steady while it moves.
    const downloaded = { bytes: 0, seconds: 0, samples: 0 };
    const uploaded = { bytes: 0, seconds: 0, samples: 0 };

    setState({ ...INITIAL, phase: "preparing", progress: 2 });
    setServer(null);
    fetchServer(signal).then((found) => {
      if (!signal.aborted) setServer(found);
    });
    try {
      const latency = await measureLatency(signal);
      // Download and upload share a fixed time budget that starts once latency is known.
      const startedAt = performance.now();
      const elapsedPercent = () => 6 + ((performance.now() - startedAt) / TEST_MS) * 94;
      update({ latency, phase: "downloading", progress: 6, live: 0 });

      while (performance.now() - startedAt < DOWNLOAD_MS) {
        const { response, source } = await fetchDownloadSource(signal);
        const sampleStart = performance.now();
        const sampleSeconds = () => (performance.now() - sampleStart) / 1000;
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
              update({
                progress: Math.min(72, elapsedPercent()),
                live: toMbps(downloaded.bytes + loaded, downloaded.seconds + sampleSeconds()),
              });
            }
          }
        } else {
          loaded = (await response.arrayBuffer()).byteLength || source.size || 0;
        }
        downloaded.bytes += loaded;
        downloaded.seconds += Math.max(0.1, sampleSeconds());
        downloaded.samples += 1;
        const download = toMbps(downloaded.bytes, downloaded.seconds);
        update({ download: download.toFixed(1), live: download, samples: downloaded.samples });
      }

      update({ phase: "uploading", progress: 74, live: 0 });
      let uploadTarget = 0;
      while (performance.now() - startedAt < TEST_MS) {
        const payload = new Uint8Array(UPLOAD_BYTES);
        crypto.getRandomValues(payload.subarray(0, 65_536));
        const sample = await sendUploadSample(payload, signal, uploadTarget);
        uploadTarget = sample.index; // Stick with whichever target worked.
        uploaded.bytes += UPLOAD_BYTES;
        uploaded.seconds += sample.seconds;
        uploaded.samples += 1;
        const upload = toMbps(uploaded.bytes, uploaded.seconds);
        update({
          upload: upload.toFixed(1),
          live: upload,
          samples: downloaded.samples + uploaded.samples,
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
  // While running, the dial follows the live speed; afterwards it rests on the download result.
  const isUploading = phase === "uploading";
  const dialValue = isRunning ? state.live : state.download === null ? null : Number(state.download);
  const dialCaption = isUploading ? t("speed.upload") : t("speed.download");
  const dialLabel =
    dialValue === null ? t("speed.dialIdle") : t("speed.dialLabel", { caption: dialCaption, value: Math.round(dialValue) });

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
          <VStack gap={4} hAlign="center">
            <Speedometer value={dialValue} caption={dialCaption} label={dialLabel} />
            {server?.code && (
              <ServerDetails
                t={t}
                server={server}
                isIpShown={isIpShown}
                onToggleIp={() => setIsIpShown((shown) => !shown)}
              />
            )}
          </VStack>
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
