import { CylinderGeometry, SphereGeometry, type BufferGeometry } from "three";
import type { TrainKind } from "@/lib/rides";
import { AMBER, Body, CHROME, DARK, GLASS, LAMP, SEAT, STEEL, Shell, TAIL, WHITE, once, sheet, type ShellSpec, type V3 } from "./vehicleKit";

/** The six trains. Each is an engine and two coaches; the front looks along +z and the rails are at y = 0. */
export type TrainModel = {
  /** `body` and `glass` are for the train you ride; `far` is everything in one mesh, with dark windows. */
  cars: { body: BufferGeometry; glass: BufferGeometry | null; far: BufferGeometry }[];
  /** Where the driver sits, in the engine. */
  seat: V3;
  /** Top of the funnel, for engines that smoke. */
  funnel?: V3;
};
type Draw = (k: Body, glass: Body, inside: Body, paint: string) => void;

const IRON = "#3b3f43";
const SILVER = "#b4b9bb";
const BRASS = "#c9983a";

// ── running gear ─────────────────────────────────────────────────────────
/** A wheel on a rail: tread and flange. */
function railWheel(k: Body, x: number, y: number, z: number, r: number, color = STEEL, seg = 16) {
  const e = Math.sign(x);
  k.bar("x", r, 0.1, color, x, y, z, r, seg).bar("x", r * 1.1, 0.025, color, x - e * 0.06, y, z, r * 1.1, seg).bar("x", r * 0.4, 0.13, IRON, x + e * 0.01, y, z, r * 0.4, 8);
}
function bogie(k: Body, z: number) {
  k.both((e) => {
    for (const d of [-0.38, 0.38]) {
      railWheel(k, e * 0.74, 0.25, z + d, 0.23);
      k.soft(0.09, 0.15, 0.16, IRON, e * 0.85, 0.27, z + d, 0.02).bar("z", 0.045, 0.03, STEEL, e * 0.9, 0.27, z + d, 0.045, 8);
    }
    k.side([[z - 0.62, 0.34], [z - 0.24, 0.24], [z + 0.24, 0.24], [z + 0.62, 0.34], [z + 0.62, 0.42], [z - 0.62, 0.42]], 0.07, IRON, e * 0.85, "metal");
    // coil springs
    for (const d of [-0.1, 0.1]) k.pole(0.045, 0.045, 0.16, STEEL, e * 0.86, 0.4, z + d, 8);
  });
  for (const d of [-0.38, 0.38]) k.bar("x", 0.05, 1.4, IRON, 0, 0.25, z + d, 0.05, 8);
}
/** Frame, bogies, boxes under the floor and couplings. */
function chassis(k: Body, boxes = true) {
  k.box(1.76, 0.14, 4.1, IRON, 0, 0.6);
  bogie(k, -1.35);
  bogie(k, 1.35);
  if (boxes) k.both((e) => k.soft(0.5, 0.26, 0.62, IRON, e * 0.55, 0.42, -0.36, 0.03).soft(0.5, 0.22, 0.44, IRON, e * 0.55, 0.44, 0.38, 0.03).bar("z", 0.09, 0.5, STEEL, e * 0.2, 0.42, 0.3, 0.09, 10));
  k.box(0.14, 0.1, 4.5, DARK, 0, 0.5);
  // buffers
  for (const s of [-1, 1]) k.both((e) => k.bar("z", 0.045, 0.14, STEEL, e * 0.62, 0.62, s * 2.1, 0.045, 8).bar("z", 0.1, 0.025, STEEL, e * 0.62, 0.62, s * 2.17, 0.1, 12));
}
/** Collector reaching for a wire. */
function pantograph(k: Body, y: number, z: number) {
  k.both((e) => {
    k.pole(0.035, 0.045, 0.12, "#7a3b28", e * 0.4, y, z - 0.25, 8).pole(0.035, 0.045, 0.12, "#7a3b28", e * 0.4, y, z + 0.25, 8);
    k.rod([e * 0.4, y + 0.13, z - 0.3], [e * 0.4, y + 0.13, z + 0.3], 0.018, STEEL);
    k.rod([e * 0.38, y + 0.14, z - 0.25], [e * 0.16, y + 0.42, z + 0.3], 0.016, STEEL).rod([e * 0.16, y + 0.42, z + 0.3], [e * 0.34, y + 0.66, z - 0.12], 0.013, STEEL);
  });
  k.rod([-0.4, y + 0.13, z - 0.25], [0.4, y + 0.13, z - 0.25], 0.018, STEEL).rod([-0.52, y + 0.67, z - 0.12], [0.52, y + 0.67, z - 0.12], 0.022, DARK).rod([-0.52, y + 0.67, z - 0.02], [0.52, y + 0.67, z - 0.02], 0.022, DARK);
}
/** Rows of seats either side of a gangway, with lamps along the ceiling. */
function seats(c: Body, tone: string, from = -1.75, to = 1.75, floor = 0.72) {
  c.box(1.86, 0.04, to - from + 0.5, "#55504a", 0, floor, (from + to) / 2);
  const n = Math.floor((to - from) / 0.58);
  for (let i = 0; i <= n; i++) c.both((e) => c.soft(0.72, 0.12, 0.4, tone, e * 0.54, floor + 0.3, from + i * 0.58, 0.04, "cabin").soft(0.72, 0.56, 0.1, tone, e * 0.54, floor + 0.6, from - 0.2 + i * 0.58, 0.04, "cabin").soft(0.6, 0.12, 0.105, WHITE, e * 0.54, floor + 0.83, from - 0.2 + i * 0.58, 0.02, "cabin"));
  c.both((e) => c.soft(0.1, 0.02, to - from + 0.3, LAMP, e * 0.4, 2.24, (from + to) / 2, 0.005));
}

// ── coaches ──────────────────────────────────────────────────────────────
const SKIN: Omit<ShellSpec, "color"> = { z: [-2.07, 2.07], W: 1.0, sill: 0.62, shoulder: 2.3, crown: 2.5, turn: [0.3, 0.2], belly: 0.05, lean: 0.03, ends: [[0.06, 0.04, 0.03, 0], [0.06, 0.04, 0.03, 0]], bow: [0, 0], step: 1 };
type CoachLook = { body: string; roof: string; belt?: string; band?: string; seat: string; windows?: number; doors?: string; bare?: boolean };
/** Paint of a coach by height: a belt under the windows and a band round them. */
const livery = (o: CoachLook) => (_z: number, q: number, y: number) => (q > 1.3 ? o.roof : o.belt && y > 0.96 && y < 1.14 ? o.belt : o.band && y > 1.3 && y < 2.06 ? o.band : o.body);
const LINES = [0.96, 1.14, 1.3, 2.06];

/** A bellows joins one coach to the next. */
function gangway(k: Body, z: number) {
  for (let i = 0; i < 4; i++) k.soft(1.0 - (i % 2) * 0.06, 1.62 - (i % 2) * 0.06, 0.045, DARK, 0, 1.45, z + (i - 1.5) * 0.045 * Math.sign(z), 0.06);
}
function doorway(k: Body, glass: Body, z: number, tone: string, w = 0.62) {
  k.both((e) => {
    for (const d of [-1, 1]) {
      const at = z + (d * w) / 4;
      k.soft(0.03, 0.72, w / 2 - 0.01, tone, e * 0.985, 1.06, at, 0.01).soft(0.03, 0.1, w / 2 - 0.01, tone, e * 0.972, 2.05, at, 0.01);
      glass.soft(0.016, 0.64, w / 2 - 0.06, GLASS, e * 0.982, 1.72, at, 0.005);
      for (const s of [-1, 1]) k.box(0.03, 0.66, 0.03, tone, e * 0.982, 1.72, at + s * (w / 4 - 0.02));
    }
    for (const d of [-1, 0, 1]) k.box(0.034, 1.42, d ? 0.022 : 0.014, DARK, e * 0.984, 1.39, z + (d * w) / 2);
    k.box(0.09, 0.03, w, STEEL, e * 1.0, 0.64, z);
    k.soft(0.02, 0.05, 0.05, AMBER, e * 0.975, 2.16, z, 0.01);
  });
}
function coach(k: Body, glass: Body, inside: Body, o: CoachLook) {
  chassis(k);
  const s = new Shell({ ...SKIN, color: livery(o), ys: LINES }, k, glass);
  if (o.doors) {
    for (const z of [-1.14, 1.14]) s.window(z - 0.31, z + 0.31, 0.68, 2.1, true);
    s.window(-0.68, -0.05, 1.38, 2.02).window(0.05, 0.68, 1.38, 2.02).window(-1.92, -1.6, 1.38, 2.02).window(1.6, 1.92, 1.38, 2.02);
  } else {
    const n = o.windows ?? 4;
    const step = 3.72 / n;
    for (let i = 0; i < n; i++) s.window(-1.86 + step * i + 0.07, -1.86 + step * (i + 1) - 0.07, 1.36, 2.02);
  }
  s.build();
  if (o.doors) for (const z of [-1.14, 1.14]) doorway(k, glass, z, o.doors);
  gangway(k, -2.12);
  k.soft(0.9, 0.12, 1.3, o.roof, 0, 2.52, -0.7, 0.05).soft(0.7, 0.1, 0.7, o.roof, 0, 2.52, 0.9, 0.05);
  for (let i = 0; i < 5; i++) k.box(0.7, 0.012, 0.03, DARK, 0, 2.583, -1.0 + i * 0.14);
  k.both((e) => k.soft(0.12, 0.08, 0.03, TAIL, e * 0.76, 0.86, -2.08, 0.01));
  if (!o.bare) seats(inside, o.seat);
}

// ── engines ──────────────────────────────────────────────────────────────
const cabSeat = (c: Body, x: number, y: number, z: number, dash: number) => {
  c.soft(0.5, 0.12, 0.42, SEAT, x, y + 0.24, z, 0.04).soft(0.5, 0.56, 0.1, SEAT, x, y + 0.54, z - 0.22, 0.04);
  c.soft(1.5, 0.24, 0.3, "#33302e", 0, y + 0.5, dash, 0.05, "cabin").soft(0.3, 0.16, 0.02, "#7fc4d8", x, y + 0.66, dash - 0.08, 0.01, "cabin");
};

const electric: Draw = (k, glass, inside, p) => {
  chassis(k);
  const slope = (q: V3): V3 => [q[0], q[1], q[2] - (q[2] > 1.4 ? ((q[2] - 1.4) / 0.75) * Math.max(0, q[1] - 1.3) * 0.42 : 0)];
  const s = new Shell({ ...SKIN, z: [-2.07, 2.16], ends: [[0.06, 0.04, 0.03, 0], [0.34, 0.22, 0.1, 0.04]], bow: [0, 0.08], warp: slope, ys: [0.86, 0.98, 1.1, 1.16], color: (_z, q, y) => (q > 1.3 ? SILVER : (y > 0.86 && y < 0.98) || (y > 1.1 && y < 1.16) ? WHITE : p) }, k, glass);
  s.window(1.0, 1.5, 1.4, 2.0).screen("front", -0.74, 0.74, 1.42, 2.02);
  s.build();
  // grilles, cab door, handrails
  k.both((e) => {
    for (const z of [-1.5, -0.75, 0]) {
      k.soft(0.02, 0.52, 0.6, DARK, e * 0.985, 1.68, z, 0.01);
      for (let i = 0; i < 7; i++) k.box(0.03, 0.022, 0.58, STEEL, e * 0.985, 1.47 + i * 0.07, z);
    }
    k.box(0.012, 1.4, 0.012, DARK, e * 0.992, 1.38, 0.88).box(0.012, 1.4, 0.012, DARK, e * 0.985, 1.38, 0.48);
    for (const z of [0.46, 0.92]) k.rod([e * 1.02, 0.95, z], [e * 1.0, 1.75, z], 0.013, CHROME, 5);
    k.soft(0.3, 0.16, 0.05, DARK, e * 0.6, 1.0, 2.2, 0.04).bar("z", 0.06, 0.05, LAMP, e * 0.66, 1.0, 2.22, 0.06, 12).bar("z", 0.045, 0.05, TAIL, e * 0.53, 1.0, 2.23, 0.045, 10);
  });
  k.soft(1.7, 0.2, 0.1, DARK, 0, 0.66, 2.2, 0.04).bar("z", 0.09, 0.06, LAMP, 0, 2.2, 1.78, 0.09, 14);
  for (let i = 0; i < 4; i++) k.soft(0.26, 0.05, 0.02, i % 2 ? AMBER : DARK, -0.45 + i * 0.3, 0.8, 2.235, 0.005, "lacquer");
  k.soft(1.0, 0.14, 1.1, SILVER, 0, 2.52, -1.0, 0.05);
  pantograph(k, 2.48, 0.35);
  gangway(k, -2.12);
  inside.box(1.8, 0.04, 1.3, "#3a3431", 0, 0.74, 1.35);
  inside.box(1.8, 1.6, 0.04, "#6d6a62", 0, 1.5, 0.78, 0);
  cabSeat(inside, 0.42, 0.76, 1.28, 1.82);
};

/** Long nose of the high-speed train. */
const bullet: Draw = (k, glass, inside, p) => {
  chassis(k);
  const t = (z: number) => Math.max(0, Math.min(1, (z - 0.35) / 2.35));
  const fall = (z: number) => t(z) ** 1.7;
  const s = new Shell(
    {
      ...SKIN,
      z: [-2.07, 2.7],
      W: (z) => 1.0 - 0.36 * t(z) ** 2.2,
      sill: 0.42,
      shoulder: (z) => 2.3 - 1.3 * fall(z),
      crown: (z) => 2.5 - 1.38 * fall(z),
      turn: [0.36, 0.26],
      ends: [[0.06, 0.04, 0.03, 0], [0.5, 0.34, 0.26, 0.08]],
      bow: [0, 0.12],
      step: 0.18,
      zs: [0.62, 1.36, 1.7],
      color: (z, q, y) => (q > 2.05 && z > 0.62 && z < 1.36 ? null : q < 0.12 ? DARK : q < 0.33 ? p : q > 1.5 && z > 1.7 ? p : WHITE),
      ys: [0.63, 0.98],
    },
    k,
    glass,
  );
  for (let i = 0; i < 3; i++) s.window(-1.86 + i * 0.62, -1.38 + i * 0.62, 1.42, 1.98);
  s.window(0.16, 0.5, 1.36, 1.82);
  s.build();
  // wrap-round windscreen, lamps, a seam where the nose opens
  s.patch(glass, 0.62, 1.36, 2.05, 3, GLASS, -0.01, 10).patch(k, 0.59, 0.63, 2.0, 3, DARK, 0.004, 8).patch(k, 1.35, 1.39, 2.0, 3, DARK, 0.004, 8).patch(k, 0.6, 1.38, 2.02, 2.07, DARK, 0.004, 8);
  s.patch(k, 1.5, 2.2, 1.25, 1.6, DARK, 0.004, 8).patch(k, 1.6, 2.12, 1.34, 1.52, LAMP, 0.01, 8);
  s.seam(2.3, 0.1, 3);
  s.patch(k, -2.0, 1.5, 0.93, 0.97, p, 0.004);
  pantograph(k, 2.5, -1.2);
  gangway(k, -2.12);
  seats(inside, "#4c5f86", -1.75, -0.5);
  inside.box(1.86, 1.6, 0.04, "#8a8983", 0, 1.5, -0.02);
  inside.box(1.7, 0.04, 1.5, "#3a3431", 0, 0.74, 0.7);
  cabSeat(inside, 0.3, 0.72, 0.42, 0.98);
};

const underground: Draw = (k, glass, inside, p) => {
  chassis(k);
  const look: CoachLook = { body: SILVER, roof: "#8f9598", belt: p, seat: "#3f8a5f" };
  const s = new Shell({ ...SKIN, z: [-2.07, 2.12], color: (z, q, y) => (z > 1.78 && q < 1.4 ? (y < 1.2 ? p : DARK) : livery(look)(z, q, y)), ys: [...LINES, 1.2], zs: [1.78], ends: [[0.06, 0.04, 0.03, 0], [0.22, 0.16, 0.08, 0.04]], bow: [0, 0.07] }, k, glass);
  s.window(-1.45, -0.83, 0.68, 2.1, true).window(0.4, 1.02, 0.68, 2.1, true).window(-0.72, -0.26, 1.38, 2.02).window(-0.16, 0.3, 1.38, 2.02).window(1.2, 1.7, 1.38, 2.02);
  s.screen("front", -0.8, 0.8, 1.32, 2.04);
  s.build();
  doorway(k, glass, -1.14, "#c6cacb");
  doorway(k, glass, 0.71, "#c6cacb");
  gangway(k, -2.12);
  k.soft(0.8, 0.14, 0.03, DARK, 0, 2.2, 2.17, 0.01);
  for (let i = 0; i < 12; i++) if (i % 5 !== 3) k.box(0.028, 0.07, 0.012, AMBER, -0.3 + i * 0.055, 2.2, 2.19);
  k.both((e) => {
    k.soft(0.36, 0.15, 0.04, DARK, e * 0.6, 0.96, 2.15, 0.04).bar("z", 0.055, 0.04, LAMP, e * 0.67, 0.96, 2.165, 0.055, 12).bar("z", 0.045, 0.04, TAIL, e * 0.53, 0.96, 2.175, 0.045, 10);
    k.rod([e * 0.4, 1.42, 2.2], [e * 0.1, 1.7, 2.215], 0.01, DARK, 4);
  });
  k.soft(1.5, 0.16, 0.12, DARK, 0, 0.62, 2.14, 0.04).soft(0.9, 0.12, 1.6, "#8f9598", 0, 2.52, -0.4, 0.05);
  // benches along the walls, poles and hanging straps
  inside.box(1.86, 0.04, 4, "#6b6e70", 0, 0.7, 0);
  inside.both((e) => {
    inside.soft(0.36, 0.12, 1.1, look.seat, e * 0.76, 1.02, -0.2, 0.04, "cabin").soft(0.1, 0.4, 1.1, look.seat, e * 0.9, 1.24, -0.2, 0.03, "cabin");
    for (const z of [-1.5, -0.78, 0.35]) inside.pole(0.016, 0.016, 1.6, CHROME, e * 0.52, 0.72, z, 6);
    for (let i = 0; i < 6; i++) inside.ring("z", 0.05, 0.009, WHITE, e * 0.5, 1.94, -1.3 + i * 0.35, Math.PI * 2, 10);
    inside.soft(0.1, 0.02, 3, LAMP, e * 0.35, 2.24, -0.4, 0.005);
  });
  inside.box(1.86, 1.6, 0.04, "#8a8983", 0, 1.5, 1.08);
  cabSeat(inside, 0.42, 0.72, 1.42, 1.86);
};
const undergroundMiddle: Draw = (k, glass, inside, p) => {
  coach(k, glass, inside, { body: SILVER, roof: "#8f9598", belt: p, doors: "#c6cacb", seat: "#3f8a5f", bare: true });
  inside.box(1.86, 0.04, 4, "#6b6e70", 0, 0.7, 0);
  inside.both((e) => {
    inside.soft(0.36, 0.12, 1.5, "#3f8a5f", e * 0.76, 1.02, 0, 0.04, "cabin").soft(0.1, 0.4, 1.5, "#3f8a5f", e * 0.9, 1.24, 0, 0.03, "cabin");
    for (const z of [-0.8, 0.8]) inside.pole(0.016, 0.016, 1.6, CHROME, e * 0.52, 0.72, z, 6);
    for (let i = 0; i < 9; i++) inside.ring("z", 0.05, 0.009, WHITE, e * 0.5, 1.94, -1.6 + i * 0.4, Math.PI * 2, 10);
    inside.soft(0.1, 0.02, 3.6, LAMP, e * 0.35, 2.24, 0, 0.005);
  });
};

/** Diesel engine with a long bonnet and walkways. */
const diesel: Draw = (k, glass, inside, p) => {
  chassis(k, false);
  k.bar("z", 0.26, 1.2, IRON, 0.4, 0.42, 0, 0.26, 16).bar("z", 0.26, 1.2, IRON, -0.4, 0.42, 0, 0.26, 16);
  k.box(1.98, 0.09, 4.2, p, 0, 0.72).box(2.0, 0.035, 4.22, AMBER, 0, 0.69);
  const hood = new Shell({ z: [-2.0, 0.66], W: 0.68, sill: 0.76, shoulder: 2.0, crown: 2.08, turn: [0.16, 0.12], belly: 0, lean: 0.02, ends: [[0.1, 0.08, 0.06, 0], [0.02, 0, 0, 0]], bow: [0.03, 0], ys: [0.98, 1.1], color: (_z, _q, y) => (y > 0.98 && y < 1.1 ? "#d9b53a" : p), step: 0.8 }, k, glass);
  hood.build();
  k.both((e) => {
    for (let i = 0; i < 5; i++) {
      const z = -1.78 + i * 0.48;
      k.soft(0.016, 0.66, 0.42, p, e * 0.678, 1.5, z, 0.01);
      for (let j = 0; j < 6; j++) k.box(0.024, 0.03, 0.34, DARK, e * 0.68, 1.3 + j * 0.08, z);
    }
    // handrail along the walkway
    k.rod([e * 0.95, 1.44, -2.05], [e * 0.95, 1.44, 0.6], 0.016, WHITE, 5);
    for (let i = 0; i < 6; i++) k.rod([e * 0.95, 0.76, -2.05 + i * 0.53], [e * 0.95, 1.44, -2.05 + i * 0.53], 0.014, WHITE, 5);
    for (let i = 0; i < 3; i++) k.box(0.3, 0.02, 0.2, STEEL, e * 0.86, 0.3 + i * 0.16, 2.0);
    k.rod([e * 0.98, 0.76, 2.08], [e * 0.98, 1.5, 2.08], 0.016, WHITE, 5);
  });
  const cab = new Shell({ z: [0.66, 1.72], W: 0.94, sill: 0.76, shoulder: 2.32, crown: 2.44, turn: [0.2, 0.14], belly: 0, lean: 0.03, ends: [[0.03, 0.02, 0.02, 0], [0.12, 0.08, 0.06, 0]], bow: [0, 0.05], ys: [0.98, 1.1], color: (_z, q, y) => (q > 1.4 ? DARK : y > 0.98 && y < 1.1 ? "#d9b53a" : p), step: 0.6 }, k, glass);
  cab.window(0.8, 1.16, 1.5, 2.08).window(1.24, 1.6, 1.5, 2.08).screen("front", -0.74, -0.06, 1.5, 2.06).screen("front", 0.06, 0.74, 1.5, 2.06);
  cab.build();
  // short nose with lamps, hazard stripes, fans and exhaust on top
  const nose = new Shell({ z: [1.72, 2.16], W: 0.6, sill: 0.76, shoulder: 1.36, crown: 1.42, turn: [0.14, 0.12], belly: 0, lean: 0.02, ends: [[0.02, 0, 0, 0], [0.16, 0.12, 0.1, 0]], bow: [0, 0.04], color: p }, k, glass);
  nose.build();
  k.both((e) => k.bar("z", 0.06, 0.04, LAMP, e * 0.2, 1.18, 2.21, 0.06, 12).bar("z", 0.045, 0.04, TAIL, e * 0.36, 1.0, 2.2, 0.045, 10));
  k.bar("z", 0.08, 0.06, LAMP, 0, 2.24, 1.79, 0.08, 12);
  for (let i = 0; i < 9; i++) k.box(0.2, 0.18, 0.03, i % 2 ? "#e0b52c" : DARK, -0.8 + i * 0.2, 0.72, 2.12);
  for (const z of [-1.5, -0.7]) {
    k.pole(0.32, 0.34, 0.08, STEEL, 0, 2.05, z, 20).pole(0.28, 0.28, 0.085, DARK, 0, 2.052, z, 20);
    for (let i = 0; i < 3; i++) k.add(new CylinderGeometry(0.012, 0.012, 0.6, 4).rotateX(Math.PI / 2).rotateY((i * Math.PI) / 3), STEEL, 0, 2.145, z);
  }
  k.soft(0.2, 0.2, 0.36, DARK, 0, 2.14, 0.1, 0.05).both((e) => k.bar("z", 0.035, 0.3, BRASS, e * 0.12, 2.47, 1.3, 0.055, 10));
  inside.box(1.7, 0.04, 1.0, "#3a3431", 0, 0.92, 1.18);
  cabSeat(inside, 0.4, 0.92, 1.1, 1.56);
};
/** Steel freight container with ribbed sides. */
const container = (k: Body, z: number, len: number, color: string) => {
  const n = Math.round(len / 0.1);
  const [y0, y1] = [0.74, 2.38];
  k.both((e) =>
    sheet(k, n * 2 + 1, 2, (i, j) => [e * (0.93 + ((i >> 1) % 2 ? 0.03 : 0)), (e > 0 ? j : 1 - j) ? y1 : y0, z - len / 2 + (Math.ceil(i / 2) * len) / n + (i % 2 ? 0.012 : 0)], () => color, "lacquer"),
  );
  k.box(1.88, 0.05, len, color, 0, y1, z).box(1.9, 0.06, len, color, 0, y0, z);
  for (const s of [-1, 1]) {
    k.box(1.86, y1 - y0, 0.03, color, 0, (y0 + y1) / 2, z + (s * len) / 2);
    k.both((e) => {
      k.box(0.09, y1 - y0 + 0.06, 0.09, color, e * 0.93, (y0 + y1) / 2, z + s * (len / 2 - 0.03));
      for (const x of [0.2, 0.55]) k.rod([e * x, y0 + 0.05, z + s * (len / 2 + 0.03)], [e * x, y1 - 0.05, z + s * (len / 2 + 0.03)], 0.014, STEEL, 5);
      for (const y of [y0, y1]) k.box(0.1, 0.09, 0.1, IRON, e * 0.93, y, z + s * (len / 2 - 0.03));
    });
  }
  k.both((e) => k.box(0.012, 0.26, len * 0.42, WHITE, e * 0.968, 1.86, z));
  k.both((e) => k.box(0.014, 0.07, len * 0.3, color, e * 0.972, 1.86, z));
};
const flat: Draw = (k) => {
  chassis(k, false);
  k.box(1.86, 0.1, 4.14, IRON, 0, 0.68);
  container(k, -1.03, 1.96, "#1e5c78");
  container(k, 1.03, 1.96, "#9c3227");
};
const tanker: Draw = (k, _g, _c, p) => {
  chassis(k, false);
  k.box(1.5, 0.1, 4.14, IRON, 0, 0.68);
  const tone = "#c9cdce";
  k.bar("z", 0.82, 3.2, tone, 0, 1.56, 0, 0.82, 30);
  for (const e of [-1, 1]) k.add(new SphereGeometry(0.82, 30, 10).scale(1, 1, 0.36), tone, 0, 1.56, e * 1.6);
  for (const z of [-1.5, -0.75, 0.75, 1.5]) k.bar("z", 0.835, 0.05, STEEL, 0, 1.56, z, 0.835, 30);
  k.bar("z", 0.826, 0.56, p, 0, 1.56, 0, 0.826, 30);
  k.pole(0.24, 0.26, 0.16, STEEL, 0, 2.34, 0, 18).pole(0.27, 0.27, 0.04, STEEL, 0, 2.48, 0, 18);
  for (const z of [-1.3, 1.3]) k.box(1.3, 0.3, 0.2, IRON, 0, 0.84, z);
  k.both((e) => {
    // ladder, walkway rail, warning diamond
    for (const z of [0.4, 0.66]) k.rod([e * 0.9, 0.72, z], [e * 0.36, 2.36, z], 0.014, STEEL, 5);
    for (let i = 0; i < 6; i++) k.rod([e * (0.9 - i * 0.1), 0.85 + i * 0.3, 0.4], [e * (0.9 - i * 0.1), 0.85 + i * 0.3, 0.66], 0.012, STEEL, 5);
    k.rod([e * 0.34, 2.52, -1.5], [e * 0.34, 2.52, 1.5], 0.013, STEEL, 5);
    for (const z of [-1.5, -0.6, 0.6, 1.5]) k.rod([e * 0.34, 2.3, z], [e * 0.34, 2.52, z], 0.012, STEEL, 5);
  });
};

/** Steam engine: for the big black one, and in bright colours for the sightseeing train. */
function steamer(k: Body, inside: Body, o: { boiler: string; cab: string; wheels: string; bands: string }) {
  k.box(1.24, 0.16, 4.2, IRON, 0, 0.66);
  const [y, z] = [1.46, 0.72];
  k.bar("z", 0.64, 2.75, o.boiler, 0, y, z, 0.66, 30).bar("z", 0.68, 0.42, IRON, 0, y, 1.92, 0.68, 30).ring("z", 0.62, 0.05, IRON, 0, y, 2.13, Math.PI * 2, 30);
  k.add(new SphereGeometry(0.6, 26, 8, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2).scale(1, 1, 0.24), IRON, 0, y, 2.13);
  // smokebox door: hinge straps, handwheel, number
  k.both((e) => k.box(0.42, 0.035, 0.02, STEEL, e * 0.2, y + e * 0.18, 2.275));
  k.ring("z", 0.1, 0.012, CHROME, 0, y, 2.33).bar("z", 0.03, 0.1, CHROME, 0, y, 2.31, 0.03, 8);
  k.soft(0.36, 0.13, 0.02, "#7c1f18", 0, y - 0.4, 2.235, 0.01).box(0.26, 0.05, 0.026, BRASS, 0, y - 0.4, 2.237);
  for (const b of [-0.5, 0.05, 0.6, 1.15, 1.66]) k.bar("z", 0.672, 0.04, o.bands, 0, y, b, 0.672, 30);
  // funnel, domes, whistle, bell
  k.pole(0.17, 0.2, 0.62, IRON, 0, 2.08, 1.82, 20).pole(0.27, 0.17, 0.16, IRON, 0, 2.68, 1.82, 20);
  k.pole(0.275, 0.275, 0.045, o.bands, 0, 2.84, 1.82, 20);
  k.pole(0.2, 0.25, 0.22, o.boiler, 0, 2.06, 1.12, 20).add(new SphereGeometry(0.2, 18, 9, 0, Math.PI * 2, 0, Math.PI / 2), o.boiler, 0, 2.28, 1.12);
  k.pole(0.22, 0.27, 0.24, BRASS, 0, 2.06, 0.32, 20).add(new SphereGeometry(0.22, 18, 9, 0, Math.PI * 2, 0, Math.PI / 2), BRASS, 0, 2.3, 0.32);
  k.pole(0.025, 0.025, 0.2, BRASS, 0.14, 2.1, -0.22, 8).pole(0.045, 0.045, 0.12, BRASS, 0.14, 2.28, -0.22, 8);
  k.both((e) => k.rod([e * 0.2, 2.08, 1.48], [e * 0.2, 2.34, 1.48], 0.02, IRON, 5)).add(new SphereGeometry(0.12, 12, 8).scale(1, 1.1, 1), BRASS, 0, 2.24, 1.48);
  k.both((e) => {
    // running board, handrail, pipes, sand pipe
    k.box(0.4, 0.05, 2.9, o.wheels, e * 0.74, 1.0, 0.72).box(0.03, 0.08, 2.9, o.bands, e * 0.94, 0.98, 0.72);
    k.rod([e * 0.7, 1.66, -0.55], [e * 0.7, 1.66, 2.05], 0.016, CHROME, 6);
    for (const p of [-0.4, 0.4, 1.2, 2.0]) k.rod([e * 0.62, 1.64, p], [e * 0.7, 1.66, p], 0.014, CHROME, 5);
    k.rod([e * 0.67, 1.3, -0.5], [e * 0.67, 1.3, 1.5], 0.025, "#9a5b34", 6).rod([e * 0.67, 1.3, 1.5], [e * 0.72, 0.95, 1.62], 0.025, "#9a5b34", 6);
    // spoked driving wheels with counterweights, joined by rods
    const R = 0.42;
    for (const w of [-1.42, -0.5, 0.42]) {
      k.ring("x", R - 0.035, 0.04, STEEL, e * 0.78, R, w, Math.PI * 2, 26).ring("x", R - 0.09, 0.03, o.wheels, e * 0.78, R, w, Math.PI * 2, 22).bar("x", 0.09, 0.13, o.wheels, e * 0.79, R, w, 0.09, 12);
      for (let i = 0; i < 10; i++) k.rod([e * 0.78, R, w], [e * 0.78, R + Math.cos((i / 10) * 6.283) * (R - 0.09), w + Math.sin((i / 10) * 6.283) * (R - 0.09)], 0.018, o.wheels, 5);
      k.bar("x", 0.045, 0.2, CHROME, e * 0.86, R - 0.16, w, 0.045, 10);
      k.bar("x", 0.04, 1.4, IRON, 0, R, w, 0.04, 6);
    }
    k.soft(0.035, 0.075, 1.98, CHROME, e * 0.92, R - 0.16, -0.5, 0.015);
    k.rod([e * 0.96, R - 0.16, 0.42], [e * 0.96, 0.52, 1.36], 0.028, CHROME, 6).rod([e * 0.93, 0.52, 1.1], [e * 0.93, 0.52, 1.56], 0.02, CHROME, 6);
    // cylinder and leading wheel
    k.bar("z", 0.19, 0.62, o.cab, e * 0.82, 0.58, 1.76, 0.19, 18).bar("z", 0.2, 0.05, o.bands, e * 0.82, 0.58, 2.06, 0.2, 18).bar("z", 0.2, 0.05, o.bands, e * 0.82, 0.58, 1.46, 0.2, 18).bar("z", 0.11, 0.56, o.cab, e * 0.8, 0.84, 1.76, 0.11, 14);
    railWheel(k, e * 0.74, 0.24, 1.2, 0.22, o.wheels);
    k.bar("z", 0.085, 0.13, IRON, e * 0.5, 0.95, 2.2, 0.085, 14).bar("z", 0.065, 0.03, LAMP, e * 0.5, 0.95, 2.275, 0.065, 12);
  });
  // cowcatcher
  k.box(1.7, 0.14, 0.12, o.wheels, 0, 0.72, 2.18);
  for (let i = -6; i <= 6; i++) k.rod([i * 0.11, 0.66, 2.22], [i * 0.115, 0.1, 2.52 - Math.abs(i) * 0.045], 0.019, o.wheels, 5);
  k.rod([-0.69, 0.1, 2.25], [0, 0.1, 2.53], 0.025, o.wheels, 5).rod([0.69, 0.1, 2.25], [0, 0.1, 2.53], 0.025, o.wheels, 5);
  // cab: open sides, spectacle windows, curved roof
  k.box(1.8, 0.08, 1.4, IRON, 0, 0.78, -1.36);
  k.both((e) => {
    k.soft(0.05, 0.66, 1.3, o.cab, e * 0.9, 1.14, -1.36, 0.02).box(0.056, 0.03, 1.2, o.bands, e * 0.902, 1.4, -1.36).box(0.056, 0.03, 1.2, o.bands, e * 0.902, 0.88, -1.36);
    k.soft(0.05, 1.5, 0.12, o.cab, e * 0.9, 1.56, -0.74, 0.02).soft(0.05, 1.5, 0.12, o.cab, e * 0.9, 1.56, -1.96, 0.02).soft(0.05, 0.16, 1.3, o.cab, e * 0.9, 2.22, -1.36, 0.02);
    k.soft(0.16, 0.03, 1.0, "#7b5637", e * 0.93, 1.48, -1.36, 0.01, "wood");
    k.ring("z", 0.17, 0.025, o.bands, e * 0.56, 1.98, -0.68, Math.PI * 2, 20).bar("z", 0.16, 0.02, GLASS, e * 0.56, 1.98, -0.69, 0.16, 16);
    k.rod([e * 0.95, 0.8, -2.02], [e * 0.95, 1.7, -2.02], 0.015, CHROME, 5);
    k.box(0.3, 0.025, 0.24, IRON, e * 0.86, 0.4, -1.98);
  });
  k.soft(1.8, 1.5, 0.05, o.cab, 0, 1.56, -0.72, 0.02);
  sheet(k, 5, 13, (i, j) => {
    const a = (j / 12 - 0.5) * 1.5;
    return [Math.sin(a) * 1.55, 2.34 + (Math.cos(a) - Math.cos(0.75)) * 0.95, -2.12 + i * 0.39];
  }, () => IRON, "rubber");
  // firebox door and gauges, in front of the driver
  inside.pole(0.6, 0.6, 0.04, IRON, 0, 0.82, -0.9).soft(0.5, 0.36, 0.05, IRON, 0, 1.2, -0.77, 0.04).soft(0.3, 0.18, 0.06, AMBER, 0, 1.2, -0.79, 0.05);
  for (const x of [-0.3, 0, 0.3]) inside.bar("z", 0.07, 0.04, WHITE, x, 1.72, -0.78, 0.07, 14).ring("z", 0.07, 0.012, BRASS, x, 1.72, -0.81);
  inside.rod([-0.2, 1.5, -0.8], [0.3, 1.62, -0.86], 0.018, CHROME).soft(0.44, 0.1, 0.4, "#7b5637", 0.5, 1.06, -1.5, 0.03, "wood");
}
const tender: Draw = (k, _g, _c, p) => {
  chassis(k, false);
  k.box(1.84, 0.1, 4.1, IRON, 0, 0.7);
  k.both((e) => {
    k.soft(0.05, 1.0, 3.9, p, e * 0.93, 1.24, 0, 0.02).rod([e * 0.93, 1.76, -1.95], [e * 0.93, 1.76, 1.95], 0.03, p, 8);
    for (const y of [0.86, 1.6]) k.box(0.056, 0.025, 3.7, BRASS, e * 0.932, y, 0);
    for (const z of [-1.85, 1.85]) k.box(0.056, 0.74, 0.025, BRASS, e * 0.932, 1.23, z);
    for (let i = 0; i < 14; i++) k.bar("x", 0.012, 0.02, STEEL, e * 0.957, 0.8, -1.8 + i * 0.277, 0.012, 5);
  });
  k.soft(1.86, 1.0, 0.05, p, 0, 1.24, -1.94, 0.02).soft(1.86, 1.0, 0.05, p, 0, 1.24, 1.94, 0.02).box(1.8, 0.7, 3.8, IRON, 0, 1.1, 0);
  // a heap of coal
  for (let i = 0; i < 90; i++) {
    const [x, z] = [(((i * 37) % 100) / 100 - 0.5) * 1.6, (((i * 61) % 97) / 97 - 0.5) * 3.5];
    const h = 1.45 + 0.42 * (1 - (x / 0.95) ** 2) * (1 - (z / 2) ** 2);
    k.add(new SphereGeometry(0.12 + ((i * 13) % 7) * 0.014, 5, 3).rotateX(i).rotateY(i * 2), i % 4 ? "#1a1b1d" : "#2a2c2f", x, h, z, "rubber");
  }
};
/** Old wooden coach with a clerestory roof. */
const saloonCar: Draw = (k, glass, inside) => {
  chassis(k);
  const wood = "#6d3520";
  const s = new Shell({ ...SKIN, shoulder: 2.22, crown: 2.36, turn: [0.2, 0.14], belly: 0, lean: 0, color: (_z, q, y) => (q > 1.2 ? IRON : y > 1.22 && y < 1.28 ? "#c9a45a" : wood), ys: [1.22, 1.28] }, k, glass);
  for (let i = 0; i < 6; i++) s.window(-1.84 + i * 0.62, -1.84 + i * 0.62 + 0.48, 1.38, 2.0);
  s.build();
  k.soft(1.0, 0.22, 3.8, IRON, 0, 2.44, 0, 0.05).soft(1.2, 0.05, 4.0, IRON, 0, 2.57, 0, 0.02);
  k.both((e) => {
    for (let i = 0; i < 9; i++) k.soft(0.02, 0.1, 0.3, GLASS, e * 0.5, 2.46, -1.6 + i * 0.4, 0.005);
    for (let i = 0; i < 13; i++) k.box(0.014, 0.5, 0.016, "#4e2413", e * 0.996, 0.94, -1.86 + i * 0.31);
    k.soft(0.1, 0.08, 0.03, TAIL, e * 0.76, 0.86, -2.09, 0.01);
  });
  gangway(k, -2.12);
  seats(inside, "#7a2f2c");
};
/** Open coach with benches under a striped roof. */
const open = (tone: string): Draw => (k, _glass, inside) => {
  chassis(k);
  k.box(1.96, 0.08, 4.14, "#7b5637", 0, 0.7);
  k.both((e) => {
    for (let i = 0; i < 9; i++) k.soft(0.045, 0.46, 0.44, i % 2 ? tone : WHITE, e * 0.95, 0.96, -1.84 + i * 0.46, 0.015);
    k.soft(0.09, 0.05, 4.1, "#8a5f38", e * 0.95, 1.22, 0, 0.02, "wood");
    for (const z of [-1.98, -0.66, 0.66, 1.98]) k.pole(0.028, 0.032, 1.18, BRASS, e * 0.92, 1.2, z, 10);
    for (let i = 0; i < 9; i++) k.add(new SphereGeometry(0.045, 10, 7), LAMP, e * 1.02, 2.28, -1.8 + i * 0.45);
  });
  // canvas roof in stripes with a scalloped edge
  const n = 18;
  sheet(k, n + 1, 13, (i, j) => {
    const a = (j / 12 - 0.5) * 2;
    return [a * 1.08, 2.36 + (1 - a * a) * 0.24 - (Math.abs(a) > 0.99 ? 0.1 + (i % 2) * 0.05 : 0), -2.12 + (i / n) * 4.24];
  }, (i) => ((i >> 1) % 2 ? tone : WHITE), "plaster");
  for (const z of [-1.4, -0.45, 0.5, 1.45]) {
    for (let i = 0; i < 3; i++) inside.box(1.76, 0.035, 0.12, "#a06f42", 0, 1.06, z - 0.14 + i * 0.14).box(1.76, 0.12, 0.03, "#a06f42", 0, 1.2 + i * 0.15, z - 0.26);
    inside.both((e) => inside.box(0.06, 0.34, 0.4, IRON, e * 0.7, 0.88, z));
  }
};

type TrainSpec = { paint: string; cars: Draw[]; flipLast?: boolean; seat: V3; funnel?: V3 };
const BLUE_COACH: CoachLook = { body: "#d9d6cd", roof: "#8f9598", belt: "#a3261d", band: "#24476f", seat: "#3c5c8c" };
const SPECS: Record<TrainKind, TrainSpec> = {
  regular: { paint: "#a3261d", seat: [0.42, 0.72, 1.26], cars: [electric, (k, g, c) => coach(k, g, c, BLUE_COACH), (k, g, c) => coach(k, g, c, BLUE_COACH)] },
  ktx: { paint: "#1c3f86", seat: [0.3, 0.68, 0.4], flipLast: true, cars: [bullet, (k, g, c, p) => coach(k, g, c, { body: WHITE, roof: WHITE, belt: p, seat: "#4c5f86", windows: 6 }), bullet] },
  steam: { paint: "#1d4a38", seat: [0.5, 0.86, -1.48], funnel: [0, 2.9, 1.82], cars: [(k, _g, c, p) => steamer(k, c, { boiler: "#24282b", cab: p, wheels: "#8f2a20", bands: BRASS }), tender, saloonCar] },
  metro: { paint: "#2a7f49", seat: [0.42, 0.68, 1.42], flipLast: true, cars: [underground, undergroundMiddle, underground] },
  freight: { paint: "#c2621c", seat: [0.4, 0.88, 1.08], cars: [diesel, flat, tanker] },
  tour: { paint: "#b83a30", seat: [0.5, 0.86, -1.48], funnel: [0, 2.9, 1.82], cars: [(k, _g, c, p) => steamer(k, c, { boiler: "#2b7488", cab: p, wheels: p, bands: BRASS }), open("#3f8a5b"), open("#c06a90")] },
};

const engine = once((kind: TrainKind, i: number, paint: string, far: boolean, light = false): [BufferGeometry, BufferGeometry | null] => {
  const spec = SPECS[kind];
  const k = new Body();
  k.coarse = far ? 0.13 : light ? 0.05 : 0;
  const g = far ? k : new Body();
  // open cabs and benches show from afar; seats behind dark glass do not
  spec.cars[i](k, g, far && kind !== "steam" && kind !== "tour" ? new Body() : k, paint);
  const out: [BufferGeometry, BufferGeometry | null] = [k.bake(), g === k || !g.size ? null : g.bake()];
  if (spec.flipLast && i === spec.cars.length - 1) for (const geo of out) geo?.rotateY(Math.PI);
  return out;
});

export const trainModel = once((kind: TrainKind, paint?: string, light = false): TrainModel => {
  const spec = SPECS[kind];
  const tone = paint ?? spec.paint;
  // each version is built only when somebody looks at it
  const cars = spec.cars.map((_, i) => ({
    get body() {
      return engine(kind, i, tone, false, light)[0];
    },
    get glass() {
      return engine(kind, i, tone, false, light)[1];
    },
    get far() {
      return engine(kind, i, tone, true)[0];
    },
  }));
  return { cars, seat: spec.seat, funnel: spec.funnel };
});
