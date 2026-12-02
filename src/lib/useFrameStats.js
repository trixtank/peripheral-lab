import { useEffect, useRef, useState } from "react";
import { frameStats } from "./frames.js";

const FRAME_SAMPLES = 120;
const MIN_FRAME_SAMPLES = 30;
const READING_REFRESH_MS = 250;

/**
 * Measures the display's frame rate from requestAnimationFrame timing.
 * Browsers pause or slow animation in background tabs, so samples restart when the tab returns.
 * @returns {{ stats: ReturnType<typeof frameStats>, isHidden: boolean, reset: () => void }}
 */
export function useFrameStats() {
  const [stats, setStats] = useState(null);
  const [isHidden, setIsHidden] = useState(false);
  const samplesRef = useRef({ deltas: [], last: 0 });

  const reset = () => {
    samplesRef.current = { deltas: [], last: 0 };
    setStats(null);
  };

  useEffect(() => {
    let frame = 0;
    const loop = (now) => {
      const samples = samplesRef.current;
      if (samples.last) {
        samples.deltas.push(now - samples.last);
        if (samples.deltas.length > FRAME_SAMPLES) samples.deltas.shift();
      }
      samples.last = now;
      frame = requestAnimationFrame(loop);
    };
    const timer = setInterval(() => {
      const { deltas } = samplesRef.current;
      if (deltas.length >= MIN_FRAME_SAMPLES) setStats(frameStats(deltas));
    }, READING_REFRESH_MS);
    const onVisibility = () => {
      setIsHidden(document.visibilityState === "hidden");
      samplesRef.current = { deltas: [], last: 0 };
    };
    setIsHidden(document.visibilityState === "hidden");
    frame = requestAnimationFrame(loop);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(frame);
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return { stats, isHidden, reset };
}
