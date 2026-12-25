/** A tiny pixel-art brush. Everything is drawn on a 200 x 140 canvas and scaled up without smoothing. */
export const W = 200;
export const H = 140;
export type Ctx = CanvasRenderingContext2D;

export function box(c: Ctx, x: number, y: number, w: number, h: number, color: string) {
  c.fillStyle = color;
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
/** Filled ellipse with hard pixel edges. */
export function disc(c: Ctx, x: number, y: number, rx: number, ry: number, color: string) {
  c.fillStyle = color;
  const x0 = Math.round(x);
  const y0 = Math.round(y);
  for (let dy = -Math.floor(ry); dy <= ry; dy++) {
    const half = Math.round(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / ((ry + 0.3) * (ry + 0.3)))));
    c.fillRect(x0 - half, y0 + dy, half * 2 + 1, 1);
  }
}
export function dots(c: Ctx, color: string, list: [number, number][]) {
  c.fillStyle = color;
  for (const [x, y] of list) c.fillRect(Math.round(x), Math.round(y), 1, 1);
}
export function line(c: Ctx, x0: number, y0: number, x1: number, y1: number, color: string, thick = 1) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  c.fillStyle = color;
  for (let i = 0; i <= n; i++) c.fillRect(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), thick, thick);
}

const INK = "#3a2a2c";
const SKIN = "#f2c193";
const SKIN_DARK = "#d99a6c";

export type KidLook = { hair: string; shirt: string; stripe?: string; pants: string; girl?: boolean };
export const ME: KidLook = { hair: "#2d2430", shirt: "#d8503f", stripe: "#f6e3bd", pants: "#33557a" };
export const FRIENDS: KidLook[] = [
  { hair: "#3b2a22", shirt: "#e9b44c", pants: "#7a4a3a", girl: true },
  { hair: "#2a2733", shirt: "#3f8f86", stripe: "#d9efe2", pants: "#4b4453" },
  { hair: "#4a3226", shirt: "#8a6fb3", pants: "#39465e", girl: true },
];

type Pose = {
  dir?: 1 | -1;
  /** Walk cycle, any number; undefined stands still. */
  walk?: number;
  /** Kicking leg, 0 to 1. */
  kick?: number;
  /** Arm: 0 down, 1 forward, 2 up. */
  arm?: number;
  /** Back of the head to us, as when counting at the tree. */
  away?: boolean;
  /** Startled face. */
  oh?: boolean;
};
/** A child about 30 pixels tall, standing with the feet at (x, y). */
export function kid(c: Ctx, x: number, y: number, look: KidLook, { dir = 1, walk, kick = 0, arm = 0, away, oh }: Pose = {}) {
  x = Math.round(x);
  y = Math.round(y);
  const at = (dx: number, dy: number, w: number, h: number, color: string) => box(c, dir === 1 ? x + dx : x - dx - w, y + dy, w, h, color);
  const s = walk === undefined ? 0 : Math.round(Math.sin(walk) * 3);
  const bob = walk === undefined ? 0 : -Math.round(Math.abs(Math.cos(walk)));
  // legs
  const leg = (dx: number, lift: number) => {
    at(dx, -9, 3, 5 - lift, look.pants);
    at(dx, -4 - lift, 3, 3, SKIN);
    at(dx, -1 - lift, 4, 2, "#f7f3ea");
    at(dx, -lift, 4, 1, INK);
  };
  leg(-4 - s, s < 0 ? 1 : 0);
  if (kick > 0) {
    const k = Math.round(kick * 6);
    at(1, -9, 3, 3, look.pants);
    at(2, -8 - Math.round(k / 2), 4, 3, look.pants);
    at(5, -7 - k, 4, 3, SKIN);
    at(8, -8 - k, 5, 3, "#f7f3ea");
  } else leg(1 + s, s > 0 ? 1 : 0);
  // body
  at(-5, -19 + bob, 10, 10, look.shirt);
  if (look.stripe) at(-5, -16 + bob, 10, 2, look.stripe);
  if (look.girl) at(-6, -11 + bob, 12, 3, look.pants);
  // head
  at(-6, -30 + bob, 12, 11, away ? look.hair : SKIN);
  at(-6, -32 + bob, 12, 5, look.hair);
  at(-7, -31 + bob, 3, look.girl ? 11 : 8, look.hair);
  if (!away) {
    at(4, -28 + bob, 2, 1, look.hair);
    at(0, -25 + bob, 2, oh ? 3 : 2, INK);
    at(4, -25 + bob, 1, oh ? 3 : 2, INK);
    at(-1, -22 + bob, 2, 1, "#ec9a86");
    if (oh) at(2, -21 + bob, 2, 2, "#9c3b35");
    else at(2, -21 + bob, 2, 1, SKIN_DARK);
  }
  if (look.girl) at(-8, -29 + bob, 2, 3, "#d8503f");
  // arm
  if (arm >= 2) {
    at(3, -25 + bob, 3, 8, look.shirt);
    at(3, -28 + bob, 3, 3, SKIN);
  } else if (arm >= 1) {
    at(2, -18 + bob, 6, 3, look.shirt);
    at(8, -18 + bob, 3, 3, SKIN);
  } else {
    at(-1 - s, -18 + bob, 3, 6, look.shirt);
    at(-1 - s, -12 + bob, 3, 2, SKIN);
  }
}

/** Little burst used for hits. `k` runs from 0 to 1. */
export function burst(c: Ctx, x: number, y: number, k: number, color = "#fff3c4") {
  if (k <= 0 || k >= 1) return;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.3;
    const r = 5 + k * 16;
    const s = k < 0.5 ? 3 : 2;
    box(c, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8, s, s, color);
  }
}

/* ------------------------------------------------------------------ */
/* Backdrops, painted once                                             */
/* ------------------------------------------------------------------ */

function rnd(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
function sky(c: Ctx, bands: string[], bottom: number) {
  const h = bottom / bands.length;
  bands.forEach((b, i) => {
    box(c, 0, i * h, W, h + 1, b);
    // dither between bands
    if (i) for (let x = 0; x < W; x += 2) box(c, x + (i % 2), i * h - 1, 1, 1, b);
  });
}
function dirt(c: Ctx, y: number, base: string, dark: string, light: string) {
  box(c, 0, y, W, H - y, base);
  const r = rnd(y * 31 + 7);
  for (let i = 0; i < 130; i++) box(c, r() * W, y + 3 + r() * (H - y - 4), 1 + r() * 3, 1, i % 2 ? dark : light);
}
/** Tiled roof seen from the front. */
function roof(c: Ctx, x: number, y: number, w: number, h: number, color: string, dark: string) {
  box(c, x, y, w, h, color);
  for (let i = 0; i < w; i += 5) box(c, x + i, y + 1, 1, h - 1, dark);
  box(c, x - 2, y + h - 2, w + 4, 2, dark);
}
function pole(c: Ctx, x: number, ground: number) {
  box(c, x, 6, 4, ground - 6, "#8c8078");
  box(c, x, 6, 1, ground - 6, "#a89c92");
  box(c, x - 8, 12, 20, 2, "#5e524e");
  for (const dx of [-7, 1, 9]) box(c, x + dx, 9, 2, 3, "#e9e2d2");
  box(c, x - 1, 58, 6, 9, "#d8503f");
}
const wire = (c: Ctx, x0: number, y0: number, x1: number, y1: number, sag: number) => {
  for (let x = x0; x <= x1; x++) {
    const u = (x - x0) / (x1 - x0);
    box(c, x, y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * sag, 1, 1, "#5b4a52");
  }
};

/** A 1980s alley at dusk: low roofs, a brick wall and a corner shop. */
function alley(c: Ctx) {
  sky(c, ["#f3b27a", "#f6c088", "#f9d09a", "#fbdcae"], 62);
  disc(c, 160, 34, 11, 11, "#fdeccb");
  // far hills and roofs
  for (let x = 0; x < W; x++) box(c, x, 46 + Math.sin(x * 0.035) * 6 + Math.sin(x * 0.11) * 2, 1, 40, "#d79a7d");
  roof(c, 92, 48, 34, 8, "#a86a58", "#8a5347");
  roof(c, 134, 44, 40, 9, "#7d7f8b", "#666874");
  box(c, 136, 53, 36, 12, "#e2c9a4");
  box(c, 146, 56, 6, 6, "#ffe9a8");
  // brick wall
  box(c, 0, 66, W, 36, "#b9705a");
  for (let y = 0; y < 9; y++) {
    box(c, 0, 66 + y * 4, W, 1, "#99574a");
    for (let x = (y % 2) * 5; x < W; x += 10) box(c, x, 66 + y * 4, 1, 4, "#99574a");
  }
  box(c, 0, 63, W, 4, "#d9cbb4");
  box(c, 0, 67, W, 1, "#8b7d6d");
  // corner shop with a striped awning
  box(c, 4, 34, 62, 68, "#e8d3ab");
  roof(c, 2, 26, 66, 9, "#4d7f86", "#3a636b");
  box(c, 9, 38, 52, 9, "#2f5d50");
  for (let i = 0; i < 6; i++) box(c, 13 + i * 8, 40, 5, 5, i % 2 ? "#f6e3bd" : "#ffd766");
  for (let i = 0; i < 13; i++) {
    box(c, 6 + i * 4.5, 50, 5, 8, i % 2 ? "#f6efe0" : "#d8503f");
    box(c, 7 + i * 4.5, 58, 3, 1, i % 2 ? "#f6efe0" : "#d8503f");
  }
  box(c, 10, 62, 26, 34, "#6d5140");
  box(c, 12, 64, 22, 20, "#ffe7ab");
  const goods = ["#d8503f", "#3f8f86", "#e9b44c", "#8a6fb3", "#f6efe0"];
  for (let i = 0; i < 10; i++) box(c, 13 + (i % 5) * 4, 68 + Math.floor(i / 5) * 8, 3, 5, goods[(i * 3) % 5]);
  box(c, 12, 74, 22, 1, "#8a6a50");
  box(c, 12, 82, 22, 1, "#8a6a50");
  box(c, 41, 62, 20, 40, "#7fa3a0");
  box(c, 43, 64, 7, 26, "#cfe5dc");
  box(c, 52, 64, 7, 26, "#cfe5dc");
  pole(c, 84, 102);
  wire(c, 88, 13, W, 20, 8);
  wire(c, 0, 10, 80, 13, 7);
  // poster and scribbles
  box(c, 104, 72, 13, 17, "#f6efe0");
  box(c, 106, 75, 9, 6, "#3f8f86");
  box(c, 106, 83, 9, 1, "#8b7d6d");
  dirt(c, 102, "#d8b283", "#bf9567", "#e8c99c");
  box(c, 0, 102, W, 2, "#a77f58");
}

/** A house yard with soy jars and a persimmon tree. */
function yard(c: Ctx) {
  sky(c, ["#8fc7d6", "#a5d3da", "#bfe0dc", "#d8ebda"], 70);
  disc(c, 18, 18, 12, 5, "#f4faf2");
  disc(c, 28, 15, 8, 5, "#f4faf2");
  disc(c, 150, 28, 12, 4, "#f4faf2");
  for (let x = 0; x < W; x++) box(c, x, 54 + Math.sin(x * 0.04 + 1) * 6, 1, 40, "#8db78a");
  // giwa house
  box(c, 112, 60, 88, 44, "#efe0c0");
  for (const x of [112, 138, 166, 194]) box(c, x, 60, 4, 44, "#7a5138");
  box(c, 112, 60, 88, 3, "#7a5138");
  for (const x of [119, 145, 173]) {
    box(c, x, 70, 16, 22, "#fbf3dc");
    for (let i = 0; i < 5; i++) box(c, x + i * 4 - 0.5, 70, 1, 22, "#9a6f4c");
    for (let i = 0; i < 4; i++) box(c, x, 70 + i * 7, 16, 1, "#9a6f4c");
  }
  for (let i = 0; i < 14; i++) box(c, 104 + i * 0.6, 60 - i, 96, 1, i % 3 ? "#5d6470" : "#474d58");
  box(c, 100, 59, 100, 3, "#474d58");
  box(c, 108, 96, 92, 6, "#a3744c");
  // wall with jars in front
  box(c, 0, 76, 112, 26, "#d8c39c");
  for (let i = 0; i < 26; i++) disc(c, 4 + (i % 13) * 8 + (i > 12 ? 4 : 0), 84 + (i > 12 ? 9 : 0), 2, 1.5, "#b59a75");
  box(c, 0, 72, 110, 5, "#5d6470");
  for (let i = 0; i < 110; i += 5) box(c, i, 72, 1, 5, "#474d58");
  for (const [x, r] of [[12, 9], [29, 7], [42, 6]] as const) {
    disc(c, x, 103 - r, r, r, "#6b3f2f");
    disc(c, x - r * 0.35, 101 - r, r * 0.25, r * 0.5, "#94604a");
    box(c, x - r * 0.7, 102 - r * 2, r * 1.4, 2, "#4f2d22");
  }
  // persimmons
  line(c, 60, 102, 58, 44, "#6b4a35", 4);
  line(c, 60, 62, 46, 40, "#6b4a35", 2);
  line(c, 60, 58, 72, 36, "#6b4a35", 2);
  for (const [x, y, r] of [[46, 38, 11], [59, 30, 13], [72, 37, 10]] as const) disc(c, x, y, r, r * 0.8, "#5e9150");
  for (const [x, y] of [[42, 42], [54, 38], [64, 24], [69, 42], [76, 34], [57, 32]] as const) disc(c, x, y, 2, 2, "#ee8434");
  dirt(c, 102, "#d9bd8e", "#c2a171", "#e9d3a8");
}

/** Bare ground seen from above, with chalk lines. */
function ground(c: Ctx) {
  dirt(c, 0, "#cfa676", "#b98d5e", "#dfbd8d");
  c.fillStyle = "#f3e7cf";
  for (let i = 0; i < 260; i++) {
    const a = (i / 260) * Math.PI * 2;
    if (i % 17 < 14) c.fillRect(Math.round(94 + Math.cos(a) * 82), Math.round(84 + Math.sin(a) * 46), 2, 1);
  }
  for (const [x, y] of [[18, 22], [168, 24], [22, 122], [150, 128]] as const) {
    disc(c, x + 1, y + 1, 5, 3, "#a87d52");
    disc(c, x, y, 5, 3, "#9d968c");
    disc(c, x - 1, y - 1, 3, 1, "#b9b2a6");
  }
}

/** The wooden floor of an old house, warm from the sun. */
function maru(c: Ctx) {
  for (let i = 0; i < 9; i++) {
    const y = i * 16;
    box(c, 0, y, W, 16, ["#b98250", "#c28b58", "#b47c4b"][i % 3]);
    box(c, 0, y, W, 1, "#8d5c36");
    const r = rnd(91 + i * 17);
    for (let k = 0; k < 7; k++) box(c, r() * W, y + 3 + r() * 11, 10 + r() * 26, 1, k % 2 ? "#a87243" : "#cd9866");
    const x = (i * 71) % W;
    box(c, x, y, 1, 16, "#8d5c36");
  }
  // sun through the door
  c.globalAlpha = 0.22;
  for (let y = 0; y < H; y++) for (const o of [16, 66]) box(c, o + y * 0.35, y, 40, 1, "#ffe7a6");
  c.globalAlpha = 1;
}

/** Edge of a village at sunset with one big tree. */
function field(c: Ctx) {
  sky(c, ["#e98f6d", "#f0a578", "#f6bd88", "#fbd49f", "#fde5bb"], 72);
  disc(c, 62, 56, 13, 13, "#fff1cf");
  for (let x = 0; x < W; x++) box(c, x, 58 + Math.sin(x * 0.045 + 2) * 7, 1, 40, "#b98079");
  for (let x = 0; x < W; x++) box(c, x, 68 + Math.sin(x * 0.03) * 4, 1, 30, "#8f7f5c");
  for (const [x, s] of [[18, 1], [100, 0], [118, 1]] as const) {
    box(c, x, 66, 16, 10, "#e8d3ab");
    box(c, x + 5, 69, 4, 7, "#6d5140");
    disc(c, x + 8, 65, 11, 5, s ? "#c49a56" : "#b48a4b");
  }
  dirt(c, 80, "#c9a86f", "#b08f58", "#dcc08c");
  for (let i = 0; i < 26; i++) {
    const x = (i * 53) % W;
    const y = 82 + ((i * 29) % 54);
    dots(c, "#7f9a4e", [[x, y], [x + 1, y - 1], [x + 2, y], [x - 1, y - 1]]);
  }
  // start line
  for (let y = 88; y < H; y += 3) box(c, 12, y, 2, 2, "#f6efe0");
  // the tree
  disc(c, 184, 118, 16, 3, "#a6854f");
  box(c, 178, 50, 13, 68, "#6b4a35");
  box(c, 180, 50, 2, 68, "#86614a");
  box(c, 174, 114, 21, 4, "#6b4a35");
  for (const [x, y, r, k] of [[184, 26, 25, 0], [164, 36, 14, 1], [196, 42, 14, 1], [176, 20, 14, 2], [190, 14, 10, 2]] as const) disc(c, x, y, r, r * 0.75, ["#557f45", "#4b7340", "#6b9850"][k]);
}

const PAINT = { alley, yard, ground, maru, field };
export type Backdrop = keyof typeof PAINT;
const ready = new Map<Backdrop, HTMLCanvasElement>();
export function backdrop(c: Ctx, id: Backdrop) {
  let cv = ready.get(id);
  if (!cv) {
    cv = document.createElement("canvas");
    cv.width = W;
    cv.height = H;
    PAINT[id](cv.getContext("2d")!);
    ready.set(id, cv);
  }
  c.drawImage(cv, 0, 0);
}
