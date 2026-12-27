/**
 * A robot dog that learns by trial and error (Q-learning) on a 5×5 board. Nothing here is scripted:
 * it keeps a score for every step from every tile and slowly prefers the steps that led to a reward.
 */
export const SIDE = 5;
export const START = SIDE * (SIDE - 1);
export const GOAL = SIDE - 1;
export const PUDDLES = [6, 7, 13, 18];
/** Practice gives up after this many steps. */
export const TIRED = 60;

/** `bowl`: a snack that pays every time the dog steps on it. */
export type Board = { puddles: number[]; bowl?: number };
/** Score of going up, right, down, left from each tile. */
export type Memory = number[][];
export type Run = { path: number[]; end: "goal" | "puddle" | "tired" };

export const newMemory = (): Memory => Array.from({ length: SIDE * SIDE }, () => [0, 0, 0, 0]);
const MOVES = [[0, -1], [1, 0], [0, 1], [-1, 0]];
/** The tile a step leads to; at the edge the dog stays where it is. */
export function step(at: number, dir: number): number {
  const x = (at % SIDE) + MOVES[dir][0];
  const y = Math.floor(at / SIDE) + MOVES[dir][1];
  return x < 0 || y < 0 || x >= SIDE || y >= SIDE ? at : y * SIDE + x;
}

const BONE = 10;
const SPLASH = -6;
const TREAT = 7;
const EFFORT = -0.2;
const [LEARN, LOOK_AHEAD, CURIOUS] = [0.5, 0.9, 0.2];

const best = (scores: number[], rnd: () => number) => {
  const top = Math.max(...scores);
  const all = scores.flatMap((s, i) => (s === top ? [i] : []));
  return all[Math.floor(rnd() * all.length)];
};

/** One practice run. Returns the run and what the dog remembers after it. */
export function practise(board: Board, memory: Memory, rnd: () => number = Math.random): { run: Run; memory: Memory } {
  const q = memory.map((m) => [...m]);
  const path = [START];
  let at = START;
  while (path.length <= TIRED) {
    const dir = rnd() < CURIOUS ? Math.floor(rnd() * 4) : best(q[at], rnd);
    const to = step(at, dir);
    const over = to === GOAL || board.puddles.includes(to);
    const reward = (to === GOAL ? BONE : board.puddles.includes(to) ? SPLASH : to === board.bowl && to !== at ? TREAT : 0) + EFFORT;
    q[at][dir] += LEARN * (reward + (over ? 0 : LOOK_AHEAD * Math.max(...q[to])) - q[at][dir]);
    at = to;
    path.push(at);
    if (over) return { run: { path, end: to === GOAL ? "goal" : "puddle" }, memory: q };
  }
  return { run: { path, end: "tired" }, memory: q };
}

/** What it does when it only uses what it learned. */
export function show(board: Board, memory: Memory, limit = 16): Run {
  const path = [START];
  let at = START;
  while (path.length <= limit) {
    at = step(at, memory[at].indexOf(Math.max(...memory[at])));
    path.push(at);
    if (at === GOAL) return { path, end: "goal" };
    if (board.puddles.includes(at)) return { path, end: "puddle" };
  }
  return { path, end: "tired" };
}

/** It found a way to be paid for ever without fetching the bone. */
export const isLooping = (board: Board, run: Run) => run.end === "tired" && run.path.filter((t) => t === board.bowl).length > 1;

/** Can the bone be reached at all? */
export function reachable(puddles: number[]): boolean {
  const seen = new Set([START]);
  const todo = [START];
  while (todo.length) {
    const at = todo.pop()!;
    if (at === GOAL) return true;
    for (let d = 0; d < 4; d++) {
      const to = step(at, d);
      if (!seen.has(to) && !puddles.includes(to)) {
        seen.add(to);
        todo.push(to);
      }
    }
  }
  return false;
}
