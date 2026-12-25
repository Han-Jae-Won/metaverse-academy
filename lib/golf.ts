/**
 * The park golf course and how a ball behaves on it. No stores or browser code here, so it can be tested on its own.
 *
 * Positions are [x, z] measured from the centre of the park island, north at -z.
 */
export type P = [number, number];
export type Hole = {
  par: 3 | 4 | 5;
  /** Middle of the fairway from the tee to the cup. */
  line: P[];
  /** Trees standing in the way, bunkers and ponds, as [x, z, radius]. */
  trees?: P[];
  sand?: [number, number, number][];
  water?: [number, number, number][];
  /** Slope of the green: the pull on the ball near the cup. */
  slope?: P;
  tip: string;
};

/** Real courses have nine holes with a par of 33: four par 3s, four par 4s and one par 5. */
export const HOLES: Hole[] = [
  { par: 3, line: [[7, -4], [29, -4]], tip: "곧게 뻗은 첫 홀이에요. 노란 표시에 맞춰 손을 떼 보세요." },
  { par: 4, line: [[38, -5], [51, 0], [47, 19]], sand: [[46.6, 9, 1.5]], tip: "길이 오른쪽으로 꺾여요. 모퉁이까지 먼저 보내요." },
  { par: 3, line: [[39, 10], [17.5, 10]], water: [[29, 12.2, 1.9]], tip: "연못은 길의 왼쪽에 있어요. 오른쪽으로 비켜 쳐요." },
  { par: 4, line: [[8, 11], [10, 23], [38, 23]], trees: [[24, 23.6]], slope: [0, 0.7], tip: "두 번째 샷은 나무를 피해서 쳐요." },
  { par: 5, line: [[37, 34], [10, 37], [-13, 46]], sand: [[22, 34.6, 1.6], [-5, 44.6, 1.5]], tip: "가장 긴 홀이에요. 세 번에 나눠 가면 충분해요." },
  { par: 4, line: [[-24, 43], [-42, 30], [-50, 14]], trees: [[-34, 34.5], [-45.4, 21.6]], tip: "나무 두 그루 사이로 길을 찾아보세요." },
  { par: 3, line: [[-38, 14], [-16, 22]], sand: [[-19.6, 18.4, 1.4]], slope: [0.5, 0.6], tip: "그린이 남쪽으로 기울었어요. 살짝 위를 보고 쳐요." },
  { par: 4, line: [[-14, 11], [-30, 1], [-50, 0]], water: [[-39.5, 2.8, 1.7]], tip: "모퉁이를 돌면 왼쪽에 연못이 있어요." },
  { par: 3, line: [[-47, -13], [-24, -13]], trees: [[-35, -13.4]], slope: [0, -0.7], tip: "마지막 홀이에요. 가운데 나무를 옆으로 돌아가요." },
];
export const TOTAL_PAR = HOLES.reduce((n, h) => n + h.par, 0);

export const HALF_FAIRWAY = 2.7;
/** Beyond this distance from the middle of the fairway the ball is out of bounds. */
export const HALF_HOLE = 4.4;
export const GREEN_R = 3.6;
export const CUP_R = 0.36;
export const BALL_R = 0.16;
const TREE_R = 0.45;
/** Longest shot on the fairway. */
export const MAX_SHOT = 23;
/** Real rule: a ball out of bounds costs two strokes. */
export const OB_PENALTY = 2;
export const WATER_PENALTY = 1;
/** A hole is stopped here, so nobody gets stuck. */
export const MAX_STROKES = 10;

const teeOf = (h: Hole) => h.line[0];
export const cupOf = (h: Hole) => h.line[h.line.length - 1];
export { teeOf };

const dist = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1]);
function nearestOn(p: P, a: P, b: P): P {
  const vx = b[0] - a[0];
  const vz = b[1] - a[1];
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * vx + (p[1] - a[1]) * vz) / (vx * vx + vz * vz)));
  return [a[0] + t * vx, a[1] + t * vz];
}
/** Closest point on the middle of the fairway. */
export function onLine(h: Hole, p: P): P {
  let best = h.line[0];
  for (let i = 1; i < h.line.length; i++) {
    const q = nearestOn(p, h.line[i - 1], h.line[i]);
    if (dist(q, p) < dist(best, p)) best = q;
  }
  return best;
}
export const offLine = (h: Hole, p: P) => dist(onLine(h, p), p);
export function holeLength(h: Hole) {
  return h.line.reduce((n, p, i) => (i ? n + dist(h.line[i - 1], p) : 0), 0);
}
/** Metres shown on signs. The island is smaller than a real course. */
export const metres = (d: number) => Math.round(d * 2.2);

/** The farthest point worth aiming at: the cup if the way there stays in bounds, else the next corner. */
export function aimPoint(h: Hole, from: P): P {
  for (let i = h.line.length - 1; i > 0; i--) {
    const to = h.line[i];
    let clear = true;
    for (let k = 1; k < 24 && clear; k++) clear = offLine(h, [from[0] + ((to[0] - from[0]) * k) / 24, from[1] + ((to[1] - from[1]) * k) / 24]) < HALF_HOLE - 0.7;
    if (clear) return to;
  }
  // tucked behind a corner: back to the fairway
  return onLine(h, from);
}
/** Angle for atan2(x, z): the way the ball leaves when hit with this yaw. */
export const yawTo = (from: P, to: P) => Math.atan2(to[0] - from[0], to[1] - from[1]);
/** Longest shot from here: gentler near the target, so short putts are not a matter of milliseconds. */
export const rangeFrom = (from: P, target: P) => Math.min(MAX_SHOT, Math.max(4, dist(from, target) * 1.5 + 0.5));

export type Ball = { x: number; z: number; vx: number; vz: number; from: P; state: "still" | "rolling" | "in" | "ob" | "water" };
export const newBall = ([x, z]: P): Ball => ({ x, z, vx: 0, vz: 0, from: [x, z], state: "still" });

const FRICTION = 5;
/** Start the ball rolling so that it would travel `length` on flat fairway. */
export function hit(b: Ball, yaw: number, length: number) {
  const v = Math.sqrt(2 * FRICTION * Math.max(0.3, length));
  b.from = [b.x, b.z];
  b.vx = Math.sin(yaw) * v;
  b.vz = Math.cos(yaw) * v;
  b.state = "rolling";
}

/** No swing is perfect: long shots stray a little, putts hardly at all. Returns [yaw, length] to hit with. */
export function swing(yaw: number, length: number, rnd: () => number = Math.random): P {
  const wild = Math.min(1, length / MAX_SHOT) ** 1.3;
  const bell = () => (rnd() + rnd() + rnd() - 1.5) * 1.15;
  return [yaw + bell() * 0.055 * wild, length * (1 + bell() * 0.07 * wild)];
}

const inside = (b: Ball, spots: [number, number, number][] | undefined) => !!spots?.some(([x, z, r]) => Math.hypot(b.x - x, b.z - z) < r);
export type Bump = "tree" | null;

/** Move the ball by one small step (dt up to 1/120 s). Returns what it bumped into, for the sound. */
export function stepBall(b: Ball, h: Hole, dt: number): Bump {
  if (b.state !== "rolling") return null;
  const cup = cupOf(h);
  const speed = Math.hypot(b.vx, b.vz);
  const toCup = Math.hypot(b.x - cup[0], b.z - cup[1]);
  if (toCup < CUP_R && speed < 5.5) {
    [b.x, b.z] = cup;
    b.vx = b.vz = 0;
    b.state = "in";
    return null;
  }
  const off = offLine(h, [b.x, b.z]);
  const rough = off > HALF_FAIRWAY && toCup > GREEN_R;
  const grip = FRICTION * (inside(b, h.sand) ? 4.5 : rough ? 1.7 : 1);
  if (h.slope && toCup < GREEN_R && speed > 0.4) {
    b.vx += h.slope[0] * dt;
    b.vz += h.slope[1] * dt;
  }
  const v = Math.hypot(b.vx, b.vz);
  const next = v - grip * dt;
  if (next <= 0) {
    b.vx = b.vz = 0;
    b.state = "still";
    return null;
  }
  b.vx *= next / v;
  b.vz *= next / v;
  b.x += b.vx * dt;
  b.z += b.vz * dt;
  if (inside(b, h.water)) b.state = "water";
  else if (offLine(h, [b.x, b.z]) > HALF_HOLE) b.state = "ob";
  if (b.state !== "rolling") {
    b.vx = b.vz = 0;
    return null;
  }
  for (const [x, z] of h.trees ?? []) {
    const nx = b.x - x;
    const nz = b.z - z;
    const d = Math.hypot(nx, nz) || 1;
    const gap = TREE_R + BALL_R;
    const into = (b.vx * nx + b.vz * nz) / d;
    if (d >= gap || into >= 0) continue;
    b.vx -= (1.55 * into * nx) / d;
    b.vz -= (1.55 * into * nz) / d;
    b.x = x + (nx / d) * gap;
    b.z = z + (nz / d) * gap;
    return "tree";
  }
  return null;
}

/** Where you play on after the ball left the hole or fell in the water. */
export function dropPoint(h: Hole, b: Ball): P {
  if (b.state === "water") return [...b.from];
  const q = onLine(h, [b.x, b.z]);
  const d = dist(q, [b.x, b.z]) || 1;
  const k = (HALF_FAIRWAY - 0.3) / d;
  const p: P = [q[0] + (b.x - q[0]) * k, q[1] + (b.z - q[1]) * k];
  // never on top of a tree, in the sand or in the pond
  const blocked = (h.trees ?? []).some((t) => dist(t, p) < 1.2) || [...(h.sand ?? []), ...(h.water ?? [])].some(([x, z, r]) => dist([x, z], p) < r + 0.4);
  return blocked ? q : p;
}

export function scoreName(strokes: number, par: number) {
  if (strokes === 1) return "홀인원";
  const d = strokes - par;
  if (d <= -3) return "앨버트로스";
  if (d === -2) return "이글";
  if (d === -1) return "버디";
  if (d === 0) return "파";
  if (d === 1) return "보기";
  if (d === 2) return "더블 보기";
  return `${d}타 더`;
}
/** Coins for a hole, paid once a day per hole. */
export function holeCoins(strokes: number, par: number) {
  if (strokes === 1) return 20;
  const d = strokes - par;
  return d <= -2 ? 15 : d === -1 ? 10 : d === 0 ? 6 : 3;
}
/** "+3", "이븐" or "-2" against par. */
export const versusPar = (d: number) => (d === 0 ? "이븐" : d > 0 ? `+${d}` : `${d}`);
