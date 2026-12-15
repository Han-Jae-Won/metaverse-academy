import type { Hall, Lot } from "@/lib/halls";
import { LANDMARKS, LANDMARK_RADIUS } from "@/lib/landmarks";
import { ANIMALS, PEN_RADIUS } from "@/lib/animals";

export type BuildingDef = {
  /** Panel the door opens. */
  id: string;
  label: string;
  emoji: string;
  color: string;
  roof: string;
  pos: [number, number]; // x, z of building centre
  size: [number, number, number]; // w, h, d
  /** Direction the door faces (unit vector on xz). */
  door: [number, number];
};

const LOTS: Record<Lot, Pick<BuildingDef, "pos" | "size" | "door">> = {
  west: { pos: [-18, -10], size: [10, 6.5, 9], door: [1, 0] },
  east: { pos: [18, -10], size: [9, 5.5, 8], door: [-1, 0] },
  north: { pos: [0, -26], size: [12, 8, 8], door: [0, 1] },
  southeast: { pos: [18, 12], size: [7, 4.5, 7], door: [-1, 0] },
  southwest: { pos: [-18, 12], size: [6, 4, 6], door: [1, 0] },
};

/** Buildings of the hall currently shown. Filled by setHallLayout() before the scene mounts. */
export const BUILDINGS: BuildingDef[] = [];
/** Round obstacles of the current hall (animal pens). */
export const PENS: { id: string; pos: [number, number]; r: number }[] = [];

export function setHallLayout(hall: Hall) {
  BUILDINGS.length = 0;
  for (const b of hall.buildings) {
    BUILDINGS.push({ id: b.panel, label: b.label, emoji: b.emoji, color: b.color, roof: b.roof, ...LOTS[b.lot] });
  }
  PENS.length = 0;
  if (hall.kind === "zoo") for (const a of ANIMALS) PENS.push({ id: a.id, pos: a.pen, r: PEN_RADIUS });
  if (hall.kind === "meditation") PENS.push({ id: "pond", pos: [0, 26], r: 5.6 });
}

export function doorPoint(b: BuildingDef): [number, number] {
  const [w, , d] = b.size;
  const half = Math.abs(b.door[0]) > 0 ? w / 2 : d / 2;
  return [b.pos[0] + b.door[0] * (half + 1.2), b.pos[1] + b.door[1] * (half + 1.2)];
}

export const WORLD_RADIUS = 132;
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
  for (const p of PENS) {
    const dx = x - p.pos[0],
      dz = z - p.pos[1];
    const d = Math.hypot(dx, dz);
    const pr = p.r + r;
    if (d < pr && d > 0.0001) {
      x = p.pos[0] + (dx / d) * pr;
      z = p.pos[1] + (dz / d) * pr;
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
