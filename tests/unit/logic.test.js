import { resolveObjectURL } from "node:buffer";
import { describe, expect, it } from "vitest";
import { createToneUrl, formatTime, MUSIC_TRACKS } from "../../src/lib/audio.js";
import {
  dpiFromCounts,
  driftLevel,
  gamepadSignature,
  hzFromInterval,
  isScrollSkip,
  isTooFast,
  medianInterval,
  nearestDisplayHz,
  nearestPollingRate,
  stickDriftLevel,
  stickMagnitude,
  uniqueGamepads,
} from "../../src/lib/detectors.js";
import { accessStatusFromError, deviceOptions, uniqueDevices } from "../../src/lib/media.js";

describe("isTooFast (double-click faults and key chatter)", () => {
  it("flags a repeat faster than the threshold", () => {
    expect(isTooFast(12, 80)).toBe(true);
    expect(isTooFast(0, 80)).toBe(true);
  });

  it("accepts a repeat at or slower than the threshold", () => {
    expect(isTooFast(80, 80)).toBe(false);
    expect(isTooFast(250, 80)).toBe(false);
  });

  it("ignores the first press, which has no previous press to compare", () => {
    expect(isTooFast(null, 80)).toBe(false);
    expect(isTooFast(undefined, 80)).toBe(false);
  });

  it("ignores negative gaps from out-of-order timestamps", () => {
    expect(isTooFast(-5, 80)).toBe(false);
  });
});

describe("isScrollSkip", () => {
  const steady = [
    { direction: "down", time: 1000 },
    { direction: "down", time: 960 },
  ];

  it("flags a quick reversal during steady scrolling", () => {
    expect(isScrollSkip("up", 1040, steady)).toBe(true);
  });

  it("does not flag continuing in the same direction", () => {
    expect(isScrollSkip("down", 1040, steady)).toBe(false);
  });

  it("does not flag a deliberate, slower change of direction", () => {
    expect(isScrollSkip("up", 1400, steady)).toBe(false);
  });

  it("does not flag when the previous steps were already mixed", () => {
    const mixed = [
      { direction: "up", time: 1000 },
      { direction: "down", time: 960 },
    ];
    expect(isScrollSkip("down", 1040, mixed)).toBe(false);
  });

  it("needs two earlier steps before it can judge", () => {
    expect(isScrollSkip("up", 10, [])).toBe(false);
    expect(isScrollSkip("up", 10, [{ direction: "down", time: 0 }])).toBe(false);
  });

  it("respects a custom window", () => {
    expect(isScrollSkip("up", 1040, steady, 30)).toBe(false);
  });
});

describe("driftLevel", () => {
  it("reports no drift when nothing moved", () => {
    expect(driftLevel(0)).toBe("none");
  });

  it("treats a few counts as a minor bump", () => {
    expect(driftLevel(1)).toBe("minor");
    expect(driftLevel(3)).toBe("minor");
  });

  it("reports drift above the minor limit", () => {
    expect(driftLevel(4)).toBe("drift");
    expect(driftLevel(500)).toBe("drift");
  });

  it("accepts a custom minor limit", () => {
    expect(driftLevel(8, 10)).toBe("minor");
  });
});

describe("dpiFromCounts", () => {
  it("divides counts by distance", () => {
    expect(dpiFromCounts(1600, 2)).toBe(800);
  });

  it("uses the size of the movement regardless of direction", () => {
    expect(dpiFromCounts(-3200, 2)).toBe(1600);
  });

  it("converts metric distances", () => {
    expect(dpiFromCounts(3150, 5 / 2.54)).toBe(1600);
  });

  it("rejects a zero or negative distance", () => {
    expect(() => dpiFromCounts(100, 0)).toThrow(RangeError);
    expect(() => dpiFromCounts(100, -1)).toThrow(RangeError);
  });
});

describe("polling rate helpers", () => {
  it("finds the median interval and ignores duplicate timestamps", () => {
    expect(medianInterval([0, 1, 2, 2, 3, 4, 10])).toBe(1);
  });

  it("returns 0 for too few timestamps", () => {
    expect(medianInterval([])).toBe(0);
    expect(medianInterval([5])).toBe(0);
  });

  it("converts an interval to Hz", () => {
    expect(hzFromInterval(1)).toBe(1000);
    expect(hzFromInterval(8)).toBe(125);
    expect(hzFromInterval(0)).toBe(0);
  });

  it("snaps measured rates to the nearest standard polling rate", () => {
    expect(nearestPollingRate(118)).toBe(125);
    expect(nearestPollingRate(940)).toBe(1000);
    expect(nearestPollingRate(7300)).toBe(8000);
  });

  it("has no likely rate without a reading", () => {
    expect(nearestPollingRate(0)).toBeNull();
    expect(nearestPollingRate(Number.NaN)).toBeNull();
  });
});

describe("nearestDisplayHz", () => {
  it("matches common refresh rates within tolerance", () => {
    expect(nearestDisplayHz(60)).toBe(60);
    expect(nearestDisplayHz(143)).toBe(144);
    expect(nearestDisplayHz(239)).toBe(240);
  });

  it("returns null when no standard rate is close", () => {
    expect(nearestDisplayHz(110)).toBeNull();
    expect(nearestDisplayHz(0)).toBeNull();
  });
});

describe("stick drift", () => {
  it("measures distance from center", () => {
    expect(stickMagnitude(0, 0)).toBe(0);
    expect(stickMagnitude(0.3, 0.4)).toBeCloseTo(0.5);
  });

  it("classifies the peak offset against the dead zone", () => {
    expect(stickDriftLevel(0.01, 0.1)).toBe("noDrift");
    expect(stickDriftLevel(0.07, 0.1)).toBe("withinDeadzone");
    expect(stickDriftLevel(0.12, 0.1)).toBe("drift");
  });
});

const pad = ({ index = 0, id = "Xbox Controller (Vendor: 045e Product: 02ea)", buttons = 17, axes = [0, 0, 0, 0], pressed = [] }) => ({
  index,
  id,
  axes,
  buttons: Array.from({ length: buttons }, (_, button) => ({ pressed: pressed.includes(button), value: pressed.includes(button) ? 1 : 0 })),
});

describe("gamepad helpers", () => {
  it("collapses one controller exposed twice under different names", () => {
    const pads = [
      pad({ index: 0, id: "Xbox Controller (Vendor: 045e Product: 02ea)", buttons: 11 }),
      pad({ index: 1, id: "Xbox 360 Controller (XInput STANDARD GAMEPAD Vendor: 045e Product: 02ea)", buttons: 17 }),
    ];
    expect(uniqueGamepads(pads).map((item) => item.index)).toEqual([1]);
  });

  it("keeps two separate controllers of the same model", () => {
    const pads = [pad({ index: 0 }), pad({ index: 1 })];
    expect(uniqueGamepads(pads)).toHaveLength(2);
  });

  it("keeps different models apart", () => {
    const pads = [pad({ index: 0 }), pad({ index: 1, id: "DualSense Wireless Controller (Vendor: 054c Product: 0ce6)" })];
    expect(uniqueGamepads(pads)).toHaveLength(2);
  });

  it("changes its signature only when a button or stick visibly changes", () => {
    const resting = gamepadSignature([pad({})]);
    expect(gamepadSignature([pad({})])).toBe(resting);
    expect(gamepadSignature([pad({ axes: [0.00001, 0, 0, 0] })])).toBe(resting);
    expect(gamepadSignature([pad({ pressed: [0] })])).not.toBe(resting);
    expect(gamepadSignature([pad({ axes: [0.25, 0, 0, 0] })])).not.toBe(resting);
    expect(gamepadSignature([])).toBe("");
  });
});

async function decodeWav(url) {
  const blob = resolveObjectURL(url);
  const view = new DataView(await blob.arrayBuffer());
  const text = (offset) => String.fromCharCode(...Array.from({ length: 4 }, (_, i) => view.getUint8(offset + i)));
  const frames = (view.byteLength - 44) / 4;
  const channel = (side) => Array.from({ length: frames }, (_, i) => view.getInt16(44 + i * 4 + (side === "right" ? 2 : 0), true));
  return {
    riff: text(0),
    wave: text(8),
    channels: view.getUint16(22, true),
    sampleRate: view.getUint32(24, true),
    frames,
    left: channel("left"),
    right: channel("right"),
  };
}

const peak = (samples) => samples.reduce((max, sample) => Math.max(max, Math.abs(sample)), 0);

describe("createToneUrl", () => {
  it("builds a valid stereo 44.1 kHz WAV", async () => {
    const wav = await decodeWav(createToneUrl({ channel: "left", mode: "leftRight" }));
    expect(wav.riff).toBe("RIFF");
    expect(wav.wave).toBe("WAVE");
    expect(wav.channels).toBe(2);
    expect(wav.sampleRate).toBe(44100);
    expect(wav.frames).toBe(Math.floor(44100 * 1.1));
  });

  it("plays the left tone only in the left channel", async () => {
    const wav = await decodeWav(createToneUrl({ channel: "left", mode: "leftRight" }));
    expect(peak(wav.left)).toBeGreaterThan(1000);
    expect(peak(wav.right)).toBe(0);
  });

  it("plays the right tone only in the right channel", async () => {
    const wav = await decodeWav(createToneUrl({ channel: "right", mode: "leftRight" }));
    expect(peak(wav.left)).toBe(0);
    expect(peak(wav.right)).toBeGreaterThan(1000);
  });

  it("pans the stereo sweep across both channels", async () => {
    const wav = await decodeWav(createToneUrl({ channel: "both", mode: "stereo" }));
    expect(wav.frames).toBe(Math.floor(44100 * 3.6));
    expect(peak(wav.left)).toBeGreaterThan(1000);
    expect(peak(wav.right)).toBeGreaterThan(1000);
    // At the start the sweep sits hard left.
    const opening = (side) => peak(wav[side].slice(2000, 4000));
    expect(opening("left")).toBeGreaterThan(opening("right") * 5);
  });
});

describe("formatTime", () => {
  it("formats minutes and seconds", () => {
    expect(formatTime(0)).toBe("0:00");
    expect(formatTime(65)).toBe("1:05");
    expect(formatTime(233.9)).toBe("3:53");
  });

  it("treats invalid or negative values as zero", () => {
    expect(formatTime(Number.NaN)).toBe("0:00");
    expect(formatTime(-12)).toBe("0:00");
  });
});

describe("music tracks", () => {
  it("have unique ids and a file or an explicit gap", () => {
    const ids = MUSIC_TRACKS.map((track) => track.id);
    expect(new Set(ids).size).toBe(ids.length);
    MUSIC_TRACKS.forEach((track) => {
      expect(typeof track.src).toBe("string");
      if (track.src) expect(track.src).toMatch(/^\/audio\/.+\.mp3$/);
    });
  });
});

describe("device helpers", () => {
  it("keeps one entry per real device, preferring the plain name over aliases", () => {
    const devices = [
      { deviceId: "default", label: "Default - Studio Mic (USB)" },
      { deviceId: "studio", label: "Studio Mic (USB)" },
      { deviceId: "comms", label: "Communications - Studio Mic (USB)" },
      { deviceId: "headset", label: "Headset Mic" },
    ];
    expect(uniqueDevices(devices).map((device) => device.deviceId)).toEqual(["studio", "headset"]);
  });

  it("keeps an alias when it is the only entry for that device", () => {
    const devices = [{ deviceId: "default", label: "Default - Laptop Mic" }];
    expect(uniqueDevices(devices)).toHaveLength(1);
  });

  it("keeps two identical real devices, such as two of the same webcam", () => {
    const devices = [
      { deviceId: "cam-a", label: "USB Camera" },
      { deviceId: "cam-b", label: "USB Camera" },
    ];
    expect(uniqueDevices(devices)).toHaveLength(2);
  });

  it("drops a shortcut entry identified only by its id when the real device is listed", () => {
    const devices = [
      { deviceId: "default", label: "Speakers (Realtek)" },
      { deviceId: "spk", label: "Speakers (Realtek)" },
    ];
    expect(uniqueDevices(devices).map((device) => device.deviceId)).toEqual(["spk"]);
  });

  it("keeps unlabeled devices apart by id", () => {
    const devices = [
      { deviceId: "a", label: "" },
      { deviceId: "b", label: "" },
    ];
    expect(uniqueDevices(devices)).toHaveLength(2);
  });

  it("builds selector options with readable fallbacks", () => {
    expect(
      deviceOptions(
        [
          { deviceId: "cam-1", label: "Front Camera" },
          { deviceId: "", label: "" },
        ],
        "Camera",
      ),
    ).toEqual([
      { value: "cam-1", label: "Front Camera" },
      { value: "device-1", label: "Camera 2" },
    ]);
  });

  it("maps permission errors to blocked and everything else to unavailable", () => {
    expect(accessStatusFromError({ name: "NotAllowedError" })).toBe("denied");
    expect(accessStatusFromError({ name: "SecurityError" })).toBe("denied");
    expect(accessStatusFromError({ name: "NotFoundError" })).toBe("unavailable");
    expect(accessStatusFromError(undefined)).toBe("unavailable");
  });
});
