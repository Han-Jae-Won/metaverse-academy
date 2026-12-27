/**
 * A small picture-learning AI that runs in the browser: it keeps the drawings it was shown and compares a new one
 * with the closest of them (k nearest neighbours). Nothing is sent anywhere.
 */
export type Point = [number, number];
export type Drawing = Point[][];
export type Example = { label: number; drawing: Drawing };

const GRID = 16;
const EDGE = 2;
/** How many of the closest examples of each kind have a say. */
const NEIGHBOURS = 2;

/** What the AI sees: 16×16 shades of grey, whatever the size and place of the drawing. */
export function look(drawing: Drawing): number[] {
  const all = drawing.flat();
  const grid = new Array<number>(GRID * GRID).fill(0);
  if (!all.length) return grid;
  const xs = all.map((p) => p[0]);
  const ys = all.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const scale = (GRID - 1 - EDGE * 2) / Math.max(x1 - x0, y1 - y0, 1e-6);
  const place = ([x, y]: Point): Point => [(x - (x0 + x1) / 2) * scale + (GRID - 1) / 2, (y - (y0 + y1) / 2) * scale + (GRID - 1) / 2];
  const ink = (cx: number, cy: number) => {
    // a soft dot, so lines that nearly meet still look alike
    for (let y = Math.max(0, Math.floor(cy - 2)); y <= Math.min(GRID - 1, cy + 2); y++)
      for (let x = Math.max(0, Math.floor(cx - 2)); x <= Math.min(GRID - 1, cx + 2); x++) {
        const shade = Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / 1.4);
        grid[y * GRID + x] = Math.max(grid[y * GRID + x], shade);
      }
  };
  for (const stroke of drawing) {
    const pts = stroke.map(place);
    if (pts.length) ink(...pts[0]);
    for (let i = 1; i < pts.length; i++) {
      const [a, b] = [pts[i - 1], pts[i]];
      const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2));
      for (let s = 1; s <= steps; s++) ink(a[0] + ((b[0] - a[0]) * s) / steps, a[1] + ((b[1] - a[1]) * s) / steps);
    }
  }
  const size = Math.hypot(...grid) || 1;
  return grid.map((v) => v / size);
}

/** The label the AI settles on, and how sure it is (0.5 to 0.99 with two labels). */
export function guess(examples: Example[], drawing: Drawing): { label: number; sure: number } {
  const seen = look(drawing);
  const far = new Map<number, number[]>();
  for (const e of examples) far.set(e.label, [...(far.get(e.label) ?? []), Math.hypot(...look(e.drawing).map((v, i) => v - seen[i]))]);
  // how alike the drawing is to the closest examples of each label
  const alike = [...far].map(([label, all]) => {
    const near = all.sort((a, b) => a - b).slice(0, NEIGHBOURS);
    return { label, score: Math.exp(-6 * (near.reduce((a, b) => a + b, 0) / near.length)) };
  });
  const total = alike.reduce((a, b) => a + b.score, 0);
  const best = alike.reduce((a, b) => (b.score > a.score ? b : a));
  return { label: best.label, sure: Math.min(0.99, best.score / total) };
}

/* ---------------- drawings for people who would rather not draw ---------------- */

const ring = (n: number, at: (t: number) => Point): Point[] => Array.from({ length: n + 1 }, (_, i) => at(i / n));
const corners = (pts: Point[]): Point[] =>
  [...pts, pts[0]].flatMap((p, i, all) => (i ? Array.from({ length: 8 }, (_, s): Point => [all[i - 1][0] + ((p[0] - all[i - 1][0]) * (s + 1)) / 8, all[i - 1][1] + ((p[1] - all[i - 1][1]) * (s + 1)) / 8]) : [p]));
const turn = (deg: number, r = 1): Point => [Math.cos((deg * Math.PI) / 180) * r, Math.sin((deg * Math.PI) / 180) * r];

const SHAPES = {
  circle: () => [ring(28, (t) => turn(t * 360))],
  triangle: () => [corners([turn(-90), turn(30), turn(150)])],
  heart: () => [ring(32, (t) => [Math.sin(t * 2 * Math.PI) ** 3, -(13 * Math.cos(t * 2 * Math.PI) - 5 * Math.cos(t * 4 * Math.PI) - 2 * Math.cos(t * 6 * Math.PI) - Math.cos(t * 8 * Math.PI)) / 16])],
  star: () => [corners(Array.from({ length: 10 }, (_, i) => turn(-90 + i * 36, i % 2 ? 0.42 : 1)))],
  square: () => [corners([[-0.8, -0.8], [0.8, -0.8], [0.8, 0.8], [-0.8, 0.8]])],
} satisfies Record<string, () => Drawing>;
export type ShapeId = keyof typeof SHAPES;

/** A slightly wobbly drawing of a shape, in a 0..1 square. */
export function sketch(shape: ShapeId, rnd: () => number = Math.random): Drawing {
  const tilt = (rnd() - 0.5) * 0.35;
  const [w, h] = [0.26 + rnd() * 0.12, 0.26 + rnd() * 0.12];
  const [cx, cy] = [0.45 + rnd() * 0.1, 0.45 + rnd() * 0.1];
  return SHAPES[shape]().map((stroke) =>
    stroke.map(([x, y]): Point => {
      const [a, b] = [x * w + (rnd() - 0.5) * 0.02, y * h + (rnd() - 0.5) * 0.02];
      return [cx + a * Math.cos(tilt) - b * Math.sin(tilt), cy + a * Math.sin(tilt) + b * Math.cos(tilt)];
    }),
  );
}

/** Two things to teach at a time. */
export const PAIRS: { id: string; shapes: [ShapeId, ShapeId]; names: [string, string] }[] = [
  { id: "round", shapes: ["circle", "triangle"], names: ["동그라미", "세모"] },
  { id: "shine", shapes: ["heart", "star"], names: ["하트", "별"] },
];
