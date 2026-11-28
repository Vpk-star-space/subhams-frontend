export const PERFORMANCE_MODE_STORAGE_KEY = "pmms_perf_mode";
export const PERFORMANCE_MODES = ["auto", "smooth", "lite"];

const isValidMode = (mode) => PERFORMANCE_MODES.includes(mode);

export const readPerformancePreference = (storage) => {
  try {
    const target = storage === undefined
      ? (typeof window !== "undefined" ? window.localStorage : null)
      : storage;
    const savedMode = target?.getItem(PERFORMANCE_MODE_STORAGE_KEY);
    return isValidMode(savedMode) ? savedMode : "auto";
  } catch (error) {
    console.warn("Could not read the device performance preference.", error);
    return "auto";
  }
};

export const writePerformancePreference = (mode, storage) => {
  if (!isValidMode(mode)) throw new RangeError("Choose auto, smooth, or lite performance mode.");
  const target = storage === undefined
    ? (typeof window !== "undefined" ? window.localStorage : null)
    : storage;
  if (!target) throw new Error("Local storage is unavailable for the performance preference.");
  target.setItem(PERFORMANCE_MODE_STORAGE_KEY, mode);
};

export const getAutoPerformanceTier = ({
  navigatorObject,
  windowObject,
} = {}) => {
  const nav = navigatorObject || (typeof navigator !== "undefined" ? navigator : {});
  const win = windowObject || (typeof window !== "undefined" ? window : null);
  let shouldUseLite = false;

  try {
    if (Number.isFinite(nav.hardwareConcurrency) && nav.hardwareConcurrency <= 4) shouldUseLite = true;
    if (Number.isFinite(nav.deviceMemory) && nav.deviceMemory <= 4) shouldUseLite = true;
    if (nav.connection?.saveData) shouldUseLite = true;
  } catch (error) {
    console.warn("Could not read device performance signals.", error);
  }

  try {
    if (typeof win?.matchMedia === "function" && win.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      shouldUseLite = true;
    }
  } catch (error) {
    console.warn("Could not read the reduced-motion preference.", error);
  }

  return shouldUseLite ? "lite" : "smooth";
};

export const resolvePerformanceTier = (preference, environment) => {
  if (preference === "smooth" || preference === "lite") return preference;
  return getAutoPerformanceTier(environment);
};

export const isBatteryLowAndDischarging = async (navigatorObject) => {
  const nav = navigatorObject || (typeof navigator !== "undefined" ? navigator : null);
  if (typeof nav?.getBattery !== "function") return false;
  try {
    const battery = await nav.getBattery();
    return Boolean(battery && !battery.charging && Number.isFinite(battery.level) && battery.level <= 0.2);
  } catch (error) {
    console.warn("Could not read the battery performance signal.", error);
    return false;
  }
};

export const startFrameRateSample = (onSample, {
  windowObject,
  duration = 1500,
} = {}) => {
  const win = windowObject || (typeof window !== "undefined" ? window : null);
  if (!win || typeof win.requestAnimationFrame !== "function") return () => {};

  let active = true;
  let finished = false;
  let frameHandle = null;
  let timeoutHandle = null;
  let startTime = null;
  let frameCount = 0;

  const cleanup = () => {
    active = false;
    if (frameHandle !== null && typeof win.cancelAnimationFrame === "function") {
      win.cancelAnimationFrame(frameHandle);
    }
    if (timeoutHandle !== null && typeof win.clearTimeout === "function") {
      win.clearTimeout(timeoutHandle);
    }
  };

  const finish = (timestamp) => {
    if (finished) return;
    finished = true;
    cleanup();
    if (startTime === null || !Number.isFinite(timestamp)) return;
    const elapsed = timestamp - startTime;
    if (elapsed > 0) onSample(((frameCount - 1) * 1000) / elapsed);
  };

  const onFrame = (timestamp) => {
    if (!active) return;
    if (startTime === null) startTime = timestamp;
    frameCount += 1;
    if (timestamp - startTime >= duration) {
      finish(timestamp);
      return;
    }
    try {
      frameHandle = win.requestAnimationFrame(onFrame);
    } catch (error) {
      console.warn("Could not continue the frame-rate sample.", error);
      finish(null);
    }
  };

  try {
    frameHandle = win.requestAnimationFrame(onFrame);
    if (typeof win.setTimeout === "function") {
      timeoutHandle = win.setTimeout(() => {
        const now = typeof win.performance?.now === "function"
          ? win.performance.now()
          : startTime === null ? null : startTime + duration;
        finish(now);
      }, duration + 250);
    }
  } catch (error) {
    console.warn("Could not start the frame-rate sample.", error);
    cleanup();
  }

  return cleanup;
};
