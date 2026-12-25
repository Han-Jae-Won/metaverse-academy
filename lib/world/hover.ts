import type { Vec2 } from "./map";

/** Flight paths of the helicopter and the hot-air balloon: straight up, across, and straight down. */
export type Hover = "heli" | "balloon";
export type Bend = [Vec2, Vec2];

export const ease = (u: number) => u * u * (3 - 2 * u);
export const clamp01 = (u: number) => Math.max(0, Math.min(1, u));
const dist = (a: Vec2, b: Vec2) => Math.hypot(b[0] - a[0], b[1] - a[1]);

export function bezier(p: Vec2, [b, c]: Bend, q: Vec2, e: number): Vec2 {
  const v = 1 - e;
  const at = (i: 0 | 1) => v * v * v * p[i] + 3 * v * v * e * b[i] + 3 * v * e * e * c[i] + e * e * e * q[i];
  return [at(0), at(1)];
}

/** From one spot to another, coming in along `face` so that you arrive looking at the landmark. */
export function hoverPath(from: Vec2, to: Vec2, face?: Vec2): { from: Vec2; to: Vec2; bend: Bend } {
  const d = dist(from, to);
  const dir: Vec2 = d > 0.01 ? [(to[0] - from[0]) / d, (to[1] - from[1]) / d] : (face ?? [0, -1]);
  const end = face ?? dir;
  const k = Math.max(d * 0.3, 1);
  return { from, to, bend: [[from[0] + dir[0] * k, from[1] + dir[1] * k], [to[0] - end[0] * k, to[1] - end[1] * k]] };
}

/** The balloon takes its time; "바로 도착" is there for anyone in a hurry. */
export const hoverSeconds = (mode: Hover, d: number) => (mode === "heli" ? 6 + d / 170 : 9 + d / 90);

/** Cruising height, clear of every landmark. */
export const HOVER_HEIGHT: Record<Hover, number> = { heli: 36, balloon: 38 };
const RISE = 0.16;
const SINK = 0.2;

export function hoverPoint(mode: Hover, from: Vec2, bend: Bend, to: Vec2, u: number) {
  u = clamp01(u);
  // sideways movement starts and ends while it is still well off the ground
  const s = clamp01((u - 0.08) / 0.82);
  const e = ease(s);
  const [x, z] = bezier(from, bend, to, e);
  const v = 1 - e;
  const slope = (i: 0 | 1) => v * v * (bend[0][i] - from[i]) + 2 * v * e * (bend[1][i] - bend[0][i]) + e * e * (to[i] - bend[1][i]);
  const y = HOVER_HEIGHT[mode] * ease(clamp01(Math.min(u / RISE, (1 - u) / SINK)));
  // a helicopter dips its nose to gain speed and lifts it to brake
  const pitch = mode === "heli" ? -0.2 * Math.cos(Math.PI * s) * Math.min(1, s * 8, (1 - s) * 8) : 0;
  return { x, y, z, yaw: Math.atan2(slope(0), slope(1)), pitch };
}
