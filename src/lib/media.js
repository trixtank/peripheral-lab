import { useCallback, useEffect, useState } from "react";

async function listDevices(kind) {
  if (!navigator.mediaDevices?.enumerateDevices) return [];
  const devices = await navigator.mediaDevices.enumerateDevices();
  return devices.filter((device) => device.kind === kind);
}

function normalizeDeviceLabel(label) {
  return label
    .replace(/^(default|communications)\s*-\s*/i, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function isAliasDevice(device) {
  return (
    device.deviceId === "default" ||
    device.deviceId === "communications" ||
    /^(default|communications)\s*-/i.test(device.label || "")
  );
}

/**
 * Browsers list shortcut entries ("Default - X", "Communications - X") next to the real "X".
 * Drop a shortcut when its real device is listed, and keep one shortcut per device otherwise.
 * Real devices are never merged, so two identical USB cameras both stay selectable.
 */
export function uniqueDevices(devices) {
  const realLabels = new Set(
    devices.filter((device) => !isAliasDevice(device) && device.label).map((device) => normalizeDeviceLabel(device.label)),
  );
  const keptAliasLabels = new Set();
  return devices.filter((device) => {
    if (!isAliasDevice(device)) return true;
    const label = normalizeDeviceLabel(device.label || device.deviceId);
    if (realLabels.has(label) || keptAliasLabels.has(label)) return false;
    keptAliasLabels.add(label);
    return true;
  });
}

/** Live lists of microphones, cameras and audio outputs, refreshed on plug/unplug. */
export function useMediaDevices() {
  const [devices, setDevices] = useState({ audio: [], video: [], output: [] });

  const refresh = useCallback(async () => {
    try {
      const [audio, video, output] = await Promise.all([
        listDevices("audioinput"),
        listDevices("videoinput"),
        listDevices("audiooutput"),
      ]);
      setDevices({ audio: uniqueDevices(audio), video: uniqueDevices(video), output: uniqueDevices(output) });
    } catch {
      setDevices({ audio: [], video: [], output: [] });
    }
  }, []);

  useEffect(() => {
    refresh();
    navigator.mediaDevices?.addEventListener?.("devicechange", refresh);
    return () => navigator.mediaDevices?.removeEventListener?.("devicechange", refresh);
  }, [refresh]);

  return { ...devices, refresh };
}

/** Options for an Astryx Selector, with a readable fallback name for unlabeled devices. */
export function deviceOptions(devices, fallbackName) {
  return devices.map((device, index) => ({
    value: device.deviceId || `device-${index}`,
    label: device.label || `${fallbackName} ${index + 1}`,
  }));
}

/** Maps a getUserMedia error to a status key used by the test pages. */
export function accessStatusFromError(error) {
  return error?.name === "NotAllowedError" || error?.name === "SecurityError" ? "denied" : "unavailable";
}
