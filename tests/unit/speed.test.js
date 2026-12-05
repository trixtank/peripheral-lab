import { describe, expect, it } from "vitest";
import { SPEED_MARKS, dialPoint, speedToFraction, speedToNeedleDegrees } from "../../src/lib/speedometer.js";
import { parseTrace, serverName } from "../../src/lib/speedServer.js";

describe("speed dial scale", () => {
  it("places every mark evenly along the dial", () => {
    const steps = SPEED_MARKS.length - 1;
    SPEED_MARKS.forEach((mark, index) => expect(speedToFraction(mark)).toBeCloseTo(index / steps));
  });

  it("moves linearly between two marks", () => {
    const steps = SPEED_MARKS.length - 1;
    // 175 Mbps is halfway between the 100 and 250 marks (indexes 5 and 6).
    expect(speedToFraction(175)).toBeCloseTo(5.5 / steps);
  });

  it("pins to the ends for zero, missing, negative and very fast values", () => {
    expect(speedToFraction(0)).toBe(0);
    expect(speedToFraction(null)).toBe(0);
    expect(speedToFraction(undefined)).toBe(0);
    expect(speedToFraction(-5)).toBe(0);
    expect(speedToFraction(Number.NaN)).toBe(0);
    expect(speedToFraction(5000)).toBe(1);
  });

  it("turns the needle from -90° at zero to +90° at the top mark", () => {
    expect(speedToNeedleDegrees(0)).toBe(-90);
    expect(speedToNeedleDegrees(50)).toBeCloseTo(0);
    expect(speedToNeedleDegrees(1000)).toBe(90);
  });

  it("finds points on the dial's circle", () => {
    const center = { x: 150, y: 150 };
    const left = dialPoint(0, 100, center);
    const top = dialPoint(0.5, 100, center);
    const right = dialPoint(1, 100, center);
    expect(left.x).toBeCloseTo(50);
    expect(left.y).toBeCloseTo(150);
    expect(top.x).toBeCloseTo(150);
    expect(top.y).toBeCloseTo(50);
    expect(right.x).toBeCloseTo(250);
  });
});

describe("speed test server details", () => {
  const trace = ["fl=1f2", "h=speed.cloudflare.com", "ip=203.0.113.42", "colo=SJC", "loc=US", "tls=TLSv1.3"].join("\n");

  it("reads the data center and IPv4 address from Cloudflare's trace", () => {
    expect(parseTrace(trace)).toEqual({ code: "SJC", ip: "203.0.113.42", ipVersion: 4 });
  });

  it("recognises an IPv6 address", () => {
    expect(parseTrace("ip=2001:db8::1\ncolo=FRA").ipVersion).toBe(6);
  });

  it("drops malformed or unexpected values instead of showing them", () => {
    expect(parseTrace("colo=<script>\nip=not an ip")).toEqual({ code: null, ip: null, ipVersion: null });
    expect(parseTrace("")).toEqual({ code: null, ip: null, ipVersion: null });
    expect(parseTrace(undefined)).toEqual({ code: null, ip: null, ipVersion: null });
  });

  it("names known data centers by city and keeps unknown codes as they are", () => {
    expect(serverName("SJC")).toBe("San Jose (SJC)");
    expect(serverName("FRA")).toBe("Frankfurt (FRA)");
    expect(serverName("XYZ")).toBe("XYZ");
    expect(serverName(null)).toBeNull();
  });
});
