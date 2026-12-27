import { josa, pick, round, shuffle, type LevelId, type Rnd, type Verdict } from "./mathKit";

/**
 * Real-life problems for middle and high school: what a question looks like and how it is checked.
 * The questions are made in mathMiddle.ts and mathHigh.ts.
 */
export type Curve =
  /** y = a·x + b */
  | { kind: "line"; a: number; b: number }
  /** y = c0 + c1·x + c2·x² + ... */
  | { kind: "poly"; c: number[] }
  /** y = a·base^(x / per) */
  | { kind: "exp"; a: number; base: number; per: number }
  /** y = mid + amp·cos(2π(x − top) / period) */
  | { kind: "wave"; mid: number; amp: number; period: number; top: number }
  /** Straight pieces between points. */
  | { kind: "path"; at: [number, number][] };

export function yAt(f: Curve, x: number): number {
  if (f.kind === "line") return f.a * x + f.b;
  if (f.kind === "poly") return f.c.reduce((sum, c, i) => sum + c * x ** i, 0);
  if (f.kind === "exp") return f.a * f.base ** (x / f.per);
  if (f.kind === "wave") return f.mid + f.amp * Math.cos((2 * Math.PI * (x - f.top)) / f.period);
  const i = Math.max(1, f.at.findIndex(([px]) => px >= x));
  const [[x0, y0], [x1, y1]] = [f.at[i - 1], f.at[i]];
  return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
}

export type Graph = {
  kind: "graph";
  curves: { name: string; f: Curve }[];
  x: { name: string; unit: string; max: number };
  y: { unit: string; max: number };
  /** Colour the area under the first curve. */
  fill?: boolean;
};
export type Box = { name: string; five: [number, number, number, number, number] };
export type Art =
  | Graph
  /** A right triangle; the side asked for is labelled "?". */
  | { kind: "triangle"; w: number; h: number; base: string; side: string; slope: string; angle?: string }
  /** Two things and their shadows at the same hour. */
  | { kind: "shadows"; items: { h: number; s: number; hText: string; sText: string }[] }
  | { kind: "slice"; deg: number; r: string }
  | { kind: "tank"; r: string; h: string; tall: number }
  | { kind: "bars"; bars: { name: string; n: number }[]; unit: string }
  | { kind: "boxes"; rows: Box[]; unit: string; from: number; to: number }
  /** 1,000 as 100 squares: caught, missed, falsely caught, and the rest. */
  | { kind: "crowd"; groups: { name: string; n: number }[] }
  /** A bell curve in steps of one standard deviation, coloured from `from` to `to`. */
  | { kind: "bell"; mean: number; sd: number; unit: string; from: number; to: number };

export type Fact = { emoji: string; name: string; value: string };
export type RealQ = {
  ask: string;
  facts: Fact[];
  art?: Art;
  want: { kind: "number"; n: number; unit: string } | { kind: "pick"; options: string[]; right: number } | { kind: "slide"; x: number; step: number };
  /** The formula, shown when asked for. Looking costs nothing. */
  rule: string;
  /** Said after one miss. */
  tip: string;
  /** The whole way in full sentences, said when it is right or after two misses. */
  work: string;
};
export type Make = (r: Rnd) => RealQ;

export const num = (n: number, unit: string): RealQ["want"] => ({ kind: "number", n, unit });
/** 1,234.5 */
export const c = (n: number) => n.toLocaleString("ko-KR", { maximumFractionDigits: 2 });
/** "5예요" or "6이에요", by the last digit read aloud. */
export const is = (n: number) => `${c(n)}${josa(n, ["이에요", "예요"]).replace(/^[-\d.]+/, "")}`;
/** A word with the particle that fits its last letter. */
export const wd = (word: string, closed: string, open: string) => word + ((word.charCodeAt(word.length - 1) - 0xac00) % 28 ? closed : open);
export const fact = (emoji: string, name: string, value: string): Fact => ({ emoji, name, value });
export function choose(right: string, wrongs: string[], r: Rnd): RealQ["want"] {
  const options = shuffle([right, ...wrongs], r);
  return { kind: "pick", options, right: options.indexOf(right) };
}
export const graph = (g: Omit<Graph, "kind">): Graph => ({ kind: "graph", ...g });
export { pick };

/** Five questions, taking turns between the kinds of a level. */
export function realRound(kinds: Make[], rnd: Rnd): RealQ[] {
  const order = shuffle(kinds, rnd);
  return round((i) => order[i % order.length](rnd));
}

export const rightOf = ({ want }: RealQ) => (want.kind === "number" ? want.n : want.kind === "slide" ? want.x : want.right);

/** `answer` is the number typed, the place on the graph, or the option picked. */
export function checkReal(q: RealQ, answer: number, tries = 0): Verdict {
  const right = rightOf(q);
  if (Math.abs(answer - right) < 1e-9) return { ok: true, say: `맞아요! ${q.work}` };
  if (tries) return { ok: false, say: `이렇게 풀어요. ${q.work}` };
  const side = q.want.kind === "pick" ? "" : q.want.kind === "slide" ? (answer < right ? "조금 더 오른쪽이에요. " : "조금 더 왼쪽이에요. ") : answer < right ? "답은 더 커요. " : "답은 더 작아요. ";
  return { ok: false, say: `${side}${q.tip}` };
}

export type RealLevels = Record<LevelId, Make[]>;
