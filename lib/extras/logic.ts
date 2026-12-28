import { shuffle } from "../cookRecipes";

/** A condition over three switches, written the way Python writes it. */
export type Rule = string | { not: Rule } | { and: [Rule, Rule] } | { or: [Rule, Rule] };
export type Switches = Record<string, boolean>;
export const NAMES = ["A", "B", "C"];
const not = (r: Rule): Rule => ({ not: r });
const and = (a: Rule, b: Rule): Rule => ({ and: [a, b] });
const or = (a: Rule, b: Rule): Rule => ({ or: [a, b] });

export const RULES: Rule[] = [
  and("A", "B"),
  not("A"),
  and("A", not("B")),
  and(not("A"), not("B")),
  and(or("A", "B"), not("A")),
  and(and("A", "B"), not("C")),
  and(not(or("A", "B")), "C"),
  and(or("A", "B"), and(not("B"), "C")),
  and(not(and("A", "B")), and("A", "C")),
];
export function lit(r: Rule, on: Switches): boolean {
  if (typeof r === "string") return !!on[r];
  if ("not" in r) return !lit(r.not, on);
  if ("and" in r) return lit(r.and[0], on) && lit(r.and[1], on);
  return lit(r.or[0], on) || lit(r.or[1], on);
}
export function codeOf(r: Rule, inner = false): string {
  if (typeof r === "string") return r;
  if ("not" in r) return `not ${codeOf(r.not, true)}`;
  const text = "and" in r ? r.and.map((x) => codeOf(x, typeof x !== "string" && "or" in x)).join(" and ") : r.or.map((x) => codeOf(x)).join(" or ");
  return inner ? `(${text})` : text;
}
export const usedIn = (r: Rule) => NAMES.filter((n) => codeOf(r).includes(n));
/** Every way to set the switches the rule uses. */
export function allWays(r: Rule): Switches[] {
  const names = usedIn(r);
  return Array.from({ length: 2 ** names.length }, (_, i) => Object.fromEntries(names.map((n, b) => [n, !!(i & (1 << b))])));
}
/** Five rules from easy to hard. */
export const bulbRound = (rnd: () => number = Math.random) => [...pickInOrder(RULES.slice(0, 5), 3, rnd), ...pickInOrder(RULES.slice(5), 2, rnd)];
function pickInOrder<T>(list: T[], n: number, rnd: () => number) {
  const keep = new Set(shuffle(list.map((_, i) => i), rnd).slice(0, n));
  return list.filter((_, i) => keep.has(i));
}
/** Switches that do not light the bulb yet. */
export const startOf = (r: Rule): Switches => allWays(r).find((w) => !lit(r, w))!;

const A = 65;
/** Letters pushed forward by `by` places, going round from Z to A. */
export const shift = (word: string, by: number) => [...word].map((c) => String.fromCharCode(A + ((((c.charCodeAt(0) - A + by) % 26) + 26) % 26))).join("");
export const SECRETS: [word: string, ko: string, hint: string][] = [
  ["APPLE", "사과", "빨간 과일"],
  ["TIGER", "호랑이", "줄무늬가 있는 동물"],
  ["MUSIC", "음악", "귀로 즐겨요"],
  ["OCEAN", "바다", "넓고 푸른 곳"],
  ["ROBOT", "로봇", "사람을 돕는 기계"],
  ["PIZZA", "피자", "둥글게 구운 음식"],
  ["CLOUD", "구름", "하늘에 떠 있어요"],
  ["HOUSE", "집", "식구가 사는 곳"],
  ["TRAIN", "기차", "철길을 달려요"],
  ["SMILE", "미소", "기쁠 때 얼굴에 생겨요"],
];
export type Code = { kind: "dial"; secret: string; word: string; ko: string; hint: string; by: number } | { kind: "bits"; letter: string; n: number };
export function cipherRound(rnd: () => number = Math.random): Code[] {
  const dials = shuffle(SECRETS, rnd).slice(0, 3).map(([word, ko, hint]): Code => {
    const by = 1 + Math.floor(rnd() * 12);
    return { kind: "dial", word, ko, hint, by, secret: shift(word, by) };
  });
  const bits = shuffle(Array.from({ length: 24 }, (_, i) => i + 3), rnd).slice(0, 3).map((n): Code => ({ kind: "bits", n, letter: String.fromCharCode(A + n - 1) }));
  return [dials[0], bits[0], dials[1], bits[1], dials[2], bits[2]];
}

/** 4 x 4 sudoku with boxes of 2 x 2. 0 is an empty cell. */
export type Grid = number[];
const PEERS = Array.from({ length: 16 }, (_, i) =>
  Array.from({ length: 16 }, (_, j) => j).filter((j) => j !== i && (i >> 2 === j >> 2 || i % 4 === j % 4 || (i >> 3 === j >> 3 && (i % 4) >> 1 === (j % 4) >> 1))),
);
export function solutions(grid: Grid, limit = 2): Grid[] {
  const at = grid.indexOf(0);
  if (at < 0) return [grid];
  const out: Grid[] = [];
  for (let n = 1; n <= 4 && out.length < limit; n++) {
    if (PEERS[at].some((p) => grid[p] === n)) continue;
    out.push(...solutions(grid.with(at, n), limit - out.length));
  }
  return out;
}
/** A puzzle with one answer and about `blanks` empty cells. */
export function sudoku(blanks: number, rnd: () => number = Math.random): { start: Grid; answer: Grid } {
  const names = shuffle([1, 2, 3, 4], rnd);
  let answer = [1, 2, 3, 4, 3, 4, 1, 2, 2, 1, 4, 3, 4, 3, 2, 1].map((n) => names[n - 1]);
  if (rnd() < 0.5) answer = answer.map((_, i) => answer[(i % 4) * 4 + (i >> 2)]);
  if (rnd() < 0.5) answer = answer.map((_, i) => answer[i ^ 4]);
  let start = answer;
  for (const i of shuffle(answer.map((_, i) => i), rnd)) {
    if (start.filter((n) => !n).length >= blanks) break;
    const less = start.with(i, 0);
    if (solutions(less).length === 1) start = less;
  }
  return { start, answer };
}
export const clashes = (grid: Grid) => grid.map((n, i) => n > 0 && PEERS[i].some((p) => grid[p] === n));

/** Drawings for one stroke: dots on a 0..100 board and the lines between them. */
export type Figure = { name: string; dots: [number, number][]; lines: [number, number][] };
export const FIGURES: Figure[] = [
  { name: "봉투 집", dots: [[20, 90], [80, 90], [80, 45], [20, 45], [50, 12]], lines: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2], [1, 3], [3, 4], [4, 2]] },
  { name: "모래시계", dots: [[20, 15], [80, 15], [50, 50], [20, 85], [80, 85]], lines: [[0, 1], [1, 2], [2, 0], [2, 3], [3, 4], [4, 2]] },
  { name: "대각선 네모", dots: [[15, 15], [85, 15], [85, 85], [15, 85]], lines: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2], [1, 3]] },
  { name: "별", dots: [[50, 8], [79, 90], [8, 38], [92, 38], [21, 90]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]] },
  { name: "창문 하나", dots: [[15, 15], [85, 15], [85, 85], [15, 85], [50, 15], [50, 85]], lines: [[0, 4], [4, 1], [1, 2], [2, 5], [5, 3], [3, 0], [4, 5]] },
  { name: "창문 넷", dots: [[15, 15], [50, 15], [85, 15], [85, 50], [85, 85], [50, 85], [15, 85], [15, 50], [50, 50]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0], [1, 8], [3, 8], [5, 8], [7, 8]] },
  { name: "다이아몬드", dots: [[50, 8], [90, 50], [50, 92], [10, 50], [50, 50]], lines: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [4, 2]] },
  { name: "물고기", dots: [[10, 50], [40, 20], [70, 50], [40, 80], [92, 25], [92, 75]], lines: [[0, 1], [1, 2], [2, 3], [3, 0], [2, 4], [4, 5], [5, 2]] },
];
/** Dots where an odd number of lines meet. */
export const oddDots = (f: Figure) => f.dots.map((_, i) => i).filter((i) => f.lines.filter((l) => l.includes(i)).length % 2);
/** All drawings here are in one piece, so none or two odd dots means it can be drawn. */
export const drawable = (f: Figure) => oddDots(f).length <= 2;
export function strokeRound(rnd: () => number = Math.random): Figure[] {
  const no = shuffle(FIGURES.filter((f) => !drawable(f)), rnd).slice(0, 1);
  return shuffle([...no, ...shuffle(FIGURES.filter(drawable), rnd).slice(0, 3)], rnd);
}
