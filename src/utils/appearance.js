export const APPEARANCE_STORAGE_KEY = "pmms_appearance";
export const APPEARANCE_MODES = ["auto", "sky", "midnight"];

const isValidAppearance = (appearance) => APPEARANCE_MODES.includes(appearance);

export const getAutomaticAppearance = (date = new Date()) => {
  const hour = date.getHours();
  return hour < 6 || hour >= 18 ? "midnight" : "sky";
};

export const resolveAppearance = (mode, date = new Date()) =>
  mode === "sky" || mode === "midnight" ? mode : getAutomaticAppearance(date);

export const readAppearancePreference = (storage) => {
  try {
    const target = storage === undefined
      ? (typeof window !== "undefined" ? window.localStorage : null)
      : storage;
    const savedAppearance = target?.getItem(APPEARANCE_STORAGE_KEY);
    return isValidAppearance(savedAppearance) ? savedAppearance : "auto";
  } catch (error) {
    console.warn("Could not read the appearance preference.", error);
    return "auto";
  }
};

export const writeAppearancePreference = (appearance, storage) => {
  if (!isValidAppearance(appearance)) {
    throw new RangeError("Choose auto, sky, or midnight appearance.");
  }
  const target = storage === undefined
    ? (typeof window !== "undefined" ? window.localStorage : null)
    : storage;
  if (!target) throw new Error("Local storage is unavailable for the appearance preference.");
  target.setItem(APPEARANCE_STORAGE_KEY, appearance);
};
