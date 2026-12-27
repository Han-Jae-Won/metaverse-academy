import type { Hall, Lot } from "@/lib/halls";
import { LANDMARKS, LANDMARK_RADIUS, viewPoint } from "@/lib/landmarks";
import { ANIMALS, PEN_RADIUS } from "@/lib/animals";
import { HUBS, clampToLand } from "@/lib/world/map";
import { spatial } from "@/lib/wasmSpatial";
import { SOLIDS } from "./villagePlan";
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
/** The big robot of the AI hall, beside the north door. */
export const ROBOT_POS: [number, number] = [-4.7, -18.5];
export const ROBOT_ENTRY: [number, number] = [-4.7, -15.4];
/** Lemonade cart of the economy hall, west of the walk to its north building. */
export const LEMON_CART: [number, number] = [-5, -15.5];
export const CART_ENTRY: [number, number] = [-5, -12.6];
/** The screen with live news of the AI and economy halls, west of the round yard. */
export const NEWS_POS: [number, number] = [-9.6, 22.6];
export const NEWS_ENTRY: [number, number] = [-9.6, 25.2];
/** Halls with something round south of the plaza (a pond, a playground, a harbour), which the lane goes round. */
export const hasYard = (hall: Hall) => hall.kind === "meditation" || hasScreen(hall);
export const hasScreen = (hall: Hall) => hall.kind === "ai" || hall.kind === "economy";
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
/** On the beds, or close enough to be in their way. */
export const inGarden = (x: number, z: number, gap: number) => GARDEN_BEDS.some(([bx, bz]) => Math.abs(x - bx) < 1.65 + gap && Math.abs(z - bz) < 0.85 + gap);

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
    // stations and terminals are long, so two circles each
    ...HUBS.flatMap((h) => [-3.4, 3.4].map((s) => ({ x: h.building[0] - h.out[1] * s, z: h.building[1] + h.out[0] * s, r: 2.9 }))),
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
  if (hall.kind === "zoo") for (const a of ANIMALS) PENS.push({ id: a.id, pos: a.pen, r: PEN_RADIUS });
  if (hall.kind === "meditation") PENS.push({ id: "pond", pos: POND, r: POND_R });
  if (hall.kind === "cooking") for (const [x, z] of GARDEN_BEDS) for (const dx of [-0.9, 0.9]) PENS.push({ id: "garden", pos: [x + dx, z], r: 0.8 });
  if (hall.kind === "economy") {
    for (const dx of [-2.1, -0.9, 0.9]) PENS.push({ id: "cart", pos: [LEMON_CART[0] + dx, LEMON_CART[1]], r: 0.9 });
    SPOTS.push({ id: "econ:port", pos: POND_ENTRY }, { id: "econ:shop", pos: CART_ENTRY }, { id: "econ:now", pos: NEWS_ENTRY });
  }
  if (hall.kind === "ai") {
    PENS.push({ id: "robot", pos: ROBOT_POS, r: 1.3 });
    SPOTS.push({ id: "ai:play", pos: POND_ENTRY }, { id: "ai:robot", pos: ROBOT_ENTRY }, { id: "ai:now", pos: NEWS_ENTRY });
  }
  if (hasScreen(hall)) {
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
