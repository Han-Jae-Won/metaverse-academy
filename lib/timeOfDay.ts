"use client";

import { create } from "zustand";

/**
 * Real-time Korea Standard Time (KST) day/night cycle with manual override.
 * Drives sky colour, fog, sun/moon direction, stars, and warm lamp glow.
 */
export type TimePhase = "morning" | "day" | "sunset" | "night";
export type TimeMode = "auto" | TimePhase;

export type TimePalette = {
  phase: TimePhase;
  label: string;
  emoji: string;
  sunPos: [number, number, number];
  sunColor: string;
  sunIntensity: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  skyTint: string;
  skyMix: number; // 0 = hall theme sky, 1 = pure time-of-day sky
  /** Colour straight overhead; the horizon uses the hall sky mixed with skyTint. */
  zenith: string;
  turbidity: number;
  rayleigh: number;
  stars: boolean;
  lampsOn: boolean;
  exposure: number;
};

const PALETTES: Record<TimePhase, TimePalette> = {
  morning: {
    phase: "morning",
    label: "아침",
    emoji: "🌅",
    sunPos: [52, 15, -14],
    sunColor: "#ffcf96",
    sunIntensity: 4.6,
    hemiSky: "#cfd8dc",
    hemiGround: "#6a5f45",
    hemiIntensity: 0.42,
    skyTint: "#eeddc0",
    skyMix: 0.92,
    zenith: "#8fb0c6",
    turbidity: 6,
    rayleigh: 1.4,
    stars: false,
    lampsOn: false,
    exposure: 1.0,
  },
  day: {
    phase: "day",
    label: "낮",
    emoji: "☀️",
    sunPos: [46, 27, -9],
    sunColor: "#ffe2b6",
    sunIntensity: 4.9,
    hemiSky: "#cbdbe8",
    hemiGround: "#7a6f52",
    hemiIntensity: 0.42,
    skyTint: "#f2ebd9",
    skyMix: 0.9,
    zenith: "#6fa3cc",
    turbidity: 5,
    rayleigh: 0.9,
    stars: false,
    lampsOn: false,
    exposure: 1.0,
  },
  sunset: {
    phase: "sunset",
    label: "노을",
    emoji: "🌇",
    sunPos: [-50, 11, -34],
    sunColor: "#ff9d55",
    sunIntensity: 4.2,
    hemiSky: "#c7a3a0",
    hemiGround: "#4a3a30",
    hemiIntensity: 0.42,
    skyTint: "#efb489",
    skyMix: 0.88,
    zenith: "#5d6a92",
    turbidity: 9,
    rayleigh: 2.4,
    stars: true,
    lampsOn: true,
    exposure: 0.88,
  },
  night: {
    phase: "night",
    label: "밤",
    emoji: "🌙",
    sunPos: [-25, 28, -35],
    sunColor: "#93c5fd",
    sunIntensity: 0.75,
    hemiSky: "#5b78c4",
    hemiGround: "#2a3550",
    hemiIntensity: 0.95,
    skyTint: "#1b2947",
    skyMix: 0.92,
    zenith: "#070d1f",
    turbidity: 2,
    rayleigh: 0.2,
    stars: true,
    lampsOn: true,
    exposure: 1.0,
  },
};

export function kstHour(nowMs = Date.now()): number {
  const kst = new Date(nowMs + 9 * 3600_000);
  return kst.getUTCHours();
}

export function kstPhase(nowMs = Date.now()): TimePhase {
  const h = kstHour(nowMs);
  if (h >= 6 && h < 10) return "morning";
  if (h >= 10 && h < 17) return "day";
  if (h >= 17 && h < 20) return "sunset";
  return "night";
}

export function paletteFor(mode: TimeMode, nowMs = Date.now()): TimePalette {
  const phase = mode === "auto" ? kstPhase(nowMs) : mode;
  return PALETTES[phase];
}

const MODE_ORDER: TimeMode[] = ["auto", "day", "sunset", "night", "morning"];

export const useTimeOfDay = create<{
  mode: TimeMode;
  setMode: (m: TimeMode) => void;
  cycle: () => void;
}>((set, get) => ({
  mode: "auto",
  setMode: (mode) => set({ mode }),
  cycle: () => {
    const idx = MODE_ORDER.indexOf(get().mode);
    set({ mode: MODE_ORDER[(idx + 1) % MODE_ORDER.length] });
  },
}));
