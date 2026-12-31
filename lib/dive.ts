/**
 * The submarine: the sea floor, how the boat moves under water, and the twenty animals to meet there.
 * Everything is in local coordinates: x and z round the middle of the dive, y = 0 at the surface and down is negative.
 * Pure rules and data, with no browser or Three.js dependencies, so they can be tested.
 */
export type DiveRarity = "common" | "uncommon" | "rare";
export type DivePlace = "reef" | "kelp" | "wreck" | "open" | "trench";
export type DiveId =
  | "bluetang"
  | "butterflyfish"
  | "parrotfish"
  | "angelfish"
  | "lionfish"
  | "moray"
  | "garibaldi"
  | "sardine"
  | "seadragon"
  | "cuttlefish"
  | "grouper"
  | "barracuda"
  | "eagleray"
  | "tuna"
  | "hammerhead"
  | "sunfish"
  | "lanternfish"
  | "nautilus"
  | "anglerfish"
  | "giantsquid";

export type DiveAnimal = {
  id: DiveId;
  name: string;
  en: string;
  emoji: string;
  place: DivePlace;
  rarity: DiveRarity;
  coins: number;
  /** Middle of its round [x, z], how wide it goes, and radians per second. */
  home: [number, number];
  roam: number;
  speed: number;
  /** Height above the floor below it, or a fixed depth (negative) for animals of the open water. */
  up?: number;
  depth?: number;
  /** Length in world units, and how many swim together. */
  size: number;
  n: number;
  sentence: { en: string; ko: string };
  fact: string;
};

/** How far out the submarine goes, and how close to an animal you have to be to photograph it. */
export const DIVE_R = 78;
export const SNAP_REACH = 9;
export const PAID_DIVES = 10;
export const FIRST_DIVE_BONUS = 5;
export const DEEP_BOOK_BONUS = 100;

export const DIVE_PLACES: Record<DivePlace, { name: string; emoji: string; at: [number, number] }> = {
  reef: { name: "산호 정원", emoji: "🪸", at: [0, 26] },
  kelp: { name: "해초 숲", emoji: "🌿", at: [-44, -2] },
  wreck: { name: "가라앉은 배", emoji: "⚓", at: [44, 0] },
  open: { name: "푸른 바다", emoji: "🌊", at: [0, 0] },
  trench: { name: "깊은 바다", emoji: "🌌", at: [0, -50] },
};

export const DIVE_RARITY_LABEL: Record<DiveRarity, { label: string; badge: string }> = {
  common: { label: "흔함", badge: "bg-sky-100 text-sky-800" },
  uncommon: { label: "반가움", badge: "bg-emerald-100 text-emerald-800" },
  rare: { label: "희귀", badge: "bg-amber-100 text-amber-900" },
};

export const DIVE_ANIMALS: DiveAnimal[] = [
  // coral garden
  { id: "bluetang", name: "블루탱", en: "Blue Tang", emoji: "🐟", place: "reef", rarity: "common", coins: 4, home: [-6, 21], roam: 6, speed: 0.16, up: 3.4, size: 0.95, n: 14,
    sentence: { en: "Blue tangs swim together over the coral.", ko: "블루탱들이 산호 위를 함께 헤엄쳐요." }, fact: "꼬리 옆에 작고 날카로운 가시가 있어서 위험할 때 몸을 지켜요." },
  { id: "butterflyfish", name: "나비고기", en: "Butterflyfish", emoji: "🐠", place: "reef", rarity: "common", coins: 4, home: [9, 17], roam: 3.6, speed: 0.2, up: 2.7, size: 0.8, n: 6,
    sentence: { en: "Two butterflyfish often swim side by side.", ko: "나비고기는 둘이 나란히 헤엄칠 때가 많아요." }, fact: "뾰족한 입으로 산호 틈의 먹이를 콕콕 집어 먹어요." },
  { id: "parrotfish", name: "비늘돔", en: "Parrotfish", emoji: "🐟", place: "reef", rarity: "common", coins: 5, home: [-14, 32], roam: 4.6, speed: 0.15, up: 2.6, size: 1.7, n: 4,
    sentence: { en: "The parrotfish bites coral with its strong beak.", ko: "비늘돔은 튼튼한 부리로 산호를 갉아요." }, fact: "갉아 먹은 산호는 고운 모래가 되어 나와요. 하얀 해변 모래의 일부는 비늘돔이 만들었어요." },
  { id: "angelfish", name: "황제천사고기", en: "Emperor Angelfish", emoji: "🐠", place: "reef", rarity: "uncommon", coins: 6, home: [15, 30], roam: 3.4, speed: 0.17, up: 2.8, size: 1.25, n: 2,
    sentence: { en: "The angelfish has blue and yellow stripes.", ko: "천사고기는 파란색과 노란색 줄무늬가 있어요." }, fact: "어릴 때는 동그란 무늬였다가 다 자라면 줄무늬로 바뀌어요." },
  { id: "lionfish", name: "쏠배감펭", en: "Lionfish", emoji: "🦁", place: "reef", rarity: "uncommon", coins: 7, home: [3, 37], roam: 1.8, speed: 0.12, up: 2.2, size: 1.3, n: 1,
    sentence: { en: "Do not touch the lionfish. Its spines are sharp.", ko: "쏠배감펭을 만지지 마세요. 가시가 날카로워요." }, fact: "부채처럼 펼친 등지느러미 가시에는 독이 있어요." },
  { id: "moray", name: "곰치", en: "Moray Eel", emoji: "🐍", place: "reef", rarity: "uncommon", coins: 7, home: [-22, 20], roam: 2.4, speed: 0.13, up: 1.5, size: 3, n: 1,
    sentence: { en: "A moray eel looks out of a hole in the rocks.", ko: "곰치가 바위 구멍에서 밖을 내다봐요." }, fact: "입을 벌렸다 다물었다 하는 것은 화난 것이 아니라 숨을 쉬는 거예요." },
  // kelp forest
  { id: "garibaldi", name: "가리발디", en: "Garibaldi", emoji: "🟠", place: "kelp", rarity: "common", coins: 4, home: [-38, 6], roam: 3.6, speed: 0.17, up: 3.2, size: 1, n: 5,
    sentence: { en: "The bright orange garibaldi lives in the kelp forest.", ko: "밝은 주황색 가리발디는 해초 숲에 살아요." }, fact: "아빠 물고기가 둥지를 깨끗이 치우고 알을 지켜요." },
  { id: "sardine", name: "정어리 떼", en: "Sardines", emoji: "🐟", place: "kelp", rarity: "common", coins: 4, home: [-29, -20], roam: 6.5, speed: 0.24, depth: -9.5, size: 0.6, n: 110,
    sentence: { en: "Thousands of sardines move like one big fish.", ko: "수천 마리 정어리가 하나의 큰 물고기처럼 움직여요." }, fact: "떼를 지으면 큰 물고기가 한 마리를 골라 잡기 어려워져요." },
  { id: "seadragon", name: "나뭇잎해룡", en: "Leafy Sea Dragon", emoji: "🌿", place: "kelp", rarity: "rare", coins: 12, home: [-49, 11], roam: 1.6, speed: 0.11, up: 3, size: 1.5, n: 1,
    sentence: { en: "The leafy sea dragon looks just like seaweed.", ko: "나뭇잎해룡은 해초와 똑같이 생겼어요." }, fact: "해마의 친척이고, 아빠가 꼬리에 알을 붙여 돌봐요." },
  { id: "cuttlefish", name: "갑오징어", en: "Cuttlefish", emoji: "🦑", place: "kelp", rarity: "uncommon", coins: 7, home: [-54, -12], roam: 2.8, speed: 0.13, up: 2.3, size: 1.4, n: 2,
    sentence: { en: "A cuttlefish can change its color in a second.", ko: "갑오징어는 순식간에 몸 색깔을 바꿀 수 있어요." }, fact: "심장이 세 개이고 피는 푸르스름해요." },
  // sunken ship
  { id: "grouper", name: "대왕바리", en: "Giant Grouper", emoji: "🐟", place: "wreck", rarity: "uncommon", coins: 7, home: [34, 12], roam: 3.6, speed: 0.1, up: 2.8, size: 3.4, n: 1,
    sentence: { en: "A giant grouper lives near the old ship.", ko: "커다란 대왕바리가 낡은 배 근처에 살아요." }, fact: "어른보다 큰 2미터 넘게 자라고, 먹이를 물과 함께 통째로 빨아들여요." },
  { id: "barracuda", name: "꼬치고기", en: "Barracuda", emoji: "🐟", place: "wreck", rarity: "common", coins: 5, home: [46, -17], roam: 6.4, speed: 0.17, up: 8.5, size: 2.2, n: 12,
    sentence: { en: "The barracuda is long, silver and very fast.", ko: "꼬치고기는 길고 은빛이며 아주 빨라요." }, fact: "가만히 있다가 화살처럼 튀어 나가 먹이를 잡아요." },
  { id: "eagleray", name: "점박이매가오리", en: "Spotted Eagle Ray", emoji: "🪁", place: "wreck", rarity: "uncommon", coins: 8, home: [30, -13], roam: 7, speed: 0.13, up: 4.2, size: 3, n: 3,
    sentence: { en: "Eagle rays fly over the sand like birds.", ko: "매가오리들이 새처럼 모래 위를 날아가요." }, fact: "오리 부리 같은 코로 모래를 파서 조개를 찾아 먹어요." },
  // open water
  { id: "tuna", name: "참다랑어", en: "Bluefin Tuna", emoji: "🐟", place: "open", rarity: "uncommon", coins: 7, home: [2, 0], roam: 19, speed: 0.17, depth: -9, size: 2.6, n: 7,
    sentence: { en: "Tuna never stop swimming, even when they sleep.", ko: "참다랑어는 잠잘 때도 헤엄을 멈추지 않아요." }, fact: "헤엄을 멈추면 숨을 쉴 수 없어서 평생 쉬지 않고 헤엄쳐요." },
  { id: "hammerhead", name: "귀상어", en: "Hammerhead Shark", emoji: "🦈", place: "open", rarity: "rare", coins: 12, home: [14, -24], roam: 11, speed: 0.11, depth: -15, size: 4.6, n: 3,
    sentence: { en: "The hammerhead shark has eyes far apart.", ko: "귀상어는 두 눈이 멀리 떨어져 있어요." }, fact: "넓은 머리로 모래 속 물고기가 내는 아주 약한 전기를 느껴요." },
  { id: "sunfish", name: "개복치", en: "Ocean Sunfish", emoji: "🌞", place: "open", rarity: "rare", coins: 12, home: [-16, -12], roam: 5.6, speed: 0.07, depth: -8, size: 3.3, n: 1,
    sentence: { en: "The sunfish lies on its side to enjoy the sun.", ko: "개복치는 옆으로 누워 햇볕을 쬐어요." }, fact: "자동차만큼 무거운 물고기로, 한 번에 알을 수억 개나 낳아요." },
  // the deep
  { id: "lanternfish", name: "샛비늘치", en: "Lanternfish", emoji: "✨", place: "trench", rarity: "common", coins: 6, home: [-13, -47], roam: 5, speed: 0.18, up: 6, size: 0.6, n: 44,
    sentence: { en: "Lanternfish make their own light in the dark.", ko: "샛비늘치는 어둠 속에서 스스로 빛을 내요." }, fact: "낮에는 깊은 곳에 숨고 밤이 되면 먹이를 찾아 위로 올라와요." },
  { id: "nautilus", name: "앵무조개", en: "Nautilus", emoji: "🐚", place: "trench", rarity: "uncommon", coins: 9, home: [15, -42], roam: 2.8, speed: 0.1, up: 4, size: 1.3, n: 3,
    sentence: { en: "The nautilus has lived in the sea since before the dinosaurs.", ko: "앵무조개는 공룡보다 먼저 바다에 살았어요." }, fact: "껍데기 속 방에 공기를 넣고 빼서 잠수함처럼 떠오르고 가라앉아요." },
  { id: "anglerfish", name: "초롱아귀", en: "Anglerfish", emoji: "💡", place: "trench", rarity: "rare", coins: 14, home: [5, -61], roam: 2.6, speed: 0.1, up: 3, size: 1.9, n: 1,
    sentence: { en: "The anglerfish catches fish with a little light.", ko: "초롱아귀는 작은 불빛으로 물고기를 잡아요." }, fact: "머리 앞의 불빛은 아귀가 아니라 그 안에 사는 작은 세균이 내는 빛이에요." },
  { id: "giantsquid", name: "대왕오징어", en: "Giant Squid", emoji: "🦑", place: "trench", rarity: "rare", coins: 15, home: [-7, -65], roam: 5.2, speed: 0.08, up: 7.5, size: 8, n: 1,
    sentence: { en: "The giant squid has the biggest eyes in the sea.", ko: "대왕오징어는 바다에서 가장 큰 눈을 가졌어요." }, fact: "눈 하나가 축구공만큼 커서 캄캄한 곳에서도 희미한 빛을 볼 수 있어요." },
];

// ── the sea floor ────────────────────────────────────────────────────────
const hash = (i: number, j: number) => {
  const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
function noise(x: number, y: number) {
  const i = Math.floor(x);
  const j = Math.floor(y);
  const u = (x - i) ** 2 * (3 - 2 * (x - i));
  const v = (y - j) ** 2 * (3 - 2 * (y - j));
  const a = hash(i, j) + (hash(i + 1, j) - hash(i, j)) * u;
  const b = hash(i, j + 1) + (hash(i + 1, j + 1) - hash(i, j + 1)) * u;
  return a + (b - a) * v;
}
const smooth = (lo: number, hi: number, v: number) => {
  const u = Math.max(0, Math.min(1, (v - lo) / (hi - lo)));
  return u * u * (3 - 2 * u);
};

/** Rock stacks standing on the floor: [x, z, radius, height]. */
export const PINNACLES: [number, number, number, number][] = [
  [-24, 16, 5.5, 6], [23, 24, 6, 7], [-20, 43, 7, 6.5], [21, 45, 6, 5], [-2, 5, 5, 4.6],
  [-26, 0, 4.5, 6.5], [-62, 14, 7, 9], [22, -7, 4.5, 5], [60, 14, 7, 9], [55, -28, 7, 10],
  [-30, -38, 8, 13], [30, -42, 8, 14], [-10, -31, 5, 7], [-48, -26, 6, 9],
];

/** The wreck: middle, the way its bow points (atan2(x, z)), half length, half width and height. */
export const WRECK = { at: [46, 0] as [number, number], yaw: 0.5, half: 11.5, beam: 3.6, top: 5.2 };

/** Height of the floor (always below zero). */
export function floorAt(x: number, z: number): number {
  const reef = Math.exp(-((x / 30) ** 2 + ((z - 28) / 24) ** 2));
  const edge = 5 * (noise(x * 0.06 + 3, 7) - 0.5) + 4 * (noise(x * 0.17, 2) - 0.5);
  const trench = smooth(-24, -46, z + edge) * (1 - smooth(46, 74, Math.abs(x)));
  let y = -18 + 6.5 * reef - 26 * trench + (noise(x * 0.055 + 40, z * 0.055 + 40) - 0.5) * 3.4 + (noise(x * 0.16, z * 0.16) - 0.5) * 1.1;
  // rocky ground on the slope of the trench
  y += (noise(x * 0.34 + 9, z * 0.34) - 0.5) * 3 * 4 * trench * (1 - trench);
  // a sheltered hollow for the ship
  const d = Math.hypot(x - WRECK.at[0], z - WRECK.at[1]);
  y += (-19 - y) * (1 - smooth(11, 22, d));
  for (const [px, pz, r, h] of PINNACLES) {
    const u = Math.hypot(x - px, z - pz) / (r * (0.8 + 0.45 * noise(x * 0.4 + px, z * 0.4 + pz)));
    if (u < 1) y += h * (1 - u * u) ** 1.5 * (0.85 + 0.3 * noise(x * 0.7, z * 0.7 + px));
  }
  return y;
}

/** What the submarine must stay above: the floor, and the old ship on it. */
export function solidAt(x: number, z: number): number {
  const y = floorAt(x, z);
  const dx = x - WRECK.at[0];
  const dz = z - WRECK.at[1];
  const along = Math.abs(dx * Math.sin(WRECK.yaw) + dz * Math.cos(WRECK.yaw));
  const side = Math.abs(dx * Math.cos(WRECK.yaw) - dz * Math.sin(WRECK.yaw));
  const k = (1 - smooth(WRECK.half - 1, WRECK.half + 3, along)) * (1 - smooth(WRECK.beam - 0.5, WRECK.beam + 3, side));
  return y + (WRECK.top + 0.6) * k;
}

export function placeAtDive(x: number, y: number, z: number): DivePlace {
  if (y < -25) return "trench";
  const near = (["reef", "kelp", "wreck"] as const).map((id) => [id, Math.hypot(x - DIVE_PLACES[id].at[0], z - DIVE_PLACES[id].at[1])] as const).sort((a, b) => a[1] - b[1])[0];
  return near[1] < 24 ? near[0] : "open";
}

/** Metres on the depth gauge. The deep is folded together here, so below 20 the gauge runs ahead of the drawing: the bottom of the trench reads about 1,000 m. */
export function gauge(y: number): number {
  const d = Math.max(0, -y);
  return d <= 20 ? d : d + (d - 20) ** 2.2 * 1.25;
}

// ── the submarine ────────────────────────────────────────────────────────
export type Sub = { x: number; y: number; z: number; /** Direction for atan2(x, z). */ yaw: number; v: number; vy: number; turn: number; t: number; goal: DiveId | null };
export type DiveHelm = { /** -1 left .. 1 right */ turn: number; /** -1 back .. 1 ahead */ go: number; /** -1 down .. 1 up */ rise: number };

export const SUB_SPEED = 9.5;
const RISE = 6;
/** Room kept under the keel and above the hatch. */
export const KEEL = 2.3;
const TOP = -2.6;

export const newSub = (): Sub => ({ x: 0, y: -4, z: 52, yaw: Math.PI, v: 0, vy: -1.5, turn: 0, t: 0, goal: null });

/** Where an animal of a school is at time t. `k` 0 leads. */
export function animalAt(a: DiveAnimal, t: number, k = 0): { x: number; y: number; z: number; yaw: number } {
  const i = DIVE_ANIMALS.indexOf(a);
  const dir = i % 2 ? 1 : -1;
  const shoal = a.n > 20;
  // followers keep their own place beside and behind the leader
  const lag = k ? (shoal ? hash(k, i) * 1.5 : k * 0.36) * Math.min(1, (a.size * 4.4) / a.roam) : 0;
  const w = a.speed * t + i * 1.7 - lag;
  const off = k ? (hash(k, i + 50) - 0.5) * (shoal ? 5.5 : Math.min(a.roam * 0.7, a.size * 2.4)) : 0;
  const r = a.roam * (1 + 0.18 * Math.sin(w * 2 + i)) + off;
  const c = Math.cos(dir * w);
  const s = Math.sin(dir * w);
  const x = a.home[0] + c * r;
  const z = a.home[1] + s * r;
  const lift = k ? (hash(k, i + 90) - 0.5) * (shoal ? 4 : a.size * 1.3) : 0;
  const bob = Math.sin(t * 0.6 + i * 2 + k) * 0.25;
  const base = a.depth ?? floorAt(a.home[0] + c * a.roam, a.home[1] + s * a.roam) + (a.up ?? 2);
  // no fin through a rock
  const y = Math.max(base + lift + bob, floorAt(x, z) + 0.35 + a.size * 0.3);
  return { x, y, z, yaw: Math.atan2(-s * dir, c * dir) };
}

const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

export function stepSub(s: Sub, helm: DiveHelm, dt: number) {
  s.t += dt;
  let { turn, go, rise } = helm;
  if (Math.abs(turn) + Math.abs(go) + Math.abs(rise) > 0.05) s.goal = null;
  const target = s.goal && DIVE_ANIMALS.find((a) => a.id === s.goal);
  if (target) {
    const p = animalAt(target, s.t);
    const dx = p.x - s.x;
    const dz = p.z - s.z;
    const flat = Math.hypot(dx, dz);
    const stop = goalGap(target);
    const diff = wrap(Math.atan2(dx, dz) - s.yaw);
    turn = Math.max(-1, Math.min(1, -diff * 2.2));
    go = Math.abs(diff) > 1.2 ? 0.15 : Math.max(0, Math.min(1, (flat - stop) / 4));
    // cross the ridges high, and come down once the animal is near
    rise = Math.max(-1, Math.min(1, (p.y + 0.3 - s.y) * (flat < 24 || p.y > s.y ? 0.8 : 0.25)));
    if (flat < stop + 1 && Math.abs(p.y - s.y) < 2.5 && Math.abs(diff) < 0.35) s.goal = null;
  }
  const want = go < 0 ? go * SUB_SPEED * 0.45 : go * SUB_SPEED;
  s.v += (want - s.v) * Math.min(1, dt * 1.5);
  s.vy += (rise * RISE - s.vy) * Math.min(1, dt * 2.2);
  s.turn += (turn - s.turn) * Math.min(1, dt * 4);
  s.yaw = wrap(s.yaw - s.turn * 1.15 * dt);
  s.x += Math.sin(s.yaw) * s.v * dt;
  s.z += Math.cos(s.yaw) * s.v * dt;
  const d = Math.hypot(s.x, s.z);
  if (d > DIVE_R) {
    s.x *= DIVE_R / d;
    s.z *= DIVE_R / d;
  }
  s.y += s.vy * dt;
  // a slope ahead lifts the boat over it
  const ahead = 2.4;
  const ground = Math.max(solidAt(s.x, s.z), solidAt(s.x + Math.sin(s.yaw) * ahead, s.z + Math.cos(s.yaw) * ahead)) + KEEL;
  if (s.y < ground) {
    s.y += (ground - s.y) * Math.min(1, dt * 7);
    s.y = Math.max(s.y, solidAt(s.x, s.z) + KEEL * 0.6);
    s.vy = Math.max(0, s.vy);
  }
  if (s.y > TOP) {
    s.y = TOP;
    s.vy = Math.min(0, s.vy);
  }
}

/** How far off the submarine stops, so that the whole animal fits in the window. */
export const goalGap = (a: DiveAnimal) => Math.min(8, 4.6 + a.size * 0.5);

/** The closest animal right now. For schools the closest fish counts, not only the leader.
 * With `deep`, an animal in reach that is not in the book yet goes before one that is. */
export function nearestAnimal(s: Pick<Sub, "x" | "y" | "z" | "t">, deep?: Record<string, number>): { animal: DiveAnimal; dist: number } {
  let animal = DIVE_ANIMALS[0];
  let dist = Infinity;
  let best = Infinity;
  for (const a of DIVE_ANIMALS) {
    if (Math.hypot(a.home[0] - s.x, a.home[1] - s.z) > a.roam * 1.3 + SNAP_REACH + 8 && dist < Infinity) continue;
    for (let k = 0; k < Math.min(a.n, 6); k++) {
      const p = animalAt(a, s.t, k);
      const d = Math.hypot(p.x - s.x, p.y - s.y, p.z - s.z) - a.size * 0.3;
      const rank = deep && !deep[a.id] && d <= SNAP_REACH ? d - 100 : d;
      if (rank < best) {
        best = rank;
        dist = d;
        animal = a;
      }
    }
  }
  return { animal, dist };
}

export const deepBookCount = (deep: Record<string, number>) => DIVE_ANIMALS.filter((a) => (deep[a.id] ?? 0) > 0).length;
