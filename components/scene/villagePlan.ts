import { PROMENADE_R } from "@/lib/world/map";
import { PARKING_LOT } from "@/lib/drive";
import { BAND_POS } from "@/lib/bandNotes";

/** Where everything in the outer village stands. Angles are degrees from +x (east) toward +z (south). */
const polar = (deg: number, r: number): [number, number] => [Math.cos((deg * Math.PI) / 180) * r, Math.sin((deg * Math.PI) / 180) * r];
/** Turn that makes a model's front (+z) look at the plaza. */
export const faceIn = ([x, z]: [number, number]) => Math.atan2(-x, -z);

export type House = { pos: [number, number]; w: number; d: number; h: number; wall: string; roof: string };
const WALLS = ["#f6ead2", "#e9b7a1", "#a9c7c9", "#f0cf86", "#c9d3a8", "#e6c3cf", "#f8f3e9"];
const ROOFS = ["#b4533c", "#4d6a7c", "#8d4a3a", "#5c7a55", "#c07a3c"];
const lots: [number, number][] = [
  // north-west lane
  [204, 54.5], [212, 63], [217, 54], [226, 62], [231, 54], [240, 63], [245, 54.5],
  // south-west, behind the market
  [115, 61], [124, 60], [133, 62], [142, 60], [151, 62], [160, 56],
  // south-east, beyond the pond
  [33, 62], [43, 62], [53, 61], [63, 58],
];
export const HOUSES: House[] = lots.map(([deg, r], i) => ({
  pos: polar(deg, r),
  w: 4.4 + (i % 3) * 0.7,
  d: 3.8 + (i % 2) * 0.6,
  h: i % 4 === 1 ? 4.6 : 2.9,
  wall: WALLS[i % WALLS.length],
  roof: ROOFS[(i * 3) % ROOFS.length],
}));

export const STALLS = [123, 130, 137, 144, 151].map((deg, i) => ({ pos: polar(deg, 51), color: ["#c8553d", "#2f7f79", "#d99a2b", "#5b6fb0", "#b5476b"][i] }));
export const FERRIS: [number, number] = [35, -47];
export const CAROUSEL: [number, number] = [50, -30];
export const TENTS: { pos: [number, number]; color: string }[] = [
  { pos: [22, -55], color: "#c8553d" },
  { pos: [45, -41], color: "#2f7f79" },
];
export const WINDMILL: [number, number] = [-11, -62.5];
/** Flower field beside the windmill, as [x from, x to, z from, z to]. */
export const FIELDS: [number, number, number, number][] = [
  [-19, -3, -57, -50.5],
  [3, 15, -57, -50.5],
];
export const LIGHTHOUSE: [number, number] = [-25, -64];
/** The beach is on the north shore, because the camera looks north: you see the sea from it. */
export const PARASOLS = [277, 282, 287, 292, 262].map((deg) => polar(deg, 69.5));
/** Kept free for the fishing pond, its deck and the camera, as [x from, x to, z from, z to]. */
export const POND_LOT: [number, number, number, number] = [22, 40, 10, 36];

/** Retro corner: shop at RETRO_POS facing south with its yard in front. RETRO_ENTRY is where you step in to play. */
export const RETRO_POS: [number, number] = [-29.5, 19.5];
export const RETRO_ENTRY: [number, number] = [RETRO_POS[0] + 0.4, RETRO_POS[1] + 5.6];
/** Kept free for the shop, the yard and the view of them from the south. */
export const RETRO_LOT: [number, number, number, number] = [-38, -21.5, 16.5, 34];

/** Reading tree with the English picture books, facing south. BOOK_ENTRY is the rug where you sit down to read. */
export const BOOK_POS: [number, number] = [-26, -29];
export const BOOK_ENTRY: [number, number] = [BOOK_POS[0], BOOK_POS[1] + 4.8];
/** Kept free for the tree, its shelves and the view of them from the south. */
export const BOOK_LOT: [number, number, number, number] = [-33, -19, -33, -18];

/** The student's own cottage ("내 방" inside), and the spot in front of its gate where you go in. */
export const MY_HOUSE: House = HOUSES[6];
const [gateX, gateZ] = MY_HOUSE.pos;
export const MY_HOUSE_ENTRY: [number, number] = [gateX * (49 / Math.hypot(gateX, gateZ)), gateZ * (49 / Math.hypot(gateX, gateZ))];

/** Pizza shop on the way to the fair, facing south. PIZZA_ENTRY is where you step up to the counter. */
export const PIZZA_POS: [number, number] = [26, -29];
export const PIZZA_ENTRY: [number, number] = [PIZZA_POS[0], PIZZA_POS[1] + 4.8];
/** Kept free for the shop, its tables and the view of them from the south. */
export const PIZZA_LOT: [number, number, number, number] = [20, 32, -32, -18];

/** Open-air stage beside the fountain, facing south. BAND_ENTRY is where you step up to play. */
export const BAND_ENTRY: [number, number] = [BAND_POS[0], BAND_POS[1] + 3.3];
/** Places on the stage, the middle one first. */
export const BAND_SEATS: [number, number][] = [0, -1.6, 1.6, -3.1, 3.1].map((dx) => [BAND_POS[0] + dx, BAND_POS[1] - 0.6 + Math.abs(dx) * 0.2]);
/** Kept free for the stage and the view of it from the plaza. */
export const BAND_LOT: [number, number, number, number] = [2.6, 11.4, -19, -10.5];

/** Science lab on the lawn by the railway station, facing south. LAB_ENTRY is where you step up to the bench. */
export const LAB_POS: [number, number] = [-33.5, -14];
export const LAB_ENTRY: [number, number] = [LAB_POS[0], LAB_POS[1] + 4.8];
/** Kept free for the lab, its garden and the view of them from the south. */
export const LAB_LOT: [number, number, number, number] = [-39.5, -27.5, -17, -4];

/** Festival ground beside the east lane, facing south. FESTIVAL_ENTRY is where you step up to the stall. */
export const FESTIVAL_POS: [number, number] = [16, -1.8];
export const FESTIVAL_ENTRY: [number, number] = [FESTIVAL_POS[0] + 1.6, FESTIVAL_POS[1] + 3.2];
/** Kept free for the centrepiece, the stall and the view of them from the south. */
export const FESTIVAL_LOT: [number, number, number, number] = [11.6, 20.6, -5.6, 3];

/** Hands-on yard beside the west lane, facing south: one workbench in every hall. FUN_ENTRY is where you step up to it. */
export const FUN_POS: [number, number] = [-16, -2];
export const FUN_ENTRY: [number, number] = [FUN_POS[0], FUN_POS[1] + 3.1];
/** Kept free for the bench, the kite and the view of them from the south. */
export const FUN_LOT: [number, number, number, number] = [-20.6, -11.6, -5.2, 3];

/** Kept free for the parking place and the view of it from the south. */
const PARKING_VIEW: [number, number, number, number] = [PARKING_LOT[0] - 3, PARKING_LOT[1] + 3, PARKING_LOT[2] - 1.5, PARKING_LOT[3] + 9];

/** Solid things, as [x, z, radius]. */
export const SOLIDS: [number, number, number][] = [
  ...HOUSES.map((h): [number, number, number] => [...h.pos, Math.max(h.w, h.d) / 2 + 0.3]),
  ...STALLS.map((s): [number, number, number] => [...s.pos, 1.5]),
  ...TENTS.map((t): [number, number, number] => [...t.pos, 2.9]),
  [...FERRIS, 3.4],
  [...CAROUSEL, 4.3],
  [...WINDMILL, 2.6],
  [...LIGHTHOUSE, 2.2],
  ...[-3, 0, 3].map((dx): [number, number, number] => [RETRO_POS[0] + dx, RETRO_POS[1], 2.4]),
  [...BOOK_POS, 1.9],
  ...[-1, 1].map((e): [number, number, number] => [BOOK_POS[0] + e * 3.7, BOOK_POS[1] + 1.1, 1.3]),
  ...[-2, 2].map((dx): [number, number, number] => [PIZZA_POS[0] + dx, PIZZA_POS[1], 2.5]),
  ...[-2.2, 0, 2.2].map((dx): [number, number, number] => [BAND_POS[0] + dx, BAND_POS[1] - 3, 1.2]),
  ...[-2, 2].map((dx): [number, number, number] => [LAB_POS[0] + dx, LAB_POS[1], 2.5]),
  ...[-1.5, 0, 1.5].map((dx): [number, number, number] => [FUN_POS[0] + dx, FUN_POS[1], 1.3]),
  [FESTIVAL_POS[0] - 1.9, FESTIVAL_POS[1] - 0.9, 1.5],
  [FESTIVAL_POS[0] + 2.2, FESTIVAL_POS[1] - 0.6, 1.5],
];

const inBox = (x: number, z: number, [x0, x1, z0, z1]: [number, number, number, number], pad: number) => x > x0 - pad && x < x1 + pad && z > z0 - pad && z < z1 + pad;
/** Lawn of the outer village with nothing built on it (lanes and transit are checked separately). */
export function clearOfVillage(x: number, z: number, gap: number) {
  return (
    Math.abs(Math.hypot(x, z) - PROMENADE_R) > gap + 1.4 &&
    SOLIDS.every(([sx, sz, r]) => Math.hypot(x - sx, z - sz) > r + gap) &&
    Math.hypot(x - FERRIS[0], z - FERRIS[1]) > 8 + gap &&
    !FIELDS.some((f) => inBox(x, z, f, gap)) &&
    !inBox(x, z, POND_LOT, 0) &&
    !inBox(x, z, RETRO_LOT, 0) &&
    !inBox(x, z, BOOK_LOT, 0) &&
    Math.hypot(x - MY_HOUSE_ENTRY[0], z - MY_HOUSE_ENTRY[1]) > 2.2 + gap &&
    !inBox(x, z, PIZZA_LOT, 0) &&
    !inBox(x, z, BAND_LOT, 0) &&
    !inBox(x, z, LAB_LOT, 0) &&
    !inBox(x, z, FESTIVAL_LOT, 0) &&
    !inBox(x, z, FUN_LOT, 0) &&
    !inBox(x, z, PARKING_VIEW, 0) &&
    // open view from the flower field to the beach
    !(z < -57 && x > -7 && x < 27)
  );
}
