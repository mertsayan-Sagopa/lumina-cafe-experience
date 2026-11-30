"use client";

export type HapticStyle = "light" | "medium" | "success";

/**
 * Triggers a subtle tactile vibration on supported mobile devices
 * for a crisp, physical button press feel.
 */
export function triggerHaptic(style: HapticStyle = "light") {
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") {
    return;
  }
  try {
    if (style === "light") {
      navigator.vibrate(8);
    } else if (style === "medium") {
      navigator.vibrate(15);
    } else {
      navigator.vibrate([10, 35, 14]);
    }
  } catch {
    // ignore unsupported environments
  }
}
