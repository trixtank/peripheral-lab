import { useEffect, useRef, useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Icon } from "@astryxdesign/core/Icon";
import { ProgressBar } from "@astryxdesign/core/ProgressBar";
import { Selector } from "@astryxdesign/core/Selector";
import { HStack, StackItem, VStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { Mic, RefreshCw, Square } from "lucide-react";
import { AccessBanner, TestPage } from "../components/TestPage.jsx";
import { testHeading } from "../i18n.js";
import { accessStatusFromError, deviceOptions } from "../lib/media.js";

const RECORD_LIMIT_MS = 7000;
const LEVEL_GAIN = 180;
const CLIPPING_LEVEL = 85;
const QUIET_LEVEL = 4;
const WAVE_BARS = 32;

const STATUS_TONE = { waiting: "neutral", requesting: "working", live: "ok", denied: "bad", unavailable: "bad" };

function levelVariant(level) {
  if (level >= CLIPPING_LEVEL) return "error";
  if (level > QUIET_LEVEL) return "success";
  return "neutral";
}

export function MicTest({ devices, refreshDevices, t }) {
  const [selected, setSelected] = useState("");
  const [statusKey, setStatusKey] = useState("waiting");
  const [level, setLevel] = useState(0);
  const [recording, setRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [playbackUrl, setPlaybackUrl] = useState("");
  const streamRef = useRef(null);
  const rafRef = useRef(0);
  const audioContextRef = useRef(null);
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);
  const timersRef = useRef({ tick: 0, stop: 0 });
  const playbackUrlRef = useRef("");
  // Bumped on every start and on unmount, so a permission prompt answered late cannot revive the mic.
  const requestRef = useRef(0);

  const clearTimers = () => {
    clearInterval(timersRef.current.tick);
    clearTimeout(timersRef.current.stop);
  };

  const stopStream = () => {
    cancelAnimationFrame(rafRef.current);
    clearTimers();
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
    audioContextRef.current?.close();
    audioContextRef.current = null;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setLevel(0);
  };

  const start = async (deviceId = selected) => {
    const request = ++requestRef.current;
    stopStream();
    setStatusKey("requesting");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: deviceId ? { deviceId: { exact: deviceId } } : true,
      });
      const isStale = () => request !== requestRef.current;
      if (isStale()) {
        stream.getTracks().forEach((track) => track.stop());
        return null;
      }
      streamRef.current = stream;
      await refreshDevices();
      if (isStale()) return null; // The newer request (or unmount) already stopped this stream.
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      const context = new AudioContextClass();
      audioContextRef.current = context;
      const analyser = context.createAnalyser();
      analyser.fftSize = 512;
      context.createMediaStreamSource(stream).connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);

      const tick = () => {
        analyser.getByteTimeDomainData(data);
        const rms = Math.sqrt(data.reduce((sum, sample) => sum + ((sample - 128) / 128) ** 2, 0) / data.length);
        setLevel(Math.min(100, Math.round(rms * LEVEL_GAIN)));
        rafRef.current = requestAnimationFrame(tick);
      };
      tick();
      setStatusKey("live");
      return stream;
    } catch (error) {
      if (request === requestRef.current) setStatusKey(accessStatusFromError(error));
      return null;
    }
  };

  const replacePlayback = (url) => {
    if (playbackUrlRef.current) URL.revokeObjectURL(playbackUrlRef.current);
    playbackUrlRef.current = url;
    setPlaybackUrl(url);
  };

  const startRecording = async () => {
    const stream = streamRef.current || (await start());
    if (!stream || !window.MediaRecorder) return;

    replacePlayback("");
    chunksRef.current = [];
    setRecordSeconds(0);
    setRecording(true);

    let recorder;
    try {
      recorder = new MediaRecorder(stream);
    } catch {
      setRecording(false);
      return;
    }
    recorderRef.current = recorder;
    recorder.ondataavailable = (event) => {
      if (event.data.size) chunksRef.current.push(event.data);
    };
    recorder.onstop = () => {
      clearTimers();
      const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
      replacePlayback(URL.createObjectURL(blob));
      setRecording(false);
    };
    recorder.start();
    timersRef.current.tick = setInterval(() => setRecordSeconds((seconds) => seconds + 1), 1000);
    timersRef.current.stop = setTimeout(() => {
      if (recorder.state === "recording") recorder.stop();
    }, RECORD_LIMIT_MS);
  };

  const stopRecording = () => {
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
  };

  useEffect(() => {
    start();
    return () => {
      requestRef.current += 1;
      // Don't let a recording that stops during unmount create a playback URL nobody will release.
      if (recorderRef.current) recorderRef.current.onstop = null;
      stopStream();
      if (playbackUrlRef.current) URL.revokeObjectURL(playbackUrlRef.current);
    };
    // Start once on mount; device changes go through the selector handler.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const options = deviceOptions(devices, t("mic.inputDevice"));
  const value = selected || options[0]?.value || "";
  const canRecord = statusKey === "live" || recording;

  return (
    <TestPage
      icon={Mic}
      title={testHeading(t, "mic")}
      description={t("tests.mic.does")}
      instructions={t("tests.mic.instructions")}
      howToLabel={t("app.howTo")}
      status={{ label: t(`status.${statusKey}`), tone: STATUS_TONE[statusKey] }}
    >
      <AccessBanner statusKey={statusKey} onRetry={() => start()} permission="microphone" t={t} />

      <Card padding={6}>
        <VStack gap={6}>
          <HStack gap={3} vAlign="end" wrap="wrap">
            <StackItem size="fill">
              <Selector
                label={t("mic.inputDevice")}
                options={options}
                value={value || undefined}
                placeholder={t("common.noDevices")}
                isDisabled={options.length === 0}
                width="100%"
                onChange={(id) => {
                  setSelected(id);
                  start(id);
                }}
              />
            </StackItem>
            {statusKey !== "denied" && (
              <Button label={t("common.retry")} icon={<Icon icon={RefreshCw} />} onClick={() => start()} />
            )}
          </HStack>
          <VStack gap={2}>
            <ProgressBar label={t("mic.inputLevel")} value={level} hasValueLabel variant={levelVariant(level)} />
            <Text type="supporting" color="secondary">{t("mic.levelHint")}</Text>
          </VStack>
        </VStack>
      </Card>

      <Card padding={6}>
        <VStack gap={4}>
          <HStack gap={4} hAlign="between" vAlign="center" wrap="wrap">
            <VStack gap={1}>
              <Heading level={2}>{t("mic.playback")}</Heading>
              <Text type="supporting" color="secondary">{t("mic.playbackHint")}</Text>
            </VStack>
            <Button
              variant={recording ? "destructive" : "primary"}
              label={recording ? t("mic.stopRecording") : t("mic.record")}
              icon={<Icon icon={recording ? Square : Mic} />}
              isDisabled={!canRecord}
              onClick={recording ? stopRecording : startRecording}
            />
          </HStack>
          {recording && (
            <HStack gap={4} vAlign="center">
              <Text weight="semibold" color="accent" hasTabularNumbers>
                {t("mic.recording", { seconds: recordSeconds })}
              </Text>
              <StackItem size="fill">
                <span className="waveform" aria-hidden="true">
                  {Array.from({ length: WAVE_BARS }, (_, index) => (
                    <i key={index} style={{ "--bar": `${8 + level * (0.25 + (index % 7) / 16)}%` }} />
                  ))}
                </span>
              </StackItem>
            </HStack>
          )}
          {playbackUrl && <audio className="playback-audio" controls src={playbackUrl} />}
        </VStack>
      </Card>
    </TestPage>
  );
}
