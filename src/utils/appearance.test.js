import {
  APPEARANCE_STORAGE_KEY,
  getAutomaticAppearance,
  readAppearancePreference,
  resolveAppearance,
  writeAppearancePreference,
} from "./appearance";

describe("appearance preference", () => {
  it("uses device-local time at both changeover boundaries", () => {
    expect(getAutomaticAppearance(new Date(2026, 0, 1, 5, 59))).toBe("midnight");
    expect(getAutomaticAppearance(new Date(2026, 0, 1, 6, 0))).toBe("sky");
    expect(getAutomaticAppearance(new Date(2026, 0, 1, 17, 59))).toBe("sky");
    expect(getAutomaticAppearance(new Date(2026, 0, 1, 18, 0))).toBe("midnight");
  });

  it("keeps a manual theme ahead of the automatic clock", () => {
    expect(resolveAppearance("sky", new Date(2026, 0, 1, 23, 0))).toBe("sky");
    expect(resolveAppearance("midnight", new Date(2026, 0, 1, 9, 0))).toBe("midnight");
  });

  it("persists manual choices and defaults invalid values to Auto", () => {
    const values = {};
    const storage = {
      getItem: jest.fn((key) => values[key] || null),
      setItem: jest.fn((key, value) => { values[key] = value; }),
    };

    expect(readAppearancePreference(storage)).toBe("auto");
    writeAppearancePreference("midnight", storage);
    expect(storage.setItem).toHaveBeenCalledWith(APPEARANCE_STORAGE_KEY, "midnight");
    expect(readAppearancePreference(storage)).toBe("midnight");
    expect(readAppearancePreference({ getItem: () => "invalid" })).toBe("auto");
  });
});
