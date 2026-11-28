import {
  getAutoPerformanceTier,
  readPerformancePreference,
  resolvePerformanceTier,
} from "./devicePerformance";

describe("adaptive device performance", () => {
  it("respects an explicit lite or smooth preference over auto-detected signals", () => {
    const storage = { getItem: jest.fn(() => "lite") };
    const preference = readPerformancePreference(storage);
    const fastDevice = {
      navigatorObject: { hardwareConcurrency: 16, deviceMemory: 16 },
      windowObject: { matchMedia: () => ({ matches: false }) },
    };

    expect(preference).toBe("lite");
    expect(resolvePerformanceTier(preference, fastDevice)).toBe("lite");
    expect(resolvePerformanceTier("smooth", {
      navigatorObject: { hardwareConcurrency: 2 },
    })).toBe("smooth");
  });

  it("starts in lite mode for low-core or low-memory devices", () => {
    expect(getAutoPerformanceTier({
      navigatorObject: { hardwareConcurrency: 4, deviceMemory: 8 },
      windowObject: { matchMedia: () => ({ matches: false }) },
    })).toBe("lite");
    expect(getAutoPerformanceTier({
      navigatorObject: { hardwareConcurrency: 8, deviceMemory: 4 },
      windowObject: { matchMedia: () => ({ matches: false }) },
    })).toBe("lite");
  });

  it("starts in lite mode when reduced motion is requested", () => {
    expect(getAutoPerformanceTier({
      navigatorObject: { hardwareConcurrency: 8, deviceMemory: 8 },
      windowObject: { matchMedia: (query) => ({ matches: query.includes("reduced-motion") }) },
    })).toBe("lite");
  });
});
