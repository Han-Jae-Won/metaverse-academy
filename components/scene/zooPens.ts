import { BufferGeometry, CircleGeometry, ConeGeometry, CylinderGeometry, DodecahedronGeometry, TorusGeometry } from "three";
import { PEN_RADIUS, type AnimalKind } from "@/lib/animals";
import { ball, rod, spike } from "./animalKit";
import { bake, type Part } from "./bake";

/**
 * The pens of the zoo: ground, fence, and what grows and lies in them. The animals themselves are sculpted by scripts/sculpt.
 * In a pen, +z is the side where you stand, so tall things belong at the back (-z).
 */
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
      // the fork it sits on, with a round of planks
      { geo: new CylinderGeometry(0.98, 0.9, 0.1, 14), color: "#a8937a", at: [0, 1.07, -0.2] },
      rod("#b9ada0", 0.1, 0.13, 1.15, [0, 1.02, -0.45], [Math.PI / 2, 0, 0]),
      rod("#b9ada0", 0.06, 0.1, 1.2, [0.42, 2.4, -0.95], [0, 0, -0.8]),
      rod("#b9ada0", 0.06, 0.1, 1.2, [-0.42, 2.5, -0.95], [0, 0, 0.8]),
      ...[[0, 3.1, -1], [0.95, 2.95, -1.1], [-0.95, 3, -1.1], [0.3, 3.45, -1.3]].map(([x, y, z]) => ball("#7f9f78", [1.1, 0.75, 1], [x, y, z], undefined, 10)),
      rock(-2.2, -2, 0.45), ...bush(2.3, -2, 0.45, "#7f9f78"),
    ],
  },
  crocodile: { ground: "#a99a6c", tufts: "#7f9450", pond: { at: [0.2, -0.9], r: 2.2, deep: 0.34 }, decor: [...reeds(-2.6, -1.8), ...reeds(2.7, -1.6), log(-1, -2.9, 1.6, 0.15), rock(1.6, -2.9, 0.45)] },
  seal: { ground: "#e6f1f8", tufts: "#d0e4ef", pond: { at: [-0.7, -1], r: 1.8, deep: 0.36, ice: true }, decor: [ice(2, -2, 0.95, 0.2), ice(2.7, -1, 0.5, 0.12), ice(1, -2.9, 0.5, 0.3), rock(-2.7, -1.8, 0.4, "#c4d4de")] },
  cheetah: { ground: "#d6bd80", tufts: "#bfa04e", decor: [...acacia(2.1, -2.2, 2.7), rock(-1.9, -2.2, 0.8, "#b59f80"), rock(-2.7, -1.3, 0.4, "#a8937a"), log(-0.3, -2.9, 1.3, 0.1)] },
  rhino: { ground: "#bfa57a", tufts: "#a39a55", decor: [...acacia(-2.2, -2.2, 2.6), ...bush(2.4, -2, 0.42), rock(1.4, -2.9, 0.45), { geo: new CylinderGeometry(0.75, 0.85, 0.03, 18), color: "#7d6448", at: [2.35, 0.035, 0.6] }] },
  gorilla: { ground: "#7f9f5c", tufts: "#5f8a45", decor: [...tree(-2.2, -2, 2.4, "#4f8040"), rock(1.8, -2.1, 0.75, "#8d8880"), rock(2.7, -1.2, 0.42), log(0.2, -2.8, 1.7, 0.15), ...bush(-0.9, -2.9, 0.42)] },
  wolf: { ground: "#93a272", tufts: "#74895a", decor: [...[[-2.3, -1.9, 2.3], [-1.2, -2.8, 1.7]].flatMap(([x, z, h]): Part[] => [rod("#6f523a", 0.08, 0.12, h * 0.4, [x, h * 0.2, z]), ...[0, 1, 2].map((i): Part => ({ geo: new ConeGeometry(0.75 - i * 0.18, h * 0.42, 9), color: i % 2 ? "#4d7a52" : "#426c49", at: [x, h * (0.45 + i * 0.22), z] }))]), rock(1.9, -2.1, 0.85, "#8d8880"), rock(1, -2.9, 0.5, "#9b958a"), rock(2.8, -1.2, 0.4)] },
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
