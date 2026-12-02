import { describe, expect, it } from "vitest";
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
} from "../../src/lib/decibels.js";

describe("rms", () => {
  it("is 0 for no samples or silence", () => {
    expect(rms([])).toBe(0);
    expect(rms(new Float32Array(8))).toBe(0);
  });

  it("matches the amplitude of a square wave", () => {
    expect(rms([0.5, -0.5, 0.5, -0.5])).toBeCloseTo(0.5);
  });
});

describe("rmsToDbfs", () => {
  it("reads full scale as 0 dBFS and half scale as about -6 dBFS", () => {
    expect(rmsToDbfs(1)).toBe(0);
    expect(rmsToDbfs(0.5)).toBeCloseTo(-6.02, 1);
  });

  it("reports silence as the floor instead of -Infinity", () => {
    expect(rmsToDbfs(0)).toBe(DBFS_FLOOR);
    expect(rmsToDbfs(1e-9)).toBe(DBFS_FLOOR);
    expect(rmsToDbfs(Number.NaN)).toBe(DBFS_FLOOR);
  });

  it("never goes above 0 dBFS", () => {
    expect(rmsToDbfs(2)).toBe(0);
  });
});

describe("dbfsToSpl", () => {
  it("adds the default offset", () => {
    expect(dbfsToSpl(-60)).toBe(DEFAULT_SPL_OFFSET - 60);
  });

  it("applies a calibration offset and clamps to 0-130 dB", () => {
    expect(dbfsToSpl(-60, 100)).toBe(40);
    expect(dbfsToSpl(DBFS_FLOOR)).toBe(0);
    expect(dbfsToSpl(0, 200)).toBe(130);
  });
});

describe("smooth", () => {
  it("takes the first value as is", () => {
    expect(smooth(null, -40)).toBe(-40);
  });

  it("moves part of the way toward the new value", () => {
    expect(smooth(-40, -20, 0.25)).toBe(-35);
  });
});

describe("loudnessCategory", () => {
  it.each([
    [20, "veryQuiet"],
    [45, "quiet"],
    [60, "moderate"],
    [80, "loud"],
    [95, "veryLoud"],
    [120, "dangerous"],
  ])("labels %d dB as %s", (spl, key) => {
    expect(loudnessCategory(spl).key).toBe(key);
  });
});

describe("running stats", () => {
  it("tracks min, max and average without changing the old stats", () => {
    const first = addReading(EMPTY_STATS, 50);
    const second = addReading(first, 70);
    expect(first).toEqual({ min: 50, max: 50, sum: 50, count: 1 });
    expect(second).toMatchObject({ min: 50, max: 70 });
    expect(averageOf(second)).toBe(60);
    expect(averageOf(EMPTY_STATS)).toBeNull();
  });
});

describe("scalePercent", () => {
  it("places values on the scale and clamps the ends", () => {
    expect(scalePercent(65, [20, 110])).toBe(50);
    expect(scalePercent(0, [20, 110])).toBe(0);
    expect(scalePercent(200, [20, 110])).toBe(100);
  });
});

describe("sound references", () => {
  it("are listed loudest first", () => {
    const levels = SOUND_REFERENCES.map((reference) => reference.db);
    expect(levels).toEqual([...levels].sort((a, b) => b - a));
  });
});
