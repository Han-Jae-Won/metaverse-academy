import type { HatId, Look } from "./shop";

/**
 * "내 방": what can stand in it, what it costs, and the rules for where things fit.
 * The floor is a grid of COLS x ROWS cells. Rugs lie under furniture, so each layer only blocks itself.
 */
export const COLS = 14;
export const ROWS = 12;
export const CELL = 0.5;

/** "floor" and "rug" stand on the grid, "wall" hangs along the back wall (one row), "desk" goes on the desk. */
export type RoomLayer = "floor" | "rug" | "wall" | "desk";
export type RoomGroup = "furniture" | "fun" | "deco" | "wall" | "desk";
export type RoomPose = "sit" | "lie" | "dance" | "cheer" | "heart" | "wave";

export type RoomItem = {
  id: string;
  /** Short name used in saves and links. Never rename one: it would vanish from people's rooms. */
  value: string;
  name: string;
  emoji: string;
  /** 0 = everyone has it from the start. */
  price: number;
  group: RoomGroup;
  layer: RoomLayer;
  /** Cells taken: along x, along z (facing south). */
  size: [number, number];
  /** Where it goes first: x cell, z cell, quarter turns. */
  at: [number, number, number];
  /** What the student does with it: button text, pose, and where (metres from the middle, facing south). */
  use?: { label: string; pose: RoomPose; at: [number, number, number]; turn?: number };
};

const item = (
  value: string,
  name: string,
  emoji: string,
  price: number,
  group: RoomGroup,
  layer: RoomLayer,
  size: [number, number],
  at: [number, number, number],
  use?: RoomItem["use"],
): RoomItem => ({ id: `room-${value}`, value, name, emoji, price, group, layer, size, at, use });

export const ROOM_ITEMS: RoomItem[] = [
  item("desk", "공부 책상", "🖥️", 0, "furniture", "floor", [5, 3], [5, 0, 0], { label: "공부하기", pose: "sit", at: [0, 0.4, 0.42], turn: 2 }),
  item("bed", "포근한 침대", "🛏️", 120, "furniture", "floor", [3, 5], [0, 0, 0], { label: "눕기", pose: "lie", at: [0, 0.8, 0.6] }),
  item("sofa", "두 사람 소파", "🛋️", 110, "furniture", "floor", [4, 2], [0, 5, 1], { label: "앉기", pose: "sit", at: [0, 0.4, 0.1] }),
  item("beanbag", "빈백", "🫘", 60, "furniture", "floor", [2, 2], [9, 8, 3], { label: "앉기", pose: "sit", at: [0, 0.34, 0.1] }),
  item("table", "동그란 탁자", "🍪", 45, "furniture", "floor", [2, 2], [3, 7, 0]),
  item("bookshelf", "책장", "📚", 80, "furniture", "floor", [3, 1], [0, 9, 1]),
  item("wardrobe", "옷장", "🚪", 90, "furniture", "floor", [3, 1], [1, 11, 0]),
  item("floorlamp", "키 큰 조명", "🏮", 50, "furniture", "floor", [1, 1], [3, 0, 0]),

  item("tv", "큰 텔레비전", "📺", 150, "fun", "floor", [4, 1], [10, 0, 0], { label: "같이 춤추기", pose: "dance", at: [0, 0, 1], turn: 2 }),
  item("piano", "피아노", "🎹", 220, "fun", "floor", [4, 2], [3, 3, 0], { label: "연주하기", pose: "sit", at: [0, 0.42, 0.5], turn: 2 }),
  item("guitar", "기타", "🎸", 75, "fun", "floor", [1, 1], [13, 4, 0], { label: "튕기기", pose: "dance", at: [0, 0, 0.7] }),
  item("arcade", "오락기", "🕹️", 180, "fun", "floor", [2, 2], [8, 3, 0], { label: "한 판 하기", pose: "cheer", at: [0, 0, 0.95], turn: 2 }),
  item("telescope", "망원경", "🔭", 140, "fun", "floor", [2, 2], [12, 2, 0], { label: "별 보기", pose: "wave", at: [0.45, 0, 0.75], turn: 2 }),
  item("tent", "놀이 텐트", "⛺", 160, "fun", "floor", [3, 3], [11, 9, 0], { label: "들어가기", pose: "sit", at: [0, 0.1, 0.25] }),

  item("plant", "몬스테라 화분", "🪴", 25, "deco", "floor", [1, 1], [4, 0, 0]),
  item("starlight", "별자리 무드등", "✨", 90, "deco", "floor", [1, 1], [13, 7, 0]),
  item("teddy", "커다란 곰인형", "🧸", 95, "deco", "floor", [2, 2], [5, 9, 0], { label: "안아 주기", pose: "heart", at: [0, 0, 0.85], turn: 2 }),
  item("fishtank", "어항", "🐠", 130, "deco", "floor", [3, 1], [4, 11, 0], { label: "물고기 보기", pose: "wave", at: [0, 0, 0.75], turn: 2 }),
  item("cattower", "캣타워와 고양이", "🐈", 100, "deco", "floor", [2, 2], [8, 6, 0]),
  item("xmastree", "크리스마스트리", "🎄", 110, "deco", "floor", [2, 2], [11, 5, 0]),
  item("rocket", "로켓 모형", "🚀", 200, "deco", "floor", [2, 2], [7, 9, 0]),
  item("rug-round", "동그란 러그", "🟡", 0, "deco", "rug", [5, 5], [5, 4, 0]),
  item("rug-stripe", "줄무늬 러그", "🟦", 45, "deco", "rug", [5, 4], [0, 6, 0]),
  item("rug-rainbow", "무지개 러그", "🌈", 70, "deco", "rug", [4, 4], [10, 8, 0]),

  item("clock", "벽시계", "🕒", 35, "wall", "wall", [2, 1], [6, 0, 0]),
  item("painting", "별밤 그림", "🖼️", 60, "wall", "wall", [3, 1], [0, 0, 0]),
  item("worldmap", "세계 지도", "🗺️", 70, "wall", "wall", [4, 1], [8, 0, 0]),
  item("garland", "꼬마전구", "💡", 55, "wall", "wall", [3, 1], [3, 0, 0]),
  item("neon", "네온 별", "🌟", 120, "wall", "wall", [2, 1], [12, 0, 0]),

  item("lamp", "따뜻한 스탠드", "💡", 35, "desk", "desk", [1, 1], [0, 0, 0]),
  item("keyboard", "RGB 키보드", "⌨️", 70, "desk", "desk", [1, 1], [0, 0, 0]),
  item("globe", "미니 지구본", "🌍", 45, "desk", "desk", [1, 1], [0, 0, 0]),
  item("mug", "코코아 머그컵", "☕", 20, "desk", "desk", [1, 1], [0, 0, 0]),
  item("books", "전공서적 더미", "📚", 30, "desk", "desk", [1, 1], [0, 0, 0]),
  item("cactus", "미니 선인장", "🌵", 25, "desk", "desk", [1, 1], [0, 0, 0]),
  item("catfig", "고양이 피규어", "🐱", 55, "desk", "desk", [1, 1], [0, 0, 0]),
  item("trophy", "황금 트로피", "🏆", 140, "desk", "desk", [1, 1], [0, 0, 0]),
];
export const roomItem = (value: string) => ROOM_ITEMS.find((i) => i.value === value);

export type RoomSurface = { id: string; value: string; kind: "paper" | "floor"; name: string; emoji: string; price: number };
const surface = (kind: "paper" | "floor", value: string, name: string, emoji: string, price: number): RoomSurface => ({ id: `room-${kind}-${value}`, value, kind, name, emoji, price });
/** The first of each kind is free. */
export const SURFACES: RoomSurface[] = [
  surface("paper", "cream", "크림색 벽", "🍦", 0),
  surface("paper", "stripe", "줄무늬", "🎏", 40),
  surface("paper", "dots", "물방울무늬", "🫧", 40),
  surface("paper", "brick", "빨간 벽돌", "🧱", 60),
  surface("paper", "sky", "구름 하늘", "☁️", 60),
  surface("paper", "forest", "자작나무 숲", "🌲", 70),
  surface("paper", "hanok", "한옥 창살", "🏯", 90),
  surface("paper", "space", "우주", "🪐", 120),
  surface("floor", "oak", "참나무 마루", "🪵", 0),
  surface("floor", "tile", "하얀 타일", "⬜", 40),
  surface("floor", "carpet", "분홍 카펫", "🩷", 50),
  surface("floor", "checker", "체크무늬", "🏁", 50),
  surface("floor", "grass", "잔디밭", "🌱", 70),
  surface("floor", "cloud", "구름 바닥", "☁️", 100),
];

export const isMine = (owned: string[], x: { id: string; price: number }) => x.price === 0 || owned.includes(x.id);
export const roomCollection = (owned: string[]) => [...ROOM_ITEMS, ...SURFACES].filter((x) => x.price > 0 && owned.includes(x.id)).length;
export const ROOM_TOTAL = [...ROOM_ITEMS, ...SURFACES].filter((x) => x.price > 0).length;

/* ---------------- what is saved ---------------- */

/**
 * Item → "x,z,turns", or "off" for a free item that was put away. Text on purpose: when two devices
 * changed the same thing, the account merge adds numbers and joins lists, but takes one text whole.
 */
export type RoomLayout = Record<string, string>;
export type RoomStyle = { paper?: string; floor?: string; light?: string };
export type Spot = { x: number; z: number; r: number };
export type Placed = Spot & { item: RoomItem };

export const writeSpot = ({ x, z, r }: Spot) => `${x},${z},${r}`;
export function readSpot(text: unknown): Spot | null {
  const m = typeof text === "string" ? /^(\d{1,2}),(\d{1,2}),([0-3])$/.exec(text) : null;
  return m && { x: +m[1], z: +m[2], r: +m[3] };
}

/* ---------------- what fits where ---------------- */

export const cellsOf = (item: RoomItem, r: number): [number, number] => (item.layer !== "wall" && r % 2 ? [item.size[1], item.size[0]] : item.size);

export function fits(item: RoomItem, { x, z, r }: Spot, others: Placed[]) {
  const [w, d] = cellsOf(item, r);
  const rows = item.layer === "wall" ? 1 : ROWS;
  if (x < 0 || z < 0 || x + w > COLS || z + d > rows) return false;
  return others.every((o) => {
    if (o.item.layer !== item.layer || o.item.value === item.value) return true;
    const [ow, od] = cellsOf(o.item, o.r);
    return x >= o.x + ow || o.x >= x + w || z >= o.z + od || o.z >= z + d;
  });
}

/** The free place nearest to the one asked for; other directions only when this one fits nowhere. */
export function nearestFit(item: RoomItem, want: Spot, others: Placed[]): Spot | null {
  if (fits(item, want, others)) return want;
  for (const turn of item.layer === "wall" ? [0] : [0, 1, 2, 3]) {
    const r = (want.r + turn) % 4;
    let best: Spot | null = null;
    let near = Infinity;
    for (let z = 0; z < ROWS; z++)
      for (let x = 0; x < COLS; x++) {
        const d = Math.hypot(x - want.x, z - want.z);
        if (d < near && fits(item, { x, z, r }, others)) {
          best = { x, z, r };
          near = d;
        }
      }
    if (best) return best;
  }
  return null;
}

/**
 * Works out the whole room from what is saved. Saves come from links, older versions and merges of two
 * devices, so nothing is trusted: things that collide move to the nearest free place or stay away.
 */
export function arrange(values: string[], layout: RoomLayout): { placed: Placed[]; onDesk: string[] } {
  const starters = ROOM_ITEMS.filter((i) => i.price === 0 && layout[i.value] !== "off").map((i) => i.value);
  const items = [...new Set([...starters, ...values])].map(roomItem).filter((i): i is RoomItem => !!i && !(i.price === 0 && layout[i.value] === "off"));
  const placed: Placed[] = [];
  const standing = items.filter((i) => i.layer !== "desk");
  // things the student placed by hand keep their place before the others look for one
  const byHand = standing.filter((i) => readSpot(layout[i.value]));
  for (const i of [...byHand, ...standing.filter((s) => !byHand.includes(s))]) {
    const want = readSpot(layout[i.value]) ?? { x: i.at[0], z: i.at[1], r: i.at[2] };
    const spot = nearestFit(i, want, placed);
    if (spot) placed.push({ item: i, ...spot });
  }
  const desk = placed.some((p) => p.item.value === "desk");
  return { placed, onDesk: desk ? items.filter((i) => i.layer === "desk").map((i) => i.value) : [] };
}

/** Middle of a thing in metres; the room's middle is 0, 0. */
export function centerOf(item: RoomItem, { x, z, r }: Spot): [number, number] {
  const [w, d] = cellsOf(item, r);
  return [(x + w / 2 - COLS / 2) * CELL, (z + d / 2 - ROWS / 2) * CELL];
}

/** An open spot for the student to stand, as near to the front middle as possible. */
export function standAt(placed: Placed[]): [number, number] {
  const body: RoomItem = { ...ROOM_ITEMS[0], value: "", layer: "floor", size: [2, 2] };
  const spot = nearestFit(body, { x: 6, z: 7, r: 0 }, placed) ?? { x: 6, z: 10, r: 0 };
  return centerOf(body, spot);
}

/* ---------------- sharing by link ---------------- */

export type RoomShareData = {
  n: string; // owner name
  c: string; // avatar color
  h: HatId; // hat
  l?: Look; // look
  r: string[]; // placed item values
  k: number; // certificate count
  s?: number; // total study minutes
  p?: RoomLayout; // where things stand
  w?: string; // wallpaper
  f?: string; // floor
  t?: string; // "night" when the lights are off
};

export function encodeRoomData(data: RoomShareData): string {
  let bin = "";
  for (const b of new TextEncoder().encode(JSON.stringify(data))) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

export function decodeRoomData(encoded: string): RoomShareData | null {
  try {
    const bin = atob(encoded.replace(/-/g, "+").replace(/_/g, "/"));
    const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
    const d = JSON.parse(new TextDecoder().decode(bytes)) as unknown;
    if (!isObj(d) || typeof d.n !== "string") return null;
    const text = (v: unknown) => (typeof v === "string" ? v : undefined);
    return {
      n: d.n.slice(0, 12),
      c: text(d.c) ?? "#60a5fa",
      h: (text(d.h) ?? "none") as HatId,
      l: isObj(d.l) ? (d.l as Look) : {},
      r: Array.isArray(d.r) ? d.r.filter((v): v is string => typeof v === "string" && !!roomItem(v)).slice(0, ROOM_ITEMS.length) : [],
      k: Number(d.k) || 0,
      s: Number(d.s) || 0,
      p: isObj(d.p) ? (Object.fromEntries(Object.entries(d.p).filter(([k, v]) => roomItem(k) && typeof v === "string")) as RoomLayout) : {},
      w: text(d.w),
      f: text(d.f),
      t: text(d.t),
    };
  } catch {
    return null;
  }
}
