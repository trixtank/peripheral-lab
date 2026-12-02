import { describe, expect, it } from "vitest";
import { COMMON_RATES, closestCommonRate, frameStats, reachesRate, refreshTier } from "../../src/lib/frames.js";

describe("frameStats", () => {
  it("returns null with no samples", () => {
    expect(frameStats([])).toBeNull();
  });

  it("reads a perfectly steady 60 Hz display", () => {
    const stats = frameStats(Array(60).fill(1000 / 60));
    expect(stats.hz).toBe(60);
    expect(stats.frameTime).toBeCloseTo(16.67, 2);
    expect(stats.jitter).toBeCloseTo(0);
    expect(stats.confidence).toBe(100);
  });

  it("uses the median, so a few dropped frames don't change the rate", () => {
    const deltas = [...Array(57).fill(1000 / 144), 20, 30, 40];
    const stats = frameStats(deltas);
    expect(stats.hz).toBe(144);
    expect(stats.confidence).toBe(95);
    expect(stats.jitter).toBeGreaterThan(0);
  });
});

describe("refreshTier", () => {
  it.each([
    [30, "low"],
    [60, "standard"],
    [75, "standard"],
    [120, "smooth"],
    [165, "high"],
    [240, "esports"],
  ])("calls %d Hz %s", (hz, key) => {
    expect(refreshTier(hz).key).toBe(key);
  });

  it("has no tier before a reading", () => {
    expect(refreshTier(0)).toBeNull();
    expect(refreshTier(undefined)).toBeNull();
  });
});

describe("rate comparison", () => {
  it("counts a slightly low reading as reaching the rate", () => {
    expect(reachesRate(143, 144)).toBe(true);
    expect(reachesRate(120, 144)).toBe(false);
  });

  it("finds the closest common rate", () => {
    expect(closestCommonRate(59)).toBe(60);
    expect(closestCommonRate(164)).toBe(165);
    expect(closestCommonRate(0)).toBeNull();
  });

  it("lists rates in ascending order", () => {
    const rates = COMMON_RATES.map((rate) => rate.hz);
    expect(rates).toEqual([...rates].sort((a, b) => a - b));
  });
});
