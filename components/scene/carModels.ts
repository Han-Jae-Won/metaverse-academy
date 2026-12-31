import { CylinderGeometry, LatheGeometry, Vector2, type BufferGeometry, type Material } from "three";
import type { CarKind } from "@/lib/rides";
import { AMBER, Body, CHROME, CREAM, DARK, GLASS, LAMP, SEAT, STEEL, Shell, TAIL, TYRE, WHITE, once, sheet, shutMat, turned, vehicleMat, type V3 } from "./vehicleKit";

/** The eight cars. The front looks along +z and the wheels stand on y = 0. */
export type CarModel = {
  /** The car you ride: opaque parts with an interior, and its see-through windows. */
  body: BufferGeometry;
  glass: BufferGeometry;
  /** For cars seen from afar: everything in one mesh, with dark windows and wheels on. */
  parked: BufferGeometry;
  /** What `parked` is painted with. */
  skin: Material;
  /** Middle of each wheel; the first two steer. */
  wheels: V3[];
  wheelR: number;
  /** Where the driver sits. */
  seat: V3;
  half: number;
};

// ── wheels ───────────────────────────────────────────────────────────────
/** `out` is the side the hub cap faces. */
function wheel(k: Body, r: number, x: number, y: number, z: number, out: 1 | -1, truck: boolean, far = false) {
  const w = truck ? 0.3 : 0.24;
  const h = w / 2;
  const rim = r * (truck ? 0.62 : 0.68);
  const tyre = new LatheGeometry([[rim, -h * 0.86], [rim + 0.02, -h], [r - 0.05, -h], [r - 0.012, -h * 0.82], [r, -h * 0.55], [r, h * 0.55], [r - 0.012, h * 0.82], [r - 0.05, h], [rim + 0.02, h], [rim, h * 0.86]].map(([a, b]) => new Vector2(a, b)), far ? 16 : 26);
  k.add(tyre.rotateZ(Math.PI / 2), TYRE, x, y, z);
  k.add(turned(new CylinderGeometry(rim, rim, w * 0.9, 22, 1, true).rotateZ(Math.PI / 2)), STEEL, x, y, z);
  // brake disc behind the spokes, then a dished face
  k.bar("x", rim * 0.8, 0.03, "#5d6266", x - out * h * 0.1, y, z, rim * 0.8, 18);
  k.bar("x", rim * 0.99, 0.02, DARK, x - out * h * 0.45, y, z, rim * 0.99, 18);
  const face = x + out * h * 0.62;
  if (truck) {
    k.bar("x", rim * 0.94, 0.03, STEEL, face - out * 0.06, y, z, rim * 0.94, 20).bar("x", rim * 0.42, 0.12, STEEL, face, y, z, rim * 0.36, 14);
    if (!far) for (let i = 0; i < 8; i++) k.bar("x", 0.018, 0.04, CHROME, face - out * 0.03, y + Math.cos((i / 8) * 6.283) * rim * 0.6, z + Math.sin((i / 8) * 6.283) * rim * 0.6, 0.018, 6);
  } else {
    for (let i = 0; i < 5; i++)
      for (const e of far ? [0] : [-0.13, 0.13]) {
        const a = (i / 5) * Math.PI * 2 + e;
        const b = (i / 5) * Math.PI * 2 + e * 2.1;
        k.rod([face - out * 0.012, y + Math.cos(b) * 0.05, z + Math.sin(b) * 0.05], [face, y + Math.cos(a) * rim * 0.97, z + Math.sin(a) * rim * 0.97], far ? 0.034 : 0.017, CHROME, far ? 4 : 5);
      }
    k.bar("x", 0.06, 0.05, CHROME, face, y, z, 0.05, 12);
  }
  if (!far) k.ring("x", rim * 0.985, 0.013, CHROME, x + out * h * 0.86, y, z, Math.PI * 2, 24);
}
export const wheelGeometry = once((r: number, out: number, truck: boolean) => {
  const k = new Body();
  wheel(k, r, 0, 0, 0, out as 1 | -1, truck);
  return k.bake();
});

// ── the glasshouse of a saloon ───────────────────────────────────────────
type Ring = { front: number; rear: number; w: number; y: number; r: number };
type Post = [from: number, to: number];
/** Right half of a rounded outline, from the middle of the front to the middle of the rear, as [x, z] and what is there. */
function outline(o: Ring, posts: Post[]) {
  const out: [number, number][] = [];
  const front = [0, 0.25, 0.5, 0.75, 1];
  for (const f of front) out.push([f * (o.w - o.r), o.front - 0.09 * f * f * o.w]);
  const drop = 0.09 * o.w;
  for (const a of [18, 36, 54, 72, 90]) out.push([o.w - o.r + Math.sin((a * Math.PI) / 180) * o.r, o.front - drop - o.r * 0.9 + Math.cos((a * Math.PI) / 180) * o.r * 0.9]);
  const [s0, s1] = [o.front - drop - o.r * 0.9, o.rear + o.r];
  const cuts = [0, ...posts.flat(), 1];
  for (const c of cuts.slice(1)) out.push([o.w, s0 + (s1 - s0) * c]);
  for (const a of [18, 36, 54, 72, 90]) out.push([o.w - o.r + Math.cos((a * Math.PI) / 180) * o.r, o.rear + o.r - Math.sin((a * Math.PI) / 180) * o.r]);
  for (const f of front.slice(0, -1).reverse()) out.push([f * (o.w - o.r), o.rear]);
  return out;
}

/** Windows all round between two rounded outlines, with pillars and a domed roof. `posts` are places along the side, from 0 at the front to 1. */
function glasshouse(k: Body, glass: Body, base: Ring, roof: Ring, posts: Post[], paint: string, crown = 0.07) {
  const lo = outline(base, posts);
  const hi = outline(roof, posts);
  const n = lo.length;
  const round = [...lo.map((_, i) => [1, i]), ...lo.map((_, i) => [-1, n - 1 - i]).slice(1)];
  const side0 = 9;
  const kind = (i: number) => {
    // which stretch of the half outline: windscreen, pillar, door glass, pillar, rear window
    if (i < 4) return "glass";
    if (i < side0 - 1) return i < 5 ? "seal" : "post";
    const s = i - side0;
    if (s < 0) return "post";
    if (s < posts.length * 2 + 1) return s % 2 ? "post" : "glass";
    return i < n - 5 ? "post" : "glass";
  };
  const at = (j: number, v: number, lift: number): V3 => {
    const [e, i] = round[j];
    const x = lo[i][0] + (hi[i][0] - lo[i][0]) * v;
    const z = lo[i][1] + (hi[i][1] - lo[i][1]) * v;
    const bulge = Math.sin(v * Math.PI) * 0.028 + lift;
    const mid = (base.front + base.rear) / 2;
    const len = Math.hypot(x, (z - mid) * 0.5) || 1;
    return [e * (x + (bulge * x) / len), base.y + (roof.y - base.y) * v, z + (bulge * (z - mid) * 0.5) / len];
  };
  const seg = (j: number) => kind(round[j][0] > 0 ? round[j][1] : round[j][1] - 1);
  const vs = [0, 0.07, 0.3, 0.55, 0.8, 0.93, 1];
  // pillars and the rails above and below the glass
  sheet(k, round.length, vs.length, (j, v) => at(j, vs[v], 0), (j, v) => {
    const what = seg(j);
    if (what === "post") return paint;
    return v === 0 || v === vs.length - 2 || what === "seal" ? DARK : null;
  }, undefined, "back");
  sheet(glass, round.length, vs.length, (j, v) => at(j, vs[v], -0.012), (j) => (seg(j) === "post" ? null : GLASS), undefined, "back");
  const rings = [1.012, 1, 0.96, 0.85, 0.65, 0.35, 0];
  const mid = (roof.front + roof.rear) / 2;
  sheet(k, round.length, rings.length, (j, r) => {
    const [e, i] = round[j];
    const s = rings[r];
    return [e * hi[i][0] * s, roof.y + (r === 0 ? -0.02 : crown * (1 - Math.min(1, s) ** 4) ** 0.8 + 0.012), mid + (hi[i][1] - mid) * s];
  }, () => paint, undefined, "back");
}

// ── shared fittings ──────────────────────────────────────────────────────
/** Front seats, dashboard and steering wheel (on the left, as in Korea). */
function interior(c: Body, o: { floor: number; z: number; w: number; dash: number; rows?: number; gap?: number; belt?: number }) {
  const { floor, z, w, dash } = o;
  c.box(w * 2, 0.04, dash - z + 0.9 + ((o.rows ?? 1) - 1) * (o.gap ?? 0.85), "#3a3431", 0, floor, (dash + z - 0.9 - ((o.rows ?? 1) - 1) * (o.gap ?? 0.85)) / 2, 0);
  for (let r = 0; r < (o.rows ?? 1); r++)
    c.both((e) => {
      const [x, sz] = [e * w * 0.47, z - r * (o.gap ?? 0.85)];
      c.soft(w * 0.78, 0.15, 0.46, SEAT, x, floor + 0.17, sz, 0.05);
      c.soft(w * 0.76, 0.56, 0.13, SEAT, x, floor + 0.5, sz - 0.27, 0.05);
      c.soft(w * 0.26, 0.12, 0.08, SEAT, x, floor + 0.82, sz - 0.3, 0.04);
    });
  const top = o.belt ?? floor + 0.62;
  c.soft(w * 2 - 0.04, 0.2, 0.3, "#33302e", 0, top - 0.1, dash, 0.07, "cabin");
  c.ring("z", 0.15, 0.017, DARK, w * 0.47, top - 0.02, dash - 0.24).bar("z", 0.02, 0.18, DARK, w * 0.47, top - 0.03, dash - 0.17);
}
const plate = (k: Body, z: number, y: number) => k.soft(0.44, 0.1, 0.02, WHITE, 0, y, z, 0.01, "plaster").box(0.3, 0.04, 0.024, DARK, 0, y, z);
/** Grille of thin bars in a dark mouth. */
function grille(k: Body, z: number, y: number, w: number, h: number, bars: number, vertical = false) {
  k.soft(w, h, 0.05, DARK, 0, y, z - 0.012, 0.03);
  for (let i = 0; i < bars; i++) {
    const f = (i + 0.5) / bars - 0.5;
    if (vertical) k.box(0.014, h * 0.86, 0.02, CHROME, f * w * 0.95, y, z + 0.012);
    else k.box(w * 0.94, 0.014, 0.02, CHROME, 0, y + f * h * 0.9, z + 0.012);
  }
}
function mirror(k: Body, paint: string, x: number, y: number, z: number) {
  k.both((e) => {
    k.rod([e * (x - 0.1), y - 0.05, z], [e * (x + 0.06), y, z], 0.016, DARK);
    k.soft(0.2, 0.13, 0.1, paint, e * (x + 0.1), y + 0.03, z, 0.045).soft(0.17, 0.1, 0.02, STEEL, e * (x + 0.1), y + 0.03, z - 0.045, 0.01);
  });
}
/** Tall mirrors on arms, for big cabs. */
function bigMirror(k: Body, x: number, y: number, z: number) {
  k.both((e) => {
    k.rod([e * (x - 0.02), y + 0.24, z - 0.05], [e * (x + 0.15), y + 0.2, z + 0.1], 0.014, DARK).rod([e * (x - 0.02), y - 0.22, z - 0.05], [e * (x + 0.15), y - 0.18, z + 0.1], 0.014, DARK);
    k.soft(0.15, 0.4, 0.08, DARK, e * (x + 0.16), y, z + 0.12, 0.035).soft(0.12, 0.35, 0.02, STEEL, e * (x + 0.16), y, z + 0.08, 0.008);
  });
}
/** Light bar with separate lamps. */
function beacon(k: Body, y: number, z: number, left: string, right: string, w = 1.1) {
  k.soft(w, 0.035, 0.24, DARK, 0, y, z, 0.015);
  const n = 6;
  for (let i = 0; i < n; i++) k.soft((w * 0.92) / n, 0.1, 0.2, i < n / 2 ? left : right, ((i + 0.5) / n - 0.5) * w * 0.97, y + 0.065, z, 0.03, "lamp");
}
const BLUE = "#2468ff";
const RED = "#f02a20";

type Spec = { axles: number[]; r: number; track: number; seat: V3; half: number; paint: string; truck?: boolean; build: (k: Body, glass: Body, inside: Body, paint: string) => void };

// ── saloon, taxi, police ─────────────────────────────────────────────────
const SALOON = { axles: [1.32, -1.3], r: 0.34, track: 0.74, seat: [0.36, 0.3, 0.02] as V3, half: 2.2 };
function saloon(k: Body, glass: Body, inside: Body, paint: string, doors?: string) {
  const shell = new Shell(
    {
      z: [-2.18, 2.2],
      W: (z) => 0.905 - 0.03 * Math.max(0, z - 1) ** 2 - 0.035 * Math.max(0, -z - 1) ** 2,
      sill: 0.24,
      shoulder: (z) => (z > 0.7 ? 0.86 - 0.055 * (z - 0.7) : 0.86 + 0.02 * Math.min(1.4, 0.7 - z)),
      crown: (z) => (z > 0.7 ? 0.965 - 0.05 * (z - 0.7) ** 1.5 : 0.94),
      turn: [0.15, 0.13],
      belly: 0.09,
      lean: 0.045,
      ends: [[0.3, 0.2, 0.05, 0.1], [0.42, 0.3, 0.13, 0.08]],
      bow: [0.05, 0.09],
      axles: SALOON.axles,
      arch: [0.34, 0.405],
      zs: [-1.42, 0.98, -0.93, -0.35, 0.72],
      ys: [0.33],
      color: (z, q, y) => (q > 2 && z > -1.42 && z < 0.98 ? null : y < 0.33 ? DARK : doors && z > -0.93 && z < 0.72 ? doors : paint),
    },
    k,
    glass,
  );
  shell.build();
  glasshouse(k, glass, { front: 1.03, rear: -1.62, w: 0.79, y: 0.895, r: 0.16 }, { front: 0.3, rear: -0.98, w: 0.6, y: 1.36, r: 0.12 }, [[0.47, 0.53], [0.86, 0.9]], paint, 0.055);
  // shut lines, handles, a crease of light along the waist
  for (const [z, top] of [[0.72, 1], [-0.12, 1.4], [-0.93, 1]]) shell.seam(z, 0.1, top);
  shell.patch(k, 1.02, 1.034, 1.3, 3, DARK, 0.002, 8).patch(k, -1.63, -1.616, 1.3, 3, DARK, 0.002, 8);
  shell.patch(k, -1.0, 0.98, 1.93, 2.02, CHROME, 0.006);
  k.both((e) => {
    for (const z of [0.08, -0.72]) {
      const [x, y] = shell.at(z, 0.88);
      k.soft(0.035, 0.028, 0.19, CHROME, e * (x + 0.012), y, z, 0.012);
    }
  });
  // lamps wrap round the corners
  shell.patch(k, 1.8, 2.17, 0.79, 1.45, DARK, 0.004, 8).patch(k, 1.84, 2.15, 0.85, 1.35, STEEL, 0.008, 8).patch(k, 1.98, 2.13, 0.9, 1.2, LAMP, 0.014, 6).patch(k, 1.72, 1.79, 0.9, 1.15, AMBER, 0.006, 4);
  shell.patch(k, -2.15, -1.86, 0.72, 1.3, TAIL, 0.008, 8);
  k.both((e) => {
    k.soft(0.3, 0.13, 0.05, DARK, e * 0.5, 0.665, 2.21, 0.03).soft(0.2, 0.085, 0.05, LAMP, e * 0.5, 0.67, 2.225, 0.03);
    k.soft(0.32, 0.12, 0.05, TAIL, e * 0.52, 0.76, -2.2, 0.03);
    k.soft(0.2, 0.05, 0.04, DARK, e * 0.52, 0.36, 2.2, 0.02);
    k.bar("z", 0.035, 0.12, CHROME, e * 0.5, 0.3, -2.17);
  });
  grille(k, 2.285, 0.62, 0.62, 0.17, 5);
  k.soft(0.74, 0.11, 0.05, DARK, 0, 0.4, 2.275, 0.03);
  k.bar("z", 0.045, 0.02, CHROME, 0, 0.77, 2.265).bar("z", 0.04, 0.02, CHROME, 0, 0.84, -2.215);
  plate(k, 2.3, 0.47);
  plate(k, -2.235, 0.62);
  k.soft(0.8, 0.14, 0.05, DARK, 0, 0.36, -2.2, 0.03);
  mirror(k, paint, 0.82, 0.97, 0.62);
  // wipers and aerial
  k.both((e) => k.rod([e * 0.12, 0.93, 1.02], [e * 0.12 + 0.42, 1.02, 0.9], 0.009, DARK));
  k.side([[-0.95, 1.38], [-0.8, 1.39], [-0.93, 1.45]], 0.03, paint);
  interior(inside, { floor: 0.34, z: 0.05, w: 0.74, dash: 0.82, rows: 2, gap: 0.86, belt: 0.92 });
}

// ── open sports car ──────────────────────────────────────────────────────
function roadster(k: Body, glass: Body, inside: Body, paint: string) {
  const hip = (z: number) => 0.055 * Math.exp(-(((z + 1.3) / 0.55) ** 2)) + 0.04 * Math.exp(-(((z - 1.35) / 0.55) ** 2));
  const shell = new Shell(
    {
      z: [-2.1, 2.2],
      W: (z) => 0.9 + hip(z) - 0.05 * Math.max(0, z - 1) ** 2,
      sill: 0.17,
      shoulder: (z) => 0.74 + hip(z) * 1.7 - 0.1 * Math.max(0, z - 0.9) + 0.03 * Math.max(0, -z - 0.6),
      crown: (z) => 0.79 - 0.095 * Math.max(0, z - 0.7) + 0.05 * Math.max(0, -z - 0.6),
      turn: [0.2, 0.16],
      belly: 0.14,
      lean: 0.03,
      ends: [[0.28, 0.16, 0.05, 0.12], [0.6, 0.36, 0.14, 0.05]],
      bow: [0.04, 0.14],
      axles: [1.36, -1.3],
      arch: [0.34, 0.395],
      zs: [-0.72, 0.8],
      ys: [0.25],
      color: (z, q, y) => (q > 1.75 && z > -0.72 && z < 0.8 ? null : y < 0.25 ? DARK : paint),
    },
    k,
    glass,
  );
  shell.build();
  for (const z of [0.62, -0.62]) shell.seam(z, 0.12, 1.7);
  shell.patch(k, 1.0, 1.012, 1.2, 3, DARK, 0.002, 8);
  // twin stripes along the bonnet and tail
  k.both((e) => {
    const strip = (z0: number, z1: number) => sheet(k, 13, 2, (i, j) => {
      const z = z0 + ((z1 - z0) * i) / 12;
      const x = e * 0.17 + (j ? 0.07 : -0.07);
      const [, y] = shell.at(z, 3 - Math.abs(x) / 0.72);
      return [x, y + 0.006, z];
    }, () => WHITE, undefined, "back");
    strip(0.86, 2.02);
    strip(-2.02, -0.95);
    // air scoop behind the door, round lamps, twin pipes
    shell.patch(k, -1.02, -0.74, 0.35, 0.95, DARK, 0.004, 4);
    k.ring("z", 0.09, 0.03, TAIL, e * 0.62, 0.62, -2.13).ring("z", 0.09, 0.03, TAIL, e * 0.38, 0.62, -2.14);
    for (const x of [0.18, 0.29]) k.bar("z", 0.045, 0.16, CHROME, e * x, 0.27, -2.12).bar("z", 0.032, 0.165, DARK, e * x, 0.27, -2.125);
    // roll hoops
    k.ring("z", 0.2, 0.026, CHROME, e * 0.36, 0.88, -0.66, Math.PI);
  });
  shell.patch(k, 1.6, 2.02, 1.02, 1.62, DARK, 0.004, 8).patch(k, 1.68, 1.96, 1.1, 1.5, STEEL, 0.008, 6).patch(k, 1.78, 1.93, 1.16, 1.42, LAMP, 0.014, 5).patch(k, 1.95, 2.08, 0.62, 0.78, AMBER, 0.006, 4);
  k.soft(0.56, 0.17, 0.08, DARK, 0, 0.34, 2.31, 0.04);
  for (let i = 0; i < 7; i++) k.box(0.012, 0.14, 0.02, STEEL, -0.21 + i * 0.07, 0.34, 2.352);
  k.soft(1.3, 0.13, 0.06, DARK, 0, 0.29, -2.12, 0.03);
  plate(k, -2.165, 0.42);
  // tail wing on two stays
  k.both((e) => k.side([[-1.72, 0.8], [-1.9, 0.8], [-1.98, 1.0], [-1.84, 1.0]], 0.03, DARK, e * 0.55));
  k.soft(1.62, 0.035, 0.3, paint, 0, 1.01, -1.9, 0.015);
  // raked windscreen in a chrome frame
  const top: V3[] = [];
  const pane = (i: number, v: number, lift = 0): V3 => {
    const f = i / 10 - 0.5;
    return [f * (1.5 - 0.26 * v), 0.76 + 0.36 * v, 0.95 - 0.44 * v - 1.05 * f * f * (1 - 0.15 * v) + lift];
  };
  sheet(glass, 11, 5, (i, j) => pane(i, j / 4), () => GLASS, undefined, "both");
  for (let i = 0; i <= 10; i++) top.push(pane(i, 1));
  for (let i = 0; i < 10; i++) k.rod(top[i], top[i + 1], 0.014, CHROME);
  k.rod(pane(0, -0.1), pane(0, 1), 0.016, CHROME).rod(pane(10, -0.1), pane(10, 1), 0.016, CHROME);
  mirror(k, paint, 0.8, 0.84, 0.5);
  interior(k, { floor: 0.22, z: -0.22, w: 0.72, dash: 0.62, belt: 0.79 });
  k.soft(1.5, 0.42, 0.08, SEAT, 0, 0.5, -0.7, 0.03).both((e) => k.soft(0.05, 0.4, 1.45, SEAT, e * 0.75, 0.5, 0.03, 0.02));
}

// ── big boxes ────────────────────────────────────────────────────────────
function bus(k: Body, glass: Body, inside: Body, paint: string) {
  const s = new Shell(
    {
      z: [-2.95, 2.95],
      W: 1.0,
      sill: 0.3,
      shoulder: 2.52,
      crown: 2.6,
      turn: [0.16, 0.18],
      belly: 0.03,
      lean: 0.03,
      ends: [[0.16, 0.12, 0.05, 0.05], [0.24, 0.16, 0.06, 0.05]],
      bow: [0.02, 0.09],
      axles: [1.5, -1.7],
      arch: [0.42, 0.5],
      ys: [0.42, 1.08, 1.2, 2.24],
      color: (_z, q, y) => (y < 0.42 ? DARK : q > 1.02 ? WHITE : y > 1.08 && y < 1.2 ? WHITE : y > 2.24 ? WHITE : paint),
      step: 0.6,
    },
    k,
    glass,
  );
  // windows, each with a sliding top light
  for (const z of [-2.62, -1.78, -0.94, -0.1, 0.74]) s.window(z, z + 0.76, 1.32, 2.14);
  s.window(2.16, 2.72, 1.1, 2.1);
  s.screen("front", -0.82, 0.82, 1.12, 2.1).screen("rear", -0.7, 0.7, 1.4, 2.1);
  s.build();
  for (const z of [-2.62, -1.78, -0.94, -0.1, 0.74]) s.patch(k, z, z + 0.76, s.q(1.9), s.q(1.92), DARK, 0.004, 1);
  // folding door on the kerb side
  for (const z of [2.29, 2.6]) k.soft(0.02, 0.6, 0.27, GLASS, -1.0, 0.76, z, 0.01).box(0.03, 1.72, 0.022, STEEL, -1.005, 1.3, z - 0.155).box(0.03, 0.04, 0.3, STEEL, -1.005, 1.07, z).box(0.03, 0.04, 0.3, STEEL, -1.005, 0.45, z);
  k.box(0.03, 1.72, 0.022, STEEL, -1.005, 1.3, 2.75);
  // route board, lamps, bumper, mirrors
  k.soft(1.2, 0.2, 0.03, DARK, 0, 2.31, 3.03, 0.015);
  for (let i = 0; i < 22; i++) if (![5, 6, 13].includes(i)) k.box(0.028, 0.1 - (i % 3) * 0.02, 0.012, AMBER, -0.52 + i * 0.05, 2.31, 3.05);
  k.both((e) => {
    k.soft(0.32, 0.2, 0.05, DARK, e * 0.68, 0.72, 2.985, 0.05).bar("z", 0.075, 0.04, LAMP, e * 0.61, 0.72, 3.01).bar("z", 0.06, 0.04, LAMP, e * 0.75, 0.72, 2.995);
    k.soft(0.07, 0.3, 0.05, AMBER, e * 0.83, 0.88, 2.93, 0.02);
    k.soft(0.14, 0.42, 0.04, TAIL, e * 0.82, 0.95, -2.93, 0.03).soft(0.12, 0.12, 0.045, AMBER, e * 0.82, 1.24, -2.93, 0.03);
    for (const x of [0.42]) k.rod([e * x, 1.12, 3.02], [e * x - 0.4, 1.32, 3.045], 0.01, DARK);
  });
  k.soft(1.76, 0.18, 0.1, DARK, 0, 0.46, 2.97, 0.04).soft(1.76, 0.18, 0.1, DARK, 0, 0.46, -2.93, 0.04);
  grille(k, 3.03, 0.72, 0.72, 0.13, 4);
  bigMirror(k, 0.94, 1.92, 2.86);
  plate(k, 3.045, 0.5);
  plate(k, -2.99, 0.62);
  for (let i = 0; i < 5; i++) k.box(1.1, 0.02, 0.03, DARK, 0, 0.8 + i * 0.07, -2.975);
  // air conditioning on the roof
  k.soft(1.3, 0.2, 1.7, WHITE, 0, 2.66, -0.9, 0.08).soft(1.1, 0.02, 0.6, DARK, 0, 2.765, -0.9, 0.01).soft(0.6, 0.08, 0.6, WHITE, 0, 2.61, 1.2, 0.03);
  // inside: floor, seats two and two, rails, driver's place
  inside.box(1.9, 0.05, 5.7, "#4a4a4c", 0, 0.66, 0, 0);
  for (let i = 0; i < 6; i++) inside.both((e) => inside.soft(0.72, 0.12, 0.4, "#3f6fa8", e * 0.55, 1.0, -2.4 + i * 0.68, 0.04, "cabin").soft(0.72, 0.62, 0.1, "#3f6fa8", e * 0.55, 1.32, -2.6 + i * 0.68, 0.04, "cabin"));
  inside.both((e) => inside.bar("z", 0.016, 4.2, AMBER, e * 0.3, 2.2, -0.6, 0.016, 6).soft(0.12, 0.02, 4.6, LAMP, e * 0.5, 2.42, -0.4, 0.01));
  inside.soft(0.5, 0.14, 0.44, SEAT, 0.45, 1.02, 2.0, 0.05).soft(0.5, 0.6, 0.12, SEAT, 0.45, 1.36, 1.76, 0.05);
  inside.soft(1.7, 0.3, 0.3, "#33302e", 0, 1.12, 2.7, 0.06, "cabin").ring("z", 0.2, 0.018, DARK, 0.45, 1.36, 2.46);
}

function fire(k: Body, glass: Body, inside: Body, paint: string) {
  // crew cab
  const cab = new Shell(
    { z: [1.0, 2.85], W: 0.98, sill: 0.42, shoulder: 2.2, crown: 2.27, turn: [0.14, 0.14], belly: 0.02, lean: 0.03, ends: [[0.05, 0.02, 0.02, 0], [0.26, 0.2, 0.07, 0.04]], bow: [0, 0.08], axles: [1.95], arch: [0.45, 0.53], ys: [0.56, 1.0, 1.12], color: (_z, _q, y) => (y < 0.56 ? DARK : y > 1.0 && y < 1.12 ? WHITE : paint) },
    k,
    glass,
  );
  cab.window(1.18, 1.72, 1.36, 1.98).window(1.92, 2.52, 1.36, 1.98).screen("front", -0.78, 0.78, 1.32, 1.96);
  cab.build();
  for (const z of [1.1, 1.82, 2.58]) cab.seam(z, 0.12, 1);
  // body behind it, with roller shutters
  const tub = new Shell(
    { z: [-2.85, 0.94], W: 0.99, sill: 0.42, shoulder: 1.98, crown: 1.99, turn: [0.05, 0.05], belly: 0, lean: 0, ends: [[0.05, 0.02, 0.02, 0], [0.05, 0.02, 0.02, 0]], bow: [0, 0], axles: [-1.4], arch: [0.45, 0.53], ys: [0.56, 1.0, 1.12], color: (_z, _q, y) => (y < 0.56 ? DARK : y > 1.0 && y < 1.12 ? WHITE : paint), step: 0.8 },
    k,
    glass,
  );
  tub.build();
  k.both((e) => {
    for (const z of [0.34, -0.72, -1.78]) {
      k.soft(0.025, 0.72, 0.9, STEEL, e * 0.99, 1.53, z, 0.01);
      for (let j = 0; j < 9; j++) k.bar("z", 0.011, 0.88, STEEL, e * 1.004, 1.22 + j * 0.078, z, 0.011, 5);
      k.soft(0.03, 0.03, 0.3, DARK, e * 1.01, 1.22, z, 0.01);
    }
    k.soft(0.03, 0.4, 0.8, STEEL, e * 0.99, 0.76, 0.34, 0.01);
    // yellow and red chevrons at the tail
    for (let i = 0; i < 6; i++) k.box(0.13, 0.2, 0.012, i % 2 ? AMBER : RED, e * (0.12 + i * 0.145), 0.8, -2.858);
    k.soft(0.14, 0.3, 0.04, TAIL, e * 0.86, 1.4, -2.86, 0.02).soft(0.12, 0.1, 0.045, AMBER, e * 0.86, 1.62, -2.86, 0.02);
    k.soft(0.34, 0.16, 0.06, DARK, e * 0.66, 0.78, 2.91, 0.03).bar("z", 0.07, 0.05, LAMP, e * 0.74, 0.78, 2.93).bar("z", 0.055, 0.05, LAMP, e * 0.58, 0.78, 2.94);
    k.bar("z", 0.03, 1.5, CHROME, e * 1.03, 1.3, 1.8, 0.03, 8);
  });
  k.soft(1.9, 0.24, 0.24, CHROME, 0, 0.5, 2.92, 0.05);
  grille(k, 2.955, 0.82, 0.8, 0.26, 6);
  plate(k, 3.05, 0.5);
  plate(k, -2.875, 0.58);
  bigMirror(k, 0.92, 1.72, 2.72);
  beacon(k, 2.28, 2.1, RED, RED, 1.5);
  // pump panel at the back with gauges and a hose reel
  k.soft(1.3, 0.75, 0.03, STEEL, 0, 1.45, -2.86, 0.01);
  for (let i = 0; i < 4; i++) k.bar("z", 0.07, 0.03, WHITE, -0.45 + i * 0.3, 1.66, -2.885, 0.07, 14).ring("z", 0.07, 0.01, CHROME, -0.45 + i * 0.3, 1.66, -2.9);
  for (let i = 0; i < 3; i++) k.bar("z", 0.075, 0.14, CHROME, -0.35 + i * 0.35, 1.3, -2.92, 0.06, 12);
  // ladder on its turntable, reaching over the cab
  k.pole(0.42, 0.48, 0.2, DARK, 0, 1.98, -2.1, 20).soft(0.6, 0.24, 0.5, paint, 0, 2.24, -2.1, 0.05);
  const slope = 0.05;
  for (const [w, y, z0, z1] of [[0.36, 2.42, -2.5, 2.3], [0.29, 2.5, -1.9, 2.75]]) {
    const h = (z: number) => y + (z - z0) * slope;
    k.both((e) => k.rod([e * w, h(z0), z0], [e * w, h(z1), z1], 0.026, CHROME).rod([e * w, h(z0) + 0.16, z0], [e * w, h(z1) + 0.12, z1], 0.018, CHROME));
    for (let z = z0 + 0.12; z < z1; z += 0.27) {
      k.rod([-w, h(z), z], [w, h(z), z], 0.015, CHROME, 5);
      k.both((e) => k.rod([e * w, h(z), z], [e * w, h(z) + 0.14, z + 0.13], 0.009, CHROME, 4));
    }
  }
  inside.box(1.8, 0.05, 1.7, "#3a3431", 0, 0.94, 1.9);
  inside.both((e) => inside.soft(0.6, 0.14, 0.44, SEAT, e * 0.45, 1.12, 2.0, 0.05).soft(0.6, 0.62, 0.12, SEAT, e * 0.45, 1.46, 1.76, 0.05));
  inside.soft(1.7, 0.24, 0.3, "#33302e", 0, 1.22, 2.66, 0.06, "cabin").ring("z", 0.18, 0.018, DARK, 0.45, 1.42, 2.42);
}

function camper(k: Body, glass: Body, inside: Body, paint: string) {
  const nose = (z: number, a: number, b: number, c: number, d: number) => (z < c ? a : z > d ? b : a + ((b - a) * (z - c)) / (d - c));
  const s = new Shell(
    {
      z: [0.55, 2.5],
      W: (z) => 0.93 - 0.05 * Math.max(0, z - 1.6),
      sill: 0.3,
      shoulder: (z) => nose(z, 1.0, 0.92, 1.6, 2.5),
      crown: (z) => nose(z, 1.12, 0.98, 1.7, 2.5),
      turn: [0.14, 0.12],
      belly: 0.06,
      lean: 0.03,
      ends: [[0.02, 0, 0, 0], [0.34, 0.24, 0.1, 0.06]],
      bow: [0, 0.08],
      axles: [1.6],
      arch: [0.38, 0.45],
      zs: [1.72],
      ys: [0.4, 0.62, 0.74],
      color: (z, q, y) => (q > 2 && z < 1.72 ? null : y < 0.4 ? DARK : y > 0.62 && y < 0.74 ? paint : WHITE),
    },
    k,
    glass,
  );
  s.build();
  for (const z of [0.7, 1.52]) s.seam(z, 0.1, 1);
  glasshouse(k, glass, { front: 1.86, rear: 0.4, w: 0.82, y: 1.04, r: 0.12 }, { front: 1.2, rear: 0.4, w: 0.74, y: 1.72, r: 0.1 }, [[0.68, 0.74]], WHITE, 0.03);
  s.patch(k, 2.12, 2.46, 0.7, 1.4, DARK, 0.004, 8).patch(k, 2.16, 2.43, 0.78, 1.3, STEEL, 0.008, 8).patch(k, 2.28, 2.42, 0.84, 1.15, LAMP, 0.014, 6);
  k.both((e) => k.soft(0.24, 0.13, 0.05, LAMP, e * 0.52, 0.76, 2.51, 0.03));
  grille(k, 2.57, 0.72, 0.6, 0.17, 4);
  k.soft(1.3, 0.16, 0.08, DARK, 0, 0.42, 2.5, 0.04);
  plate(k, 2.59, 0.5);
  // the living box, with a berth over the cab
  const box = new Shell(
    { z: [-2.55, 0.62], W: 1.04, sill: 0.36, shoulder: 2.42, crown: 2.46, turn: [0.12, 0.12], belly: 0, lean: 0, ends: [[0.1, 0.08, 0.06, 0.05], [0.02, 0, 0, 0]], bow: [0.01, 0], axles: [-1.35], arch: [0.38, 0.45], ys: [0.48, 0.92, 1.0, 1.04, 1.1], color: (_z, _q, y) => (y < 0.48 ? DARK : (y > 0.92 && y < 1.0) || (y > 1.04 && y < 1.1) ? paint : WHITE), step: 0.8 },
    k,
    glass,
  );
  box.window(-2.2, -1.35, 1.42, 1.95).window(0.0, 0.44, 1.42, 1.95).screen("rear", -0.62, 0.62, 1.45, 1.95);
  box.build();
  const berth = new Shell(
    { z: [0.6, 1.62], W: (z) => 1.04 - 0.1 * Math.max(0, z - 0.9), sill: 1.78, shoulder: 2.42, crown: 2.46, turn: [0.12, 0.12], belly: 0.03, lean: 0, ends: [[0.02, 0, 0, 0], [0.55, 0.3, 0.3, 0.02]], bow: [0, 0.06], ys: [1.86, 1.93], color: (_z, _q, y) => (y > 1.86 && y < 1.93 ? paint : WHITE), step: 0.2 },
    k,
    glass,
  );
  berth.window(0.78, 1.14, 2.02, 2.22);
  berth.build();
  k.box(1.9, 0.03, 1.0, WHITE, 0, 1.79, 1.05);
  // door on the kerb side, awning rolled out, ladder and bikes behind
  k.soft(0.02, 1.62, 0.62, WHITE, -1.045, 1.28, -0.62, 0.01).soft(0.025, 0.5, 0.36, GLASS, -1.05, 1.76, -0.62, 0.01).soft(0.04, 0.03, 0.1, CHROME, -1.06, 1.2, -0.38, 0.01);
  for (const z of [-0.94, -0.3]) k.box(0.012, 1.64, 0.012, DARK, -1.048, 1.28, z);
  k.bar("z", 0.06, 2.6, WHITE, 1.09, 2.28, -0.98, 0.06, 12);
  for (let i = 0; i < 9; i++) k.box(0.5, 0.012, 0.27, i % 2 ? WHITE : paint, 1.32, 2.2, -2.12 + i * 0.28).rod([1.12, 2.24, -2.2], [1.56, 2.18, -2.2], 0.012, CHROME, 5);
  k.both((e) => {
    k.rod([-0.78 + e * 0.13, 0.7, -2.62], [-0.78 + e * 0.13, 2.5, -2.62], 0.018, CHROME);
    k.soft(0.14, 0.34, 0.03, TAIL, e * 0.9, 0.8, -2.55, 0.02).soft(0.13, 0.1, 0.035, AMBER, e * 0.9, 1.03, -2.55, 0.02);
  });
  for (let i = 0; i < 6; i++) k.rod([-0.91, 0.85 + i * 0.28, -2.62], [-0.65, 0.85 + i * 0.28, -2.62], 0.014, CHROME, 5);
  k.bar("z", 0.34, 0.2, TYRE, 0.35, 0.98, -2.66, 0.34, 24).bar("z", 0.2, 0.21, STEEL, 0.35, 0.98, -2.665, 0.2, 16);
  k.soft(1.7, 0.16, 0.08, DARK, 0, 0.46, -2.56, 0.03);
  plate(k, -2.61, 0.5);
  k.soft(0.7, 0.14, 0.7, WHITE, 0, 2.52, -1.2, 0.05).soft(0.9, 0.03, 0.9, "#1d2b45", 0, 2.485, -0.1, 0.01);
  mirror(k, WHITE, 0.86, 1.14, 1.42);
  interior(inside, { floor: 0.44, z: 0.75, w: 0.78, dash: 1.58, belt: 1.06 });
}

function lorry(k: Body, glass: Body, inside: Body, paint: string) {
  const rake = (p: V3): V3 => [p[0], p[1], p[2] - (p[2] > 2.3 ? Math.max(0, p[1] - 1.2) * 0.2 : 0)];
  const cab = new Shell(
    { z: [1.0, 2.8], W: 0.95, sill: 0.42, shoulder: 2.12, crown: 2.2, turn: [0.16, 0.16], belly: 0.02, lean: 0.04, ends: [[0.06, 0.03, 0.03, 0], [0.3, 0.22, 0.08, 0.05]], bow: [0, 0.09], axles: [1.85], arch: [0.42, 0.5], ys: [0.56], warp: rake, color: (_z, _q, y) => (y < 0.56 ? DARK : paint) },
    k,
    glass,
  );
  cab.window(1.5, 2.3, 1.3, 1.88).screen("front", -0.76, 0.76, 1.28, 1.9);
  cab.build();
  for (const z of [1.4, 2.36]) cab.seam(z, 0.3, 1);
  k.both((e) => {
    k.soft(0.04, 0.03, 0.18, DARK, e * 0.955, 1.16, 1.58, 0.01);
    k.soft(0.34, 0.17, 0.05, DARK, e * 0.64, 0.76, 2.86, 0.04).bar("z", 0.07, 0.05, LAMP, e * 0.7, 0.76, 2.875).soft(0.09, 0.12, 0.05, AMBER, e * 0.54, 0.76, 2.875, 0.02);
    k.rod([e * 0.4, 1.28, 2.9], [e * 0.4 - 0.42, 1.44, 2.86], 0.01, DARK);
    k.rod([e * 0.6, 1.98, 2.64], [e * 0.6 - 0.02, 1.98, 2.72], 0.03, AMBER);
  });
  k.soft(1.86, 0.24, 0.16, paint, 0, 0.52, 2.84, 0.06);
  grille(k, 2.9, 0.98, 1.0, 0.24, 5);
  plate(k, 2.935, 0.52);
  bigMirror(k, 0.9, 1.66, 2.5);
  // deflector, frame, tank, box with ribs
  k.side([[1.05, 2.18], [2.1, 2.2], [1.2, 2.74], [1.05, 2.76]], 1.5, paint);
  k.box(0.8, 0.16, 3.9, DARK, 0, 0.56, -0.86);
  k.bar("z", 0.2, 0.7, STEEL, 0.72, 0.58, 0.42).soft(0.34, 0.34, 0.6, DARK, -0.72, 0.58, 0.42, 0.04);
  k.soft(2.06, 2.06, 3.74, WHITE, 0, 1.79, -0.98, 0.03);
  k.both((e) => {
    for (let i = 0; i < 9; i++) k.box(0.014, 1.86, 0.03, WHITE, e * 1.034, 1.79, -2.72 + i * 0.435, 0);
    for (const y of [0.78, 2.8]) k.box(0.03, 0.05, 3.76, STEEL, e * 1.03, y, -0.98);
    k.box(0.016, 0.42, 3.7, paint, e * 1.036, 1.16, -0.98).box(0.018, 0.05, 3.7, AMBER, e * 1.037, 1.42, -0.98);
    // a parcel painted on each side
    k.soft(0.02, 0.7, 0.8, "#b98a55", e * 1.042, 2.12, -0.98, 0.005, "wood").box(0.024, 0.7, 0.11, "#e0c48f", e * 1.044, 2.12, -0.98);
    // doors at the back with bars and hinges, side guard
    k.rod([e * 0.16, 0.82, -2.88], [e * 0.16, 2.76, -2.88], 0.018, CHROME).rod([e * 0.62, 0.82, -2.88], [e * 0.62, 2.76, -2.88], 0.018, CHROME);
    for (const y of [1.1, 1.8, 2.5]) k.soft(0.12, 0.05, 0.03, STEEL, e * 0.96, y, -2.86, 0.01);
    k.box(0.02, 0.07, 1.2, STEEL, e * 0.96, 0.56, 0.0).box(0.02, 0.07, 1.2, STEEL, e * 0.96, 0.42, 0.0);
    k.soft(0.3, 0.13, 0.04, TAIL, e * 0.78, 0.62, -2.84, 0.02).soft(0.1, 0.13, 0.045, AMBER, e * 0.56, 0.62, -2.84, 0.02);
    k.soft(0.36, 0.34, 0.02, DARK, e * 0.82, 0.4, -2.5, 0.005);
  });
  k.box(0.012, 1.98, 0.012, DARK, 0, 1.79, -2.853).box(1.9, 0.1, 0.08, STEEL, 0, 0.48, -2.84);
  plate(k, -2.89, 0.62);
  inside.box(1.76, 0.05, 1.6, "#3a3431", 0, 0.86, 1.9);
  inside.both((e) => inside.soft(0.6, 0.14, 0.44, SEAT, e * 0.44, 1.02, 1.86, 0.05).soft(0.6, 0.66, 0.12, SEAT, e * 0.44, 1.38, 1.62, 0.05));
  inside.soft(1.66, 0.22, 0.28, "#33302e", 0, 1.16, 2.56, 0.06, "cabin").ring("z", 0.18, 0.018, DARK, 0.44, 1.36, 2.32);
}

const SPECS: Record<CarKind, Spec> = {
  sedan: { ...SALOON, paint: "#b8611c", build: saloon },
  taxi: {
    ...SALOON,
    paint: "#e0a312",
    build: (k, g, c, p) => {
      saloon(k, g, c, p);
      for (let i = 0; i < 16; i++) for (const y of [0, 1]) if ((i + y) % 2) k.both((e) => k.box(0.012, 0.055, 0.11, DARK, e * 0.905, 0.6 + y * 0.055, -0.88 + i * 0.105));
      k.soft(0.62, 0.03, 0.22, DARK, 0, 1.44, -0.3, 0.01).soft(0.52, 0.15, 0.17, "#ffe9a0", 0, 1.52, -0.3, 0.05, "lamp");
      k.box(0.36, 0.05, 0.18, DARK, 0, 1.52, -0.3);
    },
  },
  police: {
    ...SALOON,
    paint: WHITE,
    build: (k, g, c, p) => {
      saloon(k, g, c, p);
      k.both((e) => {
        for (let i = 0; i < 16; i++) k.box(0.012, 0.1, 0.11, i % 2 ? "#1c49a0" : "#d9c02c", e * 0.906, 0.66, -0.88 + i * 0.105);
        k.box(0.012, 0.045, 1.66, "#1c49a0", e * 0.903, 0.56, -0.1);
      });
      beacon(k, 1.45, -0.3, RED, BLUE);
      // push bar
      k.both((e) => k.rod([e * 0.3, 0.36, 2.33], [e * 0.3, 0.72, 2.36], 0.025, DARK)).rod([-0.5, 0.7, 2.35], [0.5, 0.7, 2.35], 0.025, DARK);
    },
  },
  sports: { axles: [1.36, -1.3], r: 0.34, track: 0.76, seat: [0.34, 0.36, -0.2], half: 2.2, paint: "#b3161b", build: roadster },
  bus: { axles: [1.5, -1.7], r: 0.42, track: 0.8, seat: [0.45, 0.76, 1.98], half: 3, paint: "#1f5aa6", truck: true, build: bus },
  fire: { axles: [1.95, -1.4], r: 0.45, track: 0.79, seat: [0.45, 0.88, 1.98], half: 2.95, paint: "#a81712", truck: true, build: fire },
  camper: { axles: [1.6, -1.35], r: 0.38, track: 0.77, seat: [0.37, 0.4, 0.72], half: 2.6, paint: "#2f7d74", build: camper },
  truck: { axles: [1.85, -1.05, -1.95], r: 0.42, track: 0.81, seat: [0.44, 0.8, 1.84], half: 2.9, paint: "#2f7a3a", truck: true, build: lorry },
};

export const isBig = (kind: CarKind) => !!SPECS[kind].truck;

export const carModel = once((kind: CarKind, paint?: string): CarModel => {
  const spec = SPECS[kind];
  const wheels = spec.axles.flatMap((z) => [-1, 1].map((e): V3 => [e * spec.track, spec.r, z]));
  const draw = (far: boolean) => {
    const k = new Body();
    if (far) k.coarse = 0.13;
    const g = far ? k : new Body();
    // seen through dark glass from afar, nobody misses the seats
    spec.build(k, g, far ? new Body() : k, paint ?? spec.paint);
    if (far) for (const [x, y, z] of wheels) wheel(k, spec.r, x, y, z, x < 0 ? -1 : 1, !!spec.truck, true);
    return [k.bake(), g === k ? null : g.bake()] as const;
  };
  let near: readonly [BufferGeometry, BufferGeometry | null] | null = null;
  let parked: BufferGeometry | null = null;
  // the two versions are built only when somebody looks at them
  const open = () => (near ??= draw(false));
  return {
    get body() {
      return open()[0];
    },
    get glass() {
      return open()[1]!;
    },
    get parked() {
      return (parked ??= draw(true)[0]);
    },
    // nothing hides the inside of the open one
    skin: kind === "sports" ? vehicleMat : shutMat,
    wheels,
    wheelR: spec.r,
    seat: spec.seat,
    half: spec.half,
  };
});
