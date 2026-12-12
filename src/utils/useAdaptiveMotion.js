import { useEffect, useState } from "react";
import { resolvePerformanceTier, startFrameRateSample } from "./devicePerformance";

function readMotion() {
  try {
    const saved = localStorage.getItem("pmms_animations");
    return saved === "false" ? "off" : saved === "true" ? "on" : "auto";
  } catch { return "auto"; }
}

export function useAdaptiveMotion(preference) {
  const [motion, setMotion] = useState(readMotion);
  const [low, setLow] = useState(false);
  const [slow, setSlow] = useState(false);
  const [reduced, setReduced] = useState(() => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
  const [device, setDevice] = useState(() => resolvePerformanceTier("auto"));

  useEffect(() => {
    let battery, disposed = false;
    const media = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const update = () => {
      if (disposed) return;
      setLow(Boolean(battery && !battery.charging && battery.level <= 0.2));
      setReduced(Boolean(media?.matches));
      setDevice(resolvePerformanceTier("auto"));
    };
    async function listen() {
      try {
        battery = await navigator.getBattery?.();
        if (disposed) return;
        battery?.addEventListener?.("chargingchange", update);
        battery?.addEventListener?.("levelchange", update);
        update();
      } catch { /* Device hints still work without battery access. */ }
    }
    listen();
    media?.addEventListener?.("change", update);
    navigator.connection?.addEventListener?.("change", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      disposed = true;
      battery?.removeEventListener?.("chargingchange", update);
      battery?.removeEventListener?.("levelchange", update);
      media?.removeEventListener?.("change", update);
      navigator.connection?.removeEventListener?.("change", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  useEffect(() => {
    if (preference !== "auto" || device === "lite" || low) return;
    let stop, timer;
    function sample() {
      stop?.();
      clearTimeout(timer);
      if (!document.hidden) timer = setTimeout(() => {
        stop = startFrameRateSample(fps => setSlow(fps < 45));
      }, 1200);
    }
    sample();
    document.addEventListener("visibilitychange", sample);
    return () => {
      clearTimeout(timer);
      stop?.();
      document.removeEventListener("visibilitychange", sample);
    };
  }, [preference, device, low]);

  function chooseMotion(value) {
    setMotion(value);
    try { localStorage.setItem("pmms_animations", value === "auto" ? value : String(value === "on")); }
    catch { /* Session only. */ }
  }
  const performanceTier = preference === "auto" ? (low || slow ? "lite" : device) : preference;
  const animationsEnabled = !reduced && motion !== "off" && (motion === "on" || !low);
  return { performanceTier, motion, chooseMotion, animationsEnabled, reduced, low };
}
