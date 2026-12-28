import { ANIMALS, PEN_RADIUS, penViewPoint } from "@/lib/animals";
import { POND, STONE_RING } from "@/lib/mindGarden";
import { PIECES } from "@/lib/festival";
import { VILLAGERS } from "@/lib/storyChapters";
import { clearOfTransit } from "@/lib/world/map";
import { BENCHES, CAMPFIRE_POS, FISHING_ENTRY, GUESTBOOK_POS, LOTS, NEWS_ENTRY, SHARE_ENTRY, STUDY_ZONE_POS, seeded } from "./layout";
import { BAND_ENTRY, BOOK_ENTRY, FESTIVAL_ENTRY, FUN_ENTRY, LAB_ENTRY, PIZZA_ENTRY, RETRO_ENTRY, clearOfVillage } from "./villagePlan";

/** Middles of things that differ per hall or open a window; pieces keep away so walking up never does two things. */
const KEEP_AWAY: [number, number, number][] = [
  ...ANIMALS.flatMap((a): [number, number, number][] => [[...a.pen, PEN_RADIUS + 1.4], [...penViewPoint(a), 3.4]]),
  [...POND, STONE_RING + 1], // pond of the meditation hall, playground of the AI hall, harbour of the economy hall
  ...[BAND_ENTRY, BOOK_ENTRY, FESTIVAL_ENTRY, FUN_ENTRY, LAB_ENTRY, PIZZA_ENTRY, RETRO_ENTRY, FISHING_ENTRY, GUESTBOOK_POS, NEWS_ENTRY, SHARE_ENTRY].map((p): [number, number, number] => [...p, 4.2]),
  [...STUDY_ZONE_POS, 6],
  [...CAMPFIRE_POS, 5],
  ...BENCHES.map((p): [number, number, number] => [...p, 2]),
  ...VILLAGERS.map((v): [number, number, number] => [...v.spot, 3.6]),
];

const free = (x: number, z: number) =>
  clearOfVillage(x, z, 1.4) &&
  clearOfTransit(x, z, 1.4) &&
  KEEP_AWAY.every(([kx, kz, r]) => Math.hypot(x - kx, z - kz) > r) &&
  Object.values(LOTS).every(
    (b) =>
      !(Math.abs(x - b.pos[0]) < b.size[0] / 2 + 2 && Math.abs(z - b.pos[1]) < b.size[2] / 2 + 2) &&
      // not hidden behind a building from the camera, which looks north
      !(Math.abs(x - b.pos[0]) < b.size[0] / 2 + 1 && z < b.pos[1] && z > b.pos[1] - b.size[2] / 2 - 9) &&
      Math.hypot(x - b.pos[0] - b.door[0] * (b.size[0] / 2 + 1.2), z - b.pos[1] - b.door[1] * (b.size[2] / 2 + 1.2)) > 4.4,
  );

const cache = new Map<string, [number, number][]>();

/** Where the day's festival pieces lie: around the campus, the same for everyone in every hall. */
export function festivalSpots(day: string): [number, number][] {
  const hit = cache.get(day);
  if (hit) return hit;
  let h = 7;
  for (const ch of day) h = (h * 31 + ch.charCodeAt(0)) % 2147483646;
  const rnd = seeded(h + 1);
  for (let i = 0; i < 5; i++) rnd();
  const out: [number, number][] = [];
  for (let guard = 0; out.length < PIECES && guard < 6000; guard++) {
    // one in each eighth of the circle, so they lie all around; any side once that proves too tight
    const a = ((guard < 3000 ? out.length + rnd() : rnd() * PIECES) / PIECES) * Math.PI * 2;
    const r = 12.5 + rnd() * 26;
    const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
    if (free(x, z) && out.every(([px, pz]) => Math.hypot(px - x, pz - z) > 7)) out.push([x, z]);
  }
  cache.set(day, out);
  return out;
}
