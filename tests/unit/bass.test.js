import { describe, expect, it } from "vitest";
import {
  BASS_MAX_HZ,
  BASS_MIN_HZ,
  BASS_PRESETS,
  MAX_GAIN,
  bassBand,
  hzToPosition,
  positionToHz,
  sweepHz,
  volumeToGain,
} from "../../src/lib/bass.js";

describe("bassBand", () => {
  it.each([
    [20, "subBass"],
    [59, "subBass"],
    [60, "bass"],
    [119, "bass"],
    [120, "lowMid"],
    [200, "lowMid"],
  ])("puts %d Hz in %s", (hz, key) => {
    expect(bassBand(hz).key).toBe(key);
  });

  it("puts out-of-range values in the nearest band", () => {
    expect(bassBand(5).key).toBe("subBass");
    expect(bassBand(500).key).toBe("lowMid");
  });
});

describe("log frequency slider", () => {
  it("spans 20-200 Hz with about 63 Hz in the middle", () => {
    expect(positionToHz(0)).toBe(BASS_MIN_HZ);
    expect(positionToHz(1)).toBeCloseTo(BASS_MAX_HZ);
    expect(positionToHz(0.5)).toBeCloseTo(63.2, 1);
  });

  it("round-trips every preset", () => {
    BASS_PRESETS.forEach((hz) => expect(positionToHz(hzToPosition(hz))).toBeCloseTo(hz));
  });

  it("clamps out-of-range input", () => {
    expect(positionToHz(-1)).toBe(BASS_MIN_HZ);
    expect(hzToPosition(1000)).toBe(1);
    expect(hzToPosition(1)).toBe(0);
  });
});

describe("sweepHz", () => {
  it("starts low, ends high and is exponential in between", () => {
    expect(sweepHz(0, 15)).toBe(BASS_MIN_HZ);
    expect(sweepHz(15, 15)).toBeCloseTo(BASS_MAX_HZ);
    expect(sweepHz(7.5, 15)).toBeCloseTo(positionToHz(0.5));
    expect(sweepHz(99, 15)).toBeCloseTo(BASS_MAX_HZ);
  });

  it("treats a zero-length sweep as finished", () => {
    expect(sweepHz(0, 0)).toBeCloseTo(BASS_MAX_HZ);
  });
});

describe("volumeToGain", () => {
  it("is silent at 0, capped at 100 and curved in between", () => {
    expect(volumeToGain(0)).toBe(0);
    expect(volumeToGain(100)).toBe(MAX_GAIN);
    expect(volumeToGain(50)).toBeCloseTo(MAX_GAIN / 4);
    expect(volumeToGain(150)).toBe(MAX_GAIN);
    expect(volumeToGain(-5)).toBe(0);
  });
});
