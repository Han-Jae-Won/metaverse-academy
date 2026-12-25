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
    sunPos: [55, 16, 25],
    sunColor: "#ffe4c4",
    sunIntensity: 2.3,
    hemiSky: "#fde68a",
    hemiGround: "#4d5b33",
    hemiIntensity: 0.65,
    skyTint: "#fed7aa",
    skyMix: 0.45,
    zenith: "#7fb4dc",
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
    sunPos: [40, 32, 20],
    sunColor: "#fff4e0",
    sunIntensity: 2.8,
    hemiSky: "#dbeafe",
    hemiGround: "#8a9068",
    hemiIntensity: 0.7,
    skyTint: "#bae6fd",
    skyMix: 0,
    zenith: "#3f8fd0",
    turbidity: 5,
    rayleigh: 0.9,
    stars: false,
    lampsOn: false,
    exposure: 1.02,
  },
  sunset: {
    phase: "sunset",
    label: "노을",
    emoji: "🌇",
    sunPos: [-48, 8, -32],
    sunColor: "#fb923c",
    sunIntensity: 2.2,
    hemiSky: "#fda4af",
    hemiGround: "#3b2f2f",
    hemiIntensity: 0.42,
    skyTint: "#f9b27c",
    skyMix: 0.72,
    zenith: "#5a5f9e",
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
