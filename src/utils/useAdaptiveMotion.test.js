import { act, renderHook, waitFor } from "@testing-library/react";
import { useAdaptiveMotion } from "./useAdaptiveMotion";

test("Lite keeps motion until battery saver or reduced motion takes effect", async () => {
  const battery = Object.assign(new EventTarget(), { level: 0.2, charging: false });
  const media = Object.assign(new EventTarget(), { matches: false });
  const previous = window.matchMedia;
  const previousBattery = navigator.getBattery;
  window.matchMedia = () => media;
  navigator.getBattery = async () => battery;
  localStorage.removeItem("pmms_animations");
  const { result, unmount } = renderHook(() => useAdaptiveMotion("lite"));
  try {
    await waitFor(() => expect(result.current.low).toBe(true));
    expect(result.current.animationsEnabled).toBe(false);
    act(() => {
      battery.charging = true;
      battery.dispatchEvent(new Event("chargingchange"));
    });
    expect(result.current.animationsEnabled).toBe(true);
    act(() => {
      battery.charging = false;
      battery.dispatchEvent(new Event("chargingchange"));
      result.current.chooseMotion("on");
    });
    expect(result.current.animationsEnabled).toBe(true);
    expect(localStorage.getItem("pmms_animations")).toBe("true");
    act(() => {
      media.matches = true;
      media.dispatchEvent(new Event("change"));
    });
    expect(result.current.animationsEnabled).toBe(false);
  } finally {
    unmount();
    localStorage.removeItem("pmms_animations");
    window.matchMedia = previous;
    navigator.getBattery = previousBattery;
  }
});
