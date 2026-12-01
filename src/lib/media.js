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
  return /^(default|communications)\s*-/i.test(device.label || "");
}

/** Browsers list "Default - X" and "Communications - X" next to "X"; keep one entry per real device. */
function uniqueDevices(devices) {
  const byLabel = new Map();
  devices.forEach((device) => {
    const key = normalizeDeviceLabel(device.label || device.deviceId || "unknown-device");
    const current = byLabel.get(key);
    if (!current || (isAliasDevice(current) && !isAliasDevice(device))) {
      byLabel.set(key, device);
    }
  });
  return [...byLabel.values()];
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
