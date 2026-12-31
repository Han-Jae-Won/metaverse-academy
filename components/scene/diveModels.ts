import { BufferGeometry, Color, CylinderGeometry, Float32BufferAttribute, Quaternion, SphereGeometry, TorusGeometry, Vector3 } from "three";
import type { DiveId } from "@/lib/dive";
import { WRECK } from "@/lib/dive";
import { Kit } from "./kit";
import { seeded } from "./layout";
import { valueNoise } from "./noise";
import { ball, body, c, eyes, fin, join, limb, mix, pair, skin, step, type Paint, type V3 } from "./seaModels";

/**
 * Everything seen from the submarine. Animals face +z and are one unit long, so a school only needs a scale.
 * A colour above 1 is a light the animal makes itself (see underwater() in diveMaterials.ts).
 */
type Res = [number, number];
const FINE: Res = [7, 8];
const LITE: Res = [3, 4];
/** Set while the light copy of a fish is being made, for schools that are far off. */
let pared = false;
const bump = (v: number, at: number, w: number) => step(w, w * 0.55, Math.abs(v - at));

type FishShape = {
  /** Half height and half width at the thickest place, and where that is (0 nose .. 1 tail root). */
  h: number;
  w: number;
  thick?: number;
  /** Depth of the belly against the back. */
  belly?: number;
  /** Half height where the tail begins. */
  stalk?: number;
  root?: number;
  snout?: number;
  paint: Paint;
  web: Paint;
  /** Length, chord at the root, chord at the tip, sweep, and how far the lobes open (0 straight back .. 1 upright). */
  tail: [number, number, number, number, number];
  /** Long fins along the back and belly: [from z, to z, height, sweep]. */
  back?: [number, number, number, number];
  anal?: [number, number, number, number];
  side?: [number, number];
  eye?: [number, number, number];
  n?: number;
  per?: number;
  res?: Res;
};

function fish({ h, w, thick = 0.4, belly = 1, stalk = 0.035, root = -0.3, snout = 0.02, paint, web, tail, back, anal, side = [0.14, 0.09], eye, n = 16, per = 5, res = FINE }: FishShape): BufferGeometry {
  if (pared) [n, per, res] = [Math.min(n, 8), Math.min(per, 2), LITE];
  const p = Math.log(0.5) / Math.log(thick);
  const f = (u: number) => Math.sin(Math.PI * u ** p) ** 0.8;
  const N = 9;
  const ribs = Array.from({ length: N + 1 }, (_, i) => {
    const u = i / N;
    const k = f(u);
    const end = u < thick ? snout : stalk;
    return [0.5 + (root - 0.5) * u, Math.max(end * 0.6, w * k ** 0.9), Math.max(end, h * k), Math.max(end, h * belly * k)] as [number, number, number, number];
  });
  const at = (z: number) => f(Math.max(0, Math.min(1, (z - 0.5) / (root - 0.5))));
  const long = ([from, to, tall, sweep]: [number, number, number, number], e: number) => {
    const mid = (from + to) / 2;
    return fin([0, e * h * (e < 0 ? belly : 1) * at(mid) * 0.86, mid], [0, e, 0], tall + h * at(mid) * 0.14, from - to, (from - to) * 0.55, sweep, 0.008, web, res);
  };
  const [tl, tc, tt, ts, open] = tail;
  const ez = eye?.[2] ?? 0.36;
  return join([
    body(ribs, paint, n, per),
    ...[1, -1].map((e) => fin([0, e * stalk * 0.4, root + 0.03], [0, e * open, -1 + open], tl, tc, tt, ts, 0.009, web, res)),
    ...(back ? [long(back, 1)] : []),
    ...(anal ? [long(anal, -1)] : []),
    ...pair((e) => fin([e * w * 0.86, -h * 0.18, 0.16], [e, -0.55, -0.35], side[0], side[1], side[1] * 0.7, side[0] * 0.5, 0.006, web, res)),
    ...eyes(w * at(ez) * (eye?.[0] ?? 0.86), eye?.[1] ?? h * 0.16, ez, Math.max(0.012, h * 0.09)),
  ]);
}

const silver = (back: string, belly: string, bright = 0.12): Exclude<Paint, string> => (x, y, z, s) => mix(c(belly), c(back), step(-0.15, 0.5, s)).multiplyScalar(1 - bright / 2 + bright * valueNoise(z * 60 + 9, y * 60 + 9));

function animal(id: DiveId): BufferGeometry {
  switch (id) {
    case "bluetang": {
      const [blue, black, yellow] = [c("#1c56d8"), c("#0a1030"), c("#f4c51c")];
      const coat: Paint = (x, y, z) => {
        const palette = step(0.05, 0.02, Math.abs(y - 0.1 + (z - 0.1) ** 2 * 0.55)) * step(0.36, 0.3, z) + bump(z, -0.13, 0.1) * bump(y, 0.02, 0.1) * 0.9;
        return mix(mix(blue, black, Math.min(1, palette)), yellow, step(-0.23, -0.29, z));
      };
      return fish({ h: 0.27, w: 0.075, thick: 0.45, paint: coat, web: (x, y, z) => (z < -0.3 ? c("#f4c51c") : mix(c("#1a46b8"), black, step(0.24, 0.32, Math.abs(y)))), tail: [0.24, 0.13, 0.09, 0.05, 0.62], back: [0.26, -0.24, 0.06, 0.05], anal: [0.12, -0.24, 0.05, 0.05], n: 20, per: 6 });
    }
    case "butterflyfish": {
      const coat: Paint = (x, y, z, s) => {
        const lines = step(0.45, 0.9, Math.sin((z * 0.8 + y) * 62)) * step(0.28, 0.2, z) * 0.6;
        const base = mix(c("#f6f2e2"), c("#f5bd14"), step(0.05, -0.2, z + y * 0.4));
        return mix(mix(base, c("#8a7f86"), lines), c("#15120f"), Math.max(bump(z + y * 0.12, 0.31, 0.045), bump(z, -0.21, 0.035) * step(-0.2, 0.3, s)));
      };
      return fish({ h: 0.31, w: 0.06, thick: 0.52, snout: 0.022, paint: coat, web: (x, y, z) => mix(c("#f7c21b"), c("#1a1612"), step(-0.42, -0.4, z) * step(-0.46, -0.43, z)), tail: [0.18, 0.12, 0.12, 0.02, 0.5], back: [0.18, -0.26, 0.09, 0.07], anal: [0.06, -0.26, 0.08, 0.07], n: 22, per: 7, eye: [0.8, 0.05, 0.31] });
    }
    case "parrotfish": {
      const coat: Paint = (x, y, z, s) => {
        const scale = Math.sin(z * 95 + Math.sin(y * 90) * 1.2) * Math.sin(y * 90);
        const base = mix(c("#1fa6a0"), c("#2f73c9"), step(-0.4, 0.6, s));
        const face = step(0.3, 0.38, z) * step(0.4, 0.85, Math.abs(Math.sin(y * 34 + z * 22)));
        return mix(mix(base, c("#e2719b"), step(0.2, 0.75, scale) * 0.55), c("#f0a23c"), Math.max(face * 0.8, step(0.475, 0.49, z)));
      };
      return fish({ h: 0.17, w: 0.095, thick: 0.38, snout: 0.045, stalk: 0.06, paint: coat, web: (x, y) => mix(c("#d9628f"), c("#19b3b8"), step(0.3, 0.8, Math.abs(Math.sin(y * 40)))), tail: [0.2, 0.15, 0.13, 0.03, 0.48], back: [0.26, -0.22, 0.055, 0.02], anal: [0, -0.22, 0.045, 0.02], n: 20, per: 7 });
    }
    case "angelfish": {
      const coat: Paint = (x, y, z) => {
        const line = step(0.1, 0.5, Math.sin((y - z * 0.22) * 105));
        const flank = mix(c("#1f3fae"), c("#f3cf2f"), line);
        const mask = bump(z + y * 0.1, 0.29, 0.06);
        const face = mix(c("#cfe0ea"), c("#2d74d8"), bump(z, 0.39, 0.02));
        return mix(mix(z > 0.3 ? face : flank, c("#0c1230"), Math.max(mask, bump(z, 0.13, 0.04) * step(0.12, -0.02, y))), c("#f6bd1e"), step(-0.25, -0.29, z));
      };
      return fish({ h: 0.25, w: 0.085, thick: 0.44, belly: 0.95, stalk: 0.06, paint: coat, web: (x, y, z) => (z < -0.29 ? c("#f6b81b") : mix(c("#24449f"), c("#7fb5e6"), step(0.3, 0.9, Math.sin(y * 90)))), tail: [0.18, 0.15, 0.14, 0.02, 0.46], back: [0.2, -0.3, 0.08, 0.13], anal: [0.02, -0.3, 0.07, 0.1], n: 26, per: 7 });
    }
    case "lionfish": {
      const band = (v: number) => mix(c("#8d2f1f"), c("#f0dcc8"), step(-0.1, 0.35, Math.sin(v)));
      const coat: Paint = (x, y, z) => band(z * 62 + y * 9 + Math.sin(y * 30));
      const spine: Paint = (x, y, z) => band((Math.abs(x) + Math.abs(y) + z * 0.4) * 58);
      return join([
        body([[0.42, 0.03, 0.035, 0.035], [0.34, 0.075, 0.08, 0.07], [0.16, 0.095, 0.125, 0.11], [-0.06, 0.07, 0.1, 0.09], [-0.22, 0.03, 0.05, 0.05], [-0.28, 0.015, 0.045, 0.045]], coat, 18, 7),
        // spines on the back, each with a sail behind it
        ...Array.from({ length: 11 }, (_, i) => fin([0, 0.09 - Math.abs(i - 3) * 0.004, 0.22 - i * 0.036], [0, 1, -0.12 - i * 0.05], 0.3 - Math.abs(i - 4) * 0.018, 0.034, 0.01, 0.03, 0.005, spine, [6, 5])),
        // the fans at its sides
        ...pair((e) => join(Array.from({ length: 11 }, (_, i) => {
          const a = -1.05 + i * 0.2;
          return fin([e * 0.075, -0.03, 0.13 - i * 0.006], [e, Math.sin(a) * 1.05, -0.55 + Math.cos(a) * 0.35], 0.36 - Math.abs(i - 5) * 0.012, 0.045, 0.022, 0.07, 0.004, spine, [6, 5]);
        }))),
        ...[1, -1].map((e) => fin([0, e * 0.02, -0.26], [0, e * 0.45, -0.55], 0.2, 0.1, 0.1, 0.02, 0.006, spine, FINE)),
        fin([0, -0.08, -0.12], [0, -1, -0.4], 0.16, 0.12, 0.08, 0.06, 0.006, spine, FINE),
        ...pair((e) => limb([[e * 0.045, 0.075, 0.33], [e * 0.06, 0.15, 0.35]], 0.01, 0.003, "#8d2f1f", 5)),
        ...eyes(0.07, 0.045, 0.33, 0.017),
      ]);
    }
    case "moray": {
      const coat: Paint = (x, y, z) => mix(c("#c59a3a"), c("#4a3514"), step(0.5, 0.62, valueNoise(z * 34 + 5, y * 60 + x * 40 + 5)));
      return join([
        body([[0.5, 0.012, 0.012, 0.014], [0.46, 0.022, 0.026, 0.026], [0.4, 0.03, 0.045, 0.036], [0.3, 0.032, 0.046, 0.04], [0, 0.03, 0.04, 0.036], [-0.3, 0.02, 0.03, 0.026], [-0.5, 0.004, 0.012, 0.012]], coat, 14, 12),
        fin([0, 0.03, -0.05], [0, 1, 0], 0.035, 0.8, 0.72, 0.03, 0.005, coat, [4, 26]),
        ball([0, -0.006, 0.475], 0.018, [1, 0.35, 1.5], "#2a0f0c", undefined, 10),
        ...eyes(0.022, 0.02, 0.448, 0.006),
      ]);
    }
    case "garibaldi": {
      const orange: Paint = (x, y, z) => c("#ff6a0c").multiplyScalar(0.86 + 0.24 * valueNoise(z * 50 + 3, y * 50 + 3));
      return fish({ h: 0.22, w: 0.085, thick: 0.42, stalk: 0.05, paint: orange, web: "#f25a05", tail: [0.2, 0.13, 0.12, 0.05, 0.52], back: [0.2, -0.26, 0.07, 0.08], anal: [0, -0.24, 0.07, 0.07], side: [0.17, 0.11] });
    }
    case "sardine":
      return fish({ h: 0.105, w: 0.055, thick: 0.42, stalk: 0.022, paint: (x, y, z, s) => mix(silverOf(y, z, s), c("#1e2c33"), bump(y, 0.03, 0.014) * step(0.2, 0.7, Math.sin(z * 48)) * 0.8), web: "#7d929a", tail: [0.2, 0.08, 0.02, 0.1, 0.42], back: [0.08, -0.06, 0.05, 0.05], side: [0.08, 0.04], n: 9, per: 2, res: LITE });
    case "seadragon": {
      const skinned: Paint = (x, y, z) => mix(c("#c9a53a"), c("#8b5a2a"), step(0.35, 0.8, Math.sin(z * 90) * 0.5 + 0.5) * 0.6);
      const leaf: Paint = (x, y, z) => mix(c("#6f8a2c"), c("#c8b23e"), valueNoise(z * 26 + 4, y * 26 + x * 20 + 4));
      const spine: V3[] = [[0, 0.1, 0.5], [0, 0.1, 0.38], [0, 0.12, 0.3], [0, 0.06, 0.22], [0, -0.02, 0.12], [0, -0.05, 0], [0, -0.03, -0.14], [0, 0.0, -0.28], [0, -0.03, -0.4], [0, -0.09, -0.48]];
      const fat = [0.012, 0.014, 0.036, 0.022, 0.05, 0.055, 0.036, 0.018, 0.012, 0.006];
      const parts = [skin(spine.map(([x, y, z], i) => Array.from({ length: 10 }, (_, j) => [x + Math.cos((j / 10) * 6.283) * fat[i] * 0.7, y + Math.sin((j / 10) * 6.283) * fat[i], z] as V3)), skinned)];
      const rnd = seeded(31);
      for (const [at, n] of [[2, 2], [4, 4], [5, 4], [6, 4], [7, 3], [8, 2]] as const)
        for (let k = 0; k < n; k++) {
          const [x, y, z] = spine[at];
          const a = rnd() * 6.283;
          const d: V3 = [Math.cos(a) * 0.7, Math.sin(a), -0.5 + rnd() * 0.4];
          const len = 0.1 + rnd() * 0.07;
          const tip: V3 = [x + d[0] * len, y + d[1] * len, z + d[2] * len];
          parts.push(limb([[x, y, z], tip], 0.007, 0.004, skinned, 5));
          // ragged leaves at the end of each arm
          for (let l = 0; l < 3; l++) parts.push(fin(tip, [d[0] + rnd() - 0.5, d[1] + rnd() - 0.5, d[2] - rnd() * 0.6], 0.09 + rnd() * 0.04, 0.05, 0.02, 0.03, 0.003, leaf, [4, 5]));
        }
      return join([...parts, ...eyes(0.022, 0.13, 0.31, 0.011)]);
    }
    case "cuttlefish": {
      const coat: Paint = (x, y, z, s) => mix(mix(c("#d9c3a0"), c("#8a4f35"), step(-0.3, 0.4, s)), c("#f0e4cf"), step(0.35, 0.8, Math.sin(z * 46 + Math.sin(x * 46) * 2)) * step(0, 0.5, s) * 0.8);
      return join([
        body([[0.3, 0.08, 0.055, 0.05], [0.22, 0.085, 0.07, 0.06], [0.17, 0.1, 0.08, 0.07], [0, 0.13, 0.09, 0.075], [-0.25, 0.11, 0.075, 0.06], [-0.45, 0.04, 0.03, 0.03], [-0.5, 0.01, 0.01, 0.01]], coat, 20, 7),
        // a frill all the way round
        ...pair((e) => fin([e * 0.1, 0, -0.14], [e, 0, 0], 0.075, 0.68, 0.6, 0, 0.005, "#e9dcc6", [5, 22])),
        ...Array.from({ length: 8 }, (_, i) => {
          const a = (i / 8) * 6.283 + 0.3;
          return limb([[Math.cos(a) * 0.045, Math.sin(a) * 0.03, 0.28], [Math.cos(a) * 0.06, Math.sin(a) * 0.05 - 0.01, 0.38], [Math.cos(a) * 0.035, Math.sin(a) * 0.04 - 0.04, 0.5]], 0.02, 0.004, coat, 6);
        }),
        ...eyes(0.085, 0.02, 0.24, 0.02),
      ]);
    }
    case "grouper": {
      const coat: Paint = (x, y, z, s) => mix(mix(c("#a99a78"), c("#4f4a38"), step(-0.5, 0.4, s)), c("#27251d"), step(0.56, 0.68, valueNoise(z * 17 + 8, y * 17 + 8)) * 0.65);
      return join([
        fish({ h: 0.17, w: 0.12, thick: 0.38, belly: 1.05, stalk: 0.06, snout: 0.05, paint: coat, web: (x, y, z) => mix(c("#5b553f"), c("#25231b"), step(0.55, 0.65, valueNoise(z * 24, y * 24))), tail: [0.18, 0.15, 0.15, 0, 0.42], back: [0.22, -0.24, 0.06, 0.03], anal: [-0.08, -0.25, 0.06, 0.04], side: [0.15, 0.11], n: 24, per: 6, eye: [0.8, 0.085, 0.37] }),
        // heavy lips
        ...[0.012, -0.03].map((y) => ball([0, y, 0.475], 0.05, [1.15, 0.3, 0.8], "#6f664b", undefined, 14)),
      ]);
    }
    case "barracuda":
      return fish({ h: 0.062, w: 0.045, thick: 0.45, snout: 0.018, stalk: 0.02, root: -0.36, paint: (x, y, z, s) => mix(silver("#4d626b", "#dfe6e6")(x, y, z, s), c("#33434a"), step(0.3, 0.8, Math.sin(z * 70 + y * 40)) * step(-0.1, 0.4, s) * 0.55), web: "#4a5a60", tail: [0.16, 0.07, 0.025, 0.05, 0.6], back: [-0.14, -0.24, 0.05, 0.04], anal: [-0.14, -0.24, 0.045, 0.04], side: [0.07, 0.04], n: 12, per: 4, res: [4, 5], eye: [0.85, 0.016, 0.38] });
    case "eagleray": {
      const coat: Paint = (x, y, z, s) => (s < -0.2 ? c("#dfe3e2") : mix(c("#1d2a38"), c("#eef2f0"), step(0.7, 0.86, Math.sin(z * 58) * Math.sin(x * 58 + Math.floor(z * 18.5) * 1.6))));
      return join([
        body([[0.4, 0.02, 0.012, 0.014], [0.36, 0.05, 0.028, 0.026], [0.26, 0.075, 0.05, 0.045], [0.08, 0.1, 0.06, 0.05], [-0.1, 0.06, 0.035, 0.03], [-0.18, 0.015, 0.012, 0.012]], coat, 18, 7),
        ...pair((e) => fin([e * 0.05, 0.005, 0.07], [e, 0.08, 0], 0.56, 0.4, 0.03, 0.2, 0.022, (x, y, z) => mix(c("#1d2a38"), c("#eef2f0"), step(0.7, 0.86, Math.sin(z * 58) * Math.sin(x * 58 + Math.floor(z * 18.5) * 1.6))), [18, 26])),
        limb(Array.from({ length: 10 }, (_, i) => [0, 0.004 * i, -0.16 - i * 0.075] as V3), 0.011, 0.002, "#18222d", 6),
        ...eyes(0.062, 0.012, 0.31, 0.011),
      ]);
    }
    case "tuna":
      return join([
        fish({ h: 0.135, w: 0.1, thick: 0.4, stalk: 0.016, root: -0.38, paint: silver("#14304f", "#dfe6e8", 0.06), web: "#24384a", tail: [0.2, 0.07, 0.015, 0.09, 0.86], side: [0.17, 0.05], n: 18, per: 4, eye: [0.9, 0.012, 0.36] }),
        fin([0, 0.125, 0.1], [0, 1, -0.3], 0.09, 0.13, 0.02, 0.06, 0.006, "#24384a", FINE),
        ...[1, -1].map((e) => fin([0, e * 0.105, -0.06], [0, e, -0.5], 0.14, 0.06, 0.01, 0.07, 0.006, "#e2bd2b", FINE)),
        // little yellow finlets
        ...Array.from({ length: 7 }, (_, i) => [1, -1].map((e) => fin([0, e * (0.088 - i * 0.0105), -0.14 - i * 0.031], [0, e, -0.8], 0.028, 0.02, 0.004, 0.012, 0.003, "#f0cb2e", LITE))).flat(),
      ]);
    case "hammerhead": {
      const coat: Paint = (x, y, z, s) => mix(c("#e4e4dc"), c("#66716f"), step(-0.35, 0.05, s)).multiplyScalar(0.92 + 0.14 * valueNoise(z * 30, y * 30 + x * 20));
      return join([
        body([[0.45, 0.05, 0.016, 0.016], [0.4, 0.052, 0.034, 0.034], [0.28, 0.065, 0.066, 0.06], [0.08, 0.072, 0.08, 0.07], [-0.12, 0.048, 0.055, 0.045], [-0.3, 0.016, 0.024, 0.02], [-0.38, 0.01, 0.018, 0.014]], coat, 22, 6),
        // the hammer, with an eye at each end
        ...pair((e) => fin([0, 0.002, 0.445], [e, 0, -0.1], 0.155, 0.085, 0.06, 0.012, 0.017, coat, [8, 14])),
        ...eyes(0.153, 0.003, 0.44, 0.008),
        fin([0, 0.07, 0.1], [0, 1, -0.18], 0.17, 0.115, 0.025, 0.07, 0.01, coat, FINE),
        fin([0, 0.03, -0.24], [0, 1, -0.4], 0.04, 0.05, 0.015, 0.03, 0.005, coat, FINE),
        ...pair((e) => fin([e * 0.055, -0.03, 0.16], [e, -0.32, -0.1], 0.17, 0.095, 0.025, 0.08, 0.01, coat, FINE)),
        fin([0, 0, -0.35], [0, 1, -0.75], 0.24, 0.07, 0.02, 0.05, 0.007, coat, FINE),
        fin([0, 0, -0.35], [0, -1, -0.55], 0.1, 0.06, 0.02, 0.03, 0.007, coat, FINE),
        ...pair((e) => join(Array.from({ length: 5 }, (_, i) => limb([[e * 0.0665, 0.022, 0.255 - i * 0.013], [e * 0.066, -0.022, 0.25 - i * 0.013]], 0.0022, 0.0022, "#3c4544", 4)))),
      ]);
    }
    case "sunfish": {
      const coat: Paint = (x, y, z, s) => mix(mix(c("#d8d6cc"), c("#7b8388"), step(-0.4, 0.5, s)), c("#f1efe6"), step(0.55, 0.72, valueNoise(z * 13 + 2, y * 13 + 2)) * 0.6);
      return join([
        body([[0.5, 0.02, 0.03, 0.03], [0.44, 0.06, 0.1, 0.1], [0.28, 0.1, 0.22, 0.21], [0.05, 0.11, 0.29, 0.28], [-0.2, 0.075, 0.27, 0.26], [-0.36, 0.03, 0.24, 0.23], [-0.42, 0.008, 0.21, 0.2]], coat, 26, 6),
        // no tail, only a scalloped edge
        ...Array.from({ length: 9 }, (_, i) => ball([0, -0.18 + i * 0.046, -0.425], 0.034, [0.22, 1, 0.8], coat, undefined, 8)),
        fin([0, 0.25, -0.2], [0, 1, -0.22], 0.36, 0.19, 0.05, 0.05, 0.02, "#6e767b", [9, 10]),
        fin([0, -0.24, -0.2], [0, -1, -0.22], 0.34, 0.19, 0.05, 0.05, 0.02, "#6e767b", [9, 10]),
        ...pair((e) => fin([e * 0.1, -0.01, 0.12], [e, 0.1, -0.9], 0.1, 0.09, 0.07, 0.02, 0.008, "#6e767b", FINE)),
        ball([0, 0, 0.492], 0.024, [0.8, 1, 0.6], "#4d4744", undefined, 10),
        ...eyes(0.068, 0.045, 0.385, 0.019),
      ]);
    }
    case "lanternfish": {
      const light = new Color(0.9, 3.4, 4.2);
      return join([
        fish({ h: 0.12, w: 0.06, thick: 0.34, stalk: 0.022, paint: (x, y, z, s) => silver("#1c2b3c", "#6f8796")(x, y, z, s), web: "#3b4c5a", tail: [0.18, 0.08, 0.03, 0.07, 0.45], n: 9, per: 2, res: LITE, eye: [0.9, 0.03, 0.4] }),
        ...pair((e) => join([0.3, 0.2, 0.1, 0, -0.1, -0.2].map((z, i) => ball([e * 0.048, -0.06 + i * 0.006, z], 0.018, [0.7, 1, 1], () => light, undefined, 5)))),
      ]);
    }
    case "nautilus": {
      // a spiral shell, opening forward
      const rows = Array.from({ length: 46 }, (_, i) => {
        const u = i / 45;
        const a = -2.2 + u * 8.4;
        const grow = 0.05 * Math.exp(u * 2.05);
        const r = 0.012 + grow * 0.62;
        const [cy, cz] = [Math.sin(a) * grow * 0.72, Math.cos(a) * grow * 0.72];
        return Array.from({ length: 18 }, (_, j) => {
          const b = (j / 18) * 6.283;
          const out = Math.cos(b) * r;
          return [Math.sin(b) * r * 0.82, cy + Math.sin(a) * out + 0.05, cz + Math.cos(a) * out - 0.08] as V3;
        });
      });
      const shell: Paint = (x, y, z) => {
        const a = Math.atan2(y - 0.05, z + 0.08);
        return mix(c("#f3ead9"), c("#b4512a"), step(0.05, 0.45, Math.sin(a * 9 + Math.abs(x) * 26)) * step(-0.12, 0.1, y - z * 0.5));
      };
      const mouth: V3 = [0, 0.0, 0.2];
      return join([
        skin(rows, shell),
        ball([0, 0.02, 0.17], 0.13, [0.85, 0.95, 0.9], "#d9b48d", undefined, 14),
        ball([0, 0.13, 0.17], 0.12, [0.9, 0.35, 1.05], "#a35a36", undefined, 14),
        ...Array.from({ length: 16 }, (_, i) => {
          const a = (i / 16) * 6.283;
          const l = 0.16 + (i % 3) * 0.05;
          return limb([mouth, [Math.cos(a) * 0.07, Math.sin(a) * 0.06, 0.32], [Math.cos(a) * 0.1, Math.sin(a) * 0.09 - 0.02, 0.32 + l * 0.8]], 0.016, 0.005, "#e2c3a0", 5);
        }),
        ...eyes(0.1, 0.03, 0.2, 0.026),
      ]);
    }
    case "anglerfish": {
      const coat: Paint = (x, y, z) => mix(c("#4a3226"), c("#1c1310"), valueNoise(z * 14 + 6, y * 14 + x * 10 + 6));
      const light = new Color(2.2, 5, 4.6);
      const lure: V3 = [0, 0.4, 0.62];
      return join([
        body([[0.4, 0.14, 0.02, 0.2, 0.02], [0.36, 0.2, 0.12, 0.25], [0.2, 0.25, 0.25, 0.28], [-0.05, 0.2, 0.22, 0.22], [-0.25, 0.08, 0.1, 0.1], [-0.33, 0.03, 0.05, 0.05]], coat, 26, 6),
        // an open mouth full of needles
        ball([0, -0.05, 0.36], 0.16, [1.05, 0.72, 0.4], "#0a0506", undefined, 18),
        ...Array.from({ length: 22 }, (_, i) => {
          const a = (i / 22) * 6.283;
          const [x, y] = [Math.cos(a) * 0.165, -0.05 + Math.sin(a) * 0.118];
          return limb([[x, y, 0.4], [x * 0.82, y - Math.sin(a) * (0.05 + (i % 3) * 0.018), 0.445]], 0.009, 0.001, "#e9e2cc", 5);
        }),
        limb([[0, 0.23, 0.2], [0, 0.4, 0.3], [0, 0.48, 0.45], [0, 0.45, 0.58], lure], 0.014, 0.007, coat, 6),
        ball(lure, 0.045, [1, 1.1, 1], () => light, undefined, 12),
        ...[1, -1].map((e) => fin([0, e * 0.02, -0.31], [0, e * 0.5, -0.6], 0.19, 0.1, 0.09, 0.02, 0.008, "#33211a", FINE)),
        fin([0, 0.17, -0.15], [0, 1, -0.6], 0.11, 0.1, 0.06, 0.04, 0.008, "#33211a", FINE),
        ...pair((e) => fin([e * 0.2, -0.06, 0.02], [e, -0.1, -0.7], 0.13, 0.1, 0.09, 0.02, 0.008, "#33211a", FINE)),
        ...pair((e) => ball([e * 0.165, 0.12, 0.3], 0.024, [0.7, 1, 1], "#b9d4c8", undefined, 9)),
      ]);
    }
    case "giantsquid": {
      const coat: Paint = (x, y, z, s) => mix(c("#c9695a"), c("#7a231f"), step(-0.4, 0.5, s) * 0.7 + 0.3 * valueNoise(z * 34, y * 60 + x * 50));
      return join([
        // it swims mantle first
        body([[0.5, 0.004, 0.004, 0.004], [0.42, 0.028, 0.028, 0.028], [0.25, 0.052, 0.052, 0.052], [0.06, 0.05, 0.05, 0.05], [0.02, 0.034, 0.034, 0.034], [-0.03, 0.038, 0.036, 0.036], [-0.06, 0.02, 0.02, 0.02]], coat, 20, 7),
        ...pair((e) => fin([e * 0.02, 0, 0.4], [e, 0, -0.15], 0.1, 0.17, 0.03, 0.05, 0.005, coat, FINE)),
        ...Array.from({ length: 8 }, (_, i) => {
          const a = (i / 8) * 6.283;
          return limb(Array.from({ length: 8 }, (_, k) => {
            const u = k / 7;
            const r = 0.02 + 0.045 * Math.sin(u * 2.4);
            return [Math.cos(a + u * 0.8) * r, Math.sin(a + u * 0.8) * r, -0.05 - u * 0.24] as V3;
          }), 0.012, 0.002, coat, 6);
        }),
        // two long arms with clubs
        ...pair((e) => limb(Array.from({ length: 12 }, (_, k) => [e * (0.015 + 0.05 * Math.sin(k * 0.42)), -0.01 - 0.012 * k * 0.5, -0.05 - k * 0.04] as V3), 0.006, 0.004, coat, 5)),
        ...pair((e) => ball([e * 0.0, -0.075, -0.5], 0.016, [0.8, 0.6, 2.4], coat, undefined, 8)),
        ...eyes(0.036, 0.004, -0.02, 0.015),
      ]);
    }
  }
}
const silverOf = (y: number, z: number, s: number) => mix(c("#e4eced"), c("#33566a"), step(0.05, 0.5, s)).multiplyScalar(0.9 + 0.2 * valueNoise(z * 60, y * 60));

const animals = new Map<string, BufferGeometry>();
/** Models are worked out once and kept for the next dive. */
export function animalGeo(id: DiveId, lite = false): BufferGeometry {
  const key = lite ? `${id}-lite` : id;
  let g = animals.get(key);
  if (!g) {
    pared = lite;
    animals.set(key, (g = animal(id)));
    pared = false;
  }
  return g;
}

// ── plants and coral ─────────────────────────────────────────────────────
/** Greys that an instance colour tints, dark at the foot where the light does not reach. */
const shade = (lo: number, hi: number, top: number): Paint => (x, y) => {
  const v = lo + (hi - lo) * step(0, top, y);
  return new Color(v, v, v);
};

/** One giant kelp about 12 high: a stalk with a blade and a float every little way. */
export function kelpGeo(lite = false): BufferGeometry {
  const rnd = seeded(77);
  const H = 12;
  const stem = (y: number): V3 => [Math.sin(y * 0.5) * 0.22, y, Math.cos(y * 0.42) * 0.22];
  const parts = [limb(Array.from({ length: lite ? 8 : 15 }, (_, i) => stem((i / (lite ? 7 : 14)) * H)), 0.055, 0.025, (x, y) => mix(c("#4c4a1a"), c("#8b8a30"), y / H), lite ? 3 : 5)];
  for (let i = 0; i < 40; i++) {
    const y = 0.7 + (i / 40) * (H - 0.5);
    const a = i * 2.4 + rnd() * 0.5;
    const [x, , z] = stem(y);
    const len = 1.25 + rnd() * 0.8;
    const wide = 0.1 + rnd() * 0.05;
    const tone = mix(c("#5a5a14"), c("#b08a28"), 0.2 + rnd() * 0.6);
    // a ruffled strap that droops
    const cuts = lite ? 3 : 8;
    const rows = Array.from({ length: cuts + 1 }, (_, k) => {
      const u = k / cuts;
      const out = 0.05 + len * u * 0.86;
      const w = wide * Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.12)) + 0.008;
      const yy = y + 0.34 * Math.sin(u * 2.5) * len * 0.5 - u * u * 0.35;
      return [-1, 1].map((e) => [x + Math.cos(a) * out - Math.sin(a) * w * e, yy + Math.sin(k * 2.2 + e) * 0.03, z + Math.sin(a) * out + Math.cos(a) * w * e] as V3);
    });
    parts.push(ribbon(rows, (px, py) => tone.clone().multiplyScalar(0.55 + 0.6 * (py / H))));
    if (!lite) parts.push(ball([x + Math.cos(a) * 0.09, y + 0.05, z + Math.sin(a) * 0.09], 0.035, [1, 1.7, 1], "#a08a30", undefined, 5));
  }
  return join(parts);
}

/** A flat strip through pairs of points. */
function ribbon(rows: V3[][], paint: (x: number, y: number, z: number) => Color): BufferGeometry {
  const pos = rows.flat(2);
  const col = rows.flat().flatMap((p) => paint(...p).toArray());
  const idx: number[] = [];
  for (let k = 0; k + 1 < rows.length; k++) idx.push(k * 2, k * 2 + 1, k * 2 + 2, k * 2 + 1, k * 2 + 3, k * 2 + 2);
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** A tuft of sea grass, tinted per plant. */
export function grassGeo(lite = false): BufferGeometry {
  const rnd = seeded(5);
  return join(Array.from({ length: 16 }, () => {
    const a = rnd() * 6.283;
    const [x, z] = [Math.cos(a) * rnd() * 0.5, Math.sin(a) * rnd() * 0.5];
    const [h, lean, b] = [0.8 + rnd() * 1.1, 0.15 + rnd() * 0.45, rnd() * 6.283];
    return ribbon(Array.from({ length: lite ? 3 : 5 }, (_, k) => {
      const u = k / (lite ? 2 : 4);
      const w = 0.045 * (1 - u * u * 0.85);
      const out = lean * u * u;
      return [-1, 1].map((e) => [x + Math.cos(a) * out + Math.cos(b) * w * e, h * u, z + Math.sin(a) * out + Math.sin(b) * w * e] as V3);
    }), (px, y) => new Color(1, 1, 1).multiplyScalar(0.4 + 0.65 * Math.min(1, y / 1.3)));
  }));
}

/** Bushy red or brown weed. */
export function weedGeo(lite = false): BufferGeometry {
  const rnd = seeded(15);
  const out: BufferGeometry[] = [];
  const grow = (p: Vector3, d: Vector3, len: number, deep: number) => {
    const q = p.clone().addScaledVector(d, len);
    const s = new Vector3(d.z, 0, -d.x).normalize().multiplyScalar(0.035 + deep * 0.012);
    const shadeAt = (x: number, y: number) => new Color(1, 1, 1).multiplyScalar(0.45 + 0.6 * Math.min(1, y / 1.3));
    out.push(ribbon([[p.clone().add(s).toArray(), p.clone().sub(s).toArray()], [q.clone().addScaledVector(s, 0.8).toArray(), q.clone().addScaledVector(s, -0.8).toArray()]], shadeAt));
    if (deep) for (let i = 0; i < 3; i++) grow(q, d.clone().add(new Vector3(rnd() - 0.5, rnd() * 0.3, rnd() - 0.5).multiplyScalar(1.5)).normalize(), len * 0.8, deep - 1);
  };
  for (let i = 0; i < 4; i++) grow(new Vector3(0, 0, 0), new Vector3(rnd() - 0.5, 1, rnd() - 0.5).normalize(), lite ? 0.55 : 0.42, lite ? 2 : 3);
  return join(out);
}

export type CoralKind = "staghorn" | "brain" | "table" | "tube" | "fan" | "pillar" | "cabbage" | "anemone";
/** Coral in greys, about one unit across, tinted per colony. The lite ones stand further off, with a fraction of the triangles. */
export const CORALS: Record<CoralKind, (lite?: boolean) => BufferGeometry> = {
  staghorn: (lite) => {
    const rnd = seeded(21);
    const out: BufferGeometry[] = [];
    const grow = (p: Vector3, d: Vector3, r: number, len: number, deep: number) => {
      const q = p.clone().addScaledVector(d, len);
      const last = !deep;
      out.push(limb([p.toArray(), q.toArray(), ...(last ? [q.clone().addScaledVector(d, r * 0.7).toArray() as V3] : [])], r, last ? r * 0.4 : r * 0.78, (x, y) => (last ? new Color(1.0, 1.0, 1.0) : new Color(1, 1, 1).multiplyScalar(0.42 + 0.45 * step(0, 1, y))), lite ? 3 : 6));
      if (deep) for (let i = 0; i < 3; i++) grow(q, d.clone().add(new Vector3(rnd() - 0.5, rnd() * 0.45, rnd() - 0.5).multiplyScalar(1.5)).normalize(), r * 0.72, len * 0.8, deep - 1);
    };
    for (let i = 0; i < 3; i++) grow(new Vector3((rnd() - 0.5) * 0.3, -0.1, (rnd() - 0.5) * 0.3), new Vector3((i - 1) * 0.7, 1, rnd() - 0.5).normalize(), lite ? 0.085 : 0.075, lite ? 0.44 : 0.36, lite ? 2 : 3);
    return join(out);
  },
  brain: (lite) =>
    ball([0, 0.12, 0], 0.72, [1.1, 0.78, 1.1], (x, y, z) => {
      const v = 0.5 + 0.5 * step(-0.3, 0.4, Math.sin(valueNoise(x * 5 + 7, z * 5 + y * 4 + 9) * 30));
      return new Color(v, v, v).multiplyScalar(0.55 + 0.5 * step(-0.2, 0.6, y));
    }, (x, y, z) => 1 - 0.03 * step(0.4, -0.3, Math.sin(valueNoise(x * 5 + 7, z * 5 + y * 4 + 9) * 30)), lite ? 12 : 34),
  table: (lite) =>
    join([
      limb([[0, -0.1, 0], [0, 0.3, 0], [0, 0.62, 0]], 0.13, 0.26, shade(0.3, 0.5, 0.6)),
      ...[0, 1].map((l) =>
        ball([l * 0.3, 0.68 - l * 0.26, l * 0.22], 0.95 - l * 0.3, [1, 0.07, 1], (x, y, z) => new Color(1, 1, 1).multiplyScalar((y < 0 ? 0.4 : 0.6) + 0.42 * step(0.7, 1, Math.hypot(x, z)) + 0.12 * Math.sin(x * 40) * Math.sin(z * 40)), (x, y, z) => 0.86 + 0.09 * Math.sin(Math.atan2(z, x) * 7 + l) + 0.05 * Math.sin(Math.atan2(z, x) * 19), lite ? 12 : 28),
      ),
    ]),
  tube: (lite) => {
    const rnd = seeded(8);
    return join(Array.from({ length: 9 }, (_, i) => {
      const [x, z, h, lean] = [(rnd() - 0.5) * 0.75, (rnd() - 0.5) * 0.75, 0.5 + rnd() * 0.85, (rnd() - 0.5) * 0.3];
      const r = 0.085 + rnd() * 0.045;
      return limb([[x, -0.1, z], [x + lean * 0.5, h * 0.55, z], [x + lean, h, z + i * 0.004], [x + lean, h - 0.03, z], [x + lean * 0.6, h * 0.6, z]], r, r * 0.9, (px, y) => new Color(1, 1, 1).multiplyScalar(0.4 + 0.6 * step(0, h, y)), lite ? 4 : 10);
    }));
  },
  fan: (lite) => {
    // a lace fan standing across the current
    const rnd = seeded(63);
    const out: BufferGeometry[] = [limb([[0, -0.1, 0], [0, 0.3, 0]], 0.05, 0.035, shade(0.4, 0.6, 0.4), 6)];
    const grow = (x: number, y: number, a: number, len: number, deep: number) => {
      const [x2, y2] = [x + Math.sin(a) * len, y + Math.cos(a) * len];
      out.push(limb([[x, y, 0], [x2, y2, Math.sin(x2 * 3) * 0.05]], 0.008 + deep * 0.004, 0.006 + deep * 0.0035, shade(0.55, 1.05, 1.4), lite ? 3 : 4));
      if (deep) for (const s of [-1, 1]) grow(x2, y2, a + s * (0.24 + rnd() * 0.22), len * 0.86, deep - 1);
    };
    for (const a of [-0.75, -0.25, 0.25, 0.75]) grow(0, 0.28, a, lite ? 0.36 : 0.3, lite ? 3 : 4);
    return join(out);
  },
  pillar: (lite) => {
    // knobbly fingers with round tops, thickest in the middle of the clump
    const rnd = seeded(41);
    return join(Array.from({ length: 9 }, (_, i) => {
      const [a, d] = [i * 2.4, i ? 0.2 + rnd() * 0.32 : 0];
      const [h, r] = [(1.35 - d * 1.3) * (0.75 + rnd() * 0.4), 0.13 + rnd() * 0.05];
      const [x, z] = [Math.cos(a) * d, Math.sin(a) * d];
      const steps = lite ? 5 : 11;
      const pts = Array.from({ length: steps }, (_, k) => k / (steps - 1));
      const n = lite ? 6 : 11;
      return skin(pts.map((u) => {
        const y = -0.1 + h * (1 - (1 - u) ** 1.25);
        const round = u > 0.7 ? Math.sqrt(Math.max(0.0005, 1 - ((u - 0.7) / 0.3) ** 2)) : 1;
        return Array.from({ length: n }, (_, j) => {
          const b = (-j / n) * Math.PI * 2;
          const rr = r * round * (0.78 + 0.5 * valueNoise(j * 0.9 + i * 7 + 3, y * 7 + i));
          return [x * (1 + u * 0.35) + Math.cos(b) * rr, y, z * (1 + u * 0.35) + Math.sin(b) * rr] as V3;
        });
      }), (px, y, pz) => new Color(1, 1, 1).multiplyScalar(0.42 + 0.42 * step(0, 1.1, y) + 0.3 * valueNoise(px * 22 + 40, pz * 22 + y * 17 + 40)));
    }));
  },
  cabbage: () => {
    // leaves folded round each other
    const out: BufferGeometry[] = [];
    for (let i = 0; i < 9; i++) {
      const a0 = i * 2.4;
      const r = 0.16 + i * 0.062;
      const rows = Array.from({ length: 9 }, (_, k) => {
        const u = k / 8 - 0.5;
        const a = a0 + u * 2.1;
        const top = (0.62 - i * 0.02) * (1 - 1.7 * u * u);
        const flare = 1 + 0.65 * (1 - u * u * 2);
        return [[Math.cos(a) * r * 0.6, 0, Math.sin(a) * r * 0.6], [Math.cos(a) * r * flare + Math.sin(k * 2.5) * 0.03, Math.max(0.05, top), Math.sin(a) * r * flare + Math.cos(k * 2.5) * 0.03]] as V3[];
      });
      out.push(ribbon(rows, (x, y) => new Color(1, 1, 1).multiplyScalar(0.38 + 0.75 * step(0, 0.6, y))));
    }
    return join(out);
  },
  anemone: (lite) => {
    const rnd = seeded(12);
    return join([
      ball([0, 0.05, 0], 0.42, [1, 0.55, 1], shade(0.35, 0.55, 0.3), undefined, lite ? 8 : 16),
      ...Array.from({ length: lite ? 34 : 70 }, (_, i) => {
        const [a, r] = [i * 2.4, Math.sqrt((i + 0.5) / (lite ? 34 : 70)) * 0.42];
        const [x, z, l] = [Math.cos(a) * r, Math.sin(a) * r, 0.36 + rnd() * 0.14];
        return limb([[x, 0.16, z], [x * 1.5, 0.16 + l * 0.6, z * 1.5], [x * 1.75, 0.16 + l, z * 1.75]], 0.03, 0.026, (px, y) => new Color(1, 1, 1).multiplyScalar(0.55 + 0.6 * step(0.2, 0.6, y)), lite ? 3 : 5);
      }),
    ]);
  },
};

export function boulderGeo(lite = false): BufferGeometry {
  return ball([0, 0.15, 0], 1, [1.2, 0.75, 1], (x, y, z) => mix(c("#4a4a42"), c("#8e8a72"), valueNoise(x * 4 + 3, z * 4 + y * 4 + 3)).multiplyScalar(0.7 + 0.4 * step(-0.3, 0.6, y)), (x, y, z) => 0.72 + 0.5 * valueNoise(x * 2.3 + 11, z * 2.3 + y * 2 + 11), lite ? 9 : 18);
}

/** Chimneys of a hot spring in the trench, with tube worms round the foot. */
export function ventGeo(): BufferGeometry {
  const rnd = seeded(90);
  const rock: Paint = (x, y, z) => mix(c("#1d1a19"), c("#6b5038"), valueNoise(x * 3 + y * 2, z * 3 + y * 3));
  const parts = [[0, 0, 4.2], [1.3, 0.5, 2.9], [-1, 0.9, 2.2]].map(([x, z, h]) =>
    limb(Array.from({ length: 9 }, (_, i) => [x + Math.sin(i * 1.7) * 0.14, -0.4 + (i / 8) * h, z + Math.cos(i * 1.3) * 0.14] as V3), 0.7, 0.24, rock, 11),
  );
  for (let i = 0; i < 60; i++) {
    const a = rnd() * 6.283;
    const r = 1.3 + rnd() * 1.5;
    const [x, z, h] = [Math.cos(a) * r, Math.sin(a) * r, 0.7 + rnd() * 1.1];
    parts.push(limb([[x, -0.3, z], [x + (rnd() - 0.5) * 0.3, h, z + (rnd() - 0.5) * 0.3]], 0.055, 0.06, "#d8d2c2", 6));
    parts.push(ball([x, h + 0.12, z], 0.1, [0.8, 2.1, 0.8], "#c22a20", undefined, 7));
  }
  return join(parts);
}

/** The old ship on its keel, its side torn open and weed all over it. Bow along +z, floor at y = 0. */
export function wreckGeo(): BufferGeometry {
  const { half: L, beam: B } = WRECK;
  const wood: Paint = (x, y, z) => {
    const plank = 0.75 + 0.25 * step(0.05, 0.2, Math.abs(((y * 2.4) % 1) - 0.5) * 2);
    const n = valueNoise(z * 0.9 + 7, y * 1.4 + x + 7);
    return mix(mix(c("#4a3826"), c("#77603f"), valueNoise(z * 4, y * 9)).multiplyScalar(plank), c("#5d7350"), step(0.5, 0.75, n) * 0.75);
  };
  // half ring of the hull at each station; the stern is square and the bow sharp
  const wide = (u: number) => B * (u < 0 ? 0.82 + 0.18 * step(-1, -0.5, u) : Math.sqrt(Math.max(0, 1 - u ** 2.6)));
  const high = (u: number) => 3.5 + 1.2 * u * u + (u < -0.55 ? 1.2 : 0);
  const N = 18;
  const shell = (from: number, to: number, side: number, low: number, up: number) => {
    const rows: V3[][] = [];
    for (let i = 0; i <= 16; i++) {
      const u = from + ((to - from) * i) / 16;
      const ring: V3[] = [];
      for (const inner of [0, 1])
        for (let j = 0; j <= N; j++) {
          const v = low + (up - low) * ((inner ? N - j : j) / N);
          const w = wide(u) * Math.min(1, Math.sin(Math.min(1, v * 1.25) * Math.PI * 0.5) ** 0.7) - inner * 0.16;
          const torn = up < 1 ? 0.28 * valueNoise(u * 9 + 3, side * 5) : 0;
          ring.push([side * Math.max(0.02, w), (v - torn * step(0.6, 1, v / up)) * high(u) + inner * 0.05, u * L]);
        }
      rows.push(ring);
    }
    return skin(rows, wood);
  };
  const beamAt = (a: V3, b: V3, r: number, tone: Paint = wood) => limb([a, b], r, r * 0.85, tone, 7);
  const parts = [
    shell(-1, 0.97, 1, 0, 1),
    // the far side is whole, the near one is broken amidships so you can see in
    shell(-1, -0.28, -1, 0, 1),
    shell(-0.28, 0.3, -1, 0, 0.42),
    shell(0.3, 0.97, -1, 0, 1),
    // keel and ribs
    beamAt([0, 0.05, -L], [0, 0.05, L * 0.98], 0.2),
    ...Array.from({ length: 13 }, (_, i) => -0.82 + i * 0.13).flatMap((u) =>
      [-1, 1].map((e) => limb(Array.from({ length: 7 }, (_, k) => {
        const v = 0.05 + (k / 6) * (e < 0 && u > -0.28 && u < 0.3 ? 0.8 + 0.25 * valueNoise(u * 30, 2) : 0.98);
        return [e * Math.max(0.05, wide(u) * Math.sin(Math.min(1, v * 1.25) * Math.PI * 0.5) ** 0.7 - 0.26), v * high(u), u * L] as V3;
      }), 0.13, 0.09, wood, 6)),
    ),
    // stern deck, half of the main deck
    ...Array.from({ length: 9 }, (_, i) => beamAt([-2.6 + i * 0.65, 4.55, -L * 0.98], [-2.6 + i * 0.65, 4.4, -L * 0.6], 0.2)),
    ...Array.from({ length: 8 }, (_, i) => beamAt([-0.6, 3.35, L * (0.3 + i * 0.065)], [wide(0.3 + i * 0.065) - 0.2, 3.4, L * (0.3 + i * 0.065)], 0.17)),
    // masts: one broken short, one fallen across the side
    limb([[0, 0.2, -2.5], [0.2, 4, -2.8], [0.5, 8.4, -3.3]], 0.27, 0.17, wood, 9),
    beamAt([-2.3, 6.6, -3.2], [2.9, 7.2, -3.1], 0.11),
    limb([[0.6, 3.4, 4.5], [-4, 2.5, 5.4], [-9.5, 0.4, 6.6]], 0.24, 0.13, wood, 8),
    beamAt([0, 4.6, L * 0.93], [0, 6.7, L * 1.3], 0.13),
  ];
  // the anchor and a spilled chest
  const kit = new Kit();
  kit.add(new CylinderGeometry(0.1, 0.1, 2.2, 8).rotateZ(0.5), "#3b4144", -4.6, 1.0, 8.4);
  kit.add(new TorusGeometry(0.85, 0.11, 7, 18, Math.PI).rotateZ(Math.PI + 0.5), "#3b4144", -4.1, 0.6, 8.4);
  kit.add(new TorusGeometry(0.24, 0.06, 6, 14).rotateZ(0.5), "#3b4144", -5.15, 2.1, 8.4);
  kit.box(1.3, 0.6, 0.85, "#5a3b1f", -5.2, 0.3, 0.6);
  kit.box(1.34, 0.12, 0.89, "#8c7434", -5.2, 0.45, 0.6);
  kit.add(new CylinderGeometry(0.43, 0.43, 1.3, 12, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(-0.7), "#5a3b1f", -5.2, 0.85, 0.15);
  const rnd = seeded(4);
  for (let i = 0; i < 46; i++) kit.add(new CylinderGeometry(0.09, 0.09, 0.03, 8).rotateX(rnd() * 2).rotateZ(rnd()), "#e6b52e", -5.2 + (rnd() - 0.5) * (i < 24 ? 1 : 2.6), i < 24 ? 0.62 + rnd() * 0.12 : 0.06, 0.6 + (rnd() - 0.5) * (i < 24 ? 0.6 : 2.4));
  const extra = kit.bake();
  for (const name of Object.keys(extra.attributes)) if (!["position", "normal", "color"].includes(name)) extra.deleteAttribute(name);
  if (!extra.index) extra.setIndex(Array.from({ length: extra.getAttribute("position").count }, (_, i) => i));
  parts.push(extra);
  for (const p of parts) {
    const n = p.getAttribute("position").count;
    if (p.getAttribute("color").itemSize !== 3 || !p.getAttribute("normal")) throw new Error(`wreck part ${n}`);
  }
  return join(parts);
}

// ── the submarine ────────────────────────────────────────────────────────
/** Radius of the clear cabin round the origin. */
export const CABIN_R = 1.5;
/** Solid parts: floats, frame, lamps, seat and hatch, in front of +z. `tone` is your own colour. */
export function subGeo(tone: string): BufferGeometry {
  const k = new Kit();
  const [yellow, dark, white, steel] = ["#f2b71c", "#23292e", "#ece9e0", "#8b959b"];
  const rod = (a: V3, b: V3, r: number, color: string) => {
    const d = new Vector3(...b).sub(new Vector3(...a));
    const g = new CylinderGeometry(r, r, d.length(), 10).applyQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), d.clone().normalize()));
    k.add(g, color, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  };
  // the ring that holds the two halves of the cabin, and the hatch
  k.add(new TorusGeometry(CABIN_R + 0.03, 0.1, 10, 56), white, 0, 0, -0.35);
  k.add(new CylinderGeometry(0.52, 0.62, 0.22, 28), white, 0, 1.45, -0.2);
  k.add(new TorusGeometry(0.42, 0.045, 8, 28).rotateX(Math.PI / 2), dark, 0, 1.58, -0.2);
  for (const e of [-1, 1]) {
    // long floats with a band in your colour
    const x = e * 1.72;
    k.add(new CylinderGeometry(0.44, 0.44, 2.7, 26).rotateX(Math.PI / 2), yellow, x, -0.85, -0.45);
    k.add(new SphereGeometry(0.44, 26, 14).scale(1, 1, 1.35), yellow, x, -0.85, 0.9);
    k.add(new SphereGeometry(0.44, 26, 14).scale(1, 1, 1.35), yellow, x, -0.85, -1.8);
    k.add(new CylinderGeometry(0.455, 0.455, 0.42, 26).rotateX(Math.PI / 2), tone, x, -0.85, -0.2);
    for (const z of [-0.45, 0.05]) k.add(new CylinderGeometry(0.452, 0.452, 0.05, 26).rotateX(Math.PI / 2), white, x, -0.85, z);
    rod([e * 1.05, -1.0, -0.9], [x, -0.85, -0.9], 0.09, dark);
    rod([e * 1.05, -1.0, 0.35], [x, -0.85, 0.35], 0.09, dark);
    // skids
    rod([e * 1.35, -1.72, -1.5], [e * 1.35, -1.72, 1.1], 0.07, dark);
    for (const z of [-1.1, 0.7]) rod([e * 1.35, -1.72, z], [e * 1.62, -1.2, z], 0.055, dark);
    // lamps on brackets
    rod([e * 1.2, 0.9, -0.3], [e * 1.38, 1.12, 0.35], 0.05, dark);
    k.add(new CylinderGeometry(0.2, 0.14, 0.32, 18).rotateX(Math.PI / 2), dark, e * 1.38, 1.12, 0.5);
    // ducted propellers
    k.add(new TorusGeometry(0.4, 0.075, 10, 26), dark, e * 0.95, 0.35, -1.85);
    rod([e * 0.95, 0.35 - 0.4, -1.85], [e * 0.75, -0.3, -1.3], 0.08, steel);
    // seat posts and grab rails
    rod([e * 0.55, 1.46, 0.1], [e * 0.55, 1.62, -0.6], 0.035, steel);
  }
  // machine room behind the seat
  k.add(new SphereGeometry(1, 32, 20).scale(1.05, 0.72, 0.62), white, 0, -0.5, -1.25);
  k.add(new CylinderGeometry(1.055, 1.055, 0.16, 32).scale(1, 1, 0.61), tone, 0, -0.5, -1.25);
  k.add(new CylinderGeometry(0.02, 0.025, 0.8, 6), steel, 0.42, 1.95, -0.45);
  // floor, seat and console
  k.add(new CylinderGeometry(1.12, 0.95, 0.1, 30), "#3a4248", 0, -0.98, 0.02);
  k.box(0.78, 0.16, 0.62, "#30363b", 0, -0.72, -0.12);
  k.box(0.72, 0.75, 0.12, "#30363b", 0, -0.3, -0.46, -0.12);
  k.box(0.7, 0.34, 0.1, "#2d353b", 0, -0.55, 0.92, -0.5);
  k.box(0.5, 0.16, 0.03, "#58c7d8", 0, -0.5, 0.86, -0.5);
  // an arm to pick things up
  rod([0.75, -1.25, 0.8], [0.95, -1.4, 1.55], 0.055, steel);
  rod([0.95, -1.4, 1.55], [0.6, -1.25, 2.0], 0.045, steel);
  return k.bake();
}

export function propGeo(): BufferGeometry {
  return join([
    ball([0, 0, 0], 0.09, [1, 1, 1.4], "#8b959b", undefined, 10),
    ...Array.from({ length: 4 }, (_, i) => {
      const a = (i / 4) * Math.PI * 2;
      return fin([0, 0, 0], [Math.cos(a), Math.sin(a), 0], 0.34, 0.16, 0.12, 0.03, 0.018, "#d8b04a", [4, 6]);
    }),
  ]);
}
