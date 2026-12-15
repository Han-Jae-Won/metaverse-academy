"use client";

import { create } from "zustand";

/**
 * Graphics quality. "high" turns on ambient occlusion, soft shadows that follow
 * the player, bloom and anti-aliasing; "low" keeps phones and old laptops smooth.
 * The default is picked from the device and the choice is remembered.
 */
export type Quality = "high" | "low";

const KEY = "metaverse-academy-graphics";

function guess(): Quality {
  if (typeof window === "undefined") return "high";
  const saved = window.localStorage.getItem(KEY);
  if (saved === "high" || saved === "low") return saved;
  const coarse = window.matchMedia?.("(pointer: coarse)").matches;
  const weak = (navigator.hardwareConcurrency ?? 8) <= 4;
  return coarse || weak ? "low" : "high";
}

export const useGraphics = create<{ quality: Quality; autoLowered: boolean; setQuality: (q: Quality, auto?: boolean) => void }>((set) => ({
  quality: guess(),
  autoLowered: false,
  /** auto = lowered by the frame-rate monitor; not remembered, so a faster day can try high again. */
  setQuality: (quality, auto = false) => {
    if (!auto) {
      try {
        window.localStorage.setItem(KEY, quality);
      } catch {}
    }
    set({ quality, autoLowered: auto });
  },
}));
