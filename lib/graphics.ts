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
const ENGINE_KEY = "metaverse-academy-engine";

function guess(): Quality {
  if (typeof window === "undefined") return "high";
  const saved = window.localStorage.getItem(KEY);
  if (saved === "high" || saved === "low") return saved;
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
  /** The light mode still could not keep up on this device: leave out grass tufts and leaf shadows. */
  lean: boolean;
  engine: RenderEngine;
  activeBackend: "webgl2" | "webgpu";
  webgpuSupported: boolean;
  gpuName: string;
  fps: number;
  drawCalls: number;
  showPerf: boolean;
  setQuality: (q: Quality, auto?: boolean) => void;
  setEngine: (e: RenderEngine) => void;
  setActiveBackend: (b: "webgl2" | "webgpu") => void;
  setTelemetry: (fps: number, drawCalls: number) => void;
  togglePerf: () => void;
  probeGpu: () => Promise<void>;
};

let probed = false;

export const useGraphics = create<GraphicsState>((set) => ({
  quality: guess(),
  autoLowered: false,
  lean: false,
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
      } catch {}
    }
    set({ quality, autoLowered: auto, lean: false });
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
