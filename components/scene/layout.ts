import type { Hall, Lot } from "@/lib/halls";
import { LANDMARKS, LANDMARK_RADIUS, viewPoint } from "@/lib/landmarks";
import { ANIMALS, PEN_RADIUS } from "@/lib/animals";
import { HUBS, clampToLand } from "@/lib/world/map";
import { spatial } from "@/lib/wasmSpatial";
import { FUN_ENTRY, SOLIDS } from "./villagePlan";
import { parkCollision } from "@/lib/park";
import { dinoCollision } from "@/lib/dinosaurs";
import { POND, POND_ENTRY, POND_R } from "@/lib/mindGarden";
import { today } from "@/lib/store";

export type BuildingDef = {
  lot: Lot;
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

export const LOTS: Record<Lot, Pick<BuildingDef, "pos" | "size" | "door">> = {
  west: { pos: [-18, -10], size: [10, 6.5, 9], door: [1, 0] },
  east: { pos: [18, -10], size: [9, 5.5, 8], door: [-1, 0] },
  north: { pos: [0, -26], size: [12, 8, 8], door: [0, 1] },
  southeast: { pos: [18, 12], size: [7, 4.5, 7], door: [-1, 0] },
  southwest: { pos: [-18, 12], size: [6, 4, 6], door: [1, 0] },
};

/** Interactive campus spots shared across halls. */
export const GUESTBOOK_POS: [number, number] = [-3.5, 8];
export const STUDY_ZONE_POS: [number, number] = [-8.5, 16];
export const CAMPFIRE_POS: [number, number] = [8.5, 16];
/** The big robot of the AI hall, or the shelf of modules in the coding hall, beside the north door. */
export const ROBOT_POS: [number, number] = [-4.7, -18.5];
export const ROBOT_ENTRY: [number, number] = [-4.7, -15.4];
/** Lemonade cart of the economy hall, west of the walk to its north building. */
export const LEMON_CART: [number, number] = [-5, -15.5];
export const CART_ENTRY: [number, number] = [-5, -12.6];
/** Shared bookcase outside the library, west of the walk to its north building. */
export const SHARE_SHELF: [number, number] = [-5, -15.5];
export const SHARE_ENTRY: [number, number] = [-5, -13.1];
/** The screen with live news of the AI and economy halls, or the sorting bars of the coding hall, west of the round yard. */
export const NEWS_POS: [number, number] = [-9.6, 22.6];
export const NEWS_ENTRY: [number, number] = [-9.6, 25.2];
/** Halls with something at ROBOT_POS. */
export const hasStands = (hall: Hall) => hall.kind === "ai" || hall.id === "coding";
/** Halls with a live news screen at NEWS_POS. */
export const hasScreen = (hall: Hall) => hall.kind === "ai" || hall.kind === "economy";
/** Halls with anything at NEWS_POS: the news screen, or the sorting bars. */
export const hasNewsStand = (hall: Hall) => hasScreen(hall) || hasStands(hall);
/** Halls with something round south of the plaza (a pond, a playground, a drawing floor, a harbour), which the lane goes round. */
export const hasYard = (hall: Hall) => hall.kind === "meditation" || hasNewsStand(hall);
export const OX_O_POS: [number, number] = [-5.2, 4.2];
export const OX_X_POS: [number, number] = [5.2, 4.2];
export const OX_ZONE_RADIUS = 2.7;

/**
 * Fishing pond. Move it by changing FISHING_POS; everything else follows.
 * The deck is on the north bank and anglers look south, so keep about 11 units free on that side for the camera.
 */
export const FISHING_POS: [number, number] = [31, 27];
export const FISHING_RADIUS = 6.5;
/** Where you step in to start, on the land side of the deck. */
export const FISHING_ENTRY: [number, number] = [FISHING_POS[0], FISHING_POS[1] - FISHING_RADIUS - 3];
/** Places to stand at the edge of the deck, so several people can fish side by side. */
export const FISHING_SEATS: [number, number][] = [0, -2.3, 2.3].map((dx) => [FISHING_POS[0] + dx, FISHING_POS[1] - FISHING_RADIUS]);

/** Flower beds around the plaza, as [from, to] angles that keep clear of the walks. */
export const FLOWER_BEDS: [number, number][] = [
  [172, 206],
  [234, 256],
  [284, 306],
  [334, 368],
].map(([a, b]) => [(a * Math.PI) / 180, (b * Math.PI) / 180]);
/** Benches in front of the flower beds, facing the fountain. */
export const BENCHES: [number, number][] = FLOWER_BEDS.map(([a, b]) => [Math.cos((a + b) / 2) * 8.75, Math.sin((a + b) / 2) * 8.75]);

export const STUDY_SEATS: { id: string; pos: [number, number]; yaw: number }[] = [
  { id: "seat-1", pos: [-9.8, 15.1], yaw: Math.PI },
  { id: "seat-2", pos: [-7.2, 15.1], yaw: Math.PI },
  { id: "seat-3", pos: [-9.8, 17.5], yaw: Math.PI },
  { id: "seat-4", pos: [-7.2, 17.5], yaw: Math.PI },
];

/** Vegetable beds of the cooking hall, west of the walk to its north building. */
export const GARDEN_BEDS: [number, number][] = [-17.8, -15.1, -12.4].map((z) => [-4.6, z]);
/** Regular solids of the math hall, on stands where the cooking hall has its beds. */
export const SOLID_STANDS: [number, number][] = [[-3.7, -12.2], [-5.7, -13.7], [-3.7, -15.2], [-5.7, -16.7], [-3.7, -18.2]];
/** The everyday-maths stall of the math hall, and where you stand in front of it. */
export const LIFE_POS: [number, number] = NEWS_POS;
export const LIFE_ENTRY: [number, number] = [NEWS_POS[0], NEWS_POS[1] + 2.9];
/** Halls with something on that lawn. */
export const hasGarden = (hall: Hall) => hall.kind === "cooking" || hall.kind === "math";
/** On the beds, or close enough to be in their way. */
export const inGarden = (x: number, z: number, gap: number) => GARDEN_BEDS.some(([bx, bz]) => Math.abs(x - bx) < 1.65 + gap && Math.abs(z - bz) < 0.85 + gap);

/** The dolmen and the rain gauge of the history hall, west of the walk to its north building: [x, z, radius]. */
export const DOLMEN: [number, number, number] = [-5.4, -17, 1.9];
export const RAIN_GAUGE: [number, number, number] = [-4.6, -12.2, 0.8];
/** On one of them, or close enough to be in its way. */
export const inRelics = (x: number, z: number, gap: number) => [DOLMEN, RAIN_GAUGE].some(([rx, rz, r]) => Math.hypot(x - rx, z - rz) < r + gap);

/** Buildings of the hall currently shown. Filled by setHallLayout() before the scene mounts. */
export const BUILDINGS: BuildingDef[] = [];
/** Round obstacles of the current hall (animal pens). */
export const PENS: { id: string; pos: [number, number]; r: number }[] = [];
/** Rings of the current hall that open a window, by panel id. */
export const SPOTS: { id: string; pos: [number, number] }[] = [];

function syncSpatialEngine() {
  const boxes = BUILDINGS.map((b) => {
    const [w, , d] = b.size;
    return {
      minX: b.pos[0] - w / 2,
      maxX: b.pos[0] + w / 2,
      minZ: b.pos[1] - d / 2,
      maxZ: b.pos[1] + d / 2,
    };
  });
  const circles: { x: number; z: number; r: number }[] = [
    { x: 0, z: 0, r: FOUNTAIN_RADIUS },
    { x: CAMPFIRE_POS[0], z: CAMPFIRE_POS[1], r: 1.35 },
    { x: FISHING_POS[0], z: FISHING_POS[1], r: FISHING_RADIUS - 0.5 },
    ...BENCHES.map(([x, z]) => ({ x, z, r: 0.7 })),
    ...LANDMARKS.map((l) => ({ x: l.pos[0], z: l.pos[1], r: LANDMARK_RADIUS })),
    ...SOLIDS.map(([x, z, r]) => ({ x, z, r })),
    // stations and terminals are long, so a circle for each end and one behind the door
    ...HUBS.flatMap((h) => [-3.4, 0, 3.4].map((s) => ({ x: h.building[0] - h.out[1] * s, z: h.building[1] + h.out[0] * s, r: s ? 2.9 : 2.25 }))),
    ...PENS.map((p) => ({ x: p.pos[0], z: p.pos[1], r: p.r })),
  ];
  spatial.setObstacles(boxes, circles);
  spatial.setLandmarks(
    LANDMARKS.map((l) => {
      const [vx, vz] = viewPoint(l);
      return { lx: l.pos[0], lz: l.pos[1], vx, vz };
    }),
  );
}

export function setHallLayout(hall: Hall) {
  BUILDINGS.length = 0;
  for (const b of hall.buildings) {
    BUILDINGS.push({ id: b.panel, label: b.label, emoji: b.emoji, color: b.color, roof: b.roof, lot: b.lot, ...LOTS[b.lot] });
  }
  PENS.length = 0;
  SPOTS.length = 0;
  SPOTS.push({ id: "fun", pos: FUN_ENTRY });
  if (hall.kind === "zoo") for (const a of ANIMALS) PENS.push({ id: a.id, pos: a.pen, r: PEN_RADIUS });
  if (hall.kind === "meditation") PENS.push({ id: "pond", pos: POND, r: POND_R });
  if (hall.kind === "cooking") for (const [x, z] of GARDEN_BEDS) for (const dx of [-0.9, 0.9]) PENS.push({ id: "garden", pos: [x + dx, z], r: 0.8 });
  if (hall.kind === "economy") {
    for (const dx of [-2.1, -0.9, 0.9]) PENS.push({ id: "cart", pos: [LEMON_CART[0] + dx, LEMON_CART[1]], r: 0.9 });
    SPOTS.push({ id: "econ:port", pos: POND_ENTRY }, { id: "econ:shop", pos: CART_ENTRY }, { id: "econ:now", pos: NEWS_ENTRY });
  }
  if (hall.kind === "library") for (const dx of [-1.1, 0, 1.1]) PENS.push({ id: "shelf", pos: [SHARE_SHELF[0] + dx, SHARE_SHELF[1]], r: 0.7 });
  if (hall.kind === "math") for (const pos of SOLID_STANDS) PENS.push({ id: "solid", pos, r: 0.65 });
  if (hall.kind === "math") for (const dx of [-1.3, 0, 1.3]) PENS.push({ id: "mart", pos: [LIFE_POS[0] + dx, LIFE_POS[1]], r: 1.1 });
  if (hall.kind === "history") for (const [x, z, r] of [DOLMEN, RAIN_GAUGE]) PENS.push({ id: "relic", pos: [x, z], r });
  if (hasStands(hall)) PENS.push({ id: "robot", pos: ROBOT_POS, r: 1.3 });
  if (hall.kind === "ai") SPOTS.push({ id: "ai:play", pos: POND_ENTRY }, { id: "ai:robot", pos: ROBOT_ENTRY }, { id: "ai:now", pos: NEWS_ENTRY });
  if (hall.id === "coding") SPOTS.push({ id: "code:turtle", pos: POND_ENTRY }, { id: "code:modules", pos: ROBOT_ENTRY }, { id: "code:algo", pos: NEWS_ENTRY });
  if (hasNewsStand(hall)) {
    PENS.push({ id: "yard", pos: POND, r: POND_R });
    for (const dx of [-1.6, 0, 1.6]) PENS.push({ id: "screen", pos: [NEWS_POS[0] + dx, NEWS_POS[1]], r: 0.8 });
  }
  syncSpatialEngine();
}

export function doorPoint(b: BuildingDef): [number, number] {
  const [w, , d] = b.size;
  const half = Math.abs(b.door[0]) > 0 ? w / 2 : d / 2;
  return [b.pos[0] + b.door[0] * (half + 1.2), b.pos[1] + b.door[1] * (half + 1.2)];
}

export const PLAZA_RADIUS = 6;
export const FOUNTAIN_RADIUS = 2.6;
export const INTERACT_DISTANCE = 3.2;

/** Push a point (x, z) out of buildings and obstacles using the WASM spatial engine; also keep it out of the sea. */
export function resolveCollision(x: number, z: number, r = 0.5): [number, number] {
  const [px, pz] = spatial.resolve(x, z, r, 1e6);
  const [nx, nz] = pz > 80 ? parkCollision(px, pz, r, today()) : dinoCollision(px, pz, r);
  return clampToLand(nx, nz);
}

/** Deterministic pseudo-random so trees land in the same place every visit. */
export function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Is anything as tall as a house within `reach` behind this spot, in the direction (dx, dz)? */
export function wallBehind(x: number, z: number, dx: number, dz: number, reach: number) {
  for (let k = 1.5; k <= reach + 1; k += 1) {
    const px = x + dx * k;
    const pz = z + dz * k;
    if (BUILDINGS.some((b) => Math.abs(px - b.pos[0]) < b.size[0] / 2 + 0.6 && Math.abs(pz - b.pos[1]) < b.size[2] / 2 + 0.6)) return true;
    if (SOLIDS.some(([sx, sz, r]) => r > 1.4 && Math.hypot(px - sx, pz - sz) < r)) return true;
    if (LANDMARKS.some((l) => Math.hypot(px - l.pos[0], pz - l.pos[1]) < LANDMARK_RADIUS)) return true;
  }
  return false;
}
