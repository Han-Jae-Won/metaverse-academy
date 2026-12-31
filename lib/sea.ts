import { BRIDGE, JETTY, RAIL_LINES, ZONES, clampToLand, coastR, offshore, onLand, trackY, zoneAt, zoneOf, type Vec2, type Zone } from "./world/map.ts";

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
/** Halfway along the jetty, where the submarine lies alongside, and the place far from every island where the dive is drawn. */
export const SUB_ENTRY: Vec2 = [0, -77.5];
export const SUB_BERTH: Vec2 = [-3.9, -77.5];
export const DIVE_SPOT: Vec2 = [0, -2000];
/** Coral reef snorkeling stand on the north-east beach, and the calm lagoon out at sea. */
export const SNORKEL_ENTRY: Vec2 = [31.5, -60.5];
export const SNORKEL_SPOT: Vec2 = [105, -165];
/** Open-water buoy swim start on the north-west beach, and the race lane out at sea. */
export const SWIM_ENTRY: Vec2 = [-15.5, -66.5];
export const SWIM_SPOT: Vec2 = [-45, -175];
/** Ocean cleanup and seashell guide board on the north beach. */
export const CLEANUP_ENTRY: Vec2 = [17.5, -62.5];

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

const SEA_SPOTS: Vec2[] = [SURF_SPOT, SNORKEL_SPOT, SWIM_SPOT];
const clearOfSeaSpots = ([x, z]: Vec2, gap = 38) => SEA_SPOTS.every(([sx, sz]) => Math.hypot(x - sx, z - sz) >= gap);

function dayRng(day: string, salt: number) {
  let s = salt;
  for (const c of day) s = (s * 31 + c.charCodeAt(0)) % 2147483647;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 5; i++) rnd();
  return rnd;
}

export type Bottle = { at: Vec2; letter: { en: string; ko: string } };
const cache = new Map<string, Bottle[]>();
/** Today's bottles, the same for everyone: in open water around the village, clear of shores and rails. */
export function bottlesOf(day: string): Bottle[] {
  const hit = cache.get(day);
  if (hit) return hit;
  const rnd = dayRng(day, 11);
  const letters = [...LETTERS];
  const out: Bottle[] = [];
  for (let guard = 0; out.length < BOTTLE_COUNT && guard < 4000; guard++) {
    const a = rnd() * Math.PI * 2;
    const r = 115 + rnd() * 165;
    const at: Vec2 = [Math.cos(a) * r, Math.sin(a) * r];
    const [kx, kz] = keepAfloat(...at);
    if (offshore(...at) < 14 || Math.hypot(kx - at[0], kz - at[1]) > 0 || !clearOfSeaSpots(at, 38)) continue;
    if (out.some((b) => Math.hypot(b.at[0] - at[0], b.at[1] - at[1]) < 50)) continue;
    out.push({ at, letter: letters.splice(Math.floor(rnd() * letters.length), 1)[0] });
  }
  cache.set(day, out);
  return out;
}

// ── whale and marine mammal watching (by boat) ───────────────────────────
export type WhaleKind = "humpback" | "dolphin" | "seaturtle" | "seal" | "orca";
export type WhaleSpecies = {
  id: WhaleKind;
  name: string;
  en: string;
  emoji: string;
  sentence: { en: string; ko: string };
  fact: string;
};

export const WHALE_SPECIES: WhaleSpecies[] = [
  {
    id: "humpback",
    name: "혹등고래",
    en: "Humpback Whale",
    emoji: "🐋",
    sentence: { en: "Look! A humpback whale is blowing water into the air.", ko: "봐요! 혹등고래가 하늘로 물기둥을 뿜고 있어요." },
    fact: "혹등고래는 먼 바다에 있는 친구들에게 긴 노래를 불러 소식을 전해요.",
  },
  {
    id: "dolphin",
    name: "돌고래 가족",
    en: "Dolphin Pod",
    emoji: "🐬",
    sentence: { en: "A pod of dolphins is racing beside our boat!", ko: "돌고래 가족이 우리 배 옆에서 신나게 달리고 있어요!" },
    fact: "돌고래는 배가 만드는 물결을 타고 함께 뛰어오르며 노는 걸 좋아해요.",
  },
  {
    id: "seaturtle",
    name: "푸른바다거북",
    en: "Green Sea Turtle",
    emoji: "🐢",
    sentence: { en: "A sea turtle came up to take a breath of air.", ko: "푸른바다거북이 숨을 쉬러 물 위로 올라왔어요." },
    fact: "물속에서 오랫동안 헤엄치다가도 가끔 고개를 내밀어 깊게 숨을 쉬어요.",
  },
  {
    id: "seal",
    name: "점박이물범",
    en: "Harbor Seal",
    emoji: "🦭",
    sentence: { en: "The seal is clapping its flippers in the sun.", ko: "점박이물범이 햇살 아래에서 지느러미발로 박수를 쳐요." },
    fact: "몸에 동그란 점무늬가 있어 친구들마다 무늬로 서로를 알아볼 수 있어요.",
  },
  {
    id: "orca",
    name: "범고래",
    en: "Orca",
    emoji: "🐋",
    sentence: { en: "An orca has a tall black fin on its back.", ko: "범고래는 등에 높고 까만 지느러미가 있어요." },
    fact: "까만 등과 하얀 배 무늬 덕분에 멀리서도 한눈에 알아볼 수 있는 바다의 대장이에요.",
  },
];

export const WHALE_COUNT = WHALE_SPECIES.length;
export const WHALE_REACH = 9.5;
export type WhaleSpot = { at: Vec2; species: WhaleSpecies };
const whaleCache = new Map<string, WhaleSpot[]>();

/** Today's 5 marine mammal sighting spots out in open water, clear of shores, rails and bottles. */
export function whalesOf(day: string): WhaleSpot[] {
  const hit = whaleCache.get(day);
  if (hit) return hit;
  const rnd = dayRng(day, 37);
  const bottles = bottlesOf(day);
  const out: WhaleSpot[] = [];
  for (let guard = 0; out.length < WHALE_COUNT && guard < 5000; guard++) {
    const a = rnd() * Math.PI * 2;
    const r = 135 + rnd() * 175;
    const at: Vec2 = [Math.cos(a) * r, Math.sin(a) * r];
    const [kx, kz] = keepAfloat(...at);
    if (offshore(...at) < 18 || Math.hypot(kx - at[0], kz - at[1]) > 0 || !clearOfSeaSpots(at, 44)) continue;
    if (bottles.some((b) => Math.hypot(b.at[0] - at[0], b.at[1] - at[1]) < 24)) continue;
    if (out.some((w) => Math.hypot(w.at[0] - at[0], w.at[1] - at[1]) < 65)) continue;
    out.push({ at, species: WHALE_SPECIES[out.length] });
  }
  whaleCache.set(day, out);
  return out;
}

// ── ocean cleanup drifting debris (by boat) ──────────────────────────────
export type DebrisItem = {
  id: string;
  name: string;
  en: string;
  emoji: string;
  color: string;
  sentence: { en: string; ko: string };
};

export const DEBRIS_KINDS: DebrisItem[] = [
  {
    id: "plastic",
    name: "떠다니는 페트병",
    en: "Plastic Bottle",
    emoji: "🧴",
    color: "#60a5fa",
    sentence: { en: "Let's keep the ocean clean and blue!", ko: "바다를 깨끗하고 푸르게 지켜요!" },
  },
  {
    id: "net",
    name: "엉킨 폐그물",
    en: "Old Fishing Net",
    emoji: "🕸️",
    color: "#34d399",
    sentence: { en: "We saved the fish from an old net.", ko: "오래된 그물에서 물고기들을 구해 주었어요." },
  },
  {
    id: "can",
    name: "빈 알루미늄 캔",
    en: "Empty Can",
    emoji: "🥫",
    color: "#f87171",
    sentence: { en: "Please put cans in the recycling bin.", ko: "빈 캔은 재활용 통에 넣어 주세요." },
  },
  {
    id: "bag",
    name: "비닐봉지",
    en: "Plastic Bag",
    emoji: "🛍️",
    color: "#e2e8f0",
    sentence: { en: "Sea turtles think plastic bags are jellyfish.", ko: "바다거북은 비닐봉지를 해파리인 줄 알아요." },
  },
  {
    id: "foam",
    name: "스티로폼 상자",
    en: "Foam Box",
    emoji: "📦",
    color: "#f8fafc",
    sentence: { en: "Picking up trash helps every sea animal.", ko: "쓰레기를 줍는 일은 모든 바다 동물을 도와줘요." },
  },
  {
    id: "cup",
    name: "일회용 컵",
    en: "Reusable Cup Tip",
    emoji: "🥤",
    color: "#fbbf24",
    sentence: { en: "Bring your own cup when you go to the beach!", ko: "바닷가에 갈 때는 내 컵을 챙겨 가요!" },
  },
];

export const DEBRIS_COUNT = DEBRIS_KINDS.length;
export const DEBRIS_REACH = 5;
export type DebrisSpot = { at: Vec2; item: DebrisItem };
const debrisCache = new Map<string, DebrisSpot[]>();

/** Today's 6 ocean cleanup spots drifting at sea, clear of shores, rails, bottles and whales. */
export function debrisOf(day: string): DebrisSpot[] {
  const hit = debrisCache.get(day);
  if (hit) return hit;
  const rnd = dayRng(day, 73);
  const bottles = bottlesOf(day);
  const whales = whalesOf(day);
  const out: DebrisSpot[] = [];
  for (let guard = 0; out.length < DEBRIS_COUNT && guard < 5000; guard++) {
    const a = rnd() * Math.PI * 2;
    const r = 105 + rnd() * 155;
    const at: Vec2 = [Math.cos(a) * r, Math.sin(a) * r];
    const [kx, kz] = keepAfloat(...at);
    if (offshore(...at) < 14 || Math.hypot(kx - at[0], kz - at[1]) > 0 || !clearOfSeaSpots(at, 38)) continue;
    if (bottles.some((b) => Math.hypot(b.at[0] - at[0], b.at[1] - at[1]) < 20)) continue;
    if (whales.some((w) => Math.hypot(w.at[0] - at[0], w.at[1] - at[1]) < 24)) continue;
    if (out.some((d) => Math.hypot(d.at[0] - at[0], d.at[1] - at[1]) < 42)) continue;
    out.push({ at, item: DEBRIS_KINDS[out.length] });
  }
  debrisCache.set(day, out);
  return out;
}

// ── beach seashells and shore treasures (on foot) ────────────────────────
export type ShellId = "conch" | "scallop" | "pearl" | "coral" | "seaglass" | "sanddollar";
export type ShellKind = {
  id: ShellId;
  name: string;
  en: string;
  emoji: string;
  color: string;
  sentence: { en: string; ko: string };
  note: string;
};

export const SHELL_KINDS: ShellKind[] = [
  {
    id: "conch",
    name: "분홍 소라껍데기",
    en: "Conch Shell",
    emoji: "🐚",
    color: "#fda4af",
    sentence: { en: "Hold the conch shell to your ear to hear the waves.", ko: "소라껍데기를 귀에 대면 파도 소리가 들려요." },
    note: "빙글빙글 나선 모양으로 자라나는 고운 바다 보물이에요.",
  },
  {
    id: "scallop",
    name: "부채 가리비",
    en: "Scallop Shell",
    emoji: "🐚",
    color: "#fdba74",
    sentence: { en: "This scallop shell looks like a little fan.", ko: "이 가리비 조개는 작은 부채처럼 생겼어요." },
    note: "껍데기를 딱딱 여닫으며 바닷물을 뿜어 통통 헤엄칠 수 있어요.",
  },
  {
    id: "pearl",
    name: "반짝 진주조개",
    en: "Pearl Oyster",
    emoji: "🦪",
    color: "#e2e8f0",
    sentence: { en: "A round white pearl shines inside the shell.", ko: "둥글고 하얀 진주가 조개 안에서 반짝여요." },
    note: "조개 속에 들어온 작은 모래알을 부드럽게 감싸 영롱한 진주를 만들어요.",
  },
  {
    id: "coral",
    name: "하얀 산호 조각",
    en: "Coral Piece",
    emoji: "🪸",
    color: "#fecdd3",
    sentence: { en: "Waves washed a small piece of coral onto the sand.", ko: "파도가 작은 산호 조각을 모래 위로 밀어 올렸어요." },
    note: "작은 구멍이 송송 뚫린 산호 조각은 바닷가 모래가 되는 소중한 조각이에요.",
  },
  {
    id: "seaglass",
    name: "에메랄드 바다 유리",
    en: "Sea Glass",
    emoji: "💎",
    color: "#5eead4",
    sentence: { en: "The sea polished this green glass until it became smooth.", ko: "바다가 이 초록 유리를 매끄러워질 때까지 다듬었어요." },
    note: "오랜 세월 파도와 모래에 굴러 모서리가 보석처럼 둥글고 부드러워졌어요.",
  },
  {
    id: "sanddollar",
    name: "별무늬 연엽성게",
    en: "Sand Dollar",
    emoji: "🪙",
    color: "#fde68a",
    sentence: { en: "Look at the five-pointed star pattern on this sand dollar!", ko: "이 연엽성게 위의 다섯 갈래 별무늬를 보세요!" },
    note: "동전처럼 납작한 몸 한가운데에 예쁜 꽃잎 모양 별이 새겨져 있어요.",
  },
];

export const SHELL_COUNT = SHELL_KINDS.length;
export const SHELL_REACH = 2.2;
export type ShellSpot = { at: Vec2; kind: ShellKind };
const shellCache = new Map<string, ShellSpot[]>();

const BEACH_AVOID: Vec2[] = [
  BOARD,
  [0, JETTY.to],
  [0, BRIDGE.from],
  SURF_ENTRY,
  SNORKEL_ENTRY,
  SWIM_ENTRY,
  CLEANUP_ENTRY,
  [-25, -64], // lighthouse
  [4, -70.6], // Captain Nora
];

/** Today's 6 seashells washed up along the village island's sandy beach. */
export function shellsOf(day: string): ShellSpot[] {
  const hit = shellCache.get(day);
  if (hit) return hit;
  const rnd = dayRng(day, 109);
  const village = zoneOf("village");
  const out: ShellSpot[] = [];
  for (let guard = 0; out.length < SHELL_COUNT && guard < 4000; guard++) {
    const a = rnd() * Math.PI * 2;
    const r = coastR(village, a) - (2.4 + rnd() * 2.8);
    const at: Vec2 = [Math.cos(a) * r, Math.sin(a) * r];
    if (!onLand(...at) || offshore(...at) < -6.2 || offshore(...at) > -1.7) continue;
    // keep clear of the west railway station and east airport aprons
    if (Math.abs(at[1]) < 16) continue;
    if (BEACH_AVOID.some(([bx, bz]) => Math.hypot(bx - at[0], bz - at[1]) < 5.5)) continue;
    if (out.some((s) => Math.hypot(s.at[0] - at[0], s.at[1] - at[1]) < 14)) continue;
    out.push({ at, kind: SHELL_KINDS[out.length] });
  }
  shellCache.set(day, out);
  return out;
}
export const shellBookCount = (shells: Record<string, number>) => SHELL_KINDS.filter((k) => (shells[k.id] ?? 0) > 0).length;
