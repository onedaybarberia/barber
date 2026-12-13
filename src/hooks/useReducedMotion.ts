"use client";

import { useMediaQuery } from "./useMediaQuery";

/**
 * Returns true if the user has requested reduced motion via OS/browser preference.
 * Use this to disable or simplify animations for accessibility.
 */
export function useReducedMotion(): boolean {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}
