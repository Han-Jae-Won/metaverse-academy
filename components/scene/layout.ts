import type { PanelId } from "@/lib/store";

export type BuildingDef = {
  id: Exclude<PanelId, null | "plaza">;
  label: string;
  emoji: string;
  color: string;
  roof: string;
  pos: [number, number]; // x, z of building centre
  size: [number, number, number]; // w, h, d
  /** Direction the door faces (unit vector on xz). */
  door: [number, number];
};

export const BUILDINGS: BuildingDef[] = [
  { id: "english", label: "영어관", emoji: "🇬🇧", color: "#93c5fd", roof: "#1d4ed8", pos: [-18, -10], size: [9, 6, 8], door: [1, 0] },
  { id: "python", label: "파이썬관", emoji: "🐍", color: "#fde68a", roof: "#ca8a04", pos: [18, -10], size: [9, 6, 8], door: [-1, 0] },
  { id: "games", label: "게임존", emoji: "🎮", color: "#c4b5fd", roof: "#6d28d9", pos: [-18, 12], size: [9, 5, 8], door: [1, 0] },
  { id: "shop", label: "상점", emoji: "🛍️", color: "#fbcfe8", roof: "#db2777", pos: [18, 12], size: [7, 4.5, 7], door: [-1, 0] },
  { id: "hall", label: "수료증 홀", emoji: "🎓", color: "#bbf7d0", roof: "#15803d", pos: [0, -26], size: [12, 8, 8], door: [0, 1] },
];

export function doorPoint(b: BuildingDef): [number, number] {
  const [w, , d] = b.size;
  const half = Math.abs(b.door[0]) > 0 ? w / 2 : d / 2;
  return [b.pos[0] + b.door[0] * (half + 1.2), b.pos[1] + b.door[1] * (half + 1.2)];
}

export const WORLD_RADIUS = 42;
export const PLAZA_RADIUS = 6;
export const FOUNTAIN_RADIUS = 2.6;
export const INTERACT_DISTANCE = 3.2;

/** Push a point (x, z) out of buildings and the fountain; also keep it inside the world. */
export function resolveCollision(x: number, z: number, r = 0.5): [number, number] {
  for (const b of BUILDINGS) {
    const [w, , d] = b.size;
    const minX = b.pos[0] - w / 2 - r,
      maxX = b.pos[0] + w / 2 + r;
    const minZ = b.pos[1] - d / 2 - r,
      maxZ = b.pos[1] + d / 2 + r;
    if (x > minX && x < maxX && z > minZ && z < maxZ) {
      const dl = x - minX,
        dr = maxX - x,
        dt = z - minZ,
        db = maxZ - z;
      const m = Math.min(dl, dr, dt, db);
      if (m === dl) x = minX;
      else if (m === dr) x = maxX;
      else if (m === dt) z = minZ;
      else z = maxZ;
    }
  }
  const fd = Math.hypot(x, z);
  const fr = FOUNTAIN_RADIUS + r;
  if (fd < fr && fd > 0.0001) {
    x = (x / fd) * fr;
    z = (z / fd) * fr;
  }
  const wd = Math.hypot(x, z);
  if (wd > WORLD_RADIUS) {
    x = (x / wd) * WORLD_RADIUS;
    z = (z / wd) * WORLD_RADIUS;
  }
  return [x, z];
}

/** Deterministic pseudo-random so trees land in the same place every visit. */
export function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}
