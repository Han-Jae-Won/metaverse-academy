import { create } from "zustand";
import type { TimePhase } from "./timeOfDay";

/** A fireworks show: worked out from one seed, so everyone who starts the same show sees the same shells. */
export type ShellKind = "peony" | "ring" | "heart" | "star" | "willow" | "palm";
export type Shell = {
  /** Seconds into the show when it leaves the ground, and how long it climbs and burns. */
  at: number;
  rise: number;
  burn: number;
  kind: ShellKind;
  /** Across the view, -1..1 of what fits on screen, then height and depth in world units. */
  x: number;
  y: number;
  z: number;
  size: number;
  colors: [string, string];
};

/** Shells drawn at the same moment, at most. Shell i uses slot i % SLOTS. */
export const SLOTS = 13;
export const SHOW_SECONDS = 38;

const PAIRS: [string, string][] = [
  ["#ffcf4d", "#ff7a3d"],
  ["#ff5f7e", "#ffc2d1"],
  ["#5cc8ff", "#d6f3ff"],
  ["#b98bff", "#ff9be8"],
  ["#6df09a", "#f2ff8a"],
  ["#ff4d4d", "#ffe08a"],
];
const PINK: [string, string] = ["#ff5f8f", "#ffb3cb"];
const GOLD: [string, string] = ["#ffc95e", "#fff0c2"];

function random(seed: number) {
  let s = (Math.abs(Math.floor(seed)) % 2147483646) + 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/** Opening shells one by one, then pairs with shapes, then everything at once. */
export function makeShow(seed: number): Shell[] {
  const rnd = random(seed);
  for (let i = 0; i < 5; i++) rnd(); // nearby seeds start out alike
  const out: Shell[] = [];
  const tones = Math.floor(rnd() * PAIRS.length);
  const add = (at: number, kind: ShellKind, x: number, big = 1) => {
    const slow = kind === "willow";
    out.push({
      at,
      rise: 1.1,
      burn: slow ? 3.3 : 2.3,
      kind,
      x: x + (rnd() - 0.5) * 0.14,
      y: 10.5 + rnd() * 2.5,
      z: -14 - rnd() * 9,
      size: (4 + rnd() * 1.2) * big,
      colors: slow || kind === "palm" ? GOLD : kind === "heart" ? PINK : PAIRS[(tones + out.length) % PAIRS.length],
    });
  };
  const shapes: ShellKind[] = rnd() < 0.5 ? ["heart", "star", "ring", "palm"] : ["star", "ring", "heart", "palm"];
  for (let i = 0; i < 6; i++) add(i * 1.5, i % 3 === 2 ? "willow" : "peony", [-0.4, 0.4, 0, 0.55, -0.55, 0.1][i]);
  shapes.forEach((kind, i) => {
    add(9.5 + i * 3, kind, i % 2 ? 0.3 : -0.3, 1.1);
    add(10.6 + i * 3, i % 2 ? "peony" : "ring", i % 2 ? -0.5 : 0.5, 0.85);
  });
  for (let i = 0; i < 10; i++) add(22.8 + i * 0.5, i % 4 === 3 ? "palm" : "peony", ((i * 0.37) % 1.2) - 0.6);
  add(29.3, "willow", -0.5, 1.2);
  add(29.7, "willow", 0.5, 1.2);
  add(30.4, "heart", 0, 1.5);
  return out;
}

/** Unit direction of spark j of n. Hearts and stars are flat and face the viewer. */
export function sparkDir(kind: ShellKind, j: number, n: number): [number, number, number] {
  const a = (j / n) * Math.PI * 2;
  switch (kind) {
    case "ring":
      return [Math.cos(a), Math.sin(a) * 0.45, Math.sin(a) * 0.85];
    case "heart":
      return [Math.sin(a) ** 3, (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16, 0];
    case "star": {
      // walk along the ten edges between points and notches
      const e = (j / n) * 10;
      const i = Math.floor(e);
      const corner = (k: number) => {
        const r = k % 2 ? 0.42 : 1;
        const t = Math.PI / 2 + (k * Math.PI) / 5;
        return [Math.cos(t) * r, Math.sin(t) * r];
      };
      const [ax, ay] = corner(i);
      const [bx, by] = corner(i + 1);
      return [ax + (bx - ax) * (e - i), ay + (by - ay) * (e - i), 0];
    }
    case "palm": {
      // a few thick arms
      const arm = ((j % 9) / 9) * Math.PI * 2;
      const r = 0.45 + 0.55 * (Math.floor(j / 9) / Math.max(1, Math.ceil(n / 9) - 1));
      return [Math.cos(arm) * r, 0.55 * r, Math.sin(arm) * r];
    }
    default: {
      // a round shell, with every third spark (the second colour) in a smaller one inside
      const y = 1 - (2 * (j + 0.5)) / n;
      const r = Math.sqrt(1 - y * y);
      const s = j % 3 ? 1 : 0.55;
      return [Math.cos(j * 2.39996) * r * s, y * s, Math.sin(j * 2.39996) * r * s];
    }
  }
}

/** Evening shows start by the clock, so everyone on campus watches together. Clear of the hourly OX quiz. */
export const SHOW_MINUTES = [10, 25, 40, 55];

/** The scheduled show running now: its seed and how far in it is. */
export function scheduledShow(phase: TimePhase, nowMs: number): { seed: number; t: number } | null {
  if (phase !== "sunset" && phase !== "night") return null;
  const minute = Math.floor(nowMs / 60_000);
  const t = (nowMs % 60_000) / 1000;
  return SHOW_MINUTES.includes(minute % 60) && t < SHOW_SECONDS - 10 ? { seed: minute, t } : null;
}

export type Show = { seed: number; from: "me" | "clock" | "friend"; name?: string; /** Seconds already gone when it was started. */ t: number };

/** The show on screen now. Fireworks.tsx plays it and clears it at the end. */
export const useFireworks = create<{ show: Show | null }>(() => ({ show: null }));

let lastFriend = -Infinity;

/** Someone else on campus lit fireworks. One a minute, so nobody can fill the sky for everyone. */
export function friendFireworks(seed: unknown, name: string, now = Date.now()) {
  if (typeof seed !== "number" || !Number.isFinite(seed) || useFireworks.getState().show || now - lastFriend < 60_000) return;
  lastFriend = now;
  useFireworks.setState({ show: { seed, from: "friend", name, t: 0 } });
}

/** Light my own. Returns its seed to pass on to others, or null when a show is already on. */
export function launchFireworks(): number | null {
  if (useFireworks.getState().show) return null;
  const seed = Math.floor(Math.random() * 1e9);
  useFireworks.setState({ show: { seed, from: "me", t: 0 } });
  return seed;
}
