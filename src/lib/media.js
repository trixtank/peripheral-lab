import { useCallback, useEffect, useRef, useState } from "react";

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

/**
 * Browsers never show the permission prompt again once a site is blocked, so "Try again" alone
 * cannot recover. While `isActive`, this watches the permission and calls `onAllowed` as soon as
 * the user switches it back on in site settings.
 * @param {"microphone" | "camera" | undefined} name
 * @param {boolean} isActive
 * @param {() => void} onAllowed
 */
export function usePermissionWatch(name, isActive, onAllowed) {
  const callbackRef = useRef(onAllowed);
  useEffect(() => {
    callbackRef.current = onAllowed;
  });

  useEffect(() => {
    if (!isActive || !name || !navigator.permissions?.query) return undefined;
    let status = null;
    let isCancelled = false;
    const onChange = () => {
      if (status.state !== "denied") callbackRef.current();
    };
    navigator.permissions
      .query({ name })
      .then((result) => {
        if (isCancelled) return;
        status = result;
        result.addEventListener("change", onChange);
      })
      .catch(() => {
        // Some browsers cannot query this permission; the Try again button still works there.
      });
    return () => {
      isCancelled = true;
      status?.removeEventListener("change", onChange);
    };
  }, [name, isActive]);
}

/** Maps a getUserMedia error to a status key used by the test pages. */
export function accessStatusFromError(error) {
  return error?.name === "NotAllowedError" || error?.name === "SecurityError" ? "denied" : "unavailable";
}
