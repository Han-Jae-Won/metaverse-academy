"use client";

import { create } from "zustand";

/**
 * Graphics quality + rendering backend management (WebGL2 / WebGPU + WebAssembly telemetry).
 *
 * - "webgl2" is the default for maximum compatibility with procedural GLSL shaders and postprocessing.
 * - "webgpu" can be enabled on WebGPU-capable browsers; Three.js WebGPURenderer is loaded dynamically
 *   only when selected, with automatic fallback to WebGL2 on any initialization failure.
 */
export type Quality = "high" | "low";
export type RenderEngine = "webgl2" | "webgpu";

const KEY = "metaverse-academy-graphics";
/** How light each quality had to go on this device last time, so a visit does not start with a stutter. */
const PACE_KEY = "metaverse-academy-pace";
const ENGINE_KEY = "metaverse-academy-engine";

function savedPace(): Partial<Record<Quality, number>> {
  try {
    return JSON.parse(window.localStorage.getItem(PACE_KEY) ?? "{}") ?? {};
  } catch {
    return {};
  }
}

/** What each level gives up, lightest first: `scale` is the sharpness of the picture. */
export const LEVELS: Record<Quality, { scale: number; shade: boolean; plants: boolean }[]> = {
  high: [
    { scale: 1, shade: true, plants: true },
    { scale: 0.85, shade: true, plants: true },
    { scale: 0.85, shade: false, plants: true },
    { scale: 0.7, shade: false, plants: true },
  ],
  low: [
    { scale: 1, shade: false, plants: true },
    { scale: 0.85, shade: false, plants: true },
    { scale: 0.85, shade: false, plants: false },
    { scale: 0.7, shade: false, plants: false },
  ],
};
const levelOf = (q: Quality) => (typeof window === "undefined" ? 0 : Math.max(0, Math.min(LEVELS[q].length - 1, Number(savedPace()[q]) || 0)));

function guess(): Quality {
  if (typeof window === "undefined") return "high";
  const saved = window.localStorage.getItem(KEY);
  if (saved === "low" || Number(savedPace().high) >= LEVELS.high.length) return "low";
  if (saved === "high") return saved;
  const coarse = window.matchMedia?.("(pointer: coarse)").matches;
  const weak = (navigator.hardwareConcurrency ?? 8) <= 4;
  return coarse || weak ? "low" : "high";
}

function savedEngine(): RenderEngine {
  if (typeof window === "undefined") return "webgl2";
  const saved = window.localStorage.getItem(ENGINE_KEY);
  return saved === "webgpu" ? "webgpu" : "webgl2";
}

type GraphicsState = {
  quality: Quality;
  autoLowered: boolean;
  /** Index into LEVELS: how much is left out so this device keeps up. Moved by <Pacer>. */
  level: number;
  /** Too slow even in light mode: leave out grass tufts and leaf shadows. */
  lean: boolean;
  engine: RenderEngine;
  activeBackend: "webgl2" | "webgpu";
  webgpuSupported: boolean;
  gpuName: string;
  fps: number;
  drawCalls: number;
  showPerf: boolean;
  setQuality: (q: Quality, auto?: boolean) => void;
  /** Past the last level, high quality gives way to the light mode. */
  setLevel: (level: number) => void;
  setEngine: (e: RenderEngine) => void;
  setActiveBackend: (b: "webgl2" | "webgpu") => void;
  setTelemetry: (fps: number, drawCalls: number) => void;
  togglePerf: () => void;
  probeGpu: () => Promise<void>;
};

let probed = false;

const at = (quality: Quality, level: number) => ({ quality, level, lean: !LEVELS[quality][level].plants });
const first = guess();

export const useGraphics = create<GraphicsState>((set, get) => ({
  ...at(first, levelOf(first)),
  autoLowered: false,
  engine: savedEngine(),
  activeBackend: "webgl2",
  webgpuSupported: false,
  gpuName: "",
  fps: 60,
  drawCalls: 0,
  showPerf: false,
  setQuality: (quality, auto = false) => {
    if (!auto) {
      try {
        window.localStorage.setItem(KEY, quality);
        // chosen by hand: give it a fresh chance
        window.localStorage.removeItem(PACE_KEY);
      } catch {}
    }
    set({ ...at(quality, auto ? levelOf(quality) : 0), autoLowered: auto });
  },
  setLevel: (level) => {
    const { quality, setQuality } = get();
    try {
      window.localStorage.setItem(PACE_KEY, JSON.stringify({ ...savedPace(), [quality]: level }));
    } catch {}
    if (level < LEVELS[quality].length) set(at(quality, level));
    else if (quality === "high") setQuality("low", true);
  },
  setEngine: (engine) => {
    try {
      window.localStorage.setItem(ENGINE_KEY, engine);
    } catch {}
    set({ engine });
  },
  setActiveBackend: (activeBackend) => set({ activeBackend }),
  setTelemetry: (fps, drawCalls) => set({ fps, drawCalls }),
  togglePerf: () => set((s) => ({ showPerf: !s.showPerf })),
  probeGpu: async () => {
    if (probed || typeof navigator === "undefined") return;
    probed = true;
    const nav = navigator as Navigator & {
      gpu?: { requestAdapter: (opts?: { powerPreference?: string }) => Promise<{ info?: { description?: string; vendor?: string; architecture?: string } } | null> };
    };
    if (!nav.gpu) return;
    try {
      const adapter = await nav.gpu.requestAdapter({ powerPreference: "high-performance" });
      if (!adapter) return;
      const info = adapter.info;
      const name = info?.description || [info?.vendor, info?.architecture].filter(Boolean).join(" ") || "WebGPU Adapter";
      set({ webgpuSupported: true, gpuName: name });
    } catch {
      set({ webgpuSupported: false });
    }
  },
}));

export function isWebGPUActive() {
  return useGraphics.getState().activeBackend === "webgpu";
}
