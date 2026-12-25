/**
 * What stands where on the play island, and the rules of its walk-in games (maze, football, trampolines).
 * World coordinates. No stores or browser code here, so it can be tested on its own.
 *
 * On this island the camera looks south (+z), so fronts face north and tall things stay off the north side of paths.
 */
type V = [number, number];
export type Box = [minX: number, maxX: number, minZ: number, maxZ: number];
export const PARK: V = [0, 160];
const at = (x: number, z: number): V => [PARK[0] + x, PARK[1] + z];

export const CLUBHOUSE = { pos: at(-9, -5.5), w: 8, d: 4.6 };
/** The ring that starts a round. Each tee has its own ring as well. */
export const GOLF_ENTRY = at(0, -9);
/** Footpaths of the island. */
export const PARK_LANES: V[][] = (
  [
    [[0, -65], [0, -9], [7, -4]],
    [[0, -33.2], [-17, -33.2]],
    [[0, -33.2], [18.6, -33.2]],
    [[1.15 + 29, -21.8], [27, -17.5], [0, -17]],
  ] as V[][]
).map((l) => l.map(([x, z]) => at(x, z)));
export const TRAMPOLINES: V[] = [at(9, -47), at(9, -39.5), at(9, -26.5)];
export const TRAMPOLINE_R = 2.1;

// ── football ─────────────────────────────────────────────────────────────
export const PITCH = { pos: at(-28, -33), halfX: 10, halfZ: 6.5, goalHalf: 2 };
export const FOOT_R = 0.38;
export type Football = { x: number; z: number; vx: number; vz: number };
/** Roll the ball for one step, in pitch coordinates. Returns which goal it went into: -1 left, 1 right, 0 none. */
export function stepFootball(b: Football, dt: number, keeperZ: [number, number]): -1 | 0 | 1 {
  const slow = Math.exp(-0.9 * dt);
  b.vx *= slow;
  b.vz *= slow;
  if (Math.hypot(b.vx, b.vz) < 0.15) b.vx = b.vz = 0;
  b.x += b.vx * dt;
  b.z += b.vz * dt;
  const maxZ = PITCH.halfZ - FOOT_R;
  if (Math.abs(b.z) > maxZ) {
    b.z = Math.sign(b.z) * maxZ;
    b.vz *= -0.75;
  }
  const side = b.x < 0 ? -1 : 1;
  // the keeper stands just in front of the line
  const kx = side * (PITCH.halfX - 0.7);
  const kz = keeperZ[side < 0 ? 0 : 1];
  if (Math.abs(b.x - kx) < FOOT_R + 0.2 && Math.abs(b.z - kz) < KEEPER_HALF + FOOT_R * 0.6 && b.vx * side > 0) {
    b.vx *= -0.7;
    b.x = kx - side * (FOOT_R + 0.2);
  }
  if (Math.abs(b.x) > PITCH.halfX - FOOT_R) {
    if (Math.abs(b.z) < PITCH.goalHalf - 0.1) {
      if (Math.abs(b.x) > PITCH.halfX + FOOT_R) return side;
    } else {
      b.x = side * (PITCH.halfX - FOOT_R);
      b.vx *= -0.75;
    }
  }
  return 0;
}
export const KEEPER_HALF = 0.55;
/** The two keepers slide from post to post. */
export const keepers = (t: number): [number, number] => [Math.sin(t * 1.15) * 1.35, Math.sin(t * 1.6 + 1) * 1.35];

// ── maze ─────────────────────────────────────────────────────────────────
export const MAZE_N = 8;
export const MAZE_CELL = 2.3;
export const MAZE: V = at(29, -32);
const HALF = (MAZE_N * MAZE_CELL) / 2;
const THICK = 0.25;
const IN_ROW = 3;
const OUT_COL = 4;
/** Just outside the way in (west side) and the way out (south side). */
export const MAZE_IN: V = [MAZE[0] - HALF, MAZE[1] - HALF + (IN_ROW + 0.5) * MAZE_CELL];
export const MAZE_OUT: V = [MAZE[0] - HALF + (OUT_COL + 0.5) * MAZE_CELL, MAZE[1] + HALF];
export const inMaze = (x: number, z: number, pad = 0) => Math.abs(x - MAZE[0]) < HALF + pad && Math.abs(z - MAZE[1]) < HALF + pad;

const mazes = new Map<string, Box[]>();
/** Hedges of the maze of a day: a new one every day, the same for everyone. There is always exactly one way through. */
export function mazeWalls(day: string): Box[] {
  const hit = mazes.get(day);
  if (hit) return hit;
  let s = 7;
  for (const c of day) s = (s * 31 + c.charCodeAt(0)) % 2147483647;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 5; i++) rnd();
  const N = MAZE_N;
  // openings to the east and to the south of each cell
  const east = new Set<number>();
  const south = new Set<number>();
  const seen = new Set([IN_ROW * N]);
  const stack = [IN_ROW * N];
  while (stack.length) {
    const c = stack[stack.length - 1];
    const col = c % N;
    const row = (c - col) / N;
    const next = [
      [col + 1, row],
      [col - 1, row],
      [col, row + 1],
      [col, row - 1],
    ].filter(([x, y]) => x >= 0 && y >= 0 && x < N && y < N && !seen.has(y * N + x));
    if (!next.length) {
      stack.pop();
      continue;
    }
    const [x, y] = next[Math.floor(rnd() * next.length)];
    if (x !== col) east.add(y * N + Math.min(x, col));
    else south.add(Math.min(y, row) * N + x);
    seen.add(y * N + x);
    stack.push(y * N + x);
  }
  const x0 = MAZE[0] - HALF;
  const z0 = MAZE[1] - HALF;
  const out: Box[] = [];
  // walls are joined into long boxes, so you do not catch on the seams
  const run = (n: number, solid: (i: number) => boolean, add: (from: number, to: number) => void) => {
    let from = -1;
    for (let i = 0; i <= n; i++) {
      if (i < n && solid(i)) from = from < 0 ? i : from;
      else if (from >= 0) {
        add(from, i);
        from = -1;
      }
    }
  };
  for (let line = 0; line <= N; line++) {
    run(
      N,
      (row) => (line === 0 ? row !== IN_ROW : line === N || !east.has(row * N + line - 1)),
      (a, b) => out.push([x0 + line * MAZE_CELL - THICK, x0 + line * MAZE_CELL + THICK, z0 + a * MAZE_CELL - THICK, z0 + b * MAZE_CELL + THICK]),
    );
    run(
      N,
      (col) => (line === 0 ? true : line === N ? col !== OUT_COL : !south.has((line - 1) * N + col)),
      (a, b) => out.push([x0 + a * MAZE_CELL - THICK, x0 + b * MAZE_CELL + THICK, z0 + line * MAZE_CELL - THICK, z0 + line * MAZE_CELL + THICK]),
    );
  }
  mazes.set(day, out);
  return out;
}

// ── walking ──────────────────────────────────────────────────────────────
const SOLID: Box[] = [[CLUBHOUSE.pos[0] - CLUBHOUSE.w / 2, CLUBHOUSE.pos[0] + CLUBHOUSE.w / 2, CLUBHOUSE.pos[1] - CLUBHOUSE.d / 2, CLUBHOUSE.pos[1] + CLUBHOUSE.d / 2]];
function pushOut([x, z]: V, r: number, boxes: Box[]): V {
  for (const [x0, x1, z0, z1] of boxes) {
    const l = x - x0 + r;
    const e = x1 + r - x;
    const n = z - z0 + r;
    const s = z1 + r - z;
    const m = Math.min(l, e, n, s);
    if (m <= 0) continue;
    if (m === l) x = x0 - r;
    else if (m === e) x = x1 + r;
    else if (m === n) z = z0 - r;
    else z = z1 + r;
  }
  return [x, z];
}
/** Keep a walker out of the clubhouse and the hedges. */
export function parkCollision(x: number, z: number, r: number, day: string): V {
  if (Math.hypot(x - PARK[0], z - PARK[1]) > 75) return [x, z];
  let p: V = pushOut([x, z], r, SOLID);
  if (inMaze(x, z, 1)) {
    const walls = mazeWalls(day);
    // twice, for inner corners
    p = pushOut(pushOut(p, r, walls), r, walls);
  }
  return p;
}

// ── trampolines ──────────────────────────────────────────────────────────
export const onTrampoline = (x: number, z: number) => TRAMPOLINES.some(([tx, tz]) => Math.hypot(x - tx, z - tz) < TRAMPOLINE_R - 0.2);
export const TRAMPOLINE_Y = 0.55;
/** Height of someone bouncing for t seconds: each of the first bounces goes higher. Also says how many bounces are done. */
export function bounce(t: number): { y: number; n: number } {
  let n = 0;
  for (;;) {
    const v = 5.5 + Math.min(n, 4) * 1.3;
    const T = (2 * v) / 14;
    if (t < T) return { y: TRAMPOLINE_Y + v * t - 7 * t * t, n };
    t -= T;
    n++;
  }
}
