import { BufferGeometry, CircleGeometry, ConeGeometry, CylinderGeometry, DodecahedronGeometry, TorusGeometry } from "three";
import { PEN_RADIUS, type AnimalKind } from "@/lib/animals";
import { ball, both, eyes, rod, spike, type V3 } from "./animalKit";
import { bake, type Part } from "./bake";

/**
 * The zoo animals and what grows and lies in their pens: a few baked meshes each. Animals face +z.
 * In a pen, +z is the side where you stand, so tall things belong at the back (-z).
 */
export type ZooModel = {
  body: BufferGeometry;
  head: { geo: BufferGeometry; at: V3 };
  tail?: { geo: BufferGeometry; at: V3 };
  /** One leg hanging from the hip at its origin. It is drawn at each of `hips`, front pair first. */
  leg?: { geo: BufferGeometry; hips: V3[] };
  /** Trunk or lower jaw, part of the head: it turns to `open` radians when the animal calls. */
  mouth?: { geo: BufferGeometry; at: V3; open: number };
  scale: number;
  /** From the middle of the animal to its nose. */
  nose: number;
  /** Height of the name and the speech bubble. */
  top: number;
};

const rad = (deg: number) => (deg * Math.PI) / 180;
/** Rings of another colour round an egg-shaped body (stripes), at places along its length from -1 to 1. */
const bands = (color: string, [w, h, l]: V3, [x, y, z]: V3, at: number[], width = 0.07): Part[] =>
  at.map((u) => {
    const k = Math.sqrt(1 - u * u) * 1.025;
    return { geo: new CylinderGeometry(0.5, 0.5, 1, 18, 1).rotateX(Math.PI / 2).scale(w * k, h * k, width), color, at: [x, y, z + (u * l) / 2] };
  });
/** Flat patches lying on an egg-shaped body. Each is [degrees round from the top, place along the length, size]. */
const patches = (color: string, [w, h, l]: V3, [x, y, z]: V3, list: [number, number, number][]): Part[] =>
  list.map(([deg, u, r]) => {
    const k = Math.sqrt(1 - u * u) * 0.5;
    const a = rad(deg);
    return ball(color, [r, r * 0.3, r], [x + Math.sin(a) * w * k, y + Math.cos(a) * h * k, z + (u * l) / 2], [Math.asin(u) * 0.7, 0, -a], 8);
  });
const leg = (color: string, foot: string, h: number, r: number, knee?: string): BufferGeometry =>
  bake([
    rod(color, r * 1.15, r * 0.8, h, [0, -h / 2, 0]),
    ball(color, [r * 2.7, r * 3, r * 2.8], [0, 0, 0], undefined, 10),
    ...(knee ? [ball(knee, [r * 1.9, r * 1.6, r * 1.9], [0, -h * 0.5, 0], undefined, 8)] : []),
    ball(foot, [r * 2.3, r * 1.5, r * 2.9], [0, -h + r * 0.6, r * 0.4], undefined, 10),
  ]);
const four = (x: number, y: number, z: number): V3[] => [[x, y, z], [-x, y, z], [x, y, -z], [-x, y, -z]];

const NOSE = "#2a2023";
const nose = (y: number, z: number, w = 0.14): Part => ball(NOSE, [w, w * 0.7, w * 0.6], [0, y, z], undefined, 8);
const roundEars = (color: string, inner: string, x: number, y: number, z: number, r: number): Part[] =>
  both((s) => [ball(color, [r, r, r * 0.45], [s * x, y, z], undefined, 10), ball(inner, [r * 0.6, r * 0.6, r * 0.3], [s * x, y, z + r * 0.13], undefined, 8)]);

function bigCat(base: string, belly: string, stripes: string | null, mane: string | null): ZooModel {
  const size: V3 = [0.76, 0.72, 1.6];
  const mid: V3 = [0, 0.98, 0];
  return {
    body: bake([
      ball(base, size, mid),
      ball(base, [0.8, 0.82, 0.8], [0, 1.02, 0.42]),
      ball(base, [0.74, 0.74, 0.7], [0, 0.98, -0.45]),
      ball(belly, [0.56, 0.4, 1.3], [0, 0.76, 0.05]),
      ...(stripes ? both((s) => [-0.62, -0.42, -0.22, -0.02, 0.18, 0.4, 0.6].map((z, i) => ball(stripes, [0.05, 0.44 - (i % 2) * 0.1, 0.085], [s * 0.345, 1.1, z], [0, 0, s * 0.42], 8))) : []),
      ...(stripes ? [-0.6, -0.36, -0.1, 0.16, 0.42].map((z) => ball(stripes, [0.4, 0.05, 0.08], [0, 1.36, z], undefined, 8)) : []),
    ]),
    head: {
      geo: bake([
        ...(mane
          ? [
              ball(mane, [1.12, 1.12, 0.62], [0, 0, -0.1]),
              ball(mane, [0.8, 0.9, 0.9], [0, -0.28, -0.28]),
              ...Array.from({ length: 13 }, (_, i) => {
                const a = (i / 13) * Math.PI * 2;
                return ball(i % 2 ? mane : "#a25a24", [0.4, 0.4, 0.42], [Math.sin(a) * 0.47, Math.cos(a) * 0.47, 0.02], undefined, 8);
              }),
            ]
          : [ball(base, [0.5, 0.6, 0.6], [0, -0.16, -0.24])]),
        ball(base, [0.72, 0.66, 0.62], [0, 0.02, 0.2]),
        ball(belly, [0.4, 0.27, 0.32], [0, -0.13, 0.47]),
        ball(belly, [0.26, 0.16, 0.22], [0, -0.26, 0.4]),
        ball(base, [0.2, 0.24, 0.34], [0, 0.02, 0.42]),
        nose(-0.03, 0.62, 0.16),
        ...eyes(0.17, 0.12, 0.44, 0.1),
        ...roundEars(base, mane ? "#6d3a1a" : "#fff3e2", 0.29, 0.36, 0.12, 0.25),
        ...(stripes
          ? [
              ...both((s) => [
                ball("#fff3e2", [0.13, 0.08, 0.05], [s * 0.18, 0.22, 0.44], undefined, 8),
                ...[0.1, -0.02, -0.14].map((y) => ball(stripes, [0.16, 0.04, 0.05], [s * 0.32, y, 0.32], [0, s * 0.9, s * 0.25], 8)),
              ]),
              ...[0.3, 0.24].map((y, i) => ball(stripes, [0.2 - i * 0.06, 0.035, 0.05], [0, y, 0.38 + i * 0.05], undefined, 8)),
            ]
          : []),
      ]),
      at: [0, 1.42, 0.86],
    },
    tail: {
      geo: bake([
        rod(base, 0.045, 0.06, 0.62, [0, -0.2, -0.2], [0.75, 0, 0]),
        rod(base, 0.045, 0.045, 0.4, [0, -0.5, -0.5], [1.1, 0, 0]),
        ball(mane ?? stripes ?? base, [0.16, 0.16, 0.3], [0, -0.58, -0.72], [0.3, 0, 0], 8),
        ...(stripes ? [-0.1, -0.24, -0.38].map((y) => ball(stripes, [0.13, 0.06, 0.13], [0, y, y * 1.05], [0.75, 0, 0], 8)) : []),
      ]),
      at: [0, 1.14, -0.76],
    },
    leg: { geo: leg(base, belly, 0.76, 0.115), hips: four(0.25, 0.76, 0.5) },
    scale: 1.08,
    nose: 1.5,
    top: 2.5,
  };
}

function penguin(back: string, face: string, spot: string, small = false): ZooModel {
  return {
    body: bake([
      ball(back, [0.68, 1.06, 0.62], [0, 0.6, 0]),
      ball("#fbfaf4", [0.54, 0.9, 0.5], [0, 0.56, 0.1]),
      ...both((s) => [ball("#ef8f2f", [0.2, 0.08, 0.32], [s * 0.15, 0.05, 0.14], undefined, 8), ball(back, [0.1, 0.62, 0.28], [s * 0.36, 0.64, 0], [0.1, 0, s * 0.28], 10)]),
    ]),
    head: {
      geo: bake([
        ball(back, [0.46, 0.46, 0.46], [0, 0.1, 0]),
        ...(small ? [ball("#fbfaf4", [0.4, 0.34, 0.3], [0, 0.09, 0.1])] : both((s) => [ball(spot, [0.1, 0.2, 0.22], [s * 0.19, 0.04, 0.02], undefined, 8)])),
        ball(face, [0.09, 0.08, 0.3], [0, 0.08, 0.31], [0.12, 0, 0], 8),
        ...eyes(0.12, 0.17, 0.18, 0.075),
      ]),
      at: [0, 1.13, 0.03],
    },
    tail: { geo: bake([spike(back, 0.1, 0.24, [0, 0, -0.06], [-2, 0, 0])]), at: [0, 0.16, -0.26] },
    scale: 1,
    nose: 0.45,
    top: 1.7,
  };
}

function flamingo(pink: string, deep: string, legs: string): ZooModel {
  // the neck is an S of small rods
  const neck: V3[] = [[0, -0.16, -0.16], [0, 0.06, 0.06], [0, 0.32, 0.1], [0, 0.56, 0], [0, 0.78, 0.02], [0, 0.92, 0.14]];
  return {
    body: bake([
      ball(pink, [0.52, 0.5, 0.86], [0, 1.42, 0]),
      ...both((s) => [ball(deep, [0.14, 0.36, 0.72], [s * 0.23, 1.45, -0.1], [0.15, 0, 0])]),
      spike(deep, 0.2, 0.42, [0, 1.42, -0.5], [-1.75, 0, 0]),
    ]),
    head: {
      geo: bake([
        ...neck.slice(1).map((p, i) => {
          const q = neck[i];
          const [dy, dz] = [p[1] - q[1], p[2] - q[2]];
          return rod(pink, 0.062, 0.07, Math.hypot(dy, dz) + 0.05, [0, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], [Math.atan2(dz, dy), 0, 0]);
        }),
        ...neck.map((p) => ball(pink, [0.14, 0.14, 0.14], p, undefined, 8)),
        ball(pink, [0.23, 0.22, 0.3], [0, 0.95, 0.2]),
        ball("#f7e6dc", [0.12, 0.11, 0.18], [0, 0.9, 0.37], [0.5, 0, 0], 8),
        ball("#2a2023", [0.1, 0.09, 0.17], [0, 0.81, 0.44], [1.1, 0, 0], 8),
        ...eyes(0.095, 0.99, 0.24, 0.05),
      ]),
      at: [0, 1.62, 0.42],
    },
    leg: { geo: bake([rod(legs, 0.032, 0.026, 1.26, [0, -0.63, 0]), ball(legs, [0.09, 0.09, 0.09], [0, -0.62, 0], undefined, 8), ball(legs, [0.18, 0.04, 0.24], [0, -1.24, 0.06], undefined, 8)]), hips: [[0.1, 1.26, 0], [-0.1, 1.26, 0]] },
    scale: 1,
    nose: 0.95,
    top: 2.9,
  };
}

function seal(fur: string, belly: string, spot: string | null): ZooModel {
  const size: V3 = [0.78, 0.62, 1.7];
  return {
    body: bake([
      ball(fur, size, [0, 0.36, -0.1]),
      ball(fur, [0.62, 0.7, 0.8], [0, 0.48, 0.42], [-0.5, 0, 0]),
      ball(belly, [0.6, 0.4, 1.3], [0, 0.24, 0]),
      ...(spot ? patches(spot, size, [0, 0.36, -0.1], [[-20, 0.1, 0.14], [30, -0.2, 0.12], [-45, -0.35, 0.13], [55, 0.2, 0.1], [5, -0.55, 0.12], [-60, 0.05, 0.1], [40, -0.6, 0.09]]) : []),
      ...both((s) => [ball(fur, [0.5, 0.08, 0.26], [s * 0.46, 0.12, 0.34], [0, s * 0.5, -s * 0.16], 10)]),
    ]),
    head: {
      geo: bake([
        ball(fur, [0.56, 0.52, 0.56], [0, 0.06, 0.04]),
        ball(belly, [0.34, 0.24, 0.26], [0, -0.05, 0.26]),
        nose(0.04, 0.39, 0.12),
        ...eyes(0.16, 0.13, 0.24, 0.12),
        ...both((s) => [-0.12, 0.02, 0.16].map((a) => rod("#f4efe6", 0.006, 0.006, 0.26, [s * 0.24, -0.05 + a * 0.3, 0.32], [0, 0, Math.PI / 2 + s * a]))),
      ]),
      at: [0, 0.86, 0.72],
    },
    tail: { geo: bake(both((s) => [ball(fur, [0.24, 0.07, 0.46], [s * 0.13, 0, -0.18], [0, -s * 0.35, 0], 10)])), at: [0, 0.2, -0.92] },
    scale: 1.05,
    nose: 1.15,
    top: 1.75,
  };
}

function build(kind: AnimalKind): ZooModel {
  switch (kind) {
    case "lion":
      return bigCat("#d9a552", "#f3dcae", null, "#7d4119");
    case "tiger":
      return bigCat("#e8842c", "#fff3e2", "#2b1d16", null);
    case "elephant": {
      const skin = "#98a0a8";
      return {
        body: bake([
          ball(skin, [1.3, 1.26, 1.95], [0, 1.42, 0]),
          ball(skin, [1.12, 1.1, 1], [0, 1.5, 0.5]),
          ball("#868e97", [1.02, 0.6, 1.5], [0, 1.08, 0]),
        ]),
        head: {
          geo: bake([
            ball(skin, [0.92, 0.98, 0.86], [0, 0, 0.1]),
            ball(skin, [0.6, 0.36, 0.5], [0, 0.32, 0.1]),
            ...both((s) => [
              ball("#8d959e", [0.13, 0.98, 0.84], [s * 0.58, 0.02, -0.12], [0, s * 0.5, s * 0.12]),
              ball("#c9a9a4", [0.07, 0.76, 0.62], [s * 0.6, -0.01, -0.06], [0, s * 0.5, s * 0.12]),
              spike("#f7f0dd", 0.075, 0.56, [s * 0.25, -0.38, 0.6], [2.1, 0, 0]),
            ]),
            ...eyes(0.36, 0.06, 0.44, 0.09),
          ]),
          at: [0, 1.78, 1.05],
        },
        mouth: {
          geo: bake([
            ...[0, 1, 2, 3, 4, 5].map((i) => ball(i % 2 ? "#8d959e" : skin, [0.32 - i * 0.03, 0.3, 0.32 - i * 0.03], [0, -0.06 - i * 0.2, 0.06 + Math.max(0, i - 3) * 0.06], undefined, 10)),
          ]),
          at: [0, -0.12, 0.5],
          open: -2.1,
        },
        tail: { geo: bake([rod("#868e97", 0.03, 0.045, 0.7, [0, -0.34, -0.06], [0.15, 0, 0]), ball("#4c5157", [0.12, 0.22, 0.12], [0, -0.72, -0.12], undefined, 8)]), at: [0, 1.6, -0.94] },
        leg: { geo: leg(skin, "#868e97", 1, 0.21), hips: four(0.38, 1, 0.56) },
        scale: 1.12,
        nose: 1.75,
        top: 3.1,
      };
    }
    case "giraffe": {
      const skin = "#eec06a";
      const mark = "#a8622a";
      const size: V3 = [0.78, 0.8, 1.35];
      return {
        body: bake([
          ball(skin, size, [0, 1.72, 0]),
          ball(skin, [0.62, 0.9, 0.62], [0, 1.95, 0.42], [0.35, 0, 0]),
          ball("#fbe9c4", [0.54, 0.4, 1], [0, 1.5, 0]),
          ...patches(mark, size, [0, 1.72, 0], [[0, 0.05, 0.3], [0, -0.45, 0.26], [45, -0.2, 0.28], [-45, -0.2, 0.28], [48, 0.3, 0.26], [-48, 0.3, 0.26], [85, 0.05, 0.28], [-85, 0.05, 0.28], [80, -0.5, 0.24], [-80, -0.5, 0.24], [82, 0.52, 0.22], [-82, 0.52, 0.22]]),
        ]),
        head: {
          geo: bake([
            rod(skin, 0.13, 0.24, 1.75, [0, 0.78, 0.18], [0.24, 0, 0]),
            rod("#7c4a1e", 0.035, 0.05, 1.6, [0, 0.86, 0.01], [0.24, 0, 0]),
            ...both((s) => [0.25, 0.6, 0.95, 1.3].map((y, i) => ball(mark, [0.07, 0.24 - i * 0.03, 0.2 - i * 0.025], [s * (0.2 - i * 0.024), y, 0.07 + y * 0.24], [0.24, 0, 0], 8))),
            ball(skin, [0.36, 0.36, 0.5], [0, 1.7, 0.48], [0.25, 0, 0]),
            ball("#fbe9c4", [0.26, 0.24, 0.36], [0, 1.6, 0.74], [0.25, 0, 0]),
            ...both((s) => [
              ball(NOSE, [0.035, 0.03, 0.03], [s * 0.06, 1.65, 0.92], undefined, 6),
              rod("#c98a45", 0.025, 0.032, 0.22, [s * 0.09, 1.95, 0.4]),
              ball("#4a2f1c", [0.09, 0.09, 0.09], [s * 0.09, 2.07, 0.4], undefined, 8),
              ball(skin, [0.3, 0.13, 0.07], [s * 0.27, 1.82, 0.36], [0, 0, s * 0.3], 10),
            ]),
            ...eyes(0.16, 1.76, 0.6, 0.085),
          ]),
          at: [0, 2.12, 0.5],
        },
        tail: { geo: bake([rod(skin, 0.025, 0.04, 0.6, [0, -0.28, -0.06], [0.2, 0, 0]), ball("#4a2f1c", [0.1, 0.28, 0.1], [0, -0.66, -0.13], undefined, 8)]), at: [0, 1.85, -0.66] },
        leg: { geo: leg(skin, "#6b4526", 1.42, 0.09, mark), hips: four(0.25, 1.42, 0.42) },
        scale: 0.98,
        nose: 1.45,
        top: 4.6,
      };
    }
    case "panda":
      return {
        body: bake([
          ball("#fbfaf4", [1.02, 0.98, 1.3], [0, 0.88, -0.04]),
          ball("#23262b", [1.04, 0.92, 0.48], [0, 0.94, 0.34]),
        ]),
        head: {
          geo: bake([
            ball("#fbfaf4", [0.84, 0.76, 0.72], [0, 0.06, 0.08]),
            ball("#fbfaf4", [0.38, 0.28, 0.28], [0, -0.08, 0.4]),
            nose(-0.01, 0.53, 0.14),
            ...both((s) => [ball("#23262b", [0.22, 0.27, 0.12], [s * 0.19, 0.1, 0.39], [0, s * 0.4, s * 0.5], 10)]),
            ...both((s) => [ball("#0c0d10", [0.09, 0.1, 0.06], [s * 0.18, 0.12, 0.455], undefined, 8), ball("#ffffff", [0.035, 0.035, 0.03], [s * 0.18 + 0.02, 0.145, 0.485], undefined, 6)]),
            ...roundEars("#23262b", "#23262b", 0.33, 0.42, 0.02, 0.28),
          ]),
          at: [0, 1.36, 0.66],
        },
        tail: { geo: bake([ball("#fbfaf4", [0.22, 0.2, 0.2], [0, 0, 0], undefined, 8)]), at: [0, 0.8, -0.7] },
        leg: { geo: leg("#23262b", "#23262b", 0.5, 0.16), hips: four(0.31, 0.5, 0.4) },
        scale: 1.02,
        nose: 1.2,
        top: 2.3,
      };
    case "penguin":
      return penguin("#23303f", "#ef8f2f", "#f7b733");
    case "monkey": {
      const f = "#8a5630";
      const skin = "#eac19a";
      return {
        body: bake([ball(f, [0.54, 0.6, 0.9], [0, 0.74, 0]), ball(f, [0.52, 0.62, 0.52], [0, 0.82, 0.24]), ball(skin, [0.34, 0.4, 0.4], [0, 0.72, 0.34])]),
        head: {
          geo: bake([
            ball(f, [0.62, 0.6, 0.56], [0, 0.1, 0.04]),
            ...both((s) => [ball(skin, [0.26, 0.28, 0.16], [s * 0.1, 0.14, 0.24], undefined, 10)]),
            ball(skin, [0.36, 0.26, 0.28], [0, -0.03, 0.26]),
            ball(NOSE, [0.07, 0.04, 0.04], [0, 0.05, 0.4], undefined, 6),
            ball("#8d4a3c", [0.18, 0.025, 0.04], [0, -0.07, 0.385], undefined, 8),
            ...eyes(0.1, 0.15, 0.31, 0.075),
            ...roundEars(f, skin, 0.33, 0.12, 0, 0.24),
            ball(f, [0.18, 0.16, 0.18], [0, 0.4, 0.06], undefined, 8),
          ]),
          at: [0, 1.2, 0.36],
        },
        tail: {
          geo: bake([
            rod(f, 0.035, 0.045, 0.5, [0, 0.14, -0.2], [-0.95, 0, 0]),
            ...[0, 1, 2, 3, 4, 5].map((i) => {
              const a = -0.6 + i * 0.75;
              return ball(f, [0.09, 0.09, 0.09], [0, 0.46 + Math.sin(a) * 0.15, -0.44 - Math.cos(a) * 0.15], undefined, 8);
            }),
          ]),
          at: [0, 0.8, -0.4],
        },
        leg: { geo: leg(f, skin, 0.6, 0.065), hips: four(0.19, 0.6, 0.28) },
        scale: 1,
        nose: 0.8,
        top: 2,
      };
    }
    case "zebra": {
      const w = "#fbfaf4";
      const k = "#23262b";
      const size: V3 = [0.74, 0.76, 1.55];
      return {
        body: bake([
          ball(w, size, [0, 1.16, 0]),
          ball(w, [0.6, 0.76, 0.6], [0, 1.28, 0.44], [0.3, 0, 0]),
          ...bands(k, size, [0, 1.16, 0], [-0.78, -0.58, -0.38, -0.18, 0.02, 0.22], 0.075),
        ]),
        head: {
          geo: bake([
            rod(w, 0.16, 0.25, 0.8, [0, 0.24, 0.12], [0.5, 0, 0]),
            ...[0.02, 0.2, 0.38].map((y, i) => rod(k, 0.232 - i * 0.022, 0.24 - i * 0.022, 0.07, [0, y + 0.02, 0.01 + y * 0.52], [0.5, 0, 0])),
            ...[0, 1, 2, 3, 4].map((i) => ball(i % 2 ? w : k, [0.09, 0.26, 0.2], [0, 0.18 + i * 0.13, -0.16 + i * 0.075], [0.5, 0, 0], 8)),
            ball(w, [0.36, 0.38, 0.52], [0, 0.6, 0.42], [0.35, 0, 0]),
            ball(w, [0.27, 0.26, 0.4], [0, 0.48, 0.68], [0.5, 0, 0]),
            ball(k, [0.23, 0.2, 0.2], [0, 0.41, 0.83], undefined, 10),
            ...both((s) => [
              ...[0.52, 0.64].map((z) => ball(k, [0.05, 0.2, 0.04], [s * 0.15, 0.56, z], [0.4, 0, 0], 8)),
              spike(w, 0.075, 0.26, [s * 0.13, 0.86, 0.28], [0, 0, -s * 0.2]),
              spike(k, 0.045, 0.14, [s * 0.14, 0.93, 0.29], [0, 0, -s * 0.2]),
            ]),
            ...eyes(0.165, 0.67, 0.46, 0.085),
          ]),
          at: [0, 1.46, 0.6],
        },
        tail: { geo: bake([rod(w, 0.025, 0.035, 0.42, [0, -0.2, -0.05], [0.2, 0, 0]), ball(k, [0.11, 0.34, 0.11], [0, -0.52, -0.11], undefined, 8)]), at: [0, 1.3, -0.74] },
        leg: {
          geo: bake([
            rod(w, 0.12, 0.07, 0.86, [0, -0.43, 0]),
            ball(w, [0.27, 0.34, 0.3], [0, 0, 0], undefined, 10),
            ...[0.2, 0.36, 0.52, 0.66].map((y) => rod(k, 0.118 - y * 0.05, 0.112 - y * 0.05, 0.05, [0, -y, 0])),
            rod(k, 0.08, 0.1, 0.1, [0, -0.82, 0.01]),
          ]),
          hips: four(0.23, 0.86, 0.5),
        },
        scale: 1.02,
        nose: 1.5,
        top: 2.9,
      };
    }
    case "rabbit":
      return {
        body: bake([ball("#e9ddcb", [0.6, 0.62, 0.86], [0, 0.42, -0.04]), ball("#e9ddcb", [0.66, 0.52, 0.5], [0, 0.34, -0.24]), ball("#ffffff", [0.4, 0.4, 0.4], [0, 0.36, 0.22])]),
        head: {
          geo: bake([
            ball("#e9ddcb", [0.54, 0.5, 0.5], [0, 0.1, 0.06]),
            ball("#ffffff", [0.28, 0.2, 0.2], [0, 0.01, 0.24]),
            ball("#f39aa8", [0.07, 0.05, 0.05], [0, 0.07, 0.34], undefined, 8),
            ...eyes(0.17, 0.15, 0.24, 0.1),
            ...both((s) => [ball("#e9ddcb", [0.17, 0.72, 0.1], [s * 0.13, 0.6, -0.02], [-0.12, 0, -s * 0.14]), ball("#f8b9c2", [0.09, 0.55, 0.04], [s * 0.13, 0.59, 0.035], [-0.12, 0, -s * 0.14])]),
          ]),
          at: [0, 0.74, 0.32],
        },
        tail: { geo: bake([ball("#ffffff", [0.26, 0.26, 0.26], [0, 0, 0])]), at: [0, 0.44, -0.5] },
        leg: { geo: leg("#e9ddcb", "#ffffff", 0.22, 0.075), hips: four(0.17, 0.22, 0.24) },
        scale: 1.1,
        nose: 0.75,
        top: 1.9,
      };
    case "bear":
      return {
        body: bake([ball("#77492a", [1.06, 1.02, 1.55], [0, 0.98, 0]), ball("#77492a", [0.96, 0.9, 0.8], [0, 1.12, 0.36]), ball("#693f23", [0.8, 0.5, 1.2], [0, 0.72, 0])]),
        head: {
          geo: bake([
            ball("#77492a", [0.78, 0.72, 0.7], [0, 0.04, 0.08]),
            ball("#c79a6b", [0.36, 0.28, 0.38], [0, -0.09, 0.42]),
            nose(-0.01, 0.6, 0.16),
            ...eyes(0.18, 0.12, 0.37, 0.09),
            ...roundEars("#77492a", "#c79a6b", 0.31, 0.37, 0, 0.25),
          ]),
          at: [0, 1.4, 0.8],
        },
        tail: { geo: bake([ball("#693f23", [0.2, 0.2, 0.2], [0, 0, 0], undefined, 8)]), at: [0, 1.1, -0.8] },
        leg: { geo: leg("#77492a", "#4f2e19", 0.6, 0.165), hips: four(0.32, 0.6, 0.48) },
        scale: 1.08,
        nose: 1.45,
        top: 2.4,
      };
    case "flamingo":
      return flamingo("#f7a3bd", "#ee7096", "#e8829c");
    case "hippo": {
      const skin = "#8f7f8c";
      const pink = "#d3a4a4";
      return {
        body: bake([ball(skin, [1.3, 1.14, 2], [0, 0.98, 0]), ball(pink, [1, 0.62, 1.6], [0, 0.72, 0.02]), ball(skin, [1.1, 1, 0.8], [0, 1.02, 0.6])]),
        head: {
          geo: bake([
            ball(skin, [0.82, 0.74, 0.84], [0, 0.06, 0]),
            ball(skin, [0.9, 0.52, 0.8], [0, 0, 0.52]),
            ...both((s) => [
              ball("#6f616d", [0.09, 0.07, 0.07], [s * 0.18, 0.2, 0.84], undefined, 8),
              ball(skin, [0.2, 0.18, 0.18], [s * 0.24, 0.36, 0.12], undefined, 8),
              ball(skin, [0.16, 0.2, 0.09], [s * 0.36, 0.42, -0.12], [0, 0, -s * 0.4], 8),
              ball(pink, [0.09, 0.12, 0.05], [s * 0.36, 0.42, -0.08], [0, 0, -s * 0.4], 8),
              rod("#f7f0dd", 0.03, 0.045, 0.16, [s * 0.25, -0.22, 0.7]),
            ]),
            ...eyes(0.25, 0.38, 0.2, 0.09),
          ]),
          at: [0, 1.16, 1.02],
        },
        mouth: {
          geo: bake([
            ball(skin, [0.8, 0.26, 0.84], [0, -0.08, 0.36]),
            ball("#e58f95", [0.62, 0.12, 0.68], [0, 0.02, 0.38]),
            ...both((s) => [rod("#f7f0dd", 0.03, 0.05, 0.2, [s * 0.24, 0.08, 0.66])]),
          ]),
          at: [0, -0.2, 0.12],
          open: 0.75,
        },
        tail: { geo: bake([rod(skin, 0.03, 0.05, 0.32, [0, -0.14, -0.04], [0.3, 0, 0])]), at: [0, 1.1, -0.98] },
        leg: { geo: leg(skin, "#6f616d", 0.48, 0.19), hips: four(0.4, 0.48, 0.6) },
        scale: 1.05,
        nose: 1.95,
        top: 2.3,
      };
    }
    case "kangaroo": {
      const f = "#c08457";
      const pale = "#f0d9bd";
      return {
        body: bake([
          ball(f, [0.72, 0.86, 0.86], [0, 0.82, -0.08]),
          ball(f, [0.5, 0.86, 0.5], [0, 1.24, 0.12], [0.2, 0, 0]),
          ball(pale, [0.44, 0.84, 0.36], [0, 0.98, 0.24], [0.1, 0, 0]),
          // the edge of the pouch
          { geo: new TorusGeometry(0.17, 0.035, 6, 16, Math.PI).rotateZ(Math.PI), color: "#a86d43", at: [0, 0.98, 0.42] },
          ...both((s) => [
            ball(f, [0.13, 0.4, 0.15], [s * 0.27, 1.22, 0.3], [-0.85, 0, s * 0.12], 10),
            ball("#5b3a24", [0.1, 0.12, 0.14], [s * 0.25, 1.08, 0.46], undefined, 8),
          ]),
        ]),
        head: {
          geo: bake([
            ball(f, [0.32, 0.36, 0.34], [0, -0.06, -0.04]),
            ball(f, [0.42, 0.4, 0.5], [0, 0.14, 0.1]),
            ball(pale, [0.25, 0.23, 0.36], [0, 0.07, 0.34]),
            nose(0.11, 0.5, 0.11),
            ...eyes(0.16, 0.2, 0.22, 0.09),
            ...both((s) => [ball(f, [0.15, 0.48, 0.09], [s * 0.14, 0.5, -0.02], [-0.1, 0, -s * 0.22], 10), ball("#e8b9a4", [0.08, 0.34, 0.04], [s * 0.14, 0.49, 0.03], [-0.1, 0, -s * 0.22], 8)]),
          ]),
          at: [0, 1.7, 0.22],
        },
        tail: { geo: bake([rod(f, 0.09, 0.17, 0.7, [0, -0.16, -0.28], [1.05, 0, 0]), rod(f, 0.05, 0.09, 0.6, [0, -0.41, -0.82], [1.4, 0, 0])]), at: [0, 0.58, -0.34] },
        leg: { geo: bake([ball(f, [0.32, 0.66, 0.6], [0, -0.06, 0.02], [0.4, 0, 0]), rod(f, 0.07, 0.06, 0.42, [0, -0.34, -0.06], [-0.5, 0, 0]), ball("#5b3a24", [0.17, 0.12, 0.66], [0, -0.54, 0.16], undefined, 10)]), hips: [[0.29, 0.6, 0], [-0.29, 0.6, 0]] },
        scale: 1.1,
        nose: 0.8,
        top: 2.7,
      };
    }
    case "koala": {
      const f = "#9aa3ab";
      return {
        body: bake([ball(f, [0.7, 0.84, 0.66], [0, 0.56, 0]), ball("#eef0f0", [0.48, 0.62, 0.4], [0, 0.54, 0.17])]),
        head: {
          geo: bake([
            ball(f, [0.72, 0.62, 0.58], [0, 0.12, 0.04]),
            ball("#3a3f45", [0.17, 0.26, 0.15], [0, 0.08, 0.32], undefined, 10),
            ball("#eef0f0", [0.3, 0.14, 0.16], [0, -0.09, 0.26], undefined, 10),
            ...eyes(0.18, 0.16, 0.28, 0.08),
            ...both((s) => [ball(f, [0.4, 0.4, 0.18], [s * 0.42, 0.32, 0], undefined, 12), ball("#e9dedd", [0.26, 0.26, 0.1], [s * 0.42, 0.31, 0.07], undefined, 10)]),
          ]),
          at: [0, 1.02, 0.1],
        },
        leg: { geo: bake([ball(f, [0.24, 0.42, 0.26], [0, -0.1, 0.06], [-0.6, 0, 0]), ball("#5c636a", [0.18, 0.14, 0.22], [0, -0.22, 0.2], undefined, 8)]), hips: [[0.31, 0.78, 0.08], [-0.31, 0.78, 0.08], [0.26, 0.3, 0.06], [-0.26, 0.3, 0.06]] },
        scale: 1.05,
        nose: 0.6,
        top: 1.9,
      };
    }
    case "crocodile": {
      const g = "#5f7f45";
      const dark = "#48633a";
      const pale = "#d8d6a2";
      return {
        body: bake([
          ball(g, [0.86, 0.5, 1.9], [0, 0.4, 0]),
          ball(pale, [0.7, 0.3, 1.7], [0, 0.29, 0.02]),
          ...[-0.75, -0.52, -0.29, -0.06, 0.17, 0.4, 0.63].flatMap((z) => [-0.2, 0, 0.2].map((x) => spike(dark, 0.075, 0.15, [x, 0.67 - Math.abs(x) * 0.25 - z * z * 0.14, z], undefined, 5))),
        ]),
        head: {
          geo: bake([
            ball(g, [0.62, 0.38, 0.66], [0, 0.02, 0.1]),
            ball(g, [0.42, 0.19, 1.1], [0, 0, 0.72]),
            ball(g, [0.3, 0.17, 0.24], [0, 0.05, 1.16], undefined, 10),
            ...both((s) => [
              ball(NOSE, [0.05, 0.04, 0.05], [s * 0.07, 0.13, 1.18], undefined, 6),
              ball(g, [0.2, 0.2, 0.22], [s * 0.18, 0.2, 0.16], undefined, 10),
              ball("#f1d24a", [0.1, 0.12, 0.07], [s * 0.2, 0.23, 0.25], undefined, 8),
              ball("#111317", [0.035, 0.11, 0.05], [s * 0.2, 0.23, 0.27], undefined, 6),
              ...[0.42, 0.58, 0.74, 0.9, 1.04].map((z) => spike("#fbfaf0", 0.026, 0.1, [s * (0.21 - z * 0.055), -0.09, z], [Math.PI, 0, 0], 5)),
            ]),
          ]),
          at: [0, 0.46, 0.86],
        },
        mouth: {
          geo: bake([
            ball(pale, [0.4, 0.13, 1.1], [0, -0.03, 0.5]),
            ball("#d98a86", [0.28, 0.07, 0.86], [0, 0.03, 0.5]),
            ...both((s) => [0.3, 0.48, 0.66, 0.84].map((z) => spike("#fbfaf0", 0.024, 0.09, [s * (0.16 - z * 0.04), 0.06, z], undefined, 5))),
          ]),
          at: [0, -0.1, 0.2],
          open: 0.55,
        },
        tail: {
          geo: bake([
            ...[0, 1, 2, 3, 4].map((i) => ball(g, [0.56 - i * 0.1, 0.38 - i * 0.06, 0.5], [0, -0.02 - i * 0.03, -0.12 - i * 0.27], undefined, 10)),
            ...[0, 1, 2, 3, 4].map((i) => spike(dark, 0.06, 0.16, [0, 0.2 - i * 0.055, -0.08 - i * 0.26], undefined, 5)),
          ]),
          at: [0, 0.38, -0.85],
        },
        leg: { geo: bake([ball(g, [0.34, 0.2, 0.26], [0, 0, 0], undefined, 10), rod(g, 0.075, 0.065, 0.24, [0, -0.12, 0.02]), ball(dark, [0.2, 0.07, 0.28], [0, -0.23, 0.07], undefined, 8)]), hips: [[0.45, 0.27, 0.52], [-0.45, 0.27, 0.52], [0.45, 0.27, -0.55], [-0.45, 0.27, -0.55]] },
        scale: 1,
        nose: 2.1,
        top: 1.5,
      };
    }
    case "seal":
      return seal("#8b98a5", "#cfd6dc", "#66727e");
  }
}

const made = new Map<string, ZooModel>();
/** Built the first time it is needed, so the other halls never pay for the zoo. */
export function zooModel(kind: AnimalKind, baby = false): ZooModel {
  // chicks and pups wear another coat than their parents; the other babies look the same, only smaller
  const own = baby && (kind === "penguin" || kind === "flamingo" || kind === "seal");
  const key = own ? `baby ${kind}` : kind;
  let m = made.get(key);
  if (!m) {
    m = !own ? build(kind) : kind === "penguin" ? penguin("#8f9aa5", "#3b3f45", "#8f9aa5", true) : kind === "flamingo" ? flamingo("#cfc8c4", "#b3aaa7", "#8b8583") : seal("#f6f2e8", "#ffffff", null);
    made.set(key, m);
  }
  return m;
}

// ── pens ─────────────────────────────────────────────────────────────────
/** Pond: middle, radius, and how deep the animal sinks in it. Perch: where it climbs up, and how high. */
export type Pen = { ground: string; tufts: string; pond?: { at: [number, number]; r: number; deep: number; ice?: boolean }; perch?: { at: [number, number]; y: number }; decor: Part[] };

const rock = (x: number, z: number, r: number, color = "#9b958a", y = 0): Part => ({ geo: new DodecahedronGeometry(r, 0).scale(1.15, 0.75, 1), color, at: [x, y + r * 0.35, z], rot: [0.3 * x, x * 3 + z, 0.2] });
const bush = (x: number, z: number, r: number, color = "#5f9145"): Part[] => [ball(color, [r * 1.6, r * 1.3, r * 1.6], [x, r * 0.5, z], undefined, 8), ball("#79a957", [r, r, r], [x + r * 0.5, r * 0.8, z + r * 0.3], undefined, 8)];
const reeds = (x: number, z: number): Part[] => [-0.18, -0.06, 0.08, 0.2].flatMap((d, i) => [rod("#6f9a4b", 0.015, 0.025, 0.9 + (i % 2) * 0.3, [x + d, 0.45, z + d * 0.6], [0, 0, -d * 0.6]), ...(i % 2 ? [ball("#7a4e28", [0.09, 0.26, 0.09], [x + d * 1.4, 1.05, z + d * 0.6], undefined, 6)] : [])]);
const tree = (x: number, z: number, h: number, leaf: string, trunk = "#8a6a4a"): Part[] => [
  rod(trunk, 0.1, 0.17, h, [x, h / 2, z]),
  ball(leaf, [1.5, 1.05, 1.4], [x, h + 0.2, z], undefined, 10),
  ball(leaf, [0.95, 0.75, 0.95], [x + 0.55, h - 0.05, z + 0.25], undefined, 8),
  ball(leaf, [0.9, 0.7, 0.9], [x - 0.55, h + 0.02, z + 0.1], undefined, 8),
];
/** Flat-topped acacia. */
const acacia = (x: number, z: number, h = 2.6): Part[] => [
  rod("#8a6a4a", 0.07, 0.14, h, [x, h / 2, z], [0, 0, 0.06]),
  rod("#8a6a4a", 0.05, 0.07, 0.9, [x + 0.28, h * 0.78, z], [0, 0, -0.75]),
  ball("#7d9a45", [2, 0.36, 1.7], [x - 0.08, h, z], undefined, 10),
  ball("#8dab50", [1.2, 0.3, 1.1], [x + 0.62, h - 0.18, z + 0.1], undefined, 10),
];
const bamboo = (x: number, z: number): Part[] =>
  [[0, 0, 2.4], [0.22, 0.12, 2], [-0.2, 0.16, 2.2], [0.06, -0.22, 1.8]].flatMap(([dx, dz, h]) => [
    rod("#7fae4b", 0.045, 0.05, h, [x + dx, h / 2, z + dz]),
    ...[0.3, 0.55, 0.8].map((k) => rod("#5f8a38", 0.055, 0.055, 0.03, [x + dx, h * k, z + dz])),
    ...[0.62, 0.8, 0.97].map((k, i) => ball("#8dc25a", [0.5, 0.06, 0.16], [x + dx + (i % 2 ? 0.2 : -0.2), h * k, z + dz], [0, i * 1.1, i % 2 ? -0.4 : 0.4], 6)),
  ]);
const log = (x: number, z: number, len: number, yaw: number): Part => ({ geo: new CylinderGeometry(0.17, 0.2, len, 10).rotateZ(Math.PI / 2), color: "#7d5a3c", at: [x, 0.17, z], rot: [0, yaw, 0] });
const ice = (x: number, z: number, r: number, y = 0.12): Part => ({ geo: new CylinderGeometry(r * 0.94, r, y * 2, 9), color: "#eef8fd", at: [x, y, z], rot: [0, x, 0] });

export const ZOO_PENS: Record<AnimalKind, Pen> = {
  lion: { ground: "#d8b878", tufts: "#c3a04f", decor: [...acacia(-2, -2.2), rock(1.7, -2.3, 0.75, "#b59f80"), rock(2.4, -1.5, 0.45, "#a8937a"), rock(1, -2.8, 0.45, "#c0ab8c")] },
  elephant: { ground: "#c9a97c", tufts: "#a89a55", decor: [...acacia(2.2, -2.2, 2.9), rock(-2.4, -2, 0.55), log(-1.4, -2.9, 1.5, 0.2)] },
  giraffe: { ground: "#d5c083", tufts: "#a9a04f", decor: [...acacia(-2.1, -2.1, 3.3), ...bush(2.3, -2, 0.45), rock(2.8, -1, 0.35)] },
  zebra: { ground: "#c9bd82", tufts: "#94a04c", decor: [...bush(-2.4, -1.9, 0.5), rock(2.2, -2.2, 0.55), rock(1.5, -2.8, 0.38), ...bush(2.9, -0.8, 0.32)] },
  panda: { ground: "#8fb46a", tufts: "#6f9a4b", decor: [...bamboo(-2.3, -1.9), ...bamboo(-1.3, -2.7), ...bamboo(2.4, -1.9), rock(1.3, -2.7, 0.55), log(0.2, -2.9, 1.3, 0.1)] },
  monkey: {
    ground: "#8cab60",
    tufts: "#6b944a",
    perch: { at: [1.1, -1.5], y: 1.1 },
    decor: [
      { geo: new CylinderGeometry(0.75, 0.75, 0.1, 10), color: "#a97c4f", at: [1.1, 1.05, -1.5] },
      rod("#7d5a3c", 0.12, 0.16, 1.05, [1.1, 0.52, -1.5]),
      ...tree(-2, -2, 2.1, "#5f9145"),
      rod("#a97c4f", 0.05, 0.05, 3.1, [-0.5, 1.72, -1.85], [0, 0.16, 1.4]),
      ...[-0.9, -0.2].map((x) => rod("#d8c49a", 0.015, 0.015, 0.7, [x, 1.4, -1.87])),
      { geo: new TorusGeometry(0.2, 0.06, 6, 14), color: "#3d4248", at: [-0.55, 0.92, -1.86] },
    ],
  },
  rabbit: {
    ground: "#93bd68",
    tufts: "#76a54f",
    decor: [
      { geo: new CylinderGeometry(0.62, 0.62, 0.9, 4, 1).rotateY(Math.PI / 4), color: "#c98a5a", at: [-1.8, 0.45, -2.1] },
      { geo: new ConeGeometry(0.85, 0.55, 4).rotateY(Math.PI / 4), color: "#9a4b3a", at: [-1.8, 1.17, -2.1] },
      ball("#3b2a1e", [0.42, 0.5, 0.08], [-1.8, 0.3, -1.65], undefined, 10),
      log(1.6, -2.4, 1.3, -0.4),
      ...[[2.4, -1.3], [0.4, -2.7], [2.7, 0.4], [-2.8, 0.3]].flatMap(([x, z], i) => [rod("#5f9145", 0.015, 0.015, 0.3, [x, 0.15, z]), ball(["#ffffff", "#f7c948", "#f39aa8", "#ffffff"][i], [0.17, 0.08, 0.17], [x, 0.32, z], undefined, 8)]),
    ],
  },
  bear: {
    ground: "#86a162",
    tufts: "#64854a",
    pond: { at: [1.5, -1.5], r: 1.1, deep: 0.22 },
    decor: [
      // den
      rock(-1.9, -2.1, 0.95, "#8d8880"), rock(-2.7, -1.2, 0.55, "#9b958a"), rock(-1, -2.8, 0.6, "#9b958a"),
      ball("#2b2623", [0.8, 0.75, 0.3], [-1.6, 0.3, -1.42], [0, -0.5, 0], 10),
      rock(2.7, -1.6, 0.4), log(0.3, -2.7, 1, 0.5),
    ],
  },
  flamingo: { ground: "#d9c79a", tufts: "#9fae5c", pond: { at: [0, -0.7], r: 2.1, deep: 0.3 }, decor: [...reeds(-2.4, -1.9), ...reeds(2.4, -1.8), ...reeds(0.5, -3), rock(-1.5, -2.8, 0.38)] },
  penguin: { ground: "#eaf4fa", tufts: "#d5e8f2", pond: { at: [0.9, -1.1], r: 1.6, deep: 0.55, ice: true }, decor: [ice(-1.9, -2, 0.9, 0.28), ice(-2.7, -1, 0.5, 0.16), ice(-0.8, -2.9, 0.5, 0.4), rock(2.6, -2, 0.4, "#c4d4de")] },
  tiger: { ground: "#84a45c", tufts: "#6a8f45", decor: [...bamboo(-2.4, -1.9), rock(1.8, -2.2, 0.7, "#8d8880"), rock(2.6, -1.4, 0.42), ...bush(0.3, -2.9, 0.5), ...bush(-1.3, -2.8, 0.4)] },
  hippo: { ground: "#b79f78", tufts: "#8f9a55", pond: { at: [0, -0.8], r: 2.3, deep: 0.72 }, decor: [...reeds(-2.6, -1.8), ...reeds(2.7, -1.5), rock(1.4, -2.95, 0.42), rock(-1.2, -3, 0.35)] },
  kangaroo: { ground: "#d3a06c", tufts: "#b7a05a", decor: [rock(-2.1, -2.1, 0.7, "#b8694a"), rock(-1.3, -2.7, 0.45, "#c67a58"), ...bush(2.4, -1.9, 0.45, "#8aa05c"), ...bush(1.5, -2.8, 0.35, "#8aa05c")] },
  koala: {
    ground: "#9db66e",
    tufts: "#7c9c52",
    perch: { at: [0, -0.35], y: 1.12 },
    decor: [
      rod("#b9ada0", 0.16, 0.26, 2.7, [0, 1.35, -0.85]),
      // the fork it sits on
      rod("#b9ada0", 0.1, 0.13, 1.15, [0, 1.02, -0.45], [Math.PI / 2, 0, 0]),
      rod("#b9ada0", 0.06, 0.1, 1.2, [0.42, 2.4, -0.95], [0, 0, -0.8]),
      rod("#b9ada0", 0.06, 0.1, 1.2, [-0.42, 2.5, -0.95], [0, 0, 0.8]),
      ...[[0, 3.1, -1], [0.95, 2.95, -1.1], [-0.95, 3, -1.1], [0.3, 3.45, -1.3]].map(([x, y, z]) => ball("#7f9f78", [1.1, 0.75, 1], [x, y, z], undefined, 10)),
      rock(-2.2, -2, 0.45), ...bush(2.3, -2, 0.45, "#7f9f78"),
    ],
  },
  crocodile: { ground: "#a99a6c", tufts: "#7f9450", pond: { at: [0.2, -0.9], r: 2.2, deep: 0.34 }, decor: [...reeds(-2.6, -1.8), ...reeds(2.7, -1.6), log(-1, -2.9, 1.6, 0.15), rock(1.6, -2.9, 0.45)] },
  seal: { ground: "#e6f1f8", tufts: "#d0e4ef", pond: { at: [-0.7, -1], r: 1.8, deep: 0.36, ice: true }, decor: [ice(2, -2, 0.95, 0.2), ice(2.7, -1, 0.5, 0.12), ice(1, -2.9, 0.5, 0.3), rock(-2.7, -1.8, 0.4, "#c4d4de")] },
};

/** Ground, tufts, rocks and plants of one pen, and the wooden feeding tray in front. */
export function penGeometry(kind: AnimalKind): BufferGeometry {
  const pen = ZOO_PENS[kind];
  const flat = (r: number, color: string, x: number, y: number, z: number, seg = 40): Part => ({ geo: new CircleGeometry(r, seg).rotateX(-Math.PI / 2), color, at: [x, y, z] });
  let s = kind.length * 977 + kind.charCodeAt(0) * 31;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const tufts: Part[] = [];
  for (let guard = 0; tufts.length < 36 && guard < 200; guard++) {
    const a = rnd() * Math.PI * 2;
    const r = 1.2 + rnd() * 2.1;
    const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
    if (pen.pond && Math.hypot(x - pen.pond.at[0], z - pen.pond.at[1]) < pen.pond.r + 0.25) continue;
    if (z > 2 && Math.abs(x) < 1.1) continue;
    for (const d of [-1, 0, 1]) tufts.push(spike(pen.tufts, 0.045, 0.2 + rnd() * 0.12, [x + d * 0.06, 0.1, z + (d ? 0.03 : 0)], [0, 0, -d * 0.35], 4));
  }
  return bake([
    flat(PEN_RADIUS, pen.ground, 0, 0.025, 0),
    ...(pen.pond ? [flat(pen.pond.r + 0.2, pen.pond.ice ? "#cfe3ee" : "#a08a63", pen.pond.at[0], 0.032, pen.pond.at[1])] : []),
    ...tufts,
    ...pen.decor,
    { geo: new CylinderGeometry(0.55, 0.45, 0.16, 12), color: "#8a6a4a", at: [0, 0.1, 2.75] },
    { geo: new CylinderGeometry(0.47, 0.47, 0.02, 12), color: "#5b432d", at: [0, 0.185, 2.75] },
  ]);
}

/** One fence for every pen: posts with caps, two rails and a low stone kerb. */
export function fenceGeometry(): BufferGeometry {
  const parts: Part[] = [];
  const posts = 20;
  for (let i = 0; i < posts; i++) {
    const a = ((i + 0.5) / posts) * Math.PI * 2;
    const [x, z] = [Math.sin(a) * PEN_RADIUS, Math.cos(a) * PEN_RADIUS];
    parts.push(rod("#7d5a3c", 0.065, 0.075, 0.95, [x, 0.47, z]), ball("#9a7350", [0.18, 0.12, 0.18], [x, 0.97, z], undefined, 6));
  }
  for (const y of [0.4, 0.76]) parts.push({ geo: new TorusGeometry(PEN_RADIUS, 0.035, 5, 60).rotateX(Math.PI / 2), color: "#a97c4f", at: [0, y, 0] });
  parts.push({ geo: new TorusGeometry(PEN_RADIUS + 0.02, 0.1, 5, 60).rotateX(Math.PI / 2), color: "#a8a298", at: [0, 0.03, 0] });
  return bake(parts);
}
