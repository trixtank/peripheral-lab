import { useEffect, useRef, useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Icon } from "@astryxdesign/core/Icon";
import { IconButton } from "@astryxdesign/core/IconButton";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { Selector } from "@astryxdesign/core/Selector";
import { Slider } from "@astryxdesign/core/Slider";
import { HStack, StackItem, VStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { Headphones, Music, Pause, Play, Square } from "lucide-react";
import { TestPage } from "../components/TestPage.jsx";
import { testHeading } from "../i18n.js";
import { MUSIC_TRACKS, createToneUrl, formatTime } from "../lib/audio.js";
import { deviceOptions } from "../lib/media.js";

async function routeToOutput(audio, deviceId) {
  if (!deviceId || !audio?.setSinkId) return;
  try {
    await audio.setSinkId(deviceId);
  } catch {
    // The browser refused this output; playback continues on the default device.
  }
}

function SoundWaves({ side, isActive }) {
  const flip = side === "right" ? "scale(-1 1)" : undefined;
  return (
    <g className={isActive ? "sound-waves is-active" : "sound-waves"} transform={flip}>
      <path d="M-14 -22 Q-26 0 -14 22" />
      <path d="M-30 -36 Q-48 0 -30 36" />
      <path d="M-46 -50 Q-70 0 -46 50" />
    </g>
  );
}

/** Headphones whose left or right ear cup lights up, with sound waves, while that channel plays. */
function HeadphonesArt({ playing, label }) {
  const cup = (side) => (playing === side ? "hp-cup is-active" : "hp-cup");
  return (
    <svg className="audio-art" viewBox="0 0 440 300" role="img" aria-label={label}>
      <path className="hp-band" d="M108 196 V150 C108 82 156 36 220 36 C284 36 332 82 332 150 V196" />
      <path className="hp-band-inner" d="M124 170 V150 C124 94 166 54 220 54 C274 54 316 94 316 150 V170" />
      <g transform="translate(78 220)">
        <SoundWaves side="left" isActive={playing === "left"} />
      </g>
      <g transform="translate(362 220)">
        <SoundWaves side="right" isActive={playing === "right"} />
      </g>
      <rect className={cup("left")} x="78" y="164" width="68" height="112" rx="30" />
      <rect className="hp-cushion" x="132" y="176" width="22" height="88" rx="11" />
      <text className="hp-letter" x="108" y="231">L</text>
      <rect className={cup("right")} x="294" y="164" width="68" height="112" rx="30" />
      <rect className="hp-cushion" x="286" y="176" width="22" height="88" rx="11" />
      <text className="hp-letter" x="330" y="231">R</text>
    </svg>
  );
}

function SpeakerBox({ x, side, isPlaying }) {
  return (
    <g className={isPlaying ? `spk spk-${side} is-playing` : `spk spk-${side}`}>
      <rect className="spk-body" x={x} y="48" width="104" height="176" rx="14" />
      <circle className="spk-tweeter" cx={x + 52} cy="92" r="16" />
      <circle className="spk-woofer" cx={x + 52} cy="164" r="36" />
      <circle className="spk-dust" cx={x + 52} cy="164" r="12" />
      <text className="spk-letter" x={x + 52} y="254">{side === "left" ? "L" : "R"}</text>
    </g>
  );
}

function StereoSweep({ isPlaying, onToggle, t }) {
  return (
    <VStack gap={5} hAlign="center">
      <svg className="audio-art" viewBox="0 0 440 270" role="img" aria-label={t("audio.speakers")}>
        <SpeakerBox x={20} side="left" isPlaying={isPlaying} />
        <SpeakerBox x={316} side="right" isPlaying={isPlaying} />
        <line className="sweep-line" x1="148" y1="136" x2="292" y2="136" />
        <circle className={isPlaying ? "sweep-dot is-playing" : "sweep-dot"} cx="148" cy="136" r="12" />
      </svg>
      <Button
        variant="primary"
        label={isPlaying ? t("audio.stop") : t("audio.playStereo")}
        icon={<Icon icon={isPlaying ? Square : Play} />}
        onClick={onToggle}
      />
      <Text type="supporting" color="secondary" justify="center">{t("audio.stereoHint")}</Text>
    </VStack>
  );
}

function MusicPlayer({ track, isPlaying, elapsed, duration, onToggle, onSeek, onSelectTrack, t }) {
  const localized = t(`audio.tracks.${track.id}`);
  const copy = typeof localized === "object" ? localized : {};
  const canPlay = Boolean(track.src);
  const options = MUSIC_TRACKS.map((item) => {
    const itemCopy = t(`audio.tracks.${item.id}`);
    return {
      value: item.id,
      label: (typeof itemCopy === "object" && itemCopy.title) || item.title,
      description: item.src ? item.artist : t("audio.unavailableTrack"),
      disabled: !item.src,
    };
  });

  return (
    <VStack gap={5}>
      <Selector label={t("audio.track")} options={options} value={track.id} onChange={onSelectTrack} width="100%" />
      <HStack gap={5} vAlign="start" wrap="wrap">
        <span className="album-art">
          {track.cover ? <img alt="" src={track.cover} width="144" height="144" /> : <Icon icon={Music} size="lg" />}
        </span>
        <StackItem size="fill">
          <VStack gap={2}>
            <Heading level={3}>{copy.title || track.title}</Heading>
            <Text color="secondary">{`${track.artist} · ${track.album}`}</Text>
            <Text as="p" display="block" textWrap="pretty">{copy.description || track.description}</Text>
            <Text as="p" display="block" type="supporting" color="secondary" textWrap="pretty">
              {copy.detail || track.detail}
            </Text>
          </VStack>
        </StackItem>
      </HStack>
      <HStack gap={4} vAlign="center">
        <IconButton
          variant="primary"
          size="lg"
          label={isPlaying ? t("audio.pauseMusic") : t("audio.playMusic")}
          icon={<Icon icon={isPlaying ? Pause : Play} />}
          isDisabled={!canPlay}
          onClick={onToggle}
        />
        <StackItem size="fill">
          <Slider
            label={t("audio.position")}
            isLabelHidden
            min={0}
            max={Math.max(1, Math.round(duration))}
            value={Math.min(Math.round(elapsed), Math.max(1, Math.round(duration)))}
            onChange={onSeek}
            formatValue={formatTime}
            isDisabled={!canPlay}
            width="100%"
          />
        </StackItem>
        <Text type="supporting" color="secondary" hasTabularNumbers>
          {`${formatTime(elapsed)} / ${formatTime(duration)}`}
        </Text>
      </HStack>
    </VStack>
  );
}

export function AudioTest({ devices, t }) {
  const [outputId, setOutputId] = useState("");
  const [mode, setMode] = useState("leftRight");
  const [playing, setPlaying] = useState("");
  const [trackId, setTrackId] = useState(MUSIC_TRACKS[0].id);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(MUSIC_TRACKS[0].fallbackDuration || 0);
  const audioRef = useRef(null);
  const toneUrlRef = useRef("");
  const sequenceRef = useRef(0);
  const latestTrackRef = useRef(MUSIC_TRACKS[0].id);
  const track = MUSIC_TRACKS.find((item) => item.id === trackId) || MUSIC_TRACKS[0];

  const releaseTone = () => {
    if (toneUrlRef.current) URL.revokeObjectURL(toneUrlRef.current);
    toneUrlRef.current = "";
  };

  const stopAll = () => {
    sequenceRef.current += 1;
    audioRef.current?.pause();
    audioRef.current = null;
    releaseTone();
    setPlaying("");
  };

  const playTone = async (channel, toneMode, key) => {
    stopAll();
    const sequence = sequenceRef.current;
    const url = createToneUrl({ channel, mode: toneMode });
    const audio = new Audio(url);
    toneUrlRef.current = url;
    audioRef.current = audio;
    await routeToOutput(audio, outputId);
    // Stop (or another tone) was pressed while the output was switching: don't start this one.
    if (sequenceRef.current !== sequence) return false;
    setPlaying(key);
    try {
      await new Promise((resolve, reject) => {
        audio.onended = resolve;
        audio.onerror = reject;
        audio.play().catch(reject);
      });
    } catch {
      // Playback was blocked or interrupted; fall through to cleanup.
    }
    if (sequenceRef.current === sequence) stopAll();
    return sequenceRef.current === sequence + 1;
  };

  const toggleChannel = (side) => (playing === side ? stopAll() : playTone(side, "leftRight", side));

  const playBoth = async () => {
    const finishedLeft = await playTone("left", "leftRight", "left");
    if (finishedLeft) await playTone("right", "leftRight", "right");
  };

  const toggleStereo = () => (playing === "stereo" ? stopAll() : playTone("both", "stereo", "stereo"));

  const toggleMusic = async () => {
    if (!track.src) return;
    const current = audioRef.current;
    if (playing === "music" && current) {
      current.pause();
      setPlaying("paused");
      return;
    }
    if (playing === "paused" && current) {
      try {
        await current.play();
        setPlaying("music");
      } catch {
        stopAll();
      }
      return;
    }
    stopAll();
    const sequence = sequenceRef.current;
    const audio = new Audio(track.src);
    audioRef.current = audio;
    await routeToOutput(audio, outputId);
    // A second click or a track change happened while the output was switching.
    if (sequenceRef.current !== sequence) return;
    audio.onloadedmetadata = () => setDuration(audio.duration || track.fallbackDuration || 0);
    audio.ontimeupdate = () => setElapsed(audio.currentTime || 0);
    audio.onended = () => {
      setElapsed(0);
      stopAll();
    };
    setElapsed(0);
    setPlaying("music");
    try {
      await audio.play();
    } catch {
      stopAll();
    }
  };

  const seek = (seconds) => {
    setElapsed(seconds);
    if (audioRef.current && (playing === "music" || playing === "paused")) {
      audioRef.current.currentTime = seconds;
    }
  };

  const selectTrack = (id) => {
    stopAll();
    const next = MUSIC_TRACKS.find((item) => item.id === id) || MUSIC_TRACKS[0];
    setTrackId(next.id);
    setElapsed(0);
    setDuration(next.fallbackDuration || 0);
    latestTrackRef.current = next.id;
    if (next.src) {
      const probe = new Audio();
      probe.preload = "metadata";
      // Ignore a slow probe for a track the user has already switched away from.
      probe.onloadedmetadata = () => {
        if (latestTrackRef.current === next.id) setDuration(probe.duration || next.fallbackDuration || 0);
      };
      probe.src = next.src;
    }
  };

  const changeMode = (nextMode) => {
    stopAll();
    setMode(nextMode);
  };

  const changeOutput = (id) => {
    setOutputId(id);
    routeToOutput(audioRef.current, id);
  };

  useEffect(() => stopAll, []);

  const options = deviceOptions(devices, t("audio.outputDevice"));
  const isPlaying = playing !== "" && playing !== "paused";

  return (
    <TestPage
      icon={Headphones}
      title={testHeading(t, "audio")}
      description={t("tests.audio.does")}
      instructions={t("tests.audio.instructions")}
      howToLabel={t("app.howTo")}
      status={{ label: t(isPlaying ? "status.playing" : "status.ready"), tone: isPlaying ? "working" : "neutral" }}
    >
      <Card padding={6}>
        <VStack gap={6}>
          <Selector
            label={t("audio.outputDevice")}
            description={t("audio.outputHint")}
            options={options}
            value={outputId || options[0]?.value || undefined}
            placeholder={t("audio.emptyOutput")}
            isDisabled={options.length === 0}
            width="100%"
            onChange={changeOutput}
          />
          <SegmentedControl label={t("audio.mode")} value={mode} onChange={changeMode} layout="fill">
            <SegmentedControlItem value="leftRight" label={t("audio.leftRight")} />
            <SegmentedControlItem value="stereo" label={t("audio.stereo")} />
            <SegmentedControlItem value="music" label={t("audio.music")} />
          </SegmentedControl>

          {mode === "leftRight" && (
            <VStack gap={5} hAlign="center">
              <HeadphonesArt playing={playing} label={t("audio.headphones")} />
              <HStack gap={2} hAlign="center" wrap="wrap">
                <Button
                  variant={playing === "left" ? "primary" : "secondary"}
                  label={playing === "left" ? t("audio.stop") : t("audio.playLeft")}
                  icon={<Icon icon={playing === "left" ? Square : Play} />}
                  onClick={() => toggleChannel("left")}
                />
                <Button variant="ghost" label={t("audio.playBoth")} onClick={playBoth} />
                <Button
                  variant={playing === "right" ? "primary" : "secondary"}
                  label={playing === "right" ? t("audio.stop") : t("audio.playRight")}
                  icon={<Icon icon={playing === "right" ? Square : Play} />}
                  onClick={() => toggleChannel("right")}
                />
              </HStack>
              <Text type="supporting" color="secondary" justify="center">{t("audio.channelHint")}</Text>
            </VStack>
          )}
          {mode === "stereo" && <StereoSweep isPlaying={playing === "stereo"} onToggle={toggleStereo} t={t} />}
          {mode === "music" && (
            <MusicPlayer
              track={track}
              isPlaying={playing === "music"}
              elapsed={elapsed}
              duration={duration}
              onToggle={toggleMusic}
              onSeek={seek}
              onSelectTrack={selectTrack}
              t={t}
            />
          )}
        </VStack>
      </Card>
    </TestPage>
  );
}
