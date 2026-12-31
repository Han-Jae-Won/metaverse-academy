import { BufferGeometry, Color, Float32BufferAttribute, SphereGeometry, Vector3 } from "three";
import { mergeGeometries, mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { ReefModelKind } from "@/lib/reef";
import type { ShellId, WhaleKind } from "@/lib/sea";
import { seeded } from "./layout";
import { valueNoise } from "./noise";

/** Animals and shells of the sea, all facing +z. Bodies are skins stretched over ribs, fins are blades that taper to a tip. */
export type V3 = [number, number, number];
export type Paint = string | ((x: number, y: number, z: number, side: number) => Color);
export const c = (hex: string) => new Color(hex);
export const mix = (a: Color, b: Color, k: number) => a.clone().lerp(b, Math.max(0, Math.min(1, k)));
export const step = (lo: number, hi: number, v: number) => {
  const u = Math.max(0, Math.min(1, (v - lo) / (hi - lo)));
  return u * u * (3 - 2 * u);
};

/** Rows of points into a closed skin. */
export function skin(rows: V3[][], paint: Paint): BufferGeometry {
  const n = rows[0].length;
  const pos: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  for (const row of rows) {
    const my = row.reduce((s, p) => s + p[1], 0) / n;
    const tall = Math.max(1e-4, ...row.map((p) => Math.abs(p[1] - my)));
    for (const [x, y, z] of row) {
      pos.push(x, y, z);
      const t = typeof paint === "string" ? c(paint) : paint(x, y, z, (y - my) / tall);
      col.push(t.r, t.g, t.b);
    }
  }
  for (let k = 0; k + 1 < rows.length; k++)
    for (let i = 0; i < n; i++) {
      const [a, b] = [k * n + i, k * n + ((i + 1) % n)];
      idx.push(a, b, a + n, b, b + n, a + n);
    }
  // turn the skin right side out: its volume counts as positive when the faces look outward
  let volume = 0;
  for (let i = 0; i < idx.length; i += 3) {
    const [a, b, d] = [idx[i] * 3, idx[i + 1] * 3, idx[i + 2] * 3];
    volume += pos[a] * (pos[b + 1] * pos[d + 2] - pos[b + 2] * pos[d + 1]) - pos[a + 1] * (pos[b] * pos[d + 2] - pos[b + 2] * pos[d]) + pos[a + 2] * (pos[b] * pos[d + 1] - pos[b + 1] * pos[d]);
  }
  if (volume < 0) for (let i = 0; i < idx.length; i += 3) [idx[i], idx[i + 1]] = [idx[i + 1], idx[i]];
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** A body along z. Each rib is [z, half width, height above the middle, depth below it, middle height]. */
export function body(ribs: [number, number, number, number, number?][], paint: Paint, n = 20, per = 5): BufferGeometry {
  const rows: V3[][] = [];
  const at = (i: number, k: number) => ribs[Math.max(0, Math.min(ribs.length - 1, i))][k] ?? 0;
  for (let i = 0; i + 1 < ribs.length; i++)
    for (let s = i ? 1 : 0; s <= per; s++) {
      const u = s / per;
      // a smooth curve through the ribs
      const v = [0, 1, 2, 3, 4].map((k) => {
        const [p, q, r, w] = [at(i - 1, k), at(i, k), at(i + 1, k), at(i + 2, k)];
        return 0.5 * (2 * q + (r - p) * u + (2 * p - 5 * q + 4 * r - w) * u * u + (3 * q - p - 3 * r + w) * u * u * u);
      });
      rows.push(
        Array.from({ length: n }, (_, j) => {
          const a = (j / n) * Math.PI * 2;
          const y = Math.sin(a);
          return [Math.cos(a) * Math.max(0.002, v[1]), v[4] + y * Math.max(0.002, y > 0 ? v[2] : v[3]), v[0]] as V3;
        }),
      );
    }
  return skin(rows, paint);
}

/** A blade from `root` growing along `dir`, as wide as `chord` along z, swept back by `sweep` toward its tip. */
export function fin(root: V3, dir: V3, len: number, chord: number, tip: number, sweep: number, thick: number, paint: Paint, [K, N] = [9, 10]): BufferGeometry {
  const d = new Vector3(...dir).normalize();
  const flat = new Vector3(0, 0, 1);
  const up = new Vector3().crossVectors(flat, d).normalize();
  const rows: V3[][] = [];
  for (let k = 0; k <= K; k++) {
    const u = k / K;
    const w = (chord + (tip - chord) * u) * Math.sqrt(Math.max(0.0004, 1 - u ** 6));
    const th = thick * (1 - u * 0.85);
    const mid = new Vector3(...root).addScaledVector(d, len * u).addScaledVector(flat, -sweep * u ** 1.6);
    rows.push(
      Array.from({ length: N }, (_, j) => {
        const a = (j / N) * Math.PI * 2;
        const p = mid.clone().addScaledVector(flat, Math.cos(a) * w * 0.5).addScaledVector(up, Math.sin(a) * th * (0.6 + 0.4 * Math.cos(a)));
        return [p.x, p.y, p.z] as V3;
      }),
    );
  }
  return skin(rows, paint);
}

/** A limb through points, tapering from r0 to r1. */
export function limb(pts: V3[], r0: number, r1: number, paint: Paint, n = 8): BufferGeometry {
  const rows = pts.map((p, i) => {
    const q = new Vector3(...pts[Math.min(pts.length - 1, i + 1)]).sub(new Vector3(...pts[Math.max(0, i - 1)])).normalize();
    const u = new Vector3(0, 1, 0).cross(q);
    if (u.lengthSq() < 0.01) u.set(1, 0, 0);
    u.normalize();
    const v = q.clone().cross(u);
    const r = r0 + (r1 - r0) * (i / (pts.length - 1));
    return Array.from({ length: n }, (_, j) => {
      const a = (-j / n) * Math.PI * 2;
      return [p[0] + (u.x * Math.cos(a) + v.x * Math.sin(a)) * r, p[1] + (u.y * Math.cos(a) + v.y * Math.sin(a)) * r, p[2] + (u.z * Math.cos(a) + v.z * Math.sin(a)) * r] as V3;
    });
  });
  return skin(rows, paint);
}

/** A ball, pushed in and out by `shape` and coloured by height or place. */
export function ball(at: V3, r: number, scale: V3, paint: Paint, shape?: (x: number, y: number, z: number) => number, seg = 16): BufferGeometry {
  const s = new SphereGeometry(1, seg, Math.round(seg * 0.7));
  s.deleteAttribute("uv");
  s.deleteAttribute("normal");
  const g = mergeVertices(s);
  const p = g.getAttribute("position");
  const col: number[] = [];
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    const f = r * (shape?.(x, y, z) ?? 1);
    p.setXYZ(i, at[0] + x * f * scale[0], at[1] + y * f * scale[1], at[2] + z * f * scale[2]);
    const t = typeof paint === "string" ? c(paint) : paint(x, y, z, y);
    col.push(t.r, t.g, t.b);
  }
  g.setAttribute("color", new Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}
const dots = (x: number, y: number, z: number, r: number) => [-1, 1].map((e) => ball([e * x, y, z], r, [0.6, 1, 1], "#0c0f12", undefined, 6));
export const eyes = (x: number, y: number, z: number, r: number) => [-1, 1].flatMap((e) => [ball([e * x, y, z], r, [0.6, 1, 1], "#0c0f12", undefined, 10), ball([e * (x + r * 0.42), y + r * 0.35, z + r * 0.35], r * 0.24, [1, 1, 1], "#f4f6f6", undefined, 6)]);
export const join = (list: BufferGeometry[]) => {
  const g = mergeGeometries(list)!;
  list.forEach((l) => l.dispose());
  return g;
};
export const pair = (make: (e: number) => BufferGeometry) => [make(-1), make(1)];

/** Blades of animals that come in shoals. */
const LITE: [number, number] = [3, 4];
/** A small fish about 1.1 long, in greys so that each one can be tinted: dark back, pale belly. */
export const fishGeo = (() => {
  const scales = (x: number, y: number, z: number, side: number) => mix(c("#f4f4f0"), c("#6f7476"), step(-0.5, 0.75, side)).multiplyScalar(0.9 + 0.18 * valueNoise(z * 22 + 9, y * 22 + 9));
  const web = "#b9bdbb";
  return join([
    body([[0.56, 0.02, 0.02, 0.02], [0.45, 0.075, 0.09, 0.08], [0.22, 0.12, 0.19, 0.17], [-0.05, 0.11, 0.19, 0.16], [-0.34, 0.045, 0.08, 0.07], [-0.47, 0.02, 0.05, 0.05]], scales, 9, 2),
    fin([0, 0, -0.45], [0, 1, 0], 0.25, 0.14, 0.05, 0.2, 0.012, web, LITE),
    fin([0, 0, -0.45], [0, -1, 0], 0.25, 0.14, 0.05, 0.2, 0.012, web, LITE),
    fin([0, 0.16, 0.06], [0, 1, 0], 0.16, 0.36, 0.1, 0.16, 0.012, web, LITE),
    fin([0, -0.13, -0.12], [0, -1, 0], 0.1, 0.18, 0.05, 0.1, 0.01, web, LITE),
    ...pair((e) => fin([e * 0.1, -0.05, 0.2], [e, -0.5, 0], 0.17, 0.09, 0.05, 0.12, 0.008, web, LITE)),
    ...dots(0.085, 0.045, 0.4, 0.028),
  ]);
})();

const flukes = (z: number, y: number, len: number, chord: number, tone: Paint, res?: [number, number]) => pair((e) => fin([e * chord * 0.1, y, z], [e, 0, 0], len, chord, chord * 0.22, len * 0.55, chord * 0.09, tone, res));

/** A dolphin about 2.6 long. */
export const dolphinGeo = (() => {
  const back = c("#4b5f6d");
  const coat = (x: number, y: number, z: number, side: number) => mix(mix(c("#e6e7e3"), c("#8e9ca4"), step(-0.55, -0.05, side)), back, step(-0.1 - 0.25 * step(0.2, -0.9, z), 0.45, side));
  return join([
    body([[1.32, 0.03, 0.025, 0.03, -0.09], [1.22, 0.07, 0.05, 0.05, -0.08], [1.0, 0.1, 0.09, 0.08, -0.07], [0.9, 0.17, 0.2, 0.13, -0.04], [0.6, 0.29, 0.29, 0.27], [0.15, 0.35, 0.34, 0.34], [-0.35, 0.26, 0.28, 0.26], [-0.85, 0.1, 0.14, 0.13], [-1.18, 0.05, 0.07, 0.06]], coat, 14, 3),
    fin([0, 0.28, -0.05], [0, 1, -0.15], 0.36, 0.42, 0.07, 0.3, 0.03, "#44555f", [5, 6]),
    ...pair((e) => fin([e * 0.26, -0.16, 0.5], [e, -0.7, 0], 0.46, 0.22, 0.05, 0.3, 0.025, "#4a5a65", [5, 6])),
    ...flukes(-1.14, 0, 0.42, 0.3, "#44555f", [5, 6]),
    ...dots(0.225, 0.03, 0.72, 0.028),
  ]);
})();

/** Shell, head and paddles of a sea turtle whose shell is about two units long at size 1. */
function turtle(size: number) {
  const plate = (x: number, y: number, z: number) => {
    // big plates with pale seams
    const seam = Math.min(1, 6 * Math.min(Math.abs(Math.sin(z * 4.6 + Math.sign(x) * 0.5)), Math.abs(Math.abs(x) - 0.38) * 1.7 + 0.04));
    return mix(c("#a08a55"), mix(c("#4d4a2a"), c("#6d5a30"), valueNoise(x * 6 + 20, z * 6 + 20)), seam);
  };
  const hide = (x: number, y: number, z: number) => mix(c("#c9b98a"), c("#565a3c"), step(0.35, 0.55, valueNoise(x * 9 + 30, z * 9 + 30)));
  const g = join([
    ball([0, 0.05, 0], 1, [0.82, 0.4, 1.02], (x, y, z) => (y < -0.12 ? c("#d3bf8a") : plate(x, y, z)), (x, y, z) => (y < 0 ? 0.92 : 1) * (1 - 0.12 * step(-0.4, -1, z)), 26),
    ball([0, 0.1, 1.28], 0.27, [0.85, 0.82, 1.25], hide, undefined, 14),
    limb([[0, 0.02, 0.85], [0, 0.06, 1.1]], 0.2, 0.18, hide),
    ...pair((e) => fin([e * 0.62, 0, 0.62], [e, -0.12, 0.25], 1.15, 0.42, 0.14, 0.85, 0.06, hide)),
    ...pair((e) => fin([e * 0.52, 0, -0.78], [e, -0.1, -0.7], 0.5, 0.3, 0.16, 0.1, 0.05, hide)),
    ...eyes(0.2, 0.17, 1.42, 0.045),
  ]);
  return g.scale(size, size, size);
}

export function whaleGeo(kind: WhaleKind): BufferGeometry {
  if (kind === "dolphin") return dolphinGeo;
  if (kind === "seaturtle") return turtle(0.95);
  if (kind === "orca") {
    const black = c("#101418");
    const white = c("#eceae4");
    const coat = (x: number, y: number, z: number, side: number) => {
      const belly = step(-0.35, -0.5, side - 0.25 * step(-0.6, -1.4, z) * step(-2.3, -1.6, z));
      const patch = step(1, 0.75, Math.hypot((z - 1.62) / 0.42, (y - 0.3) / 0.16)) * step(0.2, 0.4, Math.abs(x));
      const saddle = step(1, 0.7, Math.hypot((z + 0.75) / 0.42, x / 0.6)) * step(0.3, 0.6, side) * 0.45;
      return mix(black, white, Math.max(belly, patch, saddle));
    };
    return join([
      body([[2.5, 0.1, 0.1, 0.12, -0.04], [2.3, 0.36, 0.34, 0.34], [1.7, 0.68, 0.62, 0.62], [0.8, 0.88, 0.8, 0.78], [-0.3, 0.8, 0.74, 0.7], [-1.4, 0.42, 0.44, 0.42], [-2.3, 0.14, 0.2, 0.18], [-2.75, 0.08, 0.1, 0.09]], coat, 28, 7),
      fin([0, 0.68, -0.05], [0, 1, -0.08], 1.35, 0.95, 0.2, 0.5, 0.07, "#0f1316"),
      ...pair((e) => fin([e * 0.7, -0.35, 1.05], [e, -0.45, 0], 0.95, 0.55, 0.4, 0.35, 0.07, "#0f1316")),
      ...flukes(-2.65, 0, 0.95, 0.6, "#0f1316"),
      ...eyes(0.6, 0.12, 2.02, 0.04),
    ]);
  }
  if (kind === "humpback") {
    const dark = c("#262e36");
    // throat grooves, and scars and barnacles on the dark hide
    const coat = (x: number, y: number, z: number, side: number) => {
      const throat = step(-0.25, -0.5, side) * step(-0.4, 0.6, z);
      const groove = 0.6 + 0.4 * step(0.1, 0.5, Math.abs(Math.sin(x * 21)));
      const scar = step(0.72, 0.8, valueNoise(x * 7 + z * 5 + 40, y * 7 + z * 9 + 40)) * 0.35;
      return mix(mix(dark, c("#8f979b"), scar), c("#c9ccc8").multiplyScalar(groove), throat);
    };
    return join([
      body([[2.75, 0.12, 0.06, 0.12, -0.1], [2.5, 0.4, 0.16, 0.36, -0.08], [1.9, 0.68, 0.34, 0.68], [1.0, 0.86, 0.62, 0.86], [0, 0.84, 0.72, 0.8], [-1.1, 0.52, 0.52, 0.5], [-2.1, 0.2, 0.26, 0.22], [-2.7, 0.1, 0.12, 0.1]], coat, 32, 7),
      ball([0, 0.55, -0.85], 0.24, [0.35, 0.8, 1.5], "#262e36"),
      // knobs along the jaw
      ...Array.from({ length: 12 }, (_, i) => ball([(i % 2 ? 1 : -1) * (0.16 + (i >> 1) * 0.075), 0.12 + (i >> 1) * 0.045, 2.52 - (i >> 1) * 0.14], 0.05, [1, 0.7, 1], "#3a434b", undefined, 6)),
      ...pair((e) => fin([e * 0.72, -0.3, 1.2], [e, -0.3, -0.15], 1.75, 0.46, 0.2, 0.75, 0.07, (x, y, z) => mix(c("#2b343c"), c("#d5d8d5"), step(0.95, 1.5, Math.abs(x) + valueNoise(x * 4 + 50, z * 4 + 50) * 0.5)))),
      ...flukes(-2.6, 0, 1.15, 0.72, "#262e36"),
      ...eyes(0.66, -0.08, 1.95, 0.045),
    ]);
  }
  // a seal hauled out on a rock
  const coat = (x: number, y: number, z: number, side: number) => mix(mix(c("#b3aea2"), c("#77766f"), step(-0.4, 0.5, side)), c("#4d4c48"), step(0.62, 0.72, valueNoise(x * 8 + 60, z * 8 + 60)) * 0.7);
  const rock = (x: number, y: number, z: number) => mix(c("#5d5a53"), c("#8a8477"), valueNoise(x * 4 + 70, z * 4 + y * 5 + 70));
  const seal = join([
    body([[1.05, 0.05, 0.05, 0.05, 0.42], [0.98, 0.13, 0.11, 0.1, 0.42], [0.78, 0.2, 0.2, 0.18, 0.46], [0.5, 0.26, 0.24, 0.26, 0.28], [0.1, 0.42, 0.32, 0.32, 0.08], [-0.5, 0.38, 0.3, 0.28], [-1.05, 0.17, 0.14, 0.14, -0.04], [-1.3, 0.08, 0.06, 0.06, -0.02]], coat, 20, 6),
    ...pair((e) => fin([e * 0.36, -0.08, 0.35], [e, -0.35, 0], 0.42, 0.24, 0.16, 0.2, 0.035, "#5d5c56")),
    ...pair((e) => fin([e * 0.05, 0, -1.25], [e * 0.35, 0.1, -1], 0.36, 0.14, 0.2, 0, 0.03, "#5d5c56")),
    ...eyes(0.13, 0.52, 0.88, 0.036),
    ball([0, 0.45, 1.05], 0.035, [1.3, 0.8, 0.8], "#1a1a1a", undefined, 8),
  ]).translate(0, 0.52, 0);
  return join([seal, ball([0, -0.25, -0.1], 1.5, [1.05, 0.42, 1.2], rock, (x, y, z) => 0.82 + 0.4 * valueNoise(x * 2.6 + 80, z * 2.6 + y * 2 + 80), 24)]);
}

export function reefGeo(id: ReefModelKind, color: string, accent: string): BufferGeometry {
  // the colours of the picture book, a little nearer to life
  const [main, light] = [mix(c(color), c("#5a6068"), id === "whaleshark" ? 0.7 : 0.22), mix(c(accent), c("#d9d2c4"), 0.3)];
  if (id === "clownfish") {
    const coat = (x: number, y: number, z: number, side: number) => {
      const near = Math.min(...[0.26, -0.02, -0.33].map((b, i) => Math.abs(z - b - y * (i === 1 ? 0 : 0.12)) - (i === 1 ? 0.055 : 0.04)));
      const band = step(0.012, -0.004, near);
      const rim = step(0.04, 0.016, near) * (1 - band);
      return mix(mix(mix(main, c("#ffb35c"), step(0, -0.9, side)), c("#1a1210"), rim), light, band);
    };
    const web = (x: number, y: number, z: number) => mix(main, c("#231512"), step(0.24, 0.32, Math.hypot(y, (z + 0.5) * 0.9)));
    return join([
      body([[0.5, 0.03, 0.03, 0.03], [0.4, 0.11, 0.13, 0.11], [0.18, 0.165, 0.24, 0.22], [-0.1, 0.14, 0.22, 0.2], [-0.35, 0.06, 0.1, 0.1], [-0.48, 0.03, 0.09, 0.09]], coat, 22, 8),
      ...[1, -1].map((e) => fin([0, 0, -0.44], [0, e, -0.4], 0.24, 0.2, 0.18, 0.05, 0.014, web)),
      fin([0, 0.18, 0.02], [0, 1, 0], 0.15, 0.46, 0.3, 0.06, 0.014, "#c9520f"),
      fin([0, -0.17, -0.14], [0, -1, 0], 0.13, 0.22, 0.14, 0.06, 0.014, "#c9520f"),
      ...pair((e) => fin([e * 0.14, -0.06, 0.15], [e, -0.3, -0.2], 0.22, 0.14, 0.18, 0.06, 0.01, "#d9661c")),
      ...eyes(0.115, 0.06, 0.35, 0.036),
    ]);
  }
  if (id === "turtle") return turtle(0.62);
  if (id === "manta") {
    const coat = (x: number, y: number, z: number, side: number) => (side < -0.15 ? mix(light, c("#5a6470"), step(0.5, 0.62, valueNoise(x * 7 + 11, z * 7 + 11)) * 0.5) : mix(mix(main, c("#1f2833"), 0.45), c("#cfd6da"), step(1, 0.6, Math.hypot((Math.abs(x) - 0.4) / 0.24, (z - 0.32) / 0.14)) * 0.7));
    return join([
      body([[0.72, 0.18, 0.05, 0.05], [0.55, 0.36, 0.11, 0.1], [0.1, 0.42, 0.15, 0.14], [-0.4, 0.24, 0.09, 0.08], [-0.75, 0.05, 0.04, 0.03]], coat, 20, 6),
      ...pair((e) => fin([e * 0.25, 0.02, 0.1], [e, 0.12, 0], 1.35, 0.95, 0.08, 0.7, 0.07, coat)),
      ...pair((e) => fin([e * 0.24, -0.03, 0.62], [e * 0.1, -0.2, 1], 0.34, 0.1, 0.05, 0, 0.035, "#2c3540")),
      limb(Array.from({ length: 8 }, (_, i) => [Math.sin(i * 0.6) * 0.05, 0.01 * i, -0.7 - i * 0.16] as V3), 0.035, 0.006, "#2c3540", 6),
      ...eyes(0.34, 0.03, 0.6, 0.03),
    ]);
  }
  if (id === "whaleshark") {
    const coat = (x: number, y: number, z: number, side: number) => {
      const grid = Math.sin(z * 15) * Math.sin(Math.atan2(y, Math.abs(x)) * 7);
      return mix(mix(light, main, step(-0.45, -0.15, side)), c("#e9efee"), step(0.72, 0.92, Math.abs(grid)) * step(-0.1, 0.2, side) * 0.85);
    };
    return join([
      body([[1.62, 0.48, 0.1, 0.12], [1.5, 0.56, 0.2, 0.22], [1.0, 0.62, 0.36, 0.34], [0.3, 0.56, 0.42, 0.38], [-0.6, 0.34, 0.3, 0.26], [-1.4, 0.1, 0.13, 0.12], [-1.7, 0.05, 0.08, 0.07]], coat, 32, 12),
      fin([0, 0.36, -0.2], [0, 1, 0], 0.42, 0.42, 0.1, 0.34, 0.03, coat),
      fin([0, 0.04, -1.58], [0, 1, -0.3], 0.78, 0.3, 0.1, 0.4, 0.03, coat),
      fin([0, -0.02, -1.58], [0, -1, -0.2], 0.4, 0.22, 0.08, 0.2, 0.025, coat),
      ...pair((e) => fin([e * 0.48, -0.16, 0.75], [e, -0.3, 0], 0.78, 0.42, 0.1, 0.5, 0.035, coat)),
      ...eyes(0.58, 0.02, 1.34, 0.032),
    ]);
  }
  if (id === "puffer") {
    const rnd = seeded(12);
    const coat = (x: number, y: number, z: number) => mix(mix(light, main, step(-0.35, 0.1, y)), c("#6b5426"), step(0.62, 0.7, valueNoise(x * 6 + 5, z * 6 + y * 4 + 5)) * step(0, 0.3, y));
    return join([
      ball([0, 0, 0], 0.44, [0.95, 0.92, 1.05], coat, undefined, 26),
      ...Array.from({ length: 46 }, (_, i) => {
        const y = 1 - (2 * (i + 0.5)) / 46;
        const a = i * 2.39996;
        const s = Math.sqrt(1 - y * y);
        const d: V3 = [Math.cos(a) * s, y, Math.sin(a) * s];
        return limb([d.map((v) => v * 0.41) as V3, d.map((v) => v * (0.5 + rnd() * 0.03)) as V3], 0.02, 0.002, "#d9c48a", 5);
      }),
      body([[-0.36, 0.1, 0.1, 0.1], [-0.55, 0.05, 0.06, 0.06]], coat, 10, 3),
      ...[1, -1].map((e) => fin([0, 0, -0.54], [0, e, -0.6], 0.14, 0.12, 0.1, 0.02, 0.012, "#d8a94a")),
      ...pair((e) => fin([e * 0.4, 0, 0.1], [e, 0, -0.4], 0.16, 0.16, 0.18, 0.02, 0.01, "#d8a94a")),
      ball([0, -0.03, 0.46], 0.07, [1.2, 0.8, 0.7], "#c9a07a", undefined, 10),
      ...eyes(0.27, 0.14, 0.31, 0.07),
    ]);
  }
  if (id === "starfish") {
    const coat = (x: number, y: number, z: number) => mix(main, light, step(0.55, 0.75, valueNoise(x * 16 + 7, z * 16 + 7)) * 0.7);
    return ball([0, 0, 0], 0.62, [1, 0.32, 1], coat, (x, y, z) => {
      const a = Math.atan2(z, x);
      const arm = Math.pow(Math.abs(Math.cos(a * 2.5)), 1.8);
      return (0.36 + 0.64 * arm * Math.sqrt(1 - y * y)) * (1 - 0.35 * Math.abs(y));
    }, 60);
  }
  if (id === "octopus") {
    const coat = (x: number, y: number, z: number) => mix(main.clone().multiplyScalar(0.8), light, step(0.6, 0.78, valueNoise(x * 9 + 3, y * 9 + z * 6 + 3)) * 0.5);
    return join([
      ball([0, 0.36, -0.1], 0.36, [0.92, 1.12, 1.05], coat, (x, y) => 0.9 + 0.12 * y, 20),
      ball([0, 0.08, 0.08], 0.27, [1.05, 0.75, 0.95], coat, undefined, 16),
      ...Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2 + 0.2;
        return limb(Array.from({ length: 10 }, (_, k) => {
          const u = k / 9;
          const b = a + Math.sin(u * 3 + i) * 0.55 * u;
          const r = 0.14 + u * 0.82;
          return [Math.cos(b) * r, -0.02 - 0.16 * Math.sin(u * 2.4) + 0.12 * u * u * (i % 2 ? 1.5 : 0.4), Math.sin(b) * r] as V3;
        }), 0.085, 0.012, coat, 8);
      }),
      ...pair((e) => ball([e * 0.17, 0.2, 0.26], 0.075, [1, 1, 1], coat, undefined, 10)),
      ...eyes(0.19, 0.22, 0.32, 0.035),
    ]);
  }
  if (id === "jellyfish") {
    const bell = (x: number, y: number, z: number) => mix(main, light, 0.35 + 0.65 * Math.abs(Math.sin(Math.atan2(z, x) * 8)) * step(-0.4, 0.8, y));
    return join([
      ball([0, 0.16, 0], 0.46, [1, 0.8, 1], bell, (x, y, z) => (y < -0.15 ? 0.72 + 0.09 * Math.sin(Math.atan2(z, x) * 12) : 1), 26),
      ...Array.from({ length: 14 }, (_, i) => {
        const a = (i / 14) * Math.PI * 2;
        return limb(Array.from({ length: 8 }, (_, k) => [Math.cos(a) * 0.36 + Math.sin(k * 1.1 + i) * 0.04 * k * 0.5, 0.02 - k * 0.13, Math.sin(a) * 0.36 + Math.cos(k * 0.9 + i) * 0.04 * k * 0.5] as V3), 0.013, 0.004, light.getStyle(), 4);
      }),
      ...Array.from({ length: 4 }, (_, i) => limb(Array.from({ length: 9 }, (_, k) => [Math.cos(i * 1.57) * 0.1 + Math.sin(k * 1.7 + i) * 0.045, 0.05 - k * 0.09, Math.sin(i * 1.57) * 0.1 + Math.cos(k * 1.7 + i) * 0.045] as V3), 0.07, 0.015, accent, 6)),
    ]);
  }
  if (id === "crab") {
    const shell = (x: number, y: number, z: number) => mix(main.clone().multiplyScalar(0.78), light, step(0.62, 0.8, valueNoise(x * 12 + 4, z * 12 + 4)) * 0.4 + step(-0.1, -0.4, y) * 0.6);
    return join([
      ball([0, 0.06, 0], 0.36, [1.3, 0.5, 0.92], shell, (x, y, z) => 1 + 0.05 * Math.sin(Math.atan2(z, x) * 14) * (Math.abs(y) < 0.4 ? 1 : 0), 26),
      ...pair((e) => limb([[e * 0.4, 0.04, 0.16], [e * 0.62, 0.1, 0.3], [e * 0.56, 0.12, 0.5]], 0.06, 0.07, shell)),
      ...pair((e) => ball([e * 0.52, 0.13, 0.6], 0.15, [0.75, 0.6, 1.05], shell, undefined, 14)),
      ...pair((e) => limb([[e * 0.57, 0.15, 0.7], [e * 0.6, 0.15, 0.82], [e * 0.52, 0.14, 0.92]], 0.06, 0.012, "#f0d9c4", 6)),
      ...pair((e) => limb([[e * 0.46, 0.13, 0.7], [e * 0.42, 0.13, 0.8], [e * 0.46, 0.13, 0.89]], 0.045, 0.01, "#f0d9c4", 6)),
      ...[-1, 1].flatMap((e) => [0, 1, 2, 3].map((l) => limb([[e * 0.4, 0.03, 0.08 - l * 0.12], [e * 0.68, 0.16, 0.06 - l * 0.17], [e * 0.86, -0.18, 0.04 - l * 0.22]], 0.04, 0.01, shell, 6))),
      ...pair((e) => limb([[e * 0.12, 0.16, 0.27], [e * 0.14, 0.3, 0.33]], 0.022, 0.018, color, 6)),
      ...eyes(0.14, 0.32, 0.34, 0.036),
    ]);
  }
  // seahorse: an upright S from the snout to the curled tail
  const spine: V3[] = Array.from({ length: 26 }, (_, i) => {
    const u = i / 25;
    if (u < 0.62) return [0, 0.42 - u * 0.95, 0.02 + Math.sin(u * 5) * 0.09] as V3;
    const w = (u - 0.62) / 0.38;
    const a = -0.4 + w * 6.2;
    const r = 0.13 * (1 - w * 0.65);
    return [0, -0.2 - Math.sin(a) * r - 0.07, 0.07 - 0.13 + Math.cos(a) * r] as V3;
  });
  const ringed = (x: number, y: number, z: number) => mix(main, light, 0.5 * step(0.2, 0.9, Math.sin(y * 70)));
  return join([
    ...[limb(spine.slice(0, 17), 0.1, 0.075, ringed, 12), limb(spine.slice(16), 0.075, 0.015, ringed, 10)],
    ball([0, 0.08, 0.1], 0.15, [0.85, 1.35, 0.9], ringed, undefined, 16),
    ball([0, 0.48, 0.08], 0.115, [0.85, 0.95, 1.1], ringed, undefined, 14),
    limb([[0, 0.46, 0.16], [0, 0.42, 0.36], [0, 0.42, 0.38]], 0.05, 0.04, color, 8),
    ...[0, 1, 2, 3].map((i) => limb([[0, 0.56 - i * 0.02, 0.05 - i * 0.05], [0, 0.66 - i * 0.05, 0.02 - i * 0.07]], 0.025, 0.004, accent, 5)),
    fin([0, 0.08, -0.06], [0, 0.1, -1], 0.17, 0.12, 0.1, 0, 0.01, accent),
    ...eyes(0.085, 0.5, 0.13, 0.026),
  ]);
}

/** A corner of reef: corals of a few kinds, sponges and weed on rocks. Built round the middle, on the sea floor at y 0. */
export function coralGeo(reach: number): BufferGeometry {
  const rnd = seeded(909);
  const tones = ["#c9697a", "#cf7d43", "#8f6fae", "#c9a743", "#5a9a8c", "#c97f9c", "#a9b27a"];
  const out: BufferGeometry[] = [];
  const branch = (at: Vector3, dir: Vector3, r: number, len: number, deep: number, tone: Color) => {
    const to = at.clone().addScaledVector(dir, len);
    out.push(limb([[at.x, at.y, at.z], [to.x, to.y, to.z]], r, r * 0.72, (x, y) => mix(tone.clone().multiplyScalar(0.65), mix(tone, c("#f4ead9"), 0.45), step(0, 1.3, y)), 6));
    if (!deep) return;
    for (let i = 0; i < 2 + (rnd() < 0.5 ? 1 : 0); i++) branch(to, dir.clone().add(new Vector3(rnd() - 0.5, rnd() * 0.35, rnd() - 0.5).multiplyScalar(1.5)).normalize(), r * 0.7, len * 0.78, deep - 1, tone);
  };
  // coral grows in gardens, with sand between them
  const gardens = Array.from({ length: 15 }, (_, i) => [i * 2.4, 3.5 + Math.sqrt((i + 0.5) / 15) * (reach - 4)]);
  for (let i = 0; i < 190; i++) {
    const [ga, gr] = gardens[i % gardens.length];
    const [b, off] = [rnd() * 6.283, Math.sqrt(rnd()) * 2.7];
    const [x, z] = [Math.cos(ga) * gr + Math.cos(b) * off, Math.sin(ga) * gr + Math.sin(b) * off];
    const tone = c(tones[i % tones.length]);
    const kind = Math.floor(rnd() * 6);
    if (kind === 0) {
      const s = 0.5 + rnd() * 0.6;
      // brain coral: a dome with winding furrows
      out.push(ball([x, s * 0.25, z], s, [1.1, 0.75, 1.1], (px, py, pz) => mix(tone.clone().multiplyScalar(0.62), mix(tone, c("#efe3c4"), 0.12), step(-0.3, 0.4, Math.sin(valueNoise(px * 5 + i, pz * 5 + py * 4 + 9) * 26))), undefined, 40));
    } else if (kind === 1 || kind === 4) branch(new Vector3(x, 0, z), new Vector3(0, 1, 0), 0.1 + rnd() * 0.05, 0.34 + rnd() * 0.14, 3, tone);
    else if (kind === 2) {
      // table coral on a stem
      const s = 0.55 + rnd() * 0.5;
      out.push(limb([[x, 0, z], [x, 0.45, z]], 0.12, 0.2, tone.clone().multiplyScalar(0.6).getStyle()));
      out.push(ball([x, 0.52, z], s, [1, 0.09, 1], (px, py, pz) => mix(tone.clone().multiplyScalar(0.6), mix(tone, c("#f4ead9"), 0.4), step(0.6, 1, Math.hypot(px, pz))), (px, py, pz) => 0.85 + 0.12 * Math.sin(Math.atan2(pz, px) * 7 + i) + 0.05 * Math.sin(Math.atan2(pz, px) * 17), 30));
    } else if (kind === 3) {
      // weed on a stone
      out.push(ball([x, 0.08, z], 0.5, [1.2, 0.6, 1], (px, py, pz) => mix(c("#57544a"), c("#8d8a6e"), valueNoise(px * 4 + i, pz * 4 + py * 4 + i)), (px, py, pz) => 0.8 + 0.4 * valueNoise(px * 2.4 + i, pz * 2.4 + py + 5), 14));
      for (let k = 0; k < 7; k++) {
        const b = rnd() * 6.28;
        out.push(fin([x + Math.cos(b) * 0.25, 0.1, z + Math.sin(b) * 0.25], [Math.cos(b) * 0.25, 1, Math.sin(b) * 0.25], 0.8 + rnd() * 0.6, 0.12, 0.05, (rnd() - 0.5) * 0.5, 0.012, k % 2 ? "#6f7a34" : "#4f6a36"));
      }
    } else
      for (let k = 0; k < 4; k++) {
        // tube sponges
        const [sx, sz, h] = [x + (rnd() - 0.5) * 0.5, z + (rnd() - 0.5) * 0.5, 0.45 + rnd() * 0.5];
        out.push(limb([[sx, 0, sz], [sx, h * 0.6, sz], [sx + 0.03, h, sz], [sx + 0.03, h - 0.02, sz], [sx, h * 0.5, sz]], 0.1, 0.1, (px, py) => mix(tone.clone().multiplyScalar(0.55), tone, step(0, 0.7, py)), 9));
      }
  }
  return join(out);
}

export function shellGeo(id: ShellId, color: string): BufferGeometry {
  const tone = c(color);
  if (id === "conch") {
    // a spire wound from the tip outward
    const turns = Array.from({ length: 44 }, (_, i) => {
      const u = i / 43;
      const a = u * Math.PI * 8;
      const r = 0.015 + u * u * 0.2;
      return [Math.cos(a) * r, Math.sin(a) * r + 0.22, -0.36 + u * 0.62] as V3;
    });
    return join([limb(turns, 0.02, 0.17, (x, y, z) => mix(c("#f0e0cc"), tone, 0.35 + 0.4 * Math.abs(Math.sin(z * 26 + x * 9))), 12), ball([0.12, 0.2, 0.32], 0.17, [0.75, 0.95, 0.6], "#f3c4b4")]);
  }
  if (id === "pearl")
    return join([
      ball([0, 0.08, 0], 0.32, [1.05, 0.28, 0.95], (x, y, z) => mix(c("#dfe3e6"), c("#8f8577"), step(0, -0.4, y)).multiplyScalar(0.85 + 0.15 * Math.sin(Math.hypot(x, z) * 22)), undefined, 24),
      ball([0, 0.4, -0.24], 0.32, [1.05, 0.95, 0.28], (x, y, z) => mix(c("#e9eef0"), c("#8f8577"), step(0, -0.4, z)), undefined, 24),
      ball([0, 0.22, 0.02], 0.1, [1, 1, 1], "#fbf8f2", undefined, 16),
    ]);
  if (id === "coral") {
    const rnd = seeded(5);
    const out: BufferGeometry[] = [];
    const grow = (p: Vector3, d: Vector3, r: number, len: number, deep: number) => {
      const q = p.clone().addScaledVector(d, len);
      out.push(limb([[p.x, p.y, p.z], [q.x, q.y, q.z]], r, r * 0.75, (x, y) => mix(tone, c("#ffe9dc"), step(0.1, 0.7, y) * 0.5), 7));
      if (deep) for (let i = 0; i < 3; i++) grow(q, d.clone().add(new Vector3(rnd() - 0.5, rnd() * 0.3, rnd() - 0.5).multiplyScalar(1.7)).normalize(), r * 0.72, len * 0.72, deep - 1);
    };
    grow(new Vector3(0, 0, 0), new Vector3(0, 1, 0), 0.06, 0.2, 3);
    return join(out);
  }
  if (id === "seaglass") return ball([0, 0.13, 0], 0.26, [1.1, 0.5, 0.85], color, (x, y, z) => 0.8 + 0.35 * valueNoise(x * 2 + 3, z * 2 + y + 3), 14);
  if (id === "scallop")
    // ribs fanning out from the hinge
    return ball([0, 0.12, 0], 0.36, [1.05, 0.3, 1], (x, y, z) => mix(c("#f7ead9"), tone, 0.45 + 0.5 * Math.abs(Math.sin(Math.hypot(x, z + 0.9) * 8))), (x, y, z) => (z < -0.75 ? 0.95 : 1) * (1 + 0.045 * Math.cos(Math.atan2(x, z + 1) * 26)), 44);
  // sand dollar, with its flower
  return ball([0, 0.08, 0], 0.34, [1, 0.2, 1], (x, y, z) => {
    const [a, r] = [Math.atan2(z, x), Math.hypot(x, z)];
    return mix(tone, c("#8a7658"), step(0.1, 0, Math.abs(r - 0.62 * Math.abs(Math.cos(a * 2.5)))) * step(0, 0.3, y) * 0.8);
  }, undefined, 40);
}
