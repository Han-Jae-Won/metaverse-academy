"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { STORAGE_KEYS } from "./storageKeys";

export type FontScale = "normal" | "large";

type ViewSettingsState = {
  fontScale: FontScale;
  /** 0 to 1 volume for English speech playback. */
  speechVolume: number;
  /** User preference to reduce decorative animations (combined with prefers-reduced-motion). */
  reduceMotion: boolean;
  setFontScale: (v: FontScale) => void;
  setSpeechVolume: (v: number) => void;
  setReduceMotion: (v: boolean) => void;
};

function applyFontScale(scale: FontScale) {
  if (typeof document === "undefined") return;
  document.documentElement.style.fontSize = scale === "large" ? "112.5%" : "";
}

export const useViewSettings = create<ViewSettingsState>()(
  persist(
    (set) => ({
      fontScale: "normal",
      speechVolume: 1,
      reduceMotion: false,
      setFontScale: (fontScale) => {
        applyFontScale(fontScale);
        set({ fontScale });
      },
      setSpeechVolume: (v) => set({ speechVolume: Math.max(0, Math.min(1, v)) }),
      setReduceMotion: (reduceMotion) => set({ reduceMotion }),
    }),
    {
      name: STORAGE_KEYS.viewSettings,
      onRehydrateStorage: () => (state) => {
        if (state) applyFontScale(state.fontScale);
      },
    },
  ),
);
