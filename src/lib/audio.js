export const MUSIC_TRACKS = [
  {
    id: "balance",
    title: "Balance",
    artist: "Spirto",
    album: "FalstaFF",
    src: "/audio/midnight-balance.mp3",
    cover: "/audio/midnight-balance-cover.jpg",
    fallbackDuration: 233,
    description: "How balanced headphones are can be judged by compositions with a wide range of sounds.",
    detail: "Double bass, vocals, violin and other instruments together are a good all-round check.",
  },
  {
    id: "bass-balance",
    title: "Bass Balance",
    artist: "Sub Bass Calibration",
    album: "Sub bass calibration",
    src: "/audio/sub-bass-calibration.mp3",
    cover: "/audio/sub-bass-cover-real.jpg",
    description: "Checks whether controlled sub bass stays deep without overpowering the rest of the mix.",
    detail: "An upright bass layer helps reveal boominess, uneven low-end response, or weak bass extension.",
  },
  {
    id: "vocal-clarity",
    title: "Vocal Clarity",
    artist: "Not available",
    album: "Male + female vocals",
    src: "",
    cover: "",
    description: "Uses male and female vocal ranges to check presence, warmth, and intelligibility.",
    detail: "Good headphones should keep voices clear without sounding nasal, recessed, or sharp.",
  },
  {
    id: "instrument-separation",
    title: "Instrument Separation",
    artist: "Instrument Separation Test",
    album: "Layer separation",
    src: "/audio/instrument-separation-test.mp3",
    cover: "/audio/instrument-separation-cover-real.jpg",
    description: "Layered strings, piano, and percussion help test how well instruments remain distinct.",
    detail: "The goal is to hear each layer without the mix collapsing into a crowded blur.",
  },
  {
    id: "soundstage",
    title: "Soundstage",
    artist: "Binaural Wheatglass",
    album: "Binaural spatial imaging",
    src: "/audio/binaural-wheatglass.mp3",
    cover: "/audio/binaural-wheatglass-cover-real.jpg",
    description: "Tests width, depth, and the sense of space around sounds.",
    detail: "Spatial imaging should feel open and placed around you rather than stuck in the center.",
  },
];

const SAMPLE_RATE = 44100;
const CHANNELS = 2;
const BYTES_PER_SAMPLE = 2;
const DURATION_SECONDS = { leftRight: 1.1, stereo: 3.6 };

function writeString(view, offset, text) {
  for (let index = 0; index < text.length; index += 1) {
    view.setUint8(offset + index, text.charCodeAt(index));
  }
}

function writeWavHeader(view, dataSize) {
  writeString(view, 0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeString(view, 8, "WAVE");
  writeString(view, 12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, CHANNELS, true);
  view.setUint32(24, SAMPLE_RATE, true);
  view.setUint32(28, SAMPLE_RATE * CHANNELS * BYTES_PER_SAMPLE, true);
  view.setUint16(32, CHANNELS * BYTES_PER_SAMPLE, true);
  view.setUint16(34, 16, true);
  writeString(view, 36, "data");
  view.setUint32(40, dataSize, true);
}

/** Tone and per-channel gain at a moment in time for each test mode. */
function sampleAt(time, channel) {
  if (channel === "left") {
    const pulse = Math.sin(time * Math.PI * 5) > -0.25 ? 1 : 0.15;
    return { tone: Math.sin(2 * Math.PI * 330 * time) * pulse, left: 0.95, right: 0 };
  }
  if (channel === "right") {
    const pulse = Math.sin(time * Math.PI * 8) > 0.2 ? 1 : 0.12;
    return { tone: Math.sin(2 * Math.PI * 660 * time) * pulse, left: 0, right: 0.95 };
  }
  // Stereo sweep: pan smoothly left -> right -> left once every 1.8 seconds.
  const pan = (Math.sin((time / 1.8) * Math.PI * 2 - Math.PI / 2) + 1) / 2;
  return {
    tone: Math.sin(2 * Math.PI * 520 * time),
    left: Math.cos((pan * Math.PI) / 2),
    right: Math.sin((pan * Math.PI) / 2),
  };
}

/**
 * Builds a short stereo WAV in memory and returns an object URL for it.
 * @param {{ channel: "left" | "right" | "both", mode: "leftRight" | "stereo" }} options
 * @returns {string}
 */
export function createToneUrl({ channel, mode }) {
  const samples = Math.floor(SAMPLE_RATE * DURATION_SECONDS[mode]);
  const dataSize = samples * CHANNELS * BYTES_PER_SAMPLE;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);
  writeWavHeader(view, dataSize);

  let offset = 44;
  for (let index = 0; index < samples; index += 1) {
    const time = index / SAMPLE_RATE;
    const envelope = Math.min(1, index / 1200, (samples - index) / 2400);
    const { tone, left, right } = sampleAt(time, channel);
    const scale = envelope * 0.46;
    view.setInt16(offset, Math.max(-1, Math.min(1, tone * left * scale)) * 32767, true);
    view.setInt16(offset + 2, Math.max(-1, Math.min(1, tone * right * scale)) * 32767, true);
    offset += 4;
  }

  return URL.createObjectURL(new Blob([buffer], { type: "audio/wav" }));
}

export function formatTime(seconds) {
  const safe = Number.isFinite(seconds) ? Math.max(0, seconds) : 0;
  const minutes = Math.floor(safe / 60);
  const remaining = Math.floor(safe % 60).toString().padStart(2, "0");
  return `${minutes}:${remaining}`;
}
