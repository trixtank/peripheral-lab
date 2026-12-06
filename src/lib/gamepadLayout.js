// Which kind of controller is connected, worked out from the name the browser reports for it.
// Browsers expose the same "standard" button order for both families, so only the drawing and the
// button names differ.

export const CONTROLLER_STYLES = ["xbox", "playstation"];

// Sony's USB vendor id is 054c; Chrome and Firefox include it in the name, and older drivers report
// a DualShock 4 as plain "Wireless Controller".
const PLAYSTATION_HINTS = ["054c", "sony", "playstation", "dualshock", "dualsense", "ps3", "ps4", "ps5", "wireless controller"];
// Checked first, because Microsoft's own pads are also called "Xbox Wireless Controller".
// 045e is Microsoft's USB vendor id.
const XBOX_HINTS = ["xbox", "xinput", "045e"];

/**
 * "playstation" for Sony controllers, otherwise "xbox" (also the default for unknown controllers).
 * @param {string | null | undefined} id  The browser's Gamepad.id text.
 * @returns {"xbox" | "playstation"}
 */
export function detectControllerStyle(id) {
  const name = String(id ?? "").toLowerCase();
  if (XBOX_HINTS.some((hint) => name.includes(hint))) return "xbox";
  return PLAYSTATION_HINTS.some((hint) => name.includes(hint)) ? "playstation" : "xbox";
}

// Names printed on each controller, by position in the browser's standard button order.
const BUTTON_NAMES = {
  xbox: ["A", "B", "X", "Y", "LB", "RB", "LT", "RT", "View", "Menu", "LS", "RS", "Up", "Down", "Left", "Right", "Xbox"],
  playstation: ["✕", "○", "□", "△", "L1", "R1", "L2", "R2", "Create", "Options", "L3", "R3", "Up", "Down", "Left", "Right", "PS", "Touchpad"],
};

/**
 * The name for a button, or "B<number>" when the controller doesn't use the standard order
 * or the button has no standard position.
 * @param {"xbox" | "playstation"} style
 * @param {number} index
 * @param {string} [mapping]  The browser's Gamepad.mapping ("standard" or "").
 * @returns {string}
 */
export function buttonName(style, index, mapping = "standard") {
  const name = mapping === "standard" ? BUTTON_NAMES[style]?.[index] : undefined;
  return name ?? `B${index}`;
}
