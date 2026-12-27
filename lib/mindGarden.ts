/** The lotus pond of the meditation hall: a flower opens for every day you meditate, and stones lead round it. */
type Vec2 = [number, number];

export const POND: Vec2 = [0, 26];
/** Water, and the ring of rocks round it that nobody can walk through. */
export const WATER_R = 5;
export const POND_R = 5.6;
/** Where you step in to look at the pond, on the plaza side. */
export const POND_ENTRY: Vec2 = [0, 17.2];

// ── flowers and visitors ─────────────────────────────────────────────────
export const MAX_BLOOMS = 40;
export const blooms = (days: string[]) => Math.min(new Set(days).size, MAX_BLOOMS);

/** What comes to the pond after so many days of meditation, in any order and with any gaps. */
export const VISITORS = [
  { days: 3, id: "koi", emoji: "🐟", name: "비단잉어", line: "비단잉어가 연못에 찾아왔어요" },
  { days: 7, id: "lights", emoji: "🏮", name: "물에 뜨는 등불", line: "물 위에 등불이 켜졌어요" },
  { days: 14, id: "tower", emoji: "🪨", name: "작은 섬과 돌탑", line: "연못 가운데에 돌탑이 섰어요" },
  { days: 30, id: "gold", emoji: "✨", name: "황금 연꽃", line: "황금 연꽃이 피었어요" },
] as const;
export const VISITOR_REWARD = 20;
export type VisitorId = (typeof VISITORS)[number]["id"];
export const visitorsAt = (n: number) => VISITORS.filter((v) => n >= v.days);
export const nextVisitor = (n: number) => VISITORS.find((v) => n < v.days);

/** Where the flowers float: a sunflower spiral, so any number of them is spread evenly, with the middle left for the island. */
export function bloomSpots(n: number): Vec2[] {
  return Array.from({ length: n }, (_, i) => {
    // the spiral runs from the middle out, so take it in a mixed order to have flowers everywhere from the start
    const j = (i * 17) % MAX_BLOOMS;
    const a = j * 2.39996 + 0.6;
    const r = Math.sqrt(2.4 ** 2 + (j / (MAX_BLOOMS - 1)) * (4.2 ** 2 - 2.4 ** 2));
    return [POND[0] + Math.cos(a) * r, POND[1] + Math.sin(a) * r];
  });
}

// ── walking round the pond ───────────────────────────────────────────────
export const STONE_COUNT = 12;
export const STONE_RING = 6.95;
/** Starts at the stone nearest the entry and goes round clockwise as seen from above. */
export const STONES: Vec2[] = Array.from({ length: STONE_COUNT }, (_, i) => {
  const a = -Math.PI / 2 + (i / STONE_COUNT) * Math.PI * 2;
  return [POND[0] + Math.cos(a) * STONE_RING, POND[1] + Math.sin(a) * STONE_RING];
});
/** Seconds of breath on each stone, and how near you must stand. */
export const STONE_BREATH = 4;
export const STONE_REACH = 1.25;
/** Farther from the pond than this and the walk is over. */
export const WALK_LIMIT = 13;

export type WalkState = { at: number; held: number };
export const WALK_START: WalkState = { at: 0, held: 0 };
export const walkDone = (w: WalkState) => w.at >= STONE_COUNT;
export const breathOn = (at: number) => (at % 2 ? "내쉬어요" : "들이쉬어요");

/** Standing on the next stone fills it with light; the one after it wakes when it is full. Stepping off only pauses it. */
export function walkStep(w: WalkState, x: number, z: number, dt: number): WalkState {
  if (walkDone(w)) return w;
  const [sx, sz] = STONES[w.at];
  if (Math.hypot(x - sx, z - sz) > STONE_REACH) return w;
  const held = w.held + dt;
  return held >= STONE_BREATH ? { at: w.at + 1, held: 0 } : { at: w.at, held };
}
export const onStone = (w: WalkState, x: number, z: number) => !walkDone(w) && Math.hypot(x - STONES[w.at][0], z - STONES[w.at][1]) <= STONE_REACH;
