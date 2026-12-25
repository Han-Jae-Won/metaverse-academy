import { BISEOK_STEPS, BISEOK_TIME, GONGGI_LEVELS, jegiHeight, type Biseok, type Gonggi, type Jegi, type Mugunghwa, type RetroGame, type Ttakji } from "@/lib/retroGames";
import { FRIENDS, H, ME, backdrop, box, burst, disc, dots, kid, line, type Ctx } from "./pixels";

/** Draws the current moment of a game. `time` only drives idle movement. */
export function drawRetro(c: Ctx, g: RetroGame, time: number) {
  if (g.id === "biseok") drawBiseok(c, g, time);
  else if (g.id === "jegi") drawJegi(c, g, time);
  else if (g.id === "ttakji") drawTtakji(c, g, time);
  else if (g.id === "gonggi") drawGonggi(c, g);
  else drawMugunghwa(c, g, time);
}

const YELLOW = "#ffd23f";
const INK = "#3a2a2c";
/** Bar with a dark frame, so it reads on any backdrop. */
function gauge(c: Ctx, x: number, y: number, w: number, v: number, color: string) {
  box(c, x - 1, y - 1, w + 2, 6, INK);
  box(c, x, y, w, 4, "#f6efe0");
  box(c, x, y, w * Math.max(0, Math.min(1, v)), 4, color);
}
function arrow(c: Ctx, x: number, y: number, color = YELLOW) {
  for (let i = 0; i < 5; i++) box(c, x - 5 + i, y + i - 1, 11 - i * 2, 1, INK);
  for (let i = 0; i < 4; i++) box(c, x - 3 + i, y + i - 1, 7 - i * 2, 1, color);
}

/* ---------------- 비석치기 ---------------- */

const FLOOR = 124;
const groundX = (u: number) => 48 + u * 142;
/** Where the stone rides on the body for each stage, from the feet. */
const CARRY: [number, number][] = [[10, -20], [6, -4], [1, -9], [7, -16], [-3, -24], [0, -35]];

function slab(c: Ctx, x: number, y: number, flat = false, mine = false) {
  const [a, b, d] = mine ? ["#a9c6d3", "#e2f0f4", "#6f8b98"] : ["#a39a8d", "#c5bdb0", "#776f65"];
  if (mine) box(c, x - 7, y - 5, 15, 6, INK);
  if (flat) {
    box(c, x - 6, y - 4, 13, 4, a);
    box(c, x - 6, y - 4, 13, 1, b);
    box(c, x - 6, y - 1, 13, 1, d);
  } else {
    box(c, x - 4, y - 17, 9, 17, a);
    box(c, x - 3, y - 18, 7, 1, b);
    box(c, x - 4, y - 17, 2, 16, b);
    box(c, x + 4, y - 17, 1, 17, d);
  }
}

function drawBiseok(c: Ctx, g: Biseok, time: number) {
  backdrop(c, "alley");
  const tx = groundX(g.target);
  box(c, 34, 106, 2, 30, "#f6efe0");
  const from = 26;
  const near = tx - 20;
  const walked = g.stage === 0 ? 0 : g.mode === "walk" || g.mode === "fell" ? g.steps / BISEOK_STEPS : 1;
  const x = from + (near - from) * walked;
  const [ox, oy] = CARRY[g.stage];
  const shaky = g.mode === "walk" ? Math.sin(time * 16) * g.shake * 4 : 0;

  if (g.mode === "hit") {
    // the standing stone topples away
    const k = Math.min(1, g.t / 0.25);
    if (k < 0.6) slab(c, tx + k * 6, FLOOR);
    else slab(c, tx + 9, FLOOR, true);
    burst(c, tx, FLOOR - 9, g.t / 0.5);
  } else slab(c, tx, FLOOR);

  const cheer = g.mode === "hit" && g.t > 0.15;
  const hop = cheer ? Math.abs(Math.sin(g.t * 9)) * 5 : 0;
  kid(c, x, FLOOR - hop, ME, { walk: g.mode === "walk" && g.steps ? g.steps * 1.57 : undefined, arm: cheer ? 2 : g.stage === 0 && g.mode !== "missed" ? 1 : g.stage >= 4 ? 0 : 1, oh: g.mode === "fell" || g.mode === "missed" });

  const mx = groundX(g.mark);
  if (g.mode === "aim" || (g.mode === "walk" && !g.done)) slab(c, x + ox + shaky, FLOOR + oy + 2, true, true);
  if (g.mode === "aim") {
    arrow(c, mx, FLOOR - 27);
    line(c, mx, FLOOR - 21, mx, FLOOR + 2, YELLOW);
    box(c, mx - 4, FLOOR + 3, 9, 2, YELLOW);
  }
  if (g.mode === "fly") {
    const u = Math.min(1, g.t / 0.55);
    slab(c, x + ox + (mx - x - ox) * u, FLOOR + oy * (1 - u) - Math.sin(u * Math.PI) * (g.stage === 0 ? 38 : 12), true, true);
  }
  if (g.mode === "hit" || g.mode === "missed") slab(c, mx - (g.mode === "hit" ? 7 : 0), FLOOR + 3, true, true);
  if (g.mode === "fell") slab(c, x + ox + 4, FLOOR + oy * Math.max(0, 1 - g.t / 0.25) + 3, true, true);
  if (g.mode === "walk") {
    gauge(c, x - 12, FLOOR - 50, 26, g.shake, g.shake > 0.6 ? "#d8503f" : "#4aa876");
    gauge(c, 70, 6, 60, g.timeLeft / BISEOK_TIME, YELLOW);
  }
}

/* ---------------- 제기차기 ---------------- */

function shuttle(c: Ctx, x: number, y: number, up: number) {
  // paper tassels trail behind the coin
  const dir = up > 0 ? 1 : -1;
  const tones = ["#d8503f", "#ffd23f", "#3f8f86", "#f6efe0", "#8a6fb3"];
  tones.forEach((t, i) => line(c, x, y, x + (i - 2) * 2.4, y + dir * (7 + (i % 2) * 2), t, 2));
  disc(c, x, y, 3, 2, "#c99a3a");
  box(c, x - 1, y - 1, 2, 1, "#ffe9a8");
}

function drawJegi(c: Ctx, g: Jegi, time: number) {
  backdrop(c, "yard");
  const kick = g.foot < 0.22 ? Math.sin((g.foot / 0.22) * Math.PI) : 0;
  const x = 92;
  disc(c, x, FLOOR, 13, 3, "#c2a171");
  // the foot is at about (x + 11, FLOOR - 14)
  const fx = x + 13;
  const fy = FLOOR - 16;
  kid(c, x, FLOOR, ME, { kick: Math.max(kick, g.mode === "ready" ? 0.25 : 0), arm: 1, oh: g.mode === "dropped" });
  const h = jegiHeight(g);
  const sway = g.mode === "air" ? Math.sin((g.t / g.air) * Math.PI) * (g.kicks % 2 ? 7 : -5) : 0;
  if (g.mode === "dropped") shuttle(c, fx + 5, FLOOR - 1, 1);
  else shuttle(c, fx + sway, fy - h + (g.mode === "ready" ? Math.sin(time * 4) : 0), g.t < g.air / 2 ? 1 : -1);
  if (g.mode === "air") {
    // ring that closes on the foot as the jegi comes down
    const left = g.air - g.t;
    if (left < 0.45) {
      const r = 4 + Math.max(0, left) * 34;
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        box(c, fx + Math.cos(a) * r, fy + Math.sin(a) * r * 0.8, 2, 2, left < 0.17 ? "#ffffff" : YELLOW);
      }
    }
    if (g.kicks && g.t < 0.4) burst(c, fx, fy, g.t / 0.4, g.perfect ? YELLOW : "#ffffff");
  }
}

/* ---------------- 딱지치기 ---------------- */

const PAPERS = [["#d8503f", "#f6e3bd"], ["#3f8f86", "#f1d27a"], ["#5b6fb0", "#f4efe4"], ["#8a6fb3", "#f3b27a"], ["#2f5d50", "#ffd766"]];
/** Folded paper card lying flat; `turn` 0 to 1 flips it. */
function card(c: Ctx, x: number, y: number, tones: string[], turn = 0, size = 1) {
  const open = Math.abs(Math.cos(turn * Math.PI));
  const w = 30 * size;
  const h = Math.max(1.5, 17 * size * open);
  const back = turn > 0.5;
  const [a, b] = back ? ["#e6d8b8", "#cdb98f"] : tones;
  box(c, x - w, y - h + 3, w * 2, h * 2, INK);
  box(c, x - w, y - h, w * 2, h * 2, a);
  // the four folded corners meet in the middle
  for (let i = 0; i < h; i++) {
    const k = i / h;
    box(c, x - w * (1 - k), y - h + i, w * 2 * (1 - k), 1, b);
    box(c, x - w * (1 - k), y + h - 1 - i, w * 2 * (1 - k), 1, b);
  }
  line(c, x - w, y - h, x + w, y + h - 1, INK);
  line(c, x + w, y - h, x - w, y + h - 1, INK);
}

function drawTtakji(c: Ctx, g: Ttakji, time: number) {
  backdrop(c, "ground");
  const x = 94;
  const y = 86;
  const which = g.mode === "flip" ? g.flipped - 1 : Math.min(g.flipped, 4);
  // cards already won, in a pile
  for (let i = 0; i < g.flipped - (g.mode === "flip" ? 1 : 0); i++) card(c, 24, 124 - i * 5, PAPERS[i], 0, 0.42);
  const ax = x + g.aim * 34;
  let turn = 0;
  let dy = 0;
  if (g.mode === "flip") {
    const k = Math.min(1, g.t / 0.55);
    turn = k;
    dy = -Math.sin(k * Math.PI) * 34;
  } else if (g.mode === "stay" && g.t < 0.35) {
    // rattles: the harder the hit, the more
    dy = -Math.abs(Math.sin(g.t * 26)) * 7 * (g.strength / g.need) * (1 - g.t / 0.35);
  }
  disc(c, x, y + 19, 34 - dy * 0.1, 4, "#a87d52");
  card(c, x, y + dy, PAPERS[which], turn);
  if (g.mode === "aim" || g.mode === "power") {
    // the lifted edge, with air going in
    const gx = x + g.gap * 34;
    const puff = (time * 1.6) % 1;
    const side = Math.sign(g.gap);
    for (let i = 0; i < 3; i++) box(c, gx + side * (10 - puff * 9), y - 8 + i * 8, 6, 2, i === 1 ? "#ffffff" : "#f3e7cf");
    box(c, gx - 3, y - 19, 7, 2, YELLOW);
    box(c, gx - 3, y + 18, 7, 2, YELLOW);
    const hold = g.mode === "power" ? -g.power * 14 : Math.sin(time * 5) * 2;
    card(c, ax, 34 + hold, ["#c9553f", "#f6efe0"], 0, 0.62);
    arrow(c, ax, 56);
  }
  if (g.mode === "fly") {
    const k = Math.min(1, g.t / 0.3);
    card(c, ax, 34 - 14 + (y - 20) * k * k, ["#c9553f", "#f6efe0"], 0, 0.62);
  }
  if (g.mode === "flip" || g.mode === "stay") {
    const side = Math.sign(g.gap);
    card(c, x + side * (44 + Math.min(1, g.t * 3) * 6), y + 14, ["#c9553f", "#f6efe0"], 0, 0.62);
    burst(c, ax, y, g.t / 0.35);
  }
  // power, on the right
  const p = g.mode === "aim" ? 0 : g.power;
  box(c, 184, 30, 10, 82, INK);
  box(c, 186, 32, 6, 78, "#f6efe0");
  box(c, 186, 32, 6, 13, "#f7b3a6");
  box(c, 186, 110 - 78 * p, 6, 78 * p, p > 0.83 ? "#d8503f" : "#e9b44c");
}

/* ---------------- 공기놀이 ---------------- */

const STONES = ["#e2574c", "#f0b93a", "#45a27f", "#4f86c6", "#e58fb1"];
const SPOTS: [number, number][] = [[52, 78], [76, 96], [122, 84], [148, 98]];
function stone(c: Ctx, x: number, y: number, color: string, shade = true) {
  if (shade) disc(c, x + 1, y + 3, 5, 2, "#8d5c36");
  disc(c, x, y, 5, 4, INK);
  disc(c, x, y, 4, 3, color);
  box(c, x - 2, y - 2, 2, 1, "#ffffff");
}
/** Open hand reaching in from below; `back` shows the back of the hand. */
function hand(c: Ctx, x: number, y: number, back: boolean, closed: boolean) {
  const skin = back ? "#e9b184" : "#f2c193";
  const edge = "#a8704c";
  box(c, x - 9, y + 12, 18, H - y, edge);
  box(c, x - 8, y + 12, 16, H - y, skin);
  box(c, x - 10, y + 24, 20, H - y, "#d8503f");
  box(c, x - 14, y, 28, 14, edge);
  box(c, x - 13, y + 1, 26, 12, skin);
  const len = closed ? 4 : 11;
  for (let i = 0; i < 4; i++) {
    box(c, x - 14 + i * 7, y - len, 7, len + 2, edge);
    box(c, x - 13 + i * 7, y - len + 1, 5, len + 1, skin);
    if (back && !closed) box(c, x - 12 + i * 7, y - len + 2, 3, 2, "#fbe3cf");
  }
  box(c, x + 13, y + 2, 7, 6, edge);
  box(c, x + 13, y + 3, 6, 4, skin);
  if (!back) box(c, x - 8, y + 5, 14, 1, "#d99a6c");
}

function drawGonggi(c: Ctx, g: Gonggi) {
  backdrop(c, "maru");
  const hx = 100;
  const hy = 112;
  const five = g.level === 4;
  if (!five) {
    const need = GONGGI_LEVELS[g.level][g.turn];
    const gone = g.held + (g.mode === "missed" ? 0 : g.picked);
    SPOTS.forEach(([x, y], i) => {
      if (i < gone) return;
      stone(c, x, y, STONES[i + 1]);
      // the ones to take now
      if (i < g.held + need && g.mode !== "caught") {
        box(c, x - 8, y - 7, 3, 1, "#ffffff");
        box(c, x + 6, y - 7, 3, 1, "#ffffff");
        box(c, x - 8, y + 6, 3, 1, "#ffffff");
        box(c, x + 6, y + 6, 3, 1, "#ffffff");
      }
    });
  }
  const u = g.t / g.air;
  const flying = g.mode === "up" || g.mode === "back" || g.mode === "snatch";
  const height = flying ? Math.max(-14, 4 * 96 * u * (1 - u)) : 0;
  // reaches out to each stone right after a pick
  const reach = g.mode === "up" && g.lastPick >= 0 && g.t - g.lastPick < 0.14 ? SPOTS[g.held + g.picked - 1] : null;
  hand(c, reach ? reach[0] : hx, reach ? reach[1] + 8 : hy, five && (g.mode === "back" || g.mode === "rest"), g.mode === "caught" || (five && g.mode === "end"));
  const near = g.air - g.t;
  if (flying && near < 0.4 && (five || g.picked === GONGGI_LEVELS[g.level][g.turn])) {
    const r = 12 + Math.max(0, near) * 30;
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      box(c, hx + Math.cos(a) * r, hy - 4 + Math.sin(a) * r * 0.7, 2, 2, near < 0.12 ? "#ffffff" : YELLOW);
    }
  }
  if (five) {
    const n = g.mode === "ready" || g.mode === "back" ? 5 : g.five;
    for (let i = 0; i < n; i++) {
      const spread = flying ? 5 + u * 3 : 5;
      const wob = flying ? Math.sin(g.t * 7 + i * 2) * 3 : 0;
      stone(c, hx + (i - (n - 1) / 2) * spread * 1.2, hy - height + wob - (i % 2) * 5 + (g.mode === "end" ? 4 : 0), STONES[i], false);
    }
    if (g.mode === "end" && n > 0) burst(c, hx, hy - 6, g.t / 0.6, YELLOW);
  } else if (g.mode === "missed") {
    const k = Math.min(1, g.t / 0.3);
    stone(c, hx + 24 * k, hy - 6 + 10 * k, STONES[0]);
  } else {
    for (let i = 0; i < g.held; i++) if (!flying) stone(c, hx - 8 + i * 8, hy + 7, STONES[i + 1], false);
    stone(c, hx, hy + 2 - height, STONES[0], false);
    if (g.mode === "caught") burst(c, hx, hy, g.t / 0.4);
  }
}

/* ---------------- 무궁화 꽃이 피었습니다 ---------------- */

const TAGGER = { hair: "#2a2733", shirt: "#f4efe4", stripe: "#3f8f86", pants: "#7a4a3a" };
function drawMugunghwa(c: Ctx, g: Mugunghwa, time: number) {
  backdrop(c, "field");
  const X = (u: number) => 22 + u * 134;
  const look = g.mode === "look" || g.mode === "caught";
  g.friends.forEach((f, i) => {
    if (f.out) return;
    kid(c, X(f.at) + 10 - i * 7, 98 + i * 7, FRIENDS[i], { walk: g.mode === "chant" ? time * (7 + i) : undefined, arm: 1 });
  });
  // the seeker at the tree
  kid(c, 170, 118, TAGGER, { dir: look ? -1 : 1, away: !look, arm: look ? 0 : 1 });
  if (look) {
    box(c, 166, 74, 3, 8, "#d8503f");
    box(c, 166, 84, 3, 3, "#d8503f");
  }
  const won = g.mode === "won";
  const hop = won ? Math.abs(Math.sin(g.t * 9)) * 6 : 0;
  disc(c, X(g.at), 131, 9, 2, "#a6854f");
  kid(c, X(g.at), 131 - hop, ME, { walk: g.speed > 0.01 ? time * 11 : undefined, arm: won ? 2 : g.speed > 0.01 ? 1 : 0, oh: g.mode === "caught" });
  if (!won) arrow(c, X(g.at), 92 + Math.sin(time * 5));
  if (won) burst(c, X(g.at) + 8, 108, g.t / 0.6, YELLOW);
  if (g.mode === "caught") {
    const x = X(g.at) + 11;
    line(c, 162, 92, x, 108, "#d8503f");
    dots(c, "#d8503f", [[x, 107], [x, 109]]);
  }
}
