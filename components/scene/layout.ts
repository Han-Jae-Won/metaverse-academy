import type { PanelId } from "@/lib/store";
import { otherHall, type Hall } from "@/lib/halls";
import { LANDMARKS, LANDMARK_RADIUS } from "@/lib/landmarks";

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

/** Buildings of the hall currently shown. Filled by setHallLayout() before the scene mounts. */
export const BUILDINGS: BuildingDef[] = [];

export function setHallLayout(hall: Hall) {
  const other = otherHall(hall.id);
  const cb = hall.courseBuilding;
  BUILDINGS.length = 0;
  BUILDINGS.push(
    { id: "course", label: cb.label, emoji: cb.emoji, color: cb.color, roof: cb.roof, pos: [-18, -10], size: [10, 6.5, 9], door: [1, 0] },
    { id: "games", label: "게임존", emoji: "🎮", color: "#c4b5fd", roof: "#6d28d9", pos: [18, -10], size: [9, 5, 8], door: [-1, 0] },
    { id: "shop", label: "상점", emoji: "🛍️", color: "#fbcfe8", roof: "#db2777", pos: [18, 12], size: [7, 4.5, 7], door: [-1, 0] },
    { id: "hall", label: "수료증 홀", emoji: "🎓", color: "#bbf7d0", roof: "#15803d", pos: [0, -26], size: [12, 8, 8], door: [0, 1] },
    { id: "portal", label: `${other.name} 가는 문`, emoji: other.emoji, color: "#e0e7ff", roof: "#4338ca", pos: [-18, 12], size: [6, 4, 6], door: [1, 0] },
  );
}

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
  for (const l of LANDMARKS) {
    const dx = x - l.pos[0],
      dz = z - l.pos[1];
    const d = Math.hypot(dx, dz);
    const lr = LANDMARK_RADIUS + r;
    if (d < lr && d > 0.0001) {
      x = l.pos[0] + (dx / d) * lr;
      z = l.pos[1] + (dz / d) * lr;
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
