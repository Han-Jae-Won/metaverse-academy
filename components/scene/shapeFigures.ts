import {
  BoxGeometry,
  BufferGeometry,
  CatmullRomCurve3,
  ConeGeometry,
  CylinderGeometry,
  Float32BufferAttribute,
  LatheGeometry,
  Quaternion,
  SphereGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { ridged } from "./noise";
import type { Surface } from "./surface";

/**
 * Whole figures the landmark scripts (shapeKit.ts) can name in one word: animals, statues, sails, big arches.
 * Each is `word x y z numbers… [paint] [options]`; `arity` counts the numbers, x y z included.
 */
export type Part = { geo: BufferGeometry; paint: string; surf?: Surface; fine?: boolean };
type V3 = [number, number, number];
type Opts = Record<string, number | string | boolean>;
type Figure = { arity: number; paint?: string; build: (n: number[], paint: string, o: Opts, far: boolean) => Part[] };

const DEG = Math.PI / 180;
/** Steady noise from whole numbers. */
const hash = (a: number, b = 0) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

function tris(list: V3[]): BufferGeometry {
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(list.flat(), 3));
  g.computeVertexNormals();
  return g;
}

/** A limb that thins from `a` to `b`. */
function limb(a: V3, b: V3, ra: number, rb: number, seg = 7): BufferGeometry {
  const from = new Vector3(...a);
  const dir = new Vector3(...b).sub(from);
  const len = dir.length();
  const g = new CylinderGeometry(rb, ra, len, seg, 1).translate(0, len / 2, 0);
  const q = new Vector3(0, 1, 0);
  g.applyQuaternion(new Quaternion().setFromUnitVectors(q, dir.normalize()));
  return g.translate(...a);
}

const ball = (x: number, y: number, z: number, rx: number, ry = rx, rz = rx, seg = 12) => new SphereGeometry(1, seg, Math.ceil(seg * 0.7)).scale(rx, ry, rz).translate(x, y, z);
const box = (x: number, y: number, z: number, w: number, h: number, d: number) => new BoxGeometry(w, h, d).translate(x, y + h / 2, z);
const curve = (pts: V3[], r: number, seg = 14, round = 6) => new TubeGeometry(new CatmullRomCurve3(pts.map((p) => new Vector3(...p))), seg, r, round);

/** Roughen a ball of radius `r` into a bush or a boulder. */
export function lumpy(g: BufferGeometry, r: number, k: number, seed: number) {
  const p = g.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i) / r, p.getY(i) / r, p.getZ(i) / r];
    const n = ridged(x * 1.3 + seed + y * 0.7, z * 1.3 - y * 0.9) * 0.7 + ridged(x * 3 - y * 2, z * 3 + seed + y) * 0.3;
    const f = 1 - k * 0.45 + k * 0.9 * n;
    p.setXYZ(i, x * r * f, y * r * f, z * r * f);
  }
  g.computeVertexNormals();
}

/** A head modelled like clay: an egg with lumps pushed out (or in) where [x, y, width, height, depth] say, on its +z side. */
function clay(w: number, h: number, d: number, lumps: [number, number, number, number, number][], far: boolean): BufferGeometry {
  const g = new SphereGeometry(1, far ? 14 : 40, far ? 12 : 36);
  const p = g.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    let out = 0;
    if (z > -0.1) for (const [lx, ly, lw, lh, ld] of lumps) out += ld * Math.exp(-(((x - lx) / lw) ** 2) - ((y - ly) / lh) ** 2);
    p.setXYZ(i, x * w, y * h, (z + out * Math.min(1, z * 3 + 0.3)) * d);
  }
  g.computeVertexNormals();
  return g;
}

const FACE: [number, number, number, number, number][] = [
  [0, 0.02, 0.13, 0.2, 0.34], // nose
  [0, 0.16, 0.09, 0.2, 0.16],
  [-0.33, 0.2, 0.17, 0.1, -0.2], // eyes
  [0.33, 0.2, 0.17, 0.1, -0.2],
  [-0.33, 0.19, 0.1, 0.05, 0.1],
  [0.33, 0.19, 0.1, 0.05, 0.1],
  [-0.32, 0.36, 0.24, 0.07, 0.13], // brows
  [0.32, 0.36, 0.24, 0.07, 0.13],
  [0, -0.32, 0.26, 0.05, 0.12], // lips
  [0, -0.39, 0.26, 0.025, -0.08],
  [0, -0.47, 0.22, 0.05, 0.11],
  [0, -0.72, 0.24, 0.14, 0.18], // chin
  [-0.5, -0.12, 0.2, 0.22, 0.06],
  [0.5, -0.12, 0.2, 0.22, 0.06],
];

/** The cloth headdress of a pharaoh round a face at `y`, of half width `r`. */
function nemes(y: number, z: number, r: number, crown: number): BufferGeometry[] {
  return [
    new LatheGeometry([[1.5, -1.25], [1.42, -0.6], [1.28, 0.1], [1.12, 0.65], [0.7, 1.12], [0.01, 1.25]].map(([a, b]) => new Vector2(a * r, b * r)), 18, 60 * DEG, 240 * DEG).scale(1, 1, 0.85).translate(0, y, z),
    ...[-1, 1].map((e) => new BoxGeometry(r * 0.42, r * 1.5, r * 0.22).rotateX(-0.12).translate(e * r * 1.02, y - r * 1.45, z + r * 0.62)),
    ...(crown ? [new LatheGeometry([[0.95, 0], [1, 0.4], [0.9, 1], [0.55, 1.6], [0.3, 1.9], [0.01, 2]].map(([a, b]) => new Vector2(a * r, b * r)), 16).translate(0, y + r * 0.72, z - r * 0.1)] : []),
  ];
}

type Beast = { body: V3; leg: number; thick: number; neck: number; lift: number; head: V3; tail: number; coat: string; belly?: string };

/** An animal on four legs, looking along +x. */
function beast(b: Beast, k: number, more: (at: V3) => Part[] = () => []): Part[] {
  const [l, h, w] = b.body;
  const y = b.leg + h * 0.8;
  const hoof: BufferGeometry[] = [];
  const g: BufferGeometry[] = [ball(0, y, 0, l, h, w, 16), ball(-l * 0.55, y + h * 0.05, 0, l * 0.52, h * 0.96, w * 0.98), ball(l * 0.55, y + h * 0.08, 0, l * 0.5, h * 0.98, w * 0.94)];
  for (const e of [-1, 1])
    for (const f of [-1, 1]) {
      const [x, z] = [f * l * 0.68, e * w * 0.55];
      const step = f * e * b.leg * 0.1;
      g.push(limb([x, y - h * 0.2, z], [x + step * 0.4, b.leg * 0.5, z], b.thick * 1.7, b.thick, 7), limb([x + step * 0.4, b.leg * 0.52, z], [x + step, 0, z], b.thick, b.thick * 0.72, 7));
      hoof.push(new CylinderGeometry(b.thick * 0.8, b.thick * 0.95, b.thick * 0.9, 7).translate(x + step, b.thick * 0.45, z));
    }
  const root: V3 = [l * 0.75, y + h * 0.35, 0];
  const at: V3 = [root[0] + b.neck * Math.cos(b.lift * DEG), root[1] + b.neck * Math.sin(b.lift * DEG), 0];
  if (b.neck) g.push(limb([root[0] - l * 0.1, root[1] - h * 0.2, 0], at, h * 0.62, b.head[1] * 0.85, 9));
  g.push(ball(at[0] + b.head[0] * 0.35, at[1], 0, b.head[0] * 0.75, b.head[1], b.head[2]), ball(at[0] + b.head[0] * 0.95, at[1] - b.head[1] * 0.3, 0, b.head[0] * 0.5, b.head[1] * 0.62, b.head[2] * 0.75));
  if (b.tail) g.push(limb([-l * 0.98, y + h * 0.3, 0], [-l * 1.12, y + h * 0.3 - b.tail, 0], b.thick * 0.4, b.thick * 0.2, 5));
  const parts: Part[] = [{ geo: join(g), paint: b.coat, surf: "leaf" }, { geo: join(hoof), paint: "#3a332c", surf: "stone", fine: true }, ...more(at)];
  for (const p of parts) p.geo.scale(k, k, k);
  return parts;
}

const ears = (at: V3, r: number, w: number, h: number) => [-1, 1].map((e) => ball(at[0] - r * 0.2, at[1] + r, e * w, h * 0.28, h, h * 0.4, 8));

/** Vertical bands round a body: thin dark rings, for a zebra. */
const bands = (l: number, h: number, w: number, y: number, n: number) =>
  Array.from({ length: n }, (_, i) => {
    const u = ((i + 0.5) / n) * 1.8 - 0.9;
    const k = Math.sqrt(1 - u * u * 0.72) * 1.02;
    return new CylinderGeometry(1, 1, l * 0.075, 14, 1, true).rotateZ(Math.PI / 2 + (u > 0 ? -0.12 : 0.18)).scale(1, h * k, w * k).translate(u * l, y, 0);
  });

function ribbon(path: [number, number][], w: number): V3[] {
  const out: V3[] = [];
  for (let i = 0; i < path.length - 1; i++) {
    const [[a, b], [c, d]] = [path[i], path[i + 1]];
    const len = Math.hypot(c - a, d - b) || 1;
    const [nx, nz] = [(-(d - b) / len) * w, ((c - a) / len) * w];
    const [ex, ez] = [((c - a) / len) * w * 0.8, ((d - b) / len) * w * 0.8];
    const q: V3[] = [[a - ex + nx, 0, b - ez + nz], [c + ex + nx, 0, d + ez + nz], [c + ex - nx, 0, d + ez - nz], [a - ex - nx, 0, b - ez - nz]];
    out.push(q[0], q[1], q[2], q[0], q[2], q[3]);
  }
  return out;
}

/** One pair of sails, opening toward +x: a ridge that climbs from the heel to the tip, and skins that swell down to the rim. */
function sail(l: number, h: number, w: number, far: boolean): { shell: V3[]; mouth: V3[] } {
  const [N, M] = far ? [5, 3] : [14, 8];
  const bend = (a: V3, b: V3, c: V3, u: number): V3 => [0, 1, 2].map((i) => a[i] * (1 - u) ** 2 + 2 * b[i] * u * (1 - u) + c[i] * u * u) as V3;
  const tip: V3 = [l * 0.62, h, 0];
  const ridge = (u: number) => bend([-l * 0.5, 0, 0], [-l * 0.34, h * 0.82, 0], tip, u);
  const rim = (u: number) => bend([l * 0.12, 0, w], [l * 0.16, h * 0.62, w * 1.02], tip, u);
  const at = (i: number, j: number): V3 => {
    const [a, b] = [ridge(i / N), rim(i / N)];
    const t = ((j / M) * Math.PI) / 2;
    const [s, c] = [Math.sin(t), 1 - Math.cos(t)];
    return [a[0] + (b[0] - a[0]) * c, a[1] + (b[1] - a[1]) * c, b[2] * s];
  };
  const shell: V3[] = [];
  const mouth: V3[] = [];
  for (const e of [1, -1]) {
    const put = (list: V3[], t: V3[]) => {
      const m = t.map(([x, y, z]): V3 => [x, y, z * e]);
      for (let k = 0; k < m.length; k += 3) list.push(...(e > 0 ? [m[k], m[k + 1], m[k + 2]] : [m[k], m[k + 2], m[k + 1]]));
    };
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < M; j++) {
        const [a, b, c, d] = [at(i, j), at(i, j + 1), at(i + 1, j + 1), at(i + 1, j)];
        put(shell, i === N - 1 ? [a, b, c] : [a, b, c, a, c, d]);
      }
      // the glass wall, hung a little inside the rim
      const back = (v: V3, z: number): V3 => [v[0] - l * 0.05, v[1] * 0.96, z];
      const [p, q] = [rim(i / N), rim((i + 1) / N)];
      put(mouth, [back(p, 0), back(p, p[2] * 0.95), back(q, q[2] * 0.95), back(p, 0), back(q, q[2] * 0.95), back(q, 0)]);
    }
  }
  return { shell, mouth };
}

export const FIGURES: Record<string, Figure> = {
  camel: {
    arity: 4,
    build: ([, , , k]) =>
      beast({ body: [0.62, 0.3, 0.26], leg: 0.72, thick: 0.05, neck: 0.62, lift: 58, head: [0.2, 0.1, 0.09], tail: 0.35, coat: "#b98a55" }, k, (at) => [
        { geo: join([ball(0, 1.24, 0, 0.26, 0.24, 0.16), ...ears(at, 0.09, 0.07, 0.05)]), paint: "#a87a48", surf: "leaf" },
        { geo: join([box(0.02, 1.06, 0, 0.5, 0.05, 0.58), box(0.02, 0.86, 0.28, 0.44, 0.24, 0.03), box(0.02, 0.86, -0.28, 0.44, 0.24, 0.03)]), paint: "#a8342c", surf: "plaster", fine: true },
      ]),
  },
  elephant: {
    arity: 4,
    build: ([, , , k]) =>
      beast({ body: [0.86, 0.56, 0.46], leg: 0.72, thick: 0.13, neck: 0.32, lift: 28, head: [0.32, 0.36, 0.28], tail: 0.6, coat: "#837b74" }, k, (at) => [
        { geo: join([curve([[at[0] + 0.4, at[1] - 0.1, 0], [at[0] + 0.56, at[1] - 0.45, 0], [at[0] + 0.55, at[1] - 0.85, 0], [at[0] + 0.7, at[1] - 1.05, 0]], 0.085), ...[-1, 1].map((e) => ball(at[0] - 0.02, at[1] - 0.04, e * 0.4, 0.22, 0.36, 0.05))]), paint: "#786f68", surf: "leaf" },
        { geo: join([-1, 1].map((e) => curve([[at[0] + 0.38, at[1] - 0.24, e * 0.14], [at[0] + 0.62, at[1] - 0.46, e * 0.18], [at[0] + 0.86, at[1] - 0.36, e * 0.17]], 0.03, 8, 5))), paint: "#ece2cb", surf: "stone", fine: true },
      ]),
  },
  giraffe: {
    arity: 4,
    build: ([, , , k]) =>
      beast({ body: [0.52, 0.34, 0.25], leg: 1.15, thick: 0.055, neck: 1.35, lift: 66, head: [0.22, 0.11, 0.1], tail: 0.5, coat: "#c9954f" }, k, (at) => [
        { geo: join([...ears(at, 0.08, 0.1, 0.07), ...[-1, 1].map((e) => limb([at[0], at[1] + 0.06, e * 0.04], [at[0] - 0.03, at[1] + 0.22, e * 0.05], 0.016, 0.022, 5))]), paint: "#8a5c30", surf: "leaf", fine: true },
        // brown patches lying on the coat
        { geo: join(Array.from({ length: 46 }, (_, i) => {
          const neck = i > 25;
          const e = i % 2 ? 1 : -1;
          if (neck) {
            const u = hash(i, 1);
            const c: V3 = [0.4 + u * 0.52, 1.5 + u * 1.2, e * (0.2 - 0.1 * u)];
            return ball(...c, 0.055, 0.07, 0.02, 6);
          }
          const [a, b] = [(hash(i, 2) - 0.5) * 1.7, (hash(i, 3) - 0.35) * 1.5];
          const r = Math.sqrt(Math.max(0.05, 1 - a * a * 0.72 - b * b));
          return ball(a * 0.52, 1.42 + b * 0.32, e * 0.25 * r, 0.085, 0.075, 0.02, 6);
        })), paint: "#7a4722", surf: "leaf", fine: true },
      ]),
  },
  zebra: {
    arity: 4,
    build: ([, , , k]) =>
      beast({ body: [0.48, 0.27, 0.21], leg: 0.55, thick: 0.045, neck: 0.42, lift: 48, head: [0.19, 0.11, 0.09], tail: 0.4, coat: "#e6e1d6" }, k, (at) => [
        { geo: join([...bands(0.48, 0.27, 0.21, 0.766, 9), ball(at[0] + 0.24, at[1] - 0.04, 0, 0.07, 0.06, 0.06, 7), limb([0.32, 1.02, 0], [at[0] - 0.02, at[1] + 0.13, 0], 0.045, 0.04, 5), ...ears(at, 0.1, 0.06, 0.06)]), paint: "#2a2725", surf: "leaf" },
      ]),
  },
  wildebeest: {
    arity: 4,
    build: ([, , , k]) =>
      beast({ body: [0.5, 0.3, 0.21], leg: 0.55, thick: 0.045, neck: 0.3, lift: 18, head: [0.22, 0.13, 0.1], tail: 0.45, coat: "#6a5a4c" }, k, (at) => [
        { geo: join([...[-1, 1].map((e) => curve([[at[0], at[1] + 0.1, e * 0.05], [at[0], at[1] + 0.08, e * 0.24], [at[0] + 0.02, at[1] + 0.26, e * 0.22]], 0.022, 7, 5)), limb([0.3, 1.02, 0], [at[0], at[1] + 0.1, 0], 0.06, 0.05, 5), box(at[0] + 0.05, at[1] - 0.3, 0, 0.16, 0.22, 0.05)]), paint: "#2c2622", surf: "leaf" },
      ]),
  },
  ram: {
    arity: 4,
    paint: "sandstone",
    build: ([, , , k], paint) => {
      const g = [box(0, 0, 0, 0.9, 0.5, 2.6), box(0, 0.5, 0, 0.8, 0.12, 2.5), ball(0, 0.95, -0.25, 0.36, 0.4, 0.95), limb([0, 0.95, 0.45], [0, 1.55, 0.75], 0.32, 0.24, 9), ball(0, 1.66, 0.9, 0.2, 0.22, 0.32), ball(0, 1.58, 1.14, 0.13, 0.13, 0.16)];
      for (const e of [-1, 1]) g.push(limb([e * 0.25, 0.75, 0.4], [e * 0.25, 0.7, 1.2], 0.13, 0.11, 7), curve([[e * 0.14, 1.8, 0.85], [e * 0.36, 1.78, 0.75], [e * 0.4, 1.5, 0.72], [e * 0.34, 1.42, 0.95]], 0.07, 9, 6));
      // they sit across the avenue, looking to its middle
      return [{ geo: join(g).scale(k, k, k).rotateY(Math.PI / 2), paint, surf: "stone" }];
    },
  },
  sphinx: {
    arity: 4,
    paint: "sandstone",
    build: ([, , , k], paint, _o, far) => {
      const g: BufferGeometry[] = [box(0, 0, -0.6, 3.4, 0.7, 7.4), ball(0, 1.7, -1, 1.5, 1.5, 2.9, 22), ball(0, 1.5, -3, 1.65, 1.6, 1.4, 18), limb([0, 1.8, 0.8], [0, 3.9, 1.35], 1.35, 0.85, 14)];
      for (const e of [-1, 1]) g.push(ball(e * 1.35, 1.1, -2.7, 0.65, 0.95, 1.3), box(e * 0.95, 0.55, 3, 0.85, 0.7, 4.4), ball(e * 0.95, 0.95, 5.2, 0.47, 0.42, 0.55), ball(e * 0.95, 1.6, 1, 0.65, 1.1, 0.9));
      for (const p of g) p.translate(0, 0, -0.6);
      const head = clay(0.78, 1.02, 0.78, FACE.map(([a, b, c, d, e]) => [a, b, c, d, e * (a === 0 && b > 0 ? 0.5 : 1.1)]), far).translate(0, 4.85, 1);
      const dress = nemes(4.95, 0.75, 0.84, 0);
      const stripes = Array.from({ length: 6 }, (_, i) => new CylinderGeometry(1, 1, 0.07, 18, 1, true, 60 * DEG, 240 * DEG).scale(1.31 - i * 0.045, 1, 1.12 - i * 0.04).translate(0, 4 + i * 0.27, 0.75));
      return [
        { geo: join(g).scale(k, k, k), paint, surf: "block" },
        { geo: join([head, ...dress]).scale(k, k, k), paint, surf: "stone" },
        { geo: join(stripes).scale(k, k, k), paint: "#b98f55", surf: "stone", fine: true },
      ];
    },
  },
  pharaoh: {
    arity: 4,
    paint: "sandstone",
    build: ([, , , h], paint, _o, far) => {
      const u = h / 5.4;
      const g: BufferGeometry[] = [box(0, 0, 0, 1.7, 2.1, 1.6), box(0, 2.1, -0.5, 1.6, 1.6, 0.5)];
      g.push(new CylinderGeometry(0.74, 0.52, 1.5, 12).scale(1, 1, 0.62).translate(0, 2.8, -0.05), ball(0, 3.5, -0.05, 0.78, 0.24, 0.42));
      for (const e of [-1, 1])
        g.push(
          limb([e * 0.34, 2.2, 0], [e * 0.34, 2.1, 1.05], 0.34, 0.3, 9),
          limb([e * 0.34, 2.15, 1.05], [e * 0.34, 0.2, 1], 0.3, 0.22, 9),
          box(e * 0.34, 0, 1.2, 0.4, 0.24, 0.8),
          limb([e * 0.78, 3.42, 0], [e * 0.74, 2.6, 0.1], 0.21, 0.17, 8),
          limb([e * 0.74, 2.6, 0.1], [e * 0.36, 2.42, 0.95], 0.17, 0.12, 8),
          box(e * 0.36, 2.4, 1.02, 0.26, 0.1, 0.34),
        );
      g.push(clay(0.36, 0.48, 0.38, FACE, far).translate(0, 4.12, 0.12), limb([0, 3.4, 0], [0, 3.85, 0.05], 0.25, 0.22, 9), box(0, 3.35, 0.46, 0.14, 0.38, 0.12), ...nemes(4.16, 0.02, 0.4, 1));
      return [{ geo: join(g).scale(u, u, u), paint, surf: "stone" }];
    },
  },
  face: {
    arity: 4,
    paint: "granite",
    build: ([, , , r], paint, o, far) => {
      const lumps = [...FACE];
      if (o.brow) lumps.push([-0.33, 0.22, 0.2, 0.15, 0.05], [0.33, 0.22, 0.2, 0.15, 0.05], [0, -0.25, 0.32, 0.07, 0.12]);
      if (o.beard) lumps.push([0, -0.85, 0.5, 0.3, 0.3], [-0.55, -0.55, 0.2, 0.4, 0.14], [0.55, -0.55, 0.2, 0.4, 0.14]);
      // carved deep, to read from the valley
      const deep = lumps.map(([a, b, c, d, e]): [number, number, number, number, number] => [a, b, c, d, e * 1.7]);
      const hair = new SphereGeometry(1, far ? 12 : 26, far ? 8 : 18, 0, Math.PI * 2, 0, Math.PI * 0.5);
      lumpy(hair, 1, 0.3, r + lumps.length);
      const list: BufferGeometry[] = [clay(r * 0.86, r * 1.4, r * 0.95, deep, far), hair.rotateX(-0.75).scale(r, r * 1.5, r).translate(0, 0.1 * r, -0.12 * r)];
      for (const e of [-1, 1]) list.push(ball(e * r * 0.88, 0.05 * r, -0.1 * r, r * 0.12, r * 0.3, r * 0.26));
      return [{ geo: join(list), paint, surf: "stone" }];
    },
  },
  moai: {
    arity: 4,
    paint: "#7d776b",
    build: ([, , , h], paint, o, far) => {
      const s = h / 4;
      const body = new SphereGeometry(1, far ? 12 : 24, far ? 10 : 18).scale(0.82, 1.15, 0.52).translate(0, 0.95, 0);
      const head = clay(0.52, 1.12, 0.5, [
        [0, 0.02, 0.17, 0.34, 0.62], [0, -0.16, 0.26, 0.09, 0.22], // long nose
        [-0.42, 0.24, 0.26, 0.12, -0.34], [0.42, 0.24, 0.26, 0.12, -0.34], // deep eyes
        [0, 0.46, 0.8, 0.1, 0.42], // brow
        [0, -0.45, 0.34, 0.05, 0.3], [0, -0.53, 0.34, 0.03, -0.12], [0, -0.6, 0.32, 0.05, 0.28],
        [0, -0.85, 0.5, 0.14, 0.7],
      ], far).rotateX(-0.08).translate(0, 2.85, 0.1);
      const list = [body, head];
      for (const e of [-1, 1]) list.push(box(e * 0.52, 2.35, 0, 0.13, 1.05, 0.26), limb([e * 0.82, 1.5, 0], [e * 0.72, 0.3, 0.2], 0.16, 0.12, 7), limb([e * 0.72, 0.35, 0.2], [e * 0.12, 0.2, 0.52], 0.12, 0.07, 6));
      const parts: Part[] = [{ geo: join(list).scale(s, s, s), paint, surf: "stone" }];
      if (o.hat) parts.push({ geo: join([new CylinderGeometry(0.62, 0.68, 0.62, 16).translate(0, 4.05, 0.05), new CylinderGeometry(0.34, 0.4, 0.24, 12).translate(0, 4.46, 0.05)]).scale(s, s, s), paint: "#93492f", surf: "stone" });
      return parts;
    },
  },
  baobab: {
    arity: 4,
    build: ([x, , z, h], _p, _o, far) => {
      const seed = x * 3.7 + z * 1.3;
      const r = h * 0.105;
      const trunk = new LatheGeometry([[1.35, 0], [1.12, 0.06], [1.02, 0.25], [1.05, 0.5], [0.9, 0.7], [0.6, 0.8], [0.01, 0.84]].map(([a, b]) => new Vector2(a * r, b * h)), far ? 10 : 20);
      const p = trunk.getAttribute("position");
      for (let i = 0; i < p.count; i++) {
        const a = Math.atan2(p.getZ(i), p.getX(i));
        const k = 1 + 0.07 * Math.sin(a * 5 + seed) + 0.04 * Math.sin(a * 9 + p.getY(i));
        p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k);
      }
      trunk.computeVertexNormals();
      const wood: BufferGeometry[] = [trunk];
      const leaf: BufferGeometry[] = [];
      const n = 9;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + hash(i, seed) * 0.5;
        const out = h * (0.2 + 0.09 * hash(i, seed + 1));
        const mid: V3 = [Math.cos(a) * out * 0.55, h * (0.84 + 0.04 * hash(i, 5)), Math.sin(a) * out * 0.55];
        const tip: V3 = [Math.cos(a) * out, h * (0.9 + 0.07 * hash(i, 7)), Math.sin(a) * out];
        wood.push(limb([Math.cos(a) * r * 0.45, h * 0.73, Math.sin(a) * r * 0.45], mid, r * 0.34, r * 0.17, 6), limb(mid, tip, r * 0.17, r * 0.07, 5));
        const blobs = far ? 1 : 4;
        for (let j = 0; j < blobs; j++) {
          const g = new SphereGeometry(1, far ? 7 : 12, far ? 5 : 8);
          lumpy(g, 1, 0.8, i * 3 + j);
          leaf.push(g.scale(h * 0.062, h * 0.03, h * 0.062).translate(tip[0] + (hash(i, j) - 0.5) * h * 0.13, tip[1] + (hash(i, j + 9) - 0.2) * h * 0.05, tip[2] + (hash(j, i) - 0.5) * h * 0.13));
        }
      }
      return [{ geo: join(wood), paint: "#94795f", surf: "wood" }, { geo: join(leaf), paint: "#5c7034", surf: "leaf" }];
    },
  },
  cactus: {
    arity: 4,
    paint: "#6b8a4a",
    build: ([, , , h], paint) => {
      const r = h * 0.09;
      const col = (a: V3, b: V3, q: number) => [limb(a, b, q, q * 0.92, 9), ball(...b, q * 0.92, q * 0.92, q * 0.92, 9)];
      return [{ geo: join([...col([0, 0, 0], [0, h, 0], r), ...col([0, h * 0.45, 0], [h * 0.24, h * 0.52, 0], r * 0.7), ...col([h * 0.24, h * 0.5, 0], [h * 0.26, h * 0.86, 0], r * 0.7), ...col([0, h * 0.32, 0], [-h * 0.22, h * 0.4, 0.02], r * 0.65), ...col([-h * 0.22, h * 0.38, 0.02], [-h * 0.23, h * 0.68, 0.02], r * 0.65)]), paint, surf: "leaf" }];
    },
  },
  tuft: {
    arity: 4,
    paint: "#a89a50",
    build: ([x, , z, h], paint, _o, far) => {
      const n = far ? 4 : 11;
      return [{ geo: join(Array.from({ length: n }, (_, i) => {
        const [a, t] = [hash(i, x + 1) * 6.28, 0.15 + 0.5 * hash(i, z + 2)];
        return new ConeGeometry(h * 0.045, h * (0.65 + 0.4 * hash(i, 4)), 3, 1, true).translate(0, h * 0.4, 0).rotateZ(t).rotateY(a).translate(Math.cos(a) * h * 0.06, 0, Math.sin(a) * h * 0.06);
      })), paint, surf: "leaf" }];
    },
  },
  sails: {
    arity: 4,
    paint: "cream",
    build: ([, , , r], paint) => {
      // the four arms of a windmill: a spar, a lattice, and cloth rolled half out
      const wood: BufferGeometry[] = [new CylinderGeometry(0.13, 0.13, 0.4, 8).rotateX(Math.PI / 2)];
      const cloth: BufferGeometry[] = [];
      for (let i = 0; i < 4; i++) {
        const put = (g: BufferGeometry) => g.rotateZ((i * Math.PI) / 2);
        wood.push(put(new BoxGeometry(0.1, r, 0.1).translate(0, r / 2, 0)), put(new BoxGeometry(0.04, r * 0.78, 0.04).translate(r * 0.15, r * 0.6, 0.02)));
        for (let k = 0; k < 9; k++) wood.push(put(new BoxGeometry(r * 0.17, 0.035, 0.03).translate(r * 0.075, r * (0.21 + k * 0.097), 0.02)));
        cloth.push(put(new BoxGeometry(r * 0.14, r * 0.74, 0.015).translate(r * 0.075, r * 0.6, 0.045)));
      }
      return [{ geo: join(wood), paint: "darkwood" }, { geo: join(cloth), paint, surf: "plaster" }];
    },
  },
  shells: {
    arity: 4,
    paint: "white",
    build: ([, , , k], paint, _o, far) => {
      const shell: V3[] = [];
      const mouth: V3[] = [];
      // each sail as [x, z, length, height, half width, 1 or -1 for the way it opens]
      for (const [x, z, l, h, w, way] of [
        [-2.9, -1.4, 3.2, 3.6, 1.35, -1], [-1.6, -1.4, 4.4, 6.6, 1.75, 1], [0.7, -1.4, 4, 5.2, 1.55, 1], [2.9, -1.4, 3.2, 3.7, 1.3, 1],
        [-2.3, 1.5, 2.5, 2.6, 1.05, -1], [-1.1, 1.5, 3.4, 4.7, 1.3, 1], [0.8, 1.5, 3, 3.6, 1.15, 1], [2.5, 1.5, 2.4, 2.5, 0.95, 1],
        [4.6, 0.6, 1.4, 1.5, 0.6, 1], [4.1, 0.6, 1.1, 1.1, 0.5, -1],
      ]) {
        const s = sail(l, h, w, far);
        const place = (list: V3[]) => {
          const t = list.map(([a, b, c]): V3 => [x + a * way, 1.25 + b, z + c]);
          if (way < 0) for (let i = 0; i < t.length; i += 3) [t[i + 1], t[i + 2]] = [t[i + 2], t[i + 1]];
          return t;
        };
        shell.push(...place(s.shell));
        mouth.push(...place(s.mouth));
      }
      return [{ geo: tris(shell).scale(k, k, k), paint, surf: "roof" }, { geo: tris(mouth).scale(k, k, k), paint: "#7a6a58", surf: "glass" }];
    },
  },
  arch: {
    arity: 4,
    paint: "steel",
    build: ([, , , k], paint, _o, far) => {
      const n = far ? 10 : 20;
      const lo = (u: number): V3 => [u * 4.9, 2.7 + 4.4 * (1 - u * u), 0];
      const hi = (u: number): V3 => [u * 4.9, 4.7 + 3.2 * (1 - Math.pow(Math.abs(u), 2.2)), 0];
      const main: BufferGeometry[] = [];
      const thin: BufferGeometry[] = [];
      for (let i = 0; i < n; i++) {
        const [u, v] = [(i / n) * 2 - 1, ((i + 1) / n) * 2 - 1];
        main.push(limb(lo(u), lo(v), 0.12, 0.12, 5), limb(hi(u), hi(v), 0.1, 0.1, 5), limb(lo(u), hi(u), 0.055, 0.055, 4), limb(u < 0 ? hi(u) : lo(u), u < 0 ? lo(v) : hi(v), 0.045, 0.045, 4));
        if (lo(u)[1] > 3.5) thin.push(limb([u * 4.9, 3.2, 0], lo(u), 0.03, 0.03, 4));
      }
      return [{ geo: join(main).scale(k, k, k), paint, surf: "metal" }, { geo: join(thin).scale(k, k, k), paint, surf: "metal", fine: true }];
    },
  },
  U: {
    arity: 6,
    paint: "steel",
    build: ([, , , w, h, r], paint, o, far) => {
      const n = far ? 8 : 16;
      const deck = typeof o.deck === "number" ? o.deck : h;
      const main: BufferGeometry[] = [];
      for (const z of [-0.36, 0.36])
        for (let i = 0; i < n; i++) {
          const at = (u: number): V3 => [(u * w) / 2, h * (1 - u * u), z];
          const [u, v] = [(i / n) * 2 - 1, ((i + 1) / n) * 2 - 1];
          main.push(limb(at(u), at(v), r * 0.2, r * 0.2, 5), limb(at(u), [at(u)[0], deck, z], 0.04, 0.04, 4), limb(at(u), [at(v)[0], deck, z], 0.03, 0.03, 4));
        }
      return [{ geo: join(main), paint, surf: "metal" }];
    },
  },
  gateway: {
    arity: 6,
    paint: "steel",
    build: ([, , , w, h, r], paint, _o, far) => {
      const n = far ? 20 : 48;
      const c = 2.9; // how pointed the catenary is
      const at = (s: number) => {
        // even steps along the height near the legs, along the width near the top
        const x = Math.sin((s * Math.PI) / 2) * w;
        return new Vector3(x, h * (1 - (Math.cosh((x / w) * c) - 1) / (Math.cosh(c) - 1)), 0);
      };
      const t: V3[] = [];
      const ring = (i: number): V3[] => {
        const s = (i / n) * 2 - 1;
        const p = at(s);
        const d = at(Math.min(1, s + 0.01)).sub(at(Math.max(-1, s - 0.01))).normalize();
        const out = new Vector3(-d.y, d.x, 0);
        const q = r * (0.42 + 0.58 * (1 - p.y / h));
        // three-sided, with an edge pointing inward
        return [p.clone().addScaledVector(out, q * 0.55).add(new Vector3(0, 0, q)), p.clone().addScaledVector(out, q * 0.55).add(new Vector3(0, 0, -q)), p.clone().addScaledVector(out, -q)].map((v) => v.toArray() as V3);
      };
      for (let i = 0; i < n; i++) {
        const [a, b] = [ring(i), ring(i + 1)];
        for (let k = 0; k < 3; k++) {
          const j = (k + 1) % 3;
          t.push(a[k], b[j], b[k], a[k], a[j], b[j]);
        }
      }
      return [{ geo: tris(t), paint, surf: "metal" }];
    },
  },
  bow: {
    arity: 6,
    paint: "falls",
    build: ([, , , r, h, deg], paint, _o, far) => {
      const a = deg * DEG;
      return [{ geo: new CylinderGeometry(r, r, h, far ? 14 : 36, 1, true, -a / 2, a).translate(0, h / 2, 0), paint }];
    },
  },
  hex: {
    arity: 5,
    paint: "white",
    build: ([, , , R, s], paint) => {
      const t: V3[] = [];
      const [dx, dz] = [s * Math.sqrt(3), s * 1.5];
      for (let j = -9; j <= 9; j++)
        for (let i = -9; i <= 9; i++) {
          const [cx, cz] = [(i + (j % 2 ? 0.5 : 0)) * dx, j * dz];
          if (Math.hypot(cx, cz) > R) continue;
          const c = (k: number): [number, number] => {
            const [x, z] = [cx + Math.sin((k * Math.PI) / 3) * s, cz + Math.cos((k * Math.PI) / 3) * s];
            const q = [Math.round(x * 20), Math.round(z * 20)];
            return [x + (hash(q[0], q[1]) - 0.5) * s * 0.4, z + (hash(q[1], q[0]) - 0.5) * s * 0.4];
          };
          t.push(...ribbon([c(0), c(1), c(2), c(3)], 0.03));
        }
      return [{ geo: up(tris(t)), paint }];
    },
  },
  bird: {
    arity: 4,
    paint: "cream",
    build: ([, , , k], paint) => {
      // the hummingbird of Nazca, drawn in lines on the slope, looking right
      const lines: [number, number][][] = [
        [[3.4, 0], [1.6, -0.1], [1.35, -0.35], [1, -0.35], [0.7, -0.3], [0.45, -0.45]],
        [[3.4, 0], [1.6, 0.05], [1.35, 0.3], [1, 0.32], [0.7, 0.3], [0.45, 0.42]],
        [[-0.55, -0.4], [-1.2, -0.3], [-1.6, -0.25], [-2.6, -0.75], [-2.7, -0.5], [-1.9, -0.18], [-3, -0.4], [-3.05, -0.12], [-2, 0], [-3.05, 0.14], [-3, 0.42], [-1.9, 0.2], [-2.7, 0.52], [-2.6, 0.78], [-1.6, 0.26], [-1.2, 0.3], [-0.55, 0.4]],
        [[-0.4, 0.4], [-0.5, 0.75], [-0.75, 0.9]], [[-0.1, 0.42], [-0.05, 0.75], [0.1, 0.95]],
      ];
      for (const s of [-1, 1]) {
        const wing: [number, number][] = [[0.45, 0.45 * s]];
        for (let i = 0; i < 7; i++) {
          const x = 0.35 - i * 0.14;
          const long = 2.5 - Math.abs(i - 1.5) * 0.28;
          wing.push([x - 0.1 - i * 0.1, long * s], [x - 0.24 - i * 0.1, long * s], [x - 0.14, 0.55 * s]);
        }
        lines.push(wing);
      }
      return [{ geo: up(tris(lines.flatMap((l) => ribbon(l, 0.045)))).scale(k, 1, k), paint, surf: "plaster" }];
    },
  },
  rib: {
    arity: 4,
    paint: "white",
    build: ([, , , k], paint, _o, far) => {
      const n = far ? 6 : 14;
      const t: V3[] = [];
      const ring = (i: number): V3[] => {
        const y = (i / n) * 8.6;
        const r = 1.52 + 2.3 * Math.pow(Math.max(0, 1 - y / 6.2), 1.7) + 1.3 * Math.pow(Math.max(0, (y - 6.2) / 2.4), 1.5);
        const [w, d] = [0.13, 0.2 + 0.16 * Math.sin((i / n) * Math.PI)];
        return [[-w, y, r + d], [w, y, r + d], [w, y, r - d], [-w, y, r - d]];
      };
      for (let i = 0; i < n; i++) {
        const [a, b] = [ring(i), ring(i + 1)];
        for (let j = 0; j < 4; j++) t.push(a[j], a[(j + 1) % 4], b[(j + 1) % 4], a[j], b[(j + 1) % 4], b[j]);
      }
      return [{ geo: tris(t).scale(k, k, k), paint }];
    },
  },
  glacier: {
    arity: 6,
    paint: "ice",
    build: ([, , , w, h, d], paint, _o, far) => {
      // leaning towers of ice, tallest at the front edge and sinking away behind
      const [nx, nz] = far ? [12, 3] : [26, 7];
      const tones: [string, BufferGeometry[]][] = [[paint, []], ["#e3eef3", []], ["#8fc0d6", []]];
      for (let i = 0; i < nx; i++)
        for (let j = 0; j < nz; j++) {
          const [a, b, c] = [hash(i, j), hash(j + 31, i), hash(i + 7, j + 3)];
          const tall = h * (0.78 + 0.34 * a) * (1 + 0.08 * (nz - 1 - j) * 0.3);
          const [sx, sz] = [(w / nx) * (1.25 + 0.5 * b), (d / nz) * (1.2 + 0.4 * c)];
          const g = new CylinderGeometry(0.28 + 0.2 * b, 0.72, tall, 5, 1).rotateY(a * 6).scale(sx, 1, sz).rotateX((c - 0.5) * 0.12).rotateZ((b - 0.5) * 0.14);
          tones[Math.floor(c * 3) % 3][1].push(g.translate((i + 0.5 + (b - 0.5) * 0.5) * (w / nx) - w / 2, tall / 2, d / 2 - (j + 0.5 + (a - 0.5) * 0.7) * (d / nz)));
        }
      return tones.filter((t) => t[1].length).map(([p, list]) => ({ geo: join(list), paint: p, surf: "rock" as Surface }));
    },
  },
  dune: {
    arity: 5,
    paint: "sand",
    build: ([, , , r, h], paint, o, far) => {
      const n = far ? 14 : 34;
      const seed = typeof o.seed === "number" ? o.seed : 1;
      const at = (i: number, j: number): V3 => {
        const [u, v] = [(i / n) * 2 - 1, (j / n) * 2 - 1];
        // a crest that winds, gentle on the windward side and steep on the other
        const crest = 0.22 * Math.sin(u * 2.6 + seed * 2);
        const e = v - crest;
        const side = e > 0 ? Math.max(0, 1 - e / 0.72) : Math.max(0, 1 + e / 1.05);
        const y = Math.pow(side, e > 0 ? 1.05 : 1.45) * Math.pow(Math.max(0, 1 - u * u), 1.2);
        return [u * r, y * h, v * r * 0.8];
      };
      const t: V3[] = [];
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) t.push(at(i, j), at(i, j + 1), at(i + 1, j + 1), at(i, j), at(i + 1, j + 1), at(i + 1, j));
      return [{ geo: tris(t).rotateY(0.5 * seed), paint, surf: "leaf" }];
    },
  },
  pit: {
    arity: 6,
    paint: "redrock",
    build: ([, , , r, h, half], paint, _o, far) => {
      // the ground a rock-cut church was carved down into, cut open toward the visitor
      const n = far ? 32 : 96;
      const t: V3[] = [];
      const ring = (i: number): V3[] => {
        const a = (i / n) * Math.PI * 2;
        const [c, s] = [Math.cos(a), Math.sin(a)];
        const inner = Math.min(half / Math.max(1e-6, Math.abs(c)), half / Math.max(1e-6, Math.abs(s)));
        const open = Math.max(0, Math.min(1, (1.15 - Math.abs(Math.atan2(c, s))) * 4 + 0.5));
        const y = h * (1 - open) * (0.94 + 0.12 * hash(i % n, 3));
        return [[c * inner, 0, s * inner], [c * inner, y, s * inner], [c * (inner + (r - inner) * 0.5), y * 0.86, s * (inner + (r - inner) * 0.5)], [c * r, 0, s * r]];
      };
      for (let i = 0; i < n; i++) {
        const [p, q] = [ring(i), ring(i + 1)];
        for (let k = 0; k < 3; k++) t.push(p[k], p[k + 1], q[k + 1], p[k], q[k + 1], q[k]);
      }
      return [{ geo: tris(t), paint, surf: "rock" }];
    },
  },
  reedboat: {
    arity: 4,
    paint: "thatch",
    build: ([, , , k], paint) => {
      const g: BufferGeometry[] = [];
      for (const e of [-1, 0, 1]) g.push(curve([[-1.5, 1, e * 0.03], [-1.25, 0.35, e * 0.16], [-0.6, 0.14, e * 0.3], [0.6, 0.14, e * 0.3], [1.25, 0.35, e * 0.16], [1.55, 1.15, e * 0.03]], 0.17, 18, 7));
      return [
        { geo: join(g).scale(k, k, k), paint, surf: "leaf" },
        { geo: join([-0.9, -0.3, 0.3, 0.9].map((x) => new CylinderGeometry(0.2, 0.2, 0.06, 10).scale(1, 1, 2.2).rotateZ(Math.PI / 2).translate(x, 0.2, 0))).scale(k, k, k), paint: "#6f5a30", surf: "leaf", fine: true },
        { geo: new ConeGeometry(0.55, 1, 4).scale(1, 1, 0.1).translate(0.1, 1.2, 0).scale(k, k, k), paint: "cream", surf: "plaster" },
      ];
    },
  },
};

/** Turn a flat sheet's faces to the sky, lifted a hair. */
function up(g: BufferGeometry): BufferGeometry {
  const p = g.getAttribute("position");
  for (let i = 0; i < p.count; i += 3) {
    const cross = (p.getX(i + 1) - p.getX(i)) * (p.getZ(i + 2) - p.getZ(i)) - (p.getZ(i + 1) - p.getZ(i)) * (p.getX(i + 2) - p.getX(i));
    if (cross > 0) {
      const [x, z] = [p.getX(i + 1), p.getZ(i + 1)];
      p.setXYZ(i + 1, p.getX(i + 2), 0, p.getZ(i + 2));
      p.setXYZ(i + 2, x, 0, z);
    }
  }
  g.translate(0, 0.012, 0);
  g.computeVertexNormals();
  return g;
}

function join(list: BufferGeometry[]): BufferGeometry {
  const flat = list.map((g) => {
    const f = g.index ? g.toNonIndexed() : g;
    f.deleteAttribute("uv");
    return f;
  });
  return flat.length === 1 ? flat[0] : mergeGeometries(flat)!;
}
