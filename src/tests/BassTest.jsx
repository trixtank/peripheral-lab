import { useEffect, useRef, useState } from "react";
import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { Icon } from "@astryxdesign/core/Icon";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { Slider } from "@astryxdesign/core/Slider";
import { HStack, StackItem, VStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { Activity, Play, Square } from "lucide-react";
import { TestPage, testPageProps } from "../components/TestPage.jsx";
import {
  BASS_BANDS,
  BASS_MAX_HZ,
  BASS_MIN_HZ,
  BASS_PRESETS,
  SWEEP_SECONDS,
  bassBand,
  hzToPosition,
  positionToHz,
  sweepHz,
  volumeToGain,
} from "../lib/bass.js";

const SLIDER_STEPS = 1000;
const SLIDER_MARKS = [20, 50, 100, 200];
const RAMP_SECONDS = 0.03; // Fades the tone in and out so it starts and stops without a click.
const DEFAULT_HZ = 60;
const DEFAULT_VOLUME = 40;
const TIPS = ["lowVolume", "vibration", "sweep", "laptop"];
const STEPS = ["volume", "presets", "slider", "sweep"];
const TROUBLESHOOTING = ["noSound", "cutsOut", "rattle", "uneven"];

/** Plays a sine tone or an exponential sweep through Web Audio. */
function useToneGenerator(volume) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [sweepSeconds, setSweepSeconds] = useState(null);
  const contextRef = useRef(null);
  const oscillatorRef = useRef(null);
  const gainRef = useRef(null);
  const sweepRef = useRef({ frame: 0, timer: 0, isActive: false });
  const volumeRef = useRef(volume);

  const getContext = () => {
    if (!contextRef.current) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      contextRef.current = new AudioContextClass();
    }
    contextRef.current.resume();
    return contextRef.current;
  };

  const silence = () => {
    cancelAnimationFrame(sweepRef.current.frame);
    clearTimeout(sweepRef.current.timer);
    sweepRef.current = { frame: 0, timer: 0, isActive: false };
    const context = contextRef.current;
    if (oscillatorRef.current && context) {
      const now = context.currentTime;
      gainRef.current.gain.cancelScheduledValues(now);
      gainRef.current.gain.setTargetAtTime(0, now, RAMP_SECONDS / 3);
      oscillatorRef.current.stop(now + RAMP_SECONDS * 3);
    }
    oscillatorRef.current = null;
    gainRef.current = null;
  };

  const startOscillator = (hz) => {
    const context = getContext();
    const oscillator = context.createOscillator();
    oscillator.type = "sine";
    oscillator.frequency.value = hz;
    const gain = context.createGain();
    gain.gain.value = 0;
    oscillator.connect(gain).connect(context.destination);
    oscillator.start();
    gain.gain.setTargetAtTime(volumeToGain(volumeRef.current), context.currentTime, RAMP_SECONDS);
    oscillatorRef.current = oscillator;
    gainRef.current = gain;
    return { context, oscillator };
  };

  const stop = () => {
    silence();
    setIsPlaying(false);
    setSweepSeconds(null);
  };

  /** Glides a playing steady tone to a new pitch; does nothing during a sweep or when silent. */
  const setHz = (hz) => {
    const context = contextRef.current;
    if (!oscillatorRef.current || !context || sweepRef.current.isActive) return;
    oscillatorRef.current.frequency.setTargetAtTime(hz, context.currentTime, 0.015);
  };

  const play = (hz) => {
    if (sweepRef.current.isActive) silence();
    if (oscillatorRef.current) setHz(hz);
    else startOscillator(hz);
    setIsPlaying(true);
    setSweepSeconds(null);
  };

  const sweep = (seconds, onHz) => {
    silence();
    const { context, oscillator } = startOscillator(BASS_MIN_HZ);
    const startedAt = context.currentTime;
    oscillator.frequency.setValueAtTime(BASS_MIN_HZ, startedAt);
    oscillator.frequency.exponentialRampToValueAtTime(BASS_MAX_HZ, startedAt + seconds);
    const tick = () => {
      onHz(sweepHz(context.currentTime - startedAt, seconds));
      sweepRef.current.frame = requestAnimationFrame(tick);
    };
    sweepRef.current = {
      isActive: true,
      frame: requestAnimationFrame(tick),
      // A timer, not the frame loop, ends the sweep, so it still stops in a background tab.
      timer: setTimeout(() => {
        onHz(BASS_MAX_HZ);
        stop();
      }, seconds * 1000),
    };
    setIsPlaying(true);
    setSweepSeconds(seconds);
  };

  useEffect(() => {
    volumeRef.current = volume;
    const context = contextRef.current;
    if (gainRef.current && context) gainRef.current.gain.setTargetAtTime(volumeToGain(volume), context.currentTime, RAMP_SECONDS);
  }, [volume]);

  useEffect(
    () => () => {
      silence();
      contextRef.current?.close();
    },
    // Cleanup only reads refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  return { isPlaying, isSweeping: sweepSeconds !== null, play, stop, setHz, sweep };
}

function FrequencyDial({ hz, tone, isPlaying }) {
  return (
    <VStack hAlign="center" className={`bass-dial is-${tone}${isPlaying ? " is-playing" : ""}`}>
      <Text type="display-1" hasTabularNumbers>{hz}</Text>
      <Text type="label" color="secondary">Hz</Text>
    </VStack>
  );
}

function SideCards({ volume, onVolumeChange, t }) {
  return (
    <VStack gap={4}>
      <Card padding={5}>
        <Slider
          label={t("bass.volume")}
          min={0}
          max={100}
          value={volume}
          onChange={onVolumeChange}
          formatValue={(value) => `${value}%`}
          valueDisplay="text"
        />
      </Card>
      <Card padding={5}>
        <VStack gap={3}>
          <Heading level={2}>{t("decibel.tips")}</Heading>
          <VStack gap={2} as="ul" className="plain-list">
            {TIPS.map((tip) => (
              <HStack key={tip} as="li" className="list-tip">
                <Text type="supporting" color="secondary" textWrap="pretty">{t(`bass.tips.${tip}`)}</Text>
              </HStack>
            ))}
          </VStack>
        </VStack>
      </Card>
      <Banner status="info" title={t("bass.subTitle")} description={t("bass.subBody")} collapsible={false} />
    </VStack>
  );
}

function GuideCard({ title, children }) {
  return (
    <Card padding={5}>
      <VStack gap={3}>
        <Heading level={3}>{title}</Heading>
        {children}
      </VStack>
    </Card>
  );
}

function GuideList({ prefix, items, isNumbered = false, t }) {
  return (
    <VStack gap={2} as={isNumbered ? "ol" : "ul"} className={isNumbered ? "plain-list is-numbered" : "plain-list"}>
      {items.map((item) => (
        <HStack key={item} as="li" className={isNumbered ? "list-step" : "list-tip"}>
          <Text type="supporting" color="secondary" textWrap="pretty">{t(`${prefix}.${item}`)}</Text>
        </HStack>
      ))}
    </VStack>
  );
}

/** Explains the test below the tool; also gives search engines real content. */
function BassGuide({ t }) {
  return (
    <VStack gap={4}>
      <Heading level={2}>{t("bass.guide.title")}</Heading>
      <Grid columns={{ minWidth: 300, max: 2 }} gap={4}>
        <GuideCard title={t("bass.guide.whatTitle")}>
          <Text type="supporting" color="secondary" as="p" display="block" textWrap="pretty">{t("bass.guide.what")}</Text>
        </GuideCard>
        <GuideCard title={t("bass.guide.rangesTitle")}>
          <VStack gap={2} as="ul" className="plain-list">
            {BASS_BANDS.map((band) => (
              <HStack key={band.key} as="li" gap={2} vAlign="start">
                <span className={`tone-dot is-${band.tone}`} aria-hidden="true" />
                <Text type="supporting" color="secondary" textWrap="pretty">
                  <Text weight="semibold" color="primary">{`${t(`bass.bands.${band.key}`)} (${band.min}–${band.max} Hz): `}</Text>
                  {t(`bass.guide.ranges.${band.key}`)}
                </Text>
              </HStack>
            ))}
          </VStack>
        </GuideCard>
        <GuideCard title={t("bass.guide.howTitle")}>
          <GuideList prefix="bass.guide.steps" items={STEPS} isNumbered t={t} />
        </GuideCard>
        <GuideCard title={t("bass.guide.troubleTitle")}>
          <GuideList prefix="bass.guide.trouble" items={TROUBLESHOOTING} t={t} />
        </GuideCard>
      </Grid>
      <Banner status="warning" title={t("bass.guide.safetyTitle")} description={t("bass.guide.safety")} collapsible={false} />
    </VStack>
  );
}

export function BassTest({ t }) {
  const [frequency, setFrequency] = useState(DEFAULT_HZ);
  const [volume, setVolume] = useState(DEFAULT_VOLUME);
  const [sweepSpeed, setSweepSpeed] = useState(String(SWEEP_SECONDS[1]));
  const tone = useToneGenerator(volume);
  const band = bassBand(frequency);

  let status = { label: t("status.ready"), tone: "neutral" };
  if (tone.isSweeping) status = { label: t("bass.sweeping"), tone: "working" };
  else if (tone.isPlaying) status = { label: t("status.playing"), tone: "ok" };

  const choosePreset = (hz) => {
    setFrequency(hz);
    tone.play(hz);
  };
  const slide = (position) => {
    const hz = Math.round(positionToHz(position / SLIDER_STEPS));
    setFrequency(hz);
    if (tone.isSweeping) tone.stop();
    else tone.setHz(hz);
  };
  const togglePlay = () => (tone.isPlaying && !tone.isSweeping ? tone.stop() : tone.play(frequency));
  const toggleSweep = () =>
    tone.isSweeping ? tone.stop() : tone.sweep(Number(sweepSpeed), (hz) => setFrequency(Math.round(hz)));
  const isSteadyTone = tone.isPlaying && !tone.isSweeping;

  return (
    <TestPage {...testPageProps("bass-test", t)} status={status}>
      <HStack gap={6} vAlign="start" wrap="wrap">
        <StackItem className="split-main">
          <Card padding={6}>
            <VStack gap={6}>
              <VStack gap={3} hAlign="center">
                <FrequencyDial hz={frequency} tone={band.tone} isPlaying={tone.isPlaying} />
                <span className={`tone-pill is-${band.tone}`}>{t(`bass.bands.${band.key}`)}</span>
              </VStack>
              <Slider
                label={t("bass.frequency")}
                min={0}
                max={SLIDER_STEPS}
                value={Math.round(hzToPosition(frequency) * SLIDER_STEPS)}
                onChange={slide}
                formatValue={(position) => `${Math.round(positionToHz(position / SLIDER_STEPS))} Hz`}
                marks={SLIDER_MARKS.map((hz) => ({ value: Math.round(hzToPosition(hz) * SLIDER_STEPS), label: `${hz}` }))}
              />
              <VStack gap={2}>
                <Text type="label" color="secondary">{t("bass.presets")}</Text>
                <HStack gap={2} wrap="wrap">
                  {BASS_PRESETS.map((hz) => (
                    <Button
                      key={hz}
                      size="sm"
                      variant={isSteadyTone && frequency === hz ? "primary" : "secondary"}
                      label={`${hz} Hz`}
                      onClick={() => choosePreset(hz)}
                    />
                  ))}
                </HStack>
              </VStack>
              <HStack gap={3} vAlign="center" hAlign="center" wrap="wrap">
                <Button
                  variant={isSteadyTone ? "destructive" : "primary"}
                  size="lg"
                  label={isSteadyTone ? t("audio.stop") : t("bass.play")}
                  icon={<Icon icon={isSteadyTone ? Square : Play} />}
                  onClick={togglePlay}
                />
                <Button
                  size="lg"
                  variant={tone.isSweeping ? "destructive" : "secondary"}
                  label={tone.isSweeping ? t("bass.stopSweep") : t("bass.sweep")}
                  icon={<Icon icon={tone.isSweeping ? Square : Activity} />}
                  onClick={toggleSweep}
                />
                <SegmentedControl label={t("bass.sweepSpeed")} value={sweepSpeed} onChange={setSweepSpeed} size="sm">
                  {SWEEP_SECONDS.map((seconds) => (
                    <SegmentedControlItem key={seconds} value={String(seconds)} label={`${seconds}s`} />
                  ))}
                </SegmentedControl>
              </HStack>
            </VStack>
          </Card>
        </StackItem>
        <StackItem className="split-side">
          <SideCards volume={volume} onVolumeChange={setVolume} t={t} />
        </StackItem>
      </HStack>
      <BassGuide t={t} />
    </TestPage>
  );
}
