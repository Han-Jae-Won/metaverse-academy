/** Algorithms you can watch: each one is worked out beforehand as a list of moments. No imports, so scripts/algo.test.mjs can run it. */

// ── sorting ──────────────────────────────────────────────────────────────
export type SortId = "bubble" | "select" | "insert" | "merge" | "quick";
export const SORTS: { id: SortId; name: string; line: string }[] = [
  { id: "bubble", name: "버블 정렬", line: "이웃한 둘을 견줘 큰 것을 뒤로 보내요" },
  { id: "select", name: "선택 정렬", line: "가장 작은 것을 골라 앞으로 보내요" },
  { id: "insert", name: "삽입 정렬", line: "하나씩 꺼내 앞쪽의 알맞은 자리에 끼워요" },
  { id: "merge", name: "병합 정렬", line: "반으로 나눠 정렬한 다음 하나로 합쳐요" },
  { id: "quick", name: "퀵 정렬", line: "기준 하나를 골라 작은 것과 큰 것으로 갈라요" },
];
export type Moment = { nums: number[]; /** Places being looked at. */ hot: number[]; compares: number; moves: number };

/** Every compare and every move of sorting `start`. The first moment is the start, the last one is sorted. */
export function sortMoments(id: SortId, start: number[]): Moment[] {
  const a = [...start];
  let [compares, moves] = [0, 0];
  const out: Moment[] = [{ nums: [...a], hot: [], compares, moves }];
  const note = (...hot: number[]) => out.push({ nums: [...a], hot, compares, moves });
  /** Is the one at i bigger than the one at j? */
  const bigger = (i: number, j: number) => {
    compares++;
    note(i, j);
    return a[i] > a[j];
  };
  const swap = (i: number, j: number) => {
    if (i === j) return;
    [a[i], a[j]] = [a[j], a[i]];
    moves++;
    note(i, j);
  };
  /** Takes the one at `from` out and pushes it in at `to`, before it. */
  const slide = (from: number, to: number) => {
    a.splice(to, 0, a.splice(from, 1)[0]);
    moves++;
    note(to);
  };
  const n = a.length;
  if (id === "bubble") {
    for (let end = n - 1; end > 0; end--) {
      let calm = true;
      for (let i = 0; i < end; i++)
        if (bigger(i, i + 1)) {
          swap(i, i + 1);
          calm = false;
        }
      if (calm) break;
    }
  } else if (id === "select") {
    for (let i = 0; i < n - 1; i++) {
      let min = i;
      for (let j = i + 1; j < n; j++) if (bigger(min, j)) min = j;
      swap(i, min);
    }
  } else if (id === "insert") {
    for (let i = 1; i < n; i++) for (let j = i; j > 0 && bigger(j - 1, j); j--) swap(j - 1, j);
  } else if (id === "merge") {
    const sort = (lo: number, hi: number) => {
      if (hi - lo < 2) return;
      let mid = (lo + hi) >> 1;
      sort(lo, mid);
      sort(mid, hi);
      for (let i = lo; i < mid && mid < hi; i++)
        if (bigger(i, mid)) slide(mid++, i);
    };
    sort(0, n);
  } else {
    const sort = (lo: number, hi: number) => {
      if (lo >= hi) return;
      swap((lo + hi) >> 1, hi);
      let edge = lo;
      for (let i = lo; i < hi; i++) if (bigger(hi, i)) swap(i, edge++);
      swap(edge, hi);
      sort(lo, edge - 1);
      sort(edge + 1, hi);
    };
    sort(0, n - 1);
  }
  out.push({ nums: [...a], hot: [], compares, moves });
  return out;
}

export type StartId = "mixed" | "nearly" | "reverse";
export const STARTS: { id: StartId; name: string }[] = [
  { id: "mixed", name: "뒤섞기" },
  { id: "nearly", name: "거의 정렬됨" },
  { id: "reverse", name: "거꾸로" },
];
/** 1 to n in one of the starting orders. */
export function startOrder(id: StartId, n: number, random = Math.random): number[] {
  const a = Array.from({ length: n }, (_, i) => i + 1);
  if (id === "reverse") return a.reverse();
  if (id === "nearly") {
    for (const at of [Math.floor(n / 4), Math.floor((n * 2) / 3)]) [a[at], a[at + 1]] = [a[at + 1], a[at]];
    return a;
  }
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ── searching 1 to `n` ───────────────────────────────────────────────────
export type Look = { at: number; low: number; high: number };
export const oneByOne = (n: number, target: number): Look[] => Array.from({ length: target }, (_, i) => ({ at: i + 1, low: i + 1, high: n }));
export function byHalves(n: number, target: number): Look[] {
  const out: Look[] = [];
  let [low, high] = [1, n];
  while (low <= high) {
    const at = Math.floor((low + high) / 2);
    out.push({ at, low, high });
    if (at === target) break;
    if (at < target) low = at + 1;
    else high = at - 1;
  }
  return out;
}

// ── finding a way ────────────────────────────────────────────────────────
export const GRID_W = 11;
export const GRID_H = 7;
export const HOME = 3 * GRID_W;
export const FLAG = 3 * GRID_W + GRID_W - 1;
export type Way = { /** Cells in the order they were looked at. */ seen: number[]; /** From home to the flag, or null. */ path: number[] | null };

const around = (c: number) => {
  const [x, y] = [c % GRID_W, Math.floor(c / GRID_W)];
  return [x < GRID_W - 1 ? c + 1 : -1, y < GRID_H - 1 ? c + GRID_W : -1, y > 0 ? c - GRID_W : -1, x > 0 ? c - 1 : -1].filter((n) => n >= 0);
};
/** Near cells first (a queue), or one way as far as it goes (a stack). */
export function findWay(walls: ReadonlySet<number>, order: "bfs" | "dfs"): Way {
  const from = new Map<number, number>([[HOME, -1]]);
  const seen: number[] = [];
  const visited = new Set<number>();
  const waiting: [cell: number, from: number][] = [[HOME, -1]];
  while (waiting.length) {
    const [c, before] = order === "bfs" ? waiting.shift()! : waiting.pop()!;
    if (visited.has(c)) continue;
    visited.add(c);
    from.set(c, before);
    seen.push(c);
    if (c === FLAG) break;
    const next = around(c).filter((n) => !walls.has(n) && !visited.has(n));
    // the stack takes the last one first
    for (const n of order === "bfs" ? next : [...next].sort((a, b) => (a % 2) - (b % 2) || a - b)) waiting.push([n, c]);
  }
  if (!visited.has(FLAG)) return { seen, path: null };
  const path: number[] = [];
  for (let c = FLAG; c !== -1; c = from.get(c)!) path.unshift(c);
  return { seen, path };
}
/** Walls that leave a way through. */
export function randomWalls(random = Math.random): Set<number> {
  for (;;) {
    const w = new Set<number>();
    for (let c = 0; c < GRID_W * GRID_H; c++) if (c !== HOME && c !== FLAG && random() < 0.27) w.add(c);
    if (findWay(w, "bfs").path) return w;
  }
}

// ── a question at the end of each ────────────────────────────────────────
export type ShowId = "sort" | "search" | "way";
export const SHOWS: { id: ShowId; name: string; ask: string; choices: string[]; answer: number; again: string; learned: string }[] = [
  {
    id: "sort",
    name: "정렬",
    ask: "거의 정렬된 막대에서 견주는 횟수가 가장 적은 두 방법은?",
    choices: ["버블 정렬과 삽입 정렬", "선택 정렬과 병합 정렬", "선택 정렬과 퀵 정렬"],
    answer: 0,
    again: "'거의 정렬됨'을 고르고 방법마다 견준 횟수를 살펴보세요.",
    learned: "버블과 삽입은 이미 줄이 맞으면 일찍 끝나요. 자료의 모양에 따라 알맞은 방법이 달라요.",
  },
  {
    id: "search",
    name: "탐색",
    ask: "1부터 100까지에서 반씩 줄이며 찾으면 많아야 몇 번 볼까요?",
    choices: ["7번", "50번", "100번"],
    answer: 0,
    again: "숫자를 여러 개 바꿔 보며 '반씩 줄이기'의 횟수를 살펴보세요.",
    learned: "2를 일곱 번 곱하면 128이라, 100개는 일곱 번이면 충분해요.",
  },
  {
    id: "way",
    name: "길 찾기",
    ask: "언제나 가장 짧은 길을 찾아 주는 방법은?",
    choices: ["가까운 곳부터 (BFS)", "한 길로 끝까지 (DFS)", "둘 다 아니에요"],
    answer: 0,
    again: "벽을 바꿔 가며 두 방법이 찾은 길의 걸음 수를 견줘 보세요.",
    learned: "가까운 칸부터 살피면 깃발에 처음 닿은 길이 가장 짧은 길이에요.",
  },
];
