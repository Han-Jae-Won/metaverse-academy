import { CAMPFIRE_POS, FISHING_POS } from "@/components/scene/layout";
import { BOOK_POS, CAROUSEL, FERRIS, LAB_POS, PIZZA_POS, RETRO_ENTRY, STALLS, TENTS, WINDMILL } from "@/components/scene/villagePlan";
import { ANIMALS } from "./animals";
import type { Hall } from "./halls";
import { BRIDGE, HUBS, JETTY, PROMENADE_R, distToSegment, offshore, villageLanes, zoneAt, type TripMode, type Vec2 } from "./world/map";

/**
 * What you hear where. Only one place sounds at a time: a looping recording of that place, and now and then
 * a short sound that belongs to it. To add a place, add a row to PLACES and a circle to `circlesOf`.
 * The recordings are in public/sounds (sources in public/sounds/CREDITS.md); lib/soundscape.ts plays them.
 */
export type Spot = { clip: string; gain: number; /** Not at night. */ day?: boolean };
export type Place = {
  /** The loop, and the one that replaces it at night. */
  bed: string;
  night?: string;
  gain: number;
  spots?: Spot[];
  /** Seconds between short sounds, at least and at most. */
  every?: Vec2;
};

const GULLS: Spot[] = [
  { clip: "s-gull", gain: 0.2, day: true },
  { clip: "s-gull2", gain: 0.2, day: true },
];
const CHIMES: Spot[] = [
  { clip: "s-chime", gain: 0.3 },
  { clip: "s-chime2", gain: 0.3 },
];

export const PLACES = {
  // around the plaza
  village: { bed: "village-day", night: "night", gain: 0.45 },
  fountain: { bed: "fountain", gain: 0.6 },
  campfire: { bed: "campfire", gain: 1 },
  garden: { bed: "garden", gain: 0.45, spots: [{ clip: "s-bowl", gain: 0.3 }], every: [14, 26] },
  zoo: { bed: "zoo", gain: 0.45 },
  lion: { bed: "zoo", gain: 0.45, spots: [{ clip: "s-lion", gain: 0.6 }], every: [9, 18] },

  // in the village
  pond: { bed: "pond-day", night: "pond-night", gain: 0.55, spots: [{ clip: "s-duck", gain: 0.25, day: true }], every: [12, 26] },
  market: { bed: "market", night: "night", gain: 0.6 },
  fair: { bed: "fair", gain: 0.6, spots: [{ clip: "s-kids", gain: 0.3 }], every: [10, 22] },
  windmill: { bed: "windmill", gain: 0.55 },
  station: { bed: "station", gain: 0.55, spots: [{ clip: "s-train", gain: 0.6 }, { clip: "s-whistle", gain: 0.25 }], every: [12, 24] },
  airport: { bed: "airport", gain: 0.6, spots: [{ clip: "s-jet", gain: 0.6 }], every: [14, 30] },
  pizza: { bed: "kitchen", gain: 0.6, spots: [{ clip: "s-dishes", gain: 0.3 }], every: [7, 16] },
  kitchen: { bed: "kitchen", gain: 0.55, spots: [{ clip: "s-dishes", gain: 0.3 }], every: [7, 16] },
  library: { bed: "village-day", night: "night", gain: 0.2, spots: CHIMES, every: [12, 26] },
  stall: { bed: "village-day", night: "night", gain: 0.3, spots: [{ clip: "s-dishes", gain: 0.2 }], every: [9, 20] },
  books: { bed: "village-day", night: "night", gain: 0.3, spots: CHIMES, every: [8, 18] },
  lab: { bed: "lab", gain: 0.5, spots: [{ clip: "s-bubbles", gain: 0.3 }], every: [7, 15] },
  retro: { bed: "playground", night: "night", gain: 0.5, spots: [{ clip: "s-kids", gain: 0.3, day: true }], every: [10, 20] },

  // the sea, and the islands beyond it
  beach: { bed: "beach", gain: 0.75, spots: GULLS, every: [9, 22] },
  park: { bed: "park", night: "night", gain: 0.5 },
  asia: { bed: "asia", night: "night", gain: 0.45, spots: [{ clip: "s-gong", gain: 0.3 }, ...CHIMES], every: [16, 32] },
  europe: { bed: "europe", night: "night", gain: 0.45, spots: [{ clip: "s-bells", gain: 0.3 }], every: [20, 40] },
  africa: { bed: "savanna", gain: 0.45, spots: [{ clip: "s-eagle", gain: 0.25, day: true }, { clip: "s-lion", gain: 0.3 }], every: [16, 34] },
  oceania: { bed: "zoo", night: "oceania-night", gain: 0.4, spots: [{ clip: "s-kookaburra", gain: 0.25, day: true }, { clip: "s-whipbird", gain: 0.3, day: true }], every: [14, 30] },
  samerica: { bed: "samerica-day", night: "samerica-night", gain: 0.5, spots: [{ clip: "s-parrot", gain: 0.25, day: true }], every: [14, 30] },
  namerica: { bed: "namerica", night: "night", gain: 0.5, spots: [{ clip: "s-crow", gain: 0.2, day: true }], every: [16, 34] },
  dino: { bed: "samerica-day", night: "samerica-night", gain: 0.55, spots: [{ clip: "s-lion", gain: 0.38 }, { clip: "s-eagle", gain: 0.25, day: true }], every: [10, 22] },

  // on the way
  boat: { bed: "boat", gain: 0.7, spots: GULLS, every: [12, 28] },
  ship: { bed: "boat", gain: 0.75, spots: [...GULLS, { clip: "s-whistle", gain: 0.22 }], every: [11, 24] },
  surf: { bed: "surf", gain: 0.7 },
  snorkel: { bed: "surf", gain: 0.45, spots: [{ clip: "s-bubbles", gain: 0.35 }], every: [4, 9] },
  submarine: { bed: "surf", gain: 0.2, spots: [{ clip: "s-bubbles", gain: 0.5 }], every: [3, 6] },
  train: { bed: "train", gain: 0.8 },
  plane: { bed: "plane", gain: 0.6 },
  heli: { bed: "heli", gain: 0.55 },
  balloon: { bed: "windmill", gain: 0.6, spots: [{ clip: "s-burner", gain: 0.4 }], every: [3, 6] },
  car: { bed: "car", gain: 0.7 },
} satisfies Record<string, Place>;
export type PlaceId = keyof typeof PLACES;
export const placeOf = (id: PlaceId): Place => PLACES[id];
export const bedOf = (id: PlaceId, night: boolean) => (night && placeOf(id).night) || placeOf(id).bed;

type Circle = { id: PlaceId; at: Vec2; r: number };
const middle = (list: Vec2[]): Vec2 => [list.reduce((a, p) => a + p[0], 0) / list.length, list.reduce((a, p) => a + p[1], 0) / list.length];

const COMMON: Circle[] = [
  { id: "fountain", at: [0, 0], r: 9.5 },
  { id: "campfire", at: CAMPFIRE_POS, r: 7 },
  { id: "pond", at: FISHING_POS, r: 12 },
  { id: "market", at: middle(STALLS.map((s) => s.pos)), r: 13 },
  { id: "fair", at: FERRIS, r: 13 },
  { id: "fair", at: CAROUSEL, r: 11 },
  ...TENTS.map((t): Circle => ({ id: "fair", at: t.pos, r: 7 })),
  { id: "windmill", at: WINDMILL, r: 10 },
  { id: "pizza", at: PIZZA_POS, r: 9 },
  { id: "books", at: BOOK_POS, r: 9 },
  { id: "lab", at: LAB_POS, r: 8 },
  { id: "retro", at: RETRO_ENTRY, r: 8 },
  ...HUBS.map((h): Circle => ({ id: h.kind, at: h.spot, r: 12 })),
];

/** Circles that sound on the campus of this hall. */
export function circlesOf(kind: Hall["kind"]): Circle[] {
  if (kind === "zoo") return [...COMMON, ...ANIMALS.map((a): Circle => ({ id: a.id === "lion" ? "lion" : "zoo", at: a.pen, r: 8 }))];
  if (kind === "meditation") return [...COMMON, { id: "garden", at: [0, 26], r: 10 }];
  if (kind === "library") return [...COMMON, { id: "library", at: [-12, -10], r: 7 }];
  if (kind === "economy") return [...COMMON, { id: "stall", at: [-12, -10], r: 7 }, { id: "pond", at: [0, 26], r: 10 }];
  if (kind === "cooking") return [...COMMON, { id: "kitchen", at: [-12, -10], r: 7 }];
  return COMMON;
}

/** `near` is 1 in the middle of a place and 0 at its edge; `side` runs from -1 (left on the screen) to 1. */
export type Heard = { id: PlaceId; near: number; side: number };

/** Width of the strip along the shore where you hear the waves. */
const SHORE = 10;
/** The place you are hearing reaches a little farther, so walking along an edge does not flip back and forth. */
const KEEP = 1.2;

export function placeAt(x: number, z: number, kind: Hall["kind"], prev?: PlaceId): Heard {
  let best: Heard | null = null;
  let bestK = 1;
  for (const c of circlesOf(kind)) {
    const k = Math.hypot(x - c.at[0], z - c.at[1]) / (c.r * (c.id === prev ? KEEP : 1));
    if (k < bestK) {
      bestK = k;
      best = { id: c.id, near: 1 - k, side: Math.max(-1, Math.min(1, (c.at[0] - x) / c.r)) };
    }
  }
  if (best) return best;
  const out = offshore(x, z);
  const strip = SHORE * (prev === "beach" ? KEEP : 1);
  if (out > -strip) return { id: "beach", near: Math.min(1, (out + strip) / strip), side: 0 };
  return { id: zoneAt(x, z).id, near: 1, side: 0 };
}

/** Rides, sailing and surfing sound like themselves wherever they are. */
export function heardNow(s: { x: number; z: number; kind: Hall["kind"]; ride: TripMode | null; sailing: boolean; panel: string | null; fire: boolean }, prev?: PlaceId): Heard {
  if (s.ride) return { id: s.ride, near: 1, side: 0 };
  if (s.panel === "surf" || s.panel === "swim") return { id: "surf", near: 1, side: 0 };
  if (s.panel === "snorkel") return { id: "snorkel", near: 1, side: 0 };
  if (s.panel === "submarine") return { id: "submarine", near: 1, side: 0 };
  if (s.sailing) return { id: "boat", near: 1, side: 0 };
  if (s.fire) return { id: "campfire", near: 1, side: 0 };
  return placeAt(s.x, s.z, s.kind, prev);
}

/** Windows that are part of the place outside. Every other window is for listening, recording or thinking, so it is quiet. */
const OUTDOORS: Record<string, number> = { fishing: 0.7, golf: 0.7, surf: 0.8, swim: 0.8, snorkel: 0.65, submarine: 0.7, landmark: 0.4, dino: 0.55 };

/** How much of the place may be heard, 0 to 1: it makes way for anything you listen to on purpose. */
export function roomFor(s: { hidden: boolean; speaking: boolean; studying: boolean; panel: string | null; notes: boolean; fireworks: boolean }) {
  if (s.hidden || s.speaking || s.studying) return 0;
  if (s.notes) return 0.12;
  const open = s.panel ? (OUTDOORS[s.panel.split(":")[0]] ?? 0) : 1;
  return s.fireworks ? open * 0.35 : open;
}

// ── footsteps ────────────────────────────────────────────────────────────
export type Ground = "grass" | "stone" | "sand" | "wood";
const LANES = villageLanes(false);

export function groundAt(x: number, z: number): Ground {
  if (Math.abs(x) <= BRIDGE.half && z >= BRIDGE.from && z <= BRIDGE.to) return "wood";
  if (Math.abs(x) <= JETTY.half && z >= JETTY.from && z <= JETTY.to) return "wood";
  if (offshore(x, z) > -6) return "sand";
  if (zoneAt(x, z).id !== "village") return "grass";
  const r = Math.hypot(x, z);
  if (r < 8 || Math.abs(r - PROMENADE_R) < 1.6) return "stone";
  return LANES.some((l) => l.some((p, i) => i > 0 && distToSegment(x, z, l[i - 1], p) < 1.2)) ? "stone" : "grass";
}
