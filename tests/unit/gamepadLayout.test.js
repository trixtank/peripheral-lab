import { describe, expect, it } from "vitest";
import { buttonName, detectControllerStyle } from "../../src/lib/gamepadLayout.js";

describe("controller style", () => {
  it("recognises PlayStation controllers from the names browsers report", () => {
    expect(detectControllerStyle("DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)")).toBe("playstation");
    expect(detectControllerStyle("054c-09cc-Wireless Controller")).toBe("playstation");
    expect(detectControllerStyle("Wireless Controller (STANDARD GAMEPAD)")).toBe("playstation");
    expect(detectControllerStyle("Sony PLAYSTATION(R)3 Controller")).toBe("playstation");
  });

  it("treats Xbox and every unknown controller as Xbox style", () => {
    expect(detectControllerStyle("Xbox 360 Controller (XInput STANDARD GAMEPAD)")).toBe("xbox");
    expect(detectControllerStyle("045e-0b13-Xbox Wireless Controller")).toBe("xbox");
    expect(detectControllerStyle("8BitDo Pro 2 (Vendor: 2dc8 Product: 6006)")).toBe("xbox");
    expect(detectControllerStyle("")).toBe("xbox");
    expect(detectControllerStyle(undefined)).toBe("xbox");
  });
});

describe("button names", () => {
  it("uses each family's printed names in the standard order", () => {
    expect(buttonName("xbox", 0)).toBe("A");
    expect(buttonName("xbox", 4)).toBe("LB");
    expect(buttonName("playstation", 0)).toBe("✕");
    expect(buttonName("playstation", 7)).toBe("R2");
    expect(buttonName("playstation", 17)).toBe("Touchpad");
  });

  it("falls back to the button number for extra or non-standard buttons", () => {
    expect(buttonName("xbox", 17)).toBe("B17");
    expect(buttonName("playstation", 3, "")).toBe("B3");
  });
});
