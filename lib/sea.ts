import { BRIDGE, JETTY, RAIL_LINES, ZONES, clampToLand, coastR, offshore, trackY, zoneAt, type Vec2, type Zone } from "./world/map.ts";

/** Sailing: how the boat moves, where it can go, and the bottles that drift at sea. No stores or browser code here, so it can be tested. */
export type Boat = { x: number; z: number; /** Direction for atan2(x, z). */ yaw: number; v: number };
export type Helm = { /** -1 left .. 1 right */ turn: number; /** -1 back .. 1 ahead */ go: number; fast: boolean };

export const CRUISE = 17;
export const FAST = 30;
const REVERSE = 5;
/** Nothing lies further out than this. */
const WORLD: [number, number, number, number] = [-760, 1000, -520, 820];

/** Where you step into the boat, and where the boat then lies. */
export const BOARD: Vec2 = [0, -84];
export const BERTH: Boat = { x: 4.4, z: -88, yaw: Math.PI, v: 0 };
/** Where you step in to surf, on the beach beside the jetty. */
export const SURF_ENTRY: Vec2 = [-5.2, -69.5];
/** Open water with nothing behind it, where the surfing wave runs. */
export const SURF_SPOT: Vec2 = [20, -160];

const HULL = 3.6;
/** Keep the boat off the beaches, the jetty, the footbridge and the low ends of the railways. */
export function keepAfloat(x: number, z: number): Vec2 {
  x = Math.max(WORLD[0], Math.min(WORLD[1], x));
  z = Math.max(WORLD[2], Math.min(WORLD[3], z));
  const box = (half: number, from: number, to: number) => {
    const e = [half + x, half - x, z - from, to - z];
    const m = Math.min(...e);
    if (m <= 0) return;
    if (m === e[0]) x = -half;
    else if (m === e[1]) x = half;
    else if (m === e[2]) z = from;
    else z = to;
  };
  box(JETTY.half + 1.5, JETTY.from - 1.8, JETTY.to);
  box(BRIDGE.half + 1.8, BRIDGE.from - 4, BRIDGE.to + 4);
  for (const l of RAIL_LINES) {
    const d = Math.hypot(l.to[0] - l.from[0], l.to[1] - l.from[1]);
    const ux = (l.to[0] - l.from[0]) / d;
    const uz = (l.to[1] - l.from[1]) / d;
    const along = (x - l.from[0]) * ux + (z - l.from[1]) * uz;
    // the mast passes under the deck once it is high enough
    if (along < 0 || along > d || trackY(along, d) > 5.7) continue;
    const side = -(x - l.from[0]) * uz + (z - l.from[1]) * ux;
    if (Math.abs(side) > 3) continue;
    const push = (side < 0 ? -3 : 3) - side;
    x -= uz * push;
    z += ux * push;
  }
  for (const zone of ZONES) {
    const dx = x - zone.pos[0];
    const dz = z - zone.pos[1];
    const d = Math.hypot(dx, dz) || 1;
    const min = coastR(zone, Math.atan2(dz, dx)) + HULL;
    if (d >= min) continue;
    x = zone.pos[0] + (dx / d) * min;
    z = zone.pos[1] + (dz / d) * min;
  }
  return [x, z];
}

export function stepBoat(b: Boat, helm: Helm, dt: number) {
  // turning alone still makes a little way, so a thumb pushed sideways is never stuck
  const go = helm.go || Math.abs(helm.turn) * 0.35;
  const want = go < 0 ? go * REVERSE : go * (helm.fast ? FAST : CRUISE);
  const rate = Math.abs(want) > Math.abs(b.v) ? 1.1 : 0.7;
  b.v += (want - b.v) * Math.min(1, dt * rate);
  const grip = 0.35 + 0.65 * Math.min(1, Math.abs(b.v) / CRUISE);
  b.yaw -= helm.turn * 1.35 * grip * dt * (b.v < -0.5 ? -1 : 1);
  const nx = b.x + Math.sin(b.yaw) * b.v * dt;
  const nz = b.z + Math.cos(b.yaw) * b.v * dt;
  const [x, z] = keepAfloat(nx, nz);
  // scraping along a shore slows you down
  if (Math.hypot(x - nx, z - nz) > 0.01) b.v *= Math.max(0, 1 - dt * 3);
  b.x = x;
  b.z = z;
}

/** Where you would step out here, or null when no shore is close enough. */
export function landing(x: number, z: number): { zone: Zone; at: Vec2 } | null {
  const zone = zoneAt(x, z);
  if (Math.hypot(x - BOARD[0], z - BOARD[1]) < 9) return { zone, at: BOARD };
  if (offshore(x, z) > 11) return null;
  const at = clampToLand(x, z);
  // a step or two up the beach
  const d = Math.hypot(at[0] - zone.pos[0], at[1] - zone.pos[1]) || 1;
  return { zone, at: [at[0] - ((at[0] - zone.pos[0]) / d) * 1.5, at[1] - ((at[1] - zone.pos[1]) / d) * 1.5] };
}

// ── messages in bottles ──────────────────────────────────────────────────
export const BOTTLE_COUNT = 8;
export const BOTTLE_REACH = 4.5;
export const LETTERS: { en: string; ko: string }[] = [
  { en: "Hello from the other side of the sea!", ko: "바다 건너편에서 인사를 보내요!" },
  { en: "The sea is calm today.", ko: "오늘은 바다가 잔잔해요." },
  { en: "Which way is north?", ko: "어느 쪽이 북쪽이에요?" },
  { en: "Let's set sail!", ko: "출항합시다!" },
  { en: "I can see land!", ko: "육지가 보여요!" },
  { en: "Follow the lighthouse.", ko: "등대를 따라가세요." },
  { en: "Look, a dolphin is jumping!", ko: "봐요, 돌고래가 뛰어올라요!" },
  { en: "How far is the island?", ko: "그 섬은 얼마나 멀어요?" },
  { en: "Please write back to me.", ko: "저에게 답장해 주세요." },
  { en: "The wind is getting stronger.", ko: "바람이 점점 세지고 있어요." },
  { en: "Don't forget your life jacket.", ko: "구명조끼를 잊지 마세요." },
  { en: "I have been sailing for a week.", ko: "저는 일주일째 항해하고 있어요." },
  { en: "We are all in the same boat.", ko: "우리는 모두 같은 처지예요." },
  { en: "Take it slow and enjoy the view.", ko: "천천히 가며 경치를 즐겨요." },
  { en: "What is on your side of the ocean?", ko: "당신이 있는 바다 쪽에는 무엇이 있나요?" },
  { en: "Every big trip starts with one step.", ko: "모든 큰 여행은 한 걸음에서 시작해요." },
  { en: "The water is as clear as glass.", ko: "물이 유리처럼 맑아요." },
  { en: "Turn left at the red buoy.", ko: "빨간 부표에서 왼쪽으로 도세요." },
  { en: "Have you ever seen a whale?", ko: "고래를 본 적이 있나요?" },
  { en: "I was here before you!", ko: "제가 당신보다 먼저 왔어요!" },
  { en: "It might rain this afternoon.", ko: "오늘 오후에 비가 올지도 몰라요." },
  { en: "There are plenty of fish in the sea.", ko: "바다에 물고기는 많아요. 기회는 또 있어요." },
  { en: "Smooth seas never made a skilled sailor.", ko: "잔잔한 바다는 훌륭한 뱃사람을 만들지 못해요." },
  { en: "You found me! Have a great day.", ko: "저를 찾았네요! 좋은 하루 보내세요." },
];

export type Bottle = { at: Vec2; letter: { en: string; ko: string } };
const cache = new Map<string, Bottle[]>();
/** Today's bottles, the same for everyone: in open water around the village, clear of shores and rails. */
export function bottlesOf(day: string): Bottle[] {
  const hit = cache.get(day);
  if (hit) return hit;
  let s = 11;
  for (const c of day) s = (s * 31 + c.charCodeAt(0)) % 2147483647;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 5; i++) rnd();
  const letters = [...LETTERS];
  const out: Bottle[] = [];
  for (let guard = 0; out.length < BOTTLE_COUNT && guard < 4000; guard++) {
    const a = rnd() * Math.PI * 2;
    const r = 115 + rnd() * 165;
    const at: Vec2 = [Math.cos(a) * r, Math.sin(a) * r];
    const [kx, kz] = keepAfloat(...at);
    if (offshore(...at) < 14 || Math.hypot(kx - at[0], kz - at[1]) > 0 || Math.hypot(at[0] - SURF_SPOT[0], at[1] - SURF_SPOT[1]) < 40) continue;
    if (out.some((b) => Math.hypot(b.at[0] - at[0], b.at[1] - at[1]) < 50)) continue;
    out.push({ at, letter: letters.splice(Math.floor(rnd() * letters.length), 1)[0] });
  }
  cache.set(day, out);
  return out;
}
