import { CylinderGeometry, ExtrudeGeometry, MeshBasicMaterial, MeshStandardMaterial, Shape, SphereGeometry, type BufferGeometry } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { CarKind, TrainKind } from "@/lib/rides";
import { Kit } from "./kit";

/** Cars and trains, each baked into one mesh. The front looks along +z and the wheels stand on y = 0. */
export const vehicleMat = new MeshStandardMaterial({ vertexColors: true, metalness: 0.25, roughness: 0.38 });
/** Lamps keep their colour in the dark. */
export const glowMat = new MeshBasicMaterial({ vertexColors: true });

const GLASS = "#22323f";
const DARK = "#23292f";
const TYRE = "#15181b";
const CHROME = "#c9ced2";
const WHITE = "#f6f4ee";
const LAMP = "#fff3cf";
const TAIL = "#e2382c";

class Body extends Kit {
  /** A side view, as [z, y] corners, given a width. */
  side(points: [number, number][], w: number, color: string, x = 0) {
    const s = new Shape();
    points.forEach(([z, y], i) => (i ? s.lineTo(z, y) : s.moveTo(z, y)));
    s.closePath();
    const b = Math.min(0.06, w / 4);
    const g = new ExtrudeGeometry(s, { depth: w - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2 });
    return this.add(g.translate(0, 0, b - w / 2).rotateY(-Math.PI / 2), color, x);
  }
  soft(w: number, h: number, d: number, color: string, x = 0, y = 0, z = 0, r = 0.12) {
    return this.add(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2, h / 2, d / 2)), color, x, y, z);
  }
  /** Round bar lying across (axis x) or along (axis z). */
  bar(axis: "x" | "z", r: number, len: number, color: string, x = 0, y = 0, z = 0, r2 = r) {
    const g = new CylinderGeometry(r2, r, len, 18);
    return this.add(axis === "x" ? g.rotateZ(Math.PI / 2) : g.rotateX(Math.PI / 2), color, x, y, z);
  }
  both(f: (e: 1 | -1) => void) {
    f(-1);
    f(1);
    return this;
  }
}

// ── cars ─────────────────────────────────────────────────────────────────
export type CarModel = {
  body: BufferGeometry;
  glow: BufferGeometry;
  /** For cars seen from afar: body and wheels in one. */
  parked: BufferGeometry;
  /** Middle of each wheel, and its radius. */
  wheels: [number, number, number][];
  wheelR: number;
  /** Where the rider's head sticks out. */
  head: [number, number, number];
  half: number;
};

const wheel = (k: Body, r: number, x = 0, y = 0, z = 0) => {
  k.bar("x", r, 0.3, TYRE, x, y, z).bar("x", r * 0.58, 0.33, CHROME, x, y, z);
  for (let i = 0; i < 3; i++) k.add(new CylinderGeometry(0.035, 0.035, r * 1.1, 5).rotateX((i * Math.PI) / 3).scale(4.9, 1, 1), DARK, x, y, z);
  return k;
};
export const wheelGeometry = once((r: number) => wheel(new Body(), r).bake());

type Spec = { axles: number[]; r: number; track: number; head: [number, number, number]; half: number; paint: string; build: (k: Body, g: Body, paint: string) => void };

const lamps = (g: Body, x: number, y: number, front: number, back: number, w = 0.38, h = 0.17) =>
  g.both((e) => g.soft(w, h, 0.08, LAMP, e * x, y, front, 0.04).soft(w, h * 0.9, 0.08, TAIL, e * x, y + 0.04, back, 0.04));

function saloon(k: Body, g: Body, paint: string, lower = paint) {
  k.side([[-1.93, 0.4], [1.9, 0.4], [1.94, 0.78], [1.05, 0.98], [-1.5, 1.02], [-1.93, 0.92]], 1.84, paint);
  k.side([[-1.95, 0.32], [1.95, 0.32], [1.95, 0.52], [-1.95, 0.52]], 1.9, lower === paint ? DARK : lower);
  k.side([[-1.42, 0.98], [1.0, 0.96], [0.32, 1.52], [-0.95, 1.52]], 1.6, GLASS);
  k.side([[-1.0, 1.5], [0.38, 1.5], [0.26, 1.62], [-0.9, 1.62]], 1.62, paint);
  k.both((e) => {
    k.box(0.05, 0.56, 0.1, paint, e * 0.8, 1.25, -0.3);
    k.soft(0.2, 0.14, 0.12, paint, e * 1.02, 1.05, 0.72, 0.05);
    k.box(0.03, 0.04, 0.24, CHROME, e * 0.94, 0.86, -0.55);
  });
  k.box(0.9, 0.16, 0.06, DARK, 0, 0.62, 1.97);
  lamps(g, 0.66, 0.74, 1.94, -1.95);
}

const CAR_SPECS: Record<CarKind, Spec> = {
  sedan: { axles: [1.18, -1.2], r: 0.38, track: 0.84, head: [0, 1.98, -0.3], half: 2, paint: "#f0a32b", build: (k, g, p) => saloon(k, g, p) },
  taxi: {
    axles: [1.18, -1.2],
    r: 0.38,
    track: 0.84,
    head: [0, 1.98, -0.55],
    half: 2,
    paint: "#f4c531",
    build: (k, g, p) => {
      saloon(k, g, p);
      // chequered belt and roof sign
      for (let i = 0; i < 14; i++) for (const y of [0, 1]) if ((i + y) % 2) k.both((e) => k.box(0.02, 0.1, 0.2, DARK, e * 0.925, 0.66 + y * 0.1, -1.3 + i * 0.2));
      k.box(0.86, 0.06, 0.34, DARK, 0, 1.68, 0.05);
      g.soft(0.78, 0.26, 0.26, "#fff0a8", 0, 1.83, 0.05, 0.08);
    },
  },
  police: {
    axles: [1.18, -1.2],
    r: 0.38,
    track: 0.84,
    head: [0, 1.98, -0.6],
    half: 2,
    paint: WHITE,
    build: (k, g, p) => {
      saloon(k, g, p);
      k.both((e) => k.box(0.02, 0.2, 3.5, "#1f57b8", e * 0.925, 0.74, 0).box(0.02, 0.05, 3.5, "#f2c230", e * 0.927, 0.6, 0));
      k.side([[1.12, 0.985], [1.8, 0.835], [1.8, 0.86], [1.12, 1.01]], 1.2, "#1f57b8");
      k.box(1.3, 0.06, 0.32, DARK, 0, 1.68, 0.05);
      g.soft(0.56, 0.2, 0.28, "#ff3b30", -0.34, 1.8, 0.05, 0.07).soft(0.56, 0.2, 0.28, "#2f7bff", 0.34, 1.8, 0.05, 0.07);
    },
  },
  sports: {
    axles: [1.3, -1.25],
    r: 0.4,
    track: 0.88,
    head: [0, 1.62, -0.45],
    half: 2.1,
    paint: "#d92b2b",
    build: (k, g, p) => {
      k.side([[-2, 0.3], [2.08, 0.26], [2.1, 0.42], [1.2, 0.74], [-1.4, 0.86], [-2, 0.8]], 1.92, p);
      k.side([[-1.55, 0.82], [0.95, 0.74], [0.05, 1.18], [-0.75, 1.2]], 1.44, GLASS);
      k.side([[-0.8, 1.17], [0.06, 1.15], [-0.02, 1.25], [-0.72, 1.27]], 1.42, p);
      k.box(0.2, 0.02, 1.1, WHITE, -0.22, 0.71, 1.42, 0.31).box(0.2, 0.02, 1.1, WHITE, 0.22, 0.71, 1.42, 0.31);
      // wing, side intakes and exhausts
      k.both((e) => {
        k.box(0.06, 0.34, 0.2, DARK, e * 0.6, 0.98, -1.75);
        k.box(0.03, 0.2, 0.55, DARK, e * 0.96, 0.6, -0.5);
        k.bar("z", 0.08, 0.2, CHROME, e * 0.32, 0.36, -2.06);
      });
      k.soft(1.86, 0.07, 0.42, p, 0, 1.17, -1.8, 0.03);
      k.box(1.5, 0.12, 0.06, DARK, 0, 0.36, 2.12);
      lamps(g, 0.68, 0.56, 1.86, -2.04, 0.42, 0.12);
    },
  },
  bus: {
    axles: [1.75, -1.7],
    r: 0.42,
    track: 0.9,
    head: [0.4, 2.98, 1.3],
    half: 2.95,
    paint: "#2f6fc4",
    build: (k, g, p) => {
      k.soft(2.04, 2.05, 5.8, p, 0, 1.42, 0, 0.2);
      k.soft(2.0, 0.2, 5.6, WHITE, 0, 2.46, 0, 0.09);
      k.box(2.07, 0.16, 5.4, WHITE, 0, 1.02, 0);
      // window band with pillars, windscreen, door
      k.box(2.08, 0.78, 5.1, GLASS, 0, 1.76, -0.1);
      for (let i = 0; i < 6; i++) k.box(2.1, 0.8, 0.07, p, 0, 1.76, -2.2 + i * 0.9);
      k.soft(1.8, 1.06, 0.1, GLASS, 0, 1.62, 2.88, 0.05).soft(1.7, 0.6, 0.1, GLASS, 0, 1.8, -2.88, 0.05);
      k.box(0.05, 1.5, 0.8, GLASS, 1.03, 1.25, 2.28).box(0.07, 1.5, 0.05, CHROME, 1.03, 1.25, 2.28);
      k.both((e) => k.box(0.08, 0.42, 0.2, DARK, e * 1.14, 1.9, 2.95));
      k.soft(1.1, 0.24, 2, "#d7dde0", 0, 2.62, -1.2, 0.1);
      g.soft(1.4, 0.26, 0.08, "#ffcf66", 0, 2.3, 2.9, 0.04);
      lamps(g, 0.72, 0.72, 2.9, -2.9, 0.34, 0.2);
    },
  },
  fire: {
    axles: [1.7, -1.35],
    r: 0.44,
    track: 0.9,
    head: [0, 2.8, 1.75],
    half: 2.85,
    paint: "#cf2b22",
    build: (k, g, p) => {
      k.soft(2, 1.85, 1.75, p, 0, 1.38, 1.9, 0.16);
      k.box(2.04, 0.66, 1.2, GLASS, 0, 1.78, 1.95).soft(1.76, 0.74, 0.1, GLASS, 0, 1.76, 2.76, 0.05);
      k.box(2.06, 0.68, 0.08, p, 0, 1.78, 1.85);
      k.soft(1.98, 1.5, 3.7, p, 0, 1.22, -0.92, 0.1);
      // roller shutters, white belt, silver step
      k.both((e) => {
        for (let i = 0; i < 3; i++) k.box(0.04, 0.72, 0.96, CHROME, e * 1.0, 1.48, 0.25 - i * 1.12);
        for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) k.box(0.05, 0.02, 0.96, "#8d959b", e * 1.0, 1.24 + j * 0.16, 0.25 - i * 1.12);
      });
      k.box(2.05, 0.13, 5.5, WHITE, 0, 0.92, 0);
      k.box(2.02, 0.12, 5.6, DARK, 0, 0.5, 0);
      // ladder on its turntable, reaching over the cab
      k.pole(0.5, 0.56, 0.24, DARK, 0, 1.96, -2, 18);
      const up = 0.09;
      k.both((e) => k.box(0.09, 0.14, 4.7, CHROME, e * 0.36, 2.5, -0.2, -up));
      for (let i = 0; i < 12; i++) k.box(0.7, 0.07, 0.07, CHROME, 0, 2.31 + i * 0.4 * up, -2.35 + i * 0.4);
      k.box(1.3, 0.05, 0.34, DARK, 0, 2.33, 2.2);
      g.soft(0.5, 0.2, 0.28, "#ff3b30", -0.42, 2.44, 2.2, 0.07).soft(0.5, 0.2, 0.28, "#ff3b30", 0.42, 2.44, 2.2, 0.07);
      lamps(g, 0.7, 0.8, 2.79, -2.8, 0.36, 0.2);
    },
  },
  camper: {
    axles: [1.45, -1.4],
    r: 0.4,
    track: 0.86,
    head: [0, 2.98, 0.2],
    half: 2.5,
    paint: "#4f9c93",
    build: (k, g, p) => {
      k.side([[0.7, 0.42], [2.4, 0.42], [2.42, 0.95], [1.95, 1.12], [1.35, 1.95], [0.7, 1.95]], 1.86, WHITE);
      k.side([[1.02, 1.15], [1.86, 1.15], [1.36, 1.82], [1.02, 1.82]], 1.9, GLASS);
      k.side([[1.98, 1.14], [1.42, 1.9], [1.46, 1.94], [2.03, 1.18]], 1.5, GLASS);
      k.soft(2.02, 1.95, 3.3, WHITE, 0, 1.42, -0.82, 0.14);
      k.soft(1.98, 0.72, 1.5, WHITE, 0, 2.15, 1.05, 0.16);
      // painted waist, sleeping-berth window, side windows, awning, door
      k.box(2.05, 0.4, 3.2, p, 0, 0.86, -0.82).box(1.89, 0.3, 1.1, p, 0, 0.78, 1.55);
      k.soft(1.3, 0.34, 0.06, GLASS, 0, 2.18, 1.8, 0.03);
      k.both((e) => k.soft(0.06, 0.52, 0.86, GLASS, e * 1.01, 1.72, -1.55, 0.03));
      k.soft(0.05, 1.5, 0.66, "#e4e0d6", 1.02, 1.28, -0.1, 0.02).soft(0.06, 0.46, 0.4, GLASS, 1.03, 1.74, -0.1, 0.03);
      for (let i = 0; i < 6; i++) k.box(0.62, 0.05, 0.4, i % 2 ? WHITE : p, -1.24, 2.16, -2 + i * 0.4);
      k.soft(0.8, 0.16, 0.8, "#d7dde0", 0, 2.5, -1.2, 0.06);
      // spare wheel
      k.bar("z", 0.38, 0.2, TYRE, 0, 1.3, -2.55).bar("z", 0.24, 0.23, p, 0, 1.3, -2.55);
      lamps(g, 0.66, 0.78, 2.42, -2.48, 0.34, 0.18);
    },
  },
  truck: {
    axles: [1.75, -1.0, -1.85],
    r: 0.42,
    track: 0.88,
    head: [0, 2.62, 1.6],
    half: 2.85,
    paint: "#4a9a4f",
    build: (k, g, p) => {
      k.side([[0.95, 0.46], [2.72, 0.46], [2.74, 1.18], [2.42, 2.1], [0.95, 2.14]], 1.92, p);
      k.side([[1.3, 1.24], [2.6, 1.24], [2.36, 1.92], [1.3, 1.92]], 1.96, GLASS);
      k.side([[2.72, 1.26], [2.48, 1.96], [2.53, 1.98], [2.77, 1.28]], 1.6, GLASS);
      k.box(1.3, 0.3, 0.06, DARK, 0, 0.86, 2.79);
      k.box(1.2, 0.2, 3.9, DARK, 0, 0.6, -0.8);
      k.soft(2.1, 1.95, 3.55, WHITE, 0, 1.72, -0.98, 0.07);
      k.box(2.13, 0.34, 3.4, p, 0, 1.2, -0.98);
      // a parcel on each side of the box, and door bars at the back
      k.both((e) => {
        k.soft(0.05, 0.78, 0.9, "#c98f54", e * 1.06, 1.98, -0.98, 0.02).box(0.06, 0.78, 0.13, "#f0d7a8", e * 1.07, 1.98, -0.98);
        k.box(0.05, 1.5, 0.05, CHROME, e * 0.12, 1.75, -2.78);
        k.box(0.08, 0.4, 0.2, DARK, e * 1.08, 1.6, 2.6);
      });
      lamps(g, 0.72, 0.82, 2.77, -2.76, 0.32, 0.2);
    },
  },
};

export const carModel = once((kind: CarKind, paint?: string): CarModel => {
  const spec = CAR_SPECS[kind];
  const wheels = spec.axles.flatMap((z) => [-1, 1].map((e): [number, number, number] => [e * spec.track, spec.r, z]));
  const draw = (rolling: boolean) => {
    const k = new Body();
    const g = new Body();
    spec.build(k, g, paint ?? spec.paint);
    // dark wheel arches
    for (const [x, y, z] of wheels) {
      k.bar("x", spec.r + 0.09, 0.2, DARK, x * 0.98, y + 0.03, z);
      if (!rolling) wheel(k, spec.r, x, y, z);
    }
    return [k.bake(), g.bake()];
  };
  const [body, glow] = draw(true);
  return { body, glow, parked: draw(false)[0], wheels, wheelR: spec.r, head: spec.head, half: spec.half };
});

// ── trains ───────────────────────────────────────────────────────────────
export type TrainModel = {
  /** Engine first, then two coaches. */
  cars: { body: BufferGeometry; glow: BufferGeometry }[];
  head: [number, number, number];
  /** Top of the funnel, for engines that smoke. */
  funnel?: [number, number, number];
};
type Draw = (k: Body, g: Body, paint: string) => void;

/** Frame, bogies and couplings shared by everything on rails. */
function chassis(k: Body, color = DARK) {
  k.box(1.7, 0.22, 4.1, color, 0, 0.52);
  for (const z of [-1.35, 1.35]) {
    k.box(1.5, 0.2, 1.15, "#3a4148", 0, 0.34, z);
    k.both((e) => {
      for (const d of [-0.36, 0.36]) k.bar("x", 0.25, 0.14, "#6b747b", e * 0.75, 0.25, z + d);
    });
  }
  k.box(0.2, 0.12, 4.5, DARK, 0, 0.46);
}
function coach(k: Body, g: Body, o: { body: string; roof: string; belt?: string; doors?: string; windows?: number }) {
  chassis(k);
  k.soft(2, 1.78, 4.14, o.body, 0, 1.5, 0, 0.14);
  k.add(new CylinderGeometry(1, 1, 4.1, 24).rotateX(Math.PI / 2).scale(0.98, 0.34, 1), o.roof, 0, 2.3);
  if (o.belt) k.box(2.04, 0.2, 4.06, o.belt, 0, 1.0);
  const n = o.windows ?? 4;
  const step = 3.7 / n;
  // [middle, width]; between the doors if there are any
  const windows = o.doors ? [[-1.68, 0.5], [0, 1.1], [1.68, 0.5]] : Array.from({ length: n }, (_, i) => [-1.85 + step * (i + 0.5), step * 0.76]);
  for (const [z, w] of windows) k.both((e) => k.soft(0.06, 0.7, w, GLASS, e * 0.995, 1.74, z, 0.03));
  if (o.doors)
    k.both((e) => {
      for (const z of [-1, 1]) k.box(0.05, 1.36, 0.62, o.doors!, e * 1.0, 1.42, z).box(0.07, 1.36, 0.03, DARK, e * 1.0, 1.42, z).box(0.06, 0.5, 0.42, GLASS, e * 1.012, 1.74, z);
    });
  g.both((e) => g.soft(0.16, 0.12, 0.05, TAIL, e * 0.8, 0.92, -2.07, 0.02));
}

const ktxCab: Draw = (k, g, p) => {
  chassis(k);
  k.side([[-2.07, 0.5], [2.5, 0.5], [2.62, 0.72], [1.95, 1.28], [0.75, 2.24], [0.2, 2.5], [-2.07, 2.52]], 1.98, WHITE);
  k.side([[-2.07, 0.62], [2.52, 0.62], [2.5, 0.86], [1.9, 1.06], [-2.07, 1.06]], 2.02, p);
  k.side([[1.62, 1.55], [0.86, 2.16], [0.92, 2.24], [1.7, 1.62]], 1.36, GLASS);
  for (let i = 0; i < 3; i++) k.both((e) => k.soft(0.05, 0.56, 0.6, GLASS, e * 0.99, 1.78, -1.6 + i * 0.78, 0.03));
  g.both((e) => g.soft(0.36, 0.12, 0.3, LAMP, e * 0.62, 1.12, 2.12, 0.05));
};
const metroCab: Draw = (k, g, p) => {
  coach(k, g, { body: "#d3d8da", roof: "#aeb5b9", belt: p, doors: "#e6eaeb" });
  k.soft(1.9, 1.86, 0.3, p, 0, 1.52, 2.0, 0.12);
  k.soft(1.62, 0.84, 0.1, GLASS, 0, 1.82, 2.13, 0.05);
  g.soft(0.9, 0.2, 0.06, "#ffcf66", 0, 2.32, 2.14, 0.03);
  g.both((e) => g.soft(0.34, 0.18, 0.06, LAMP, e * 0.62, 0.98, 2.15, 0.04));
};
const box = (k: Body, z: number, len: number, color: string, y = 1.5, h = 1.6) => {
  k.box(1.9, h, len, color, 0, y, z);
  const n = Math.round(len / 0.26);
  for (let i = 0; i < n; i++) k.box(1.96, h - 0.2, 0.09, color, 0, y, z - len / 2 + ((i + 0.5) * len) / n);
  k.both((e) => k.box(0.05, h - 0.24, 0.04, CHROME, e * 0.3, y, z + len / 2 + 0.02));
};
/** Open coach with benches under a striped roof. */
const open = (tone: string): Draw => (k, g) => {
  chassis(k, "#6b4a2e");
  k.soft(2, 0.55, 4.1, tone, 0, 0.92, 0, 0.12).box(2.03, 0.1, 4, "#f2c94c", 0, 1.16);
  for (const z of [-1.35, 0, 1.35]) k.box(1.8, 0.12, 0.5, "#b07f52", 0, 1.26, z).box(1.8, 0.5, 0.1, "#b07f52", 0, 1.5, z - 0.28);
  for (const z of [-1.95, -0.65, 0.65, 1.95]) k.both((e) => k.pole(0.045, 0.045, 1.25, WHITE, e * 0.92, 1.15, z, 6));
  for (let i = 0; i < 8; i++) k.soft(2.16, 0.12, 0.54, i % 2 ? WHITE : tone, 0, 2.44, -1.9 + i * 0.543, 0.04);
  for (let i = 0; i < 6; i++) g.both((e) => g.add(new SphereGeometry(0.07, 8, 6), ["#ffd75e", "#ff8f6b", "#8fe3c8"][i % 3], e * 1.02, 2.32, -1.7 + i * 0.68));
};

/** Boiler engine: used at full size for the steam train and in bright colours for the sightseeing one. */
function boiler(k: Body, g: Body, o: { boiler: string; cab: string; wheels: string; bands: string }) {
  k.box(1.3, 0.2, 4.2, DARK, 0, 0.62);
  k.bar("z", 0.72, 2.7, o.boiler, 0, 1.45, 0.75).bar("z", 0.76, 0.24, DARK, 0, 1.45, 2.16).bar("z", 0.5, 0.06, o.bands, 0, 1.45, 2.3);
  for (const z of [-0.1, 0.7, 1.5]) k.bar("z", 0.745, 0.07, o.bands, 0, 1.45, z);
  k.pole(0.2, 0.17, 0.72, DARK, 0, 2.1, 1.75, 14).pole(0.34, 0.2, 0.26, DARK, 0, 2.76, 1.75, 14);
  k.pole(0.24, 0.28, 0.3, o.bands, 0, 2.1, 0.95, 14).add(new SphereGeometry(0.24, 12, 8), o.bands, 0, 2.4, 0.95);
  // cab
  k.soft(1.9, 1.5, 1.35, o.cab, 0, 1.45, -1.3, 0.08);
  k.both((e) => k.soft(0.06, 0.56, 0.62, GLASS, e * 0.95, 1.78, -1.3, 0.03).soft(0.34, 0.4, 0.06, GLASS, e * 0.66, 1.86, -0.6, 0.03));
  k.soft(2.16, 0.16, 1.75, DARK, 0, 2.28, -1.3, 0.07);
  // big driving wheels joined by a rod, small ones in front, cowcatcher
  k.both((e) => {
    for (const z of [-1.4, -0.45, 0.5]) {
      k.bar("x", 0.44, 0.14, o.wheels, e * 0.8, 0.44, z).bar("x", 0.3, 0.16, DARK, e * 0.8, 0.44, z).bar("x", 0.12, 0.2, o.bands, e * 0.8, 0.44, z);
    }
    k.bar("x", 0.26, 0.14, o.wheels, e * 0.8, 0.26, 1.6);
    k.box(0.07, 0.1, 2.2, CHROME, e * 0.92, 0.42, -0.45).soft(0.34, 0.36, 0.62, o.cab, e * 0.76, 0.76, 1.55, 0.06);
  });
  for (let i = -3; i <= 3; i++) k.box(0.08, 0.5, 0.08, o.wheels, i * 0.22, 0.38, 2.42 - Math.abs(i) * 0.09, 0.45);
  k.box(1.6, 0.18, 0.14, o.wheels, 0, 0.68, 2.2);
  g.bar("z", 0.2, 0.16, LAMP, 0, 2.2, 2.25);
}

type TrainSpec = { paint: string; cars: Draw[]; flipLast?: boolean; head: [number, number, number]; funnel?: [number, number, number] };
const TRAIN_SPECS: Record<TrainKind, TrainSpec> = {
  regular: {
    paint: "#cf3a2e",
    head: [0.5, 3.0, 0.3],
    cars: [
      (k, g, p) => {
        chassis(k);
        k.side([[-2.07, 0.6], [2.2, 0.6], [2.3, 1.2], [1.75, 2.36], [-2.07, 2.42]], 2, p);
        k.side([[2.2, 1.42], [1.82, 2.22], [1.88, 2.26], [2.27, 1.45]], 1.6, GLASS);
        k.box(2.04, 0.2, 4.1, WHITE, 0, 1.06).box(1.2, 0.22, 2.6, "#8d959b", 0, 2.5, -0.5);
        k.both((e) => k.soft(0.06, 0.56, 0.7, GLASS, e * 0.99, 1.8, 1.1, 0.03));
        for (let i = 0; i < 7; i++) k.both((e) => k.box(0.05, 0.6, 0.1, "#8b2219", e * 0.99, 1.75, -1.7 + i * 0.3));
        g.both((e) => g.soft(0.34, 0.2, 0.1, LAMP, e * 0.66, 0.94, 2.29, 0.04));
      },
      (k, g) => coach(k, g, { body: WHITE, roof: "#9aa3a8", belt: "#2f6fc4" }),
      (k, g) => coach(k, g, { body: WHITE, roof: "#9aa3a8", belt: "#2f6fc4" }),
    ],
  },
  ktx: {
    paint: "#1f4f9e",
    head: [0, 3.05, -0.6],
    flipLast: true,
    cars: [ktxCab, (k, g, p) => coach(k, g, { body: WHITE, roof: WHITE, belt: p, windows: 5 }), ktxCab],
  },
  steam: {
    paint: "#1f5a43",
    head: [0.55, 2.95, -1.2],
    funnel: [0, 3.05, 1.75],
    cars: [
      (k, g, p) => boiler(k, g, { boiler: "#2b3136", cab: p, wheels: "#b8352a", bands: "#d9a93c" }),
      (k, _g, p) => {
        // coal tender
        chassis(k);
        k.soft(1.9, 1.25, 3.9, p, 0, 1.24, 0, 0.08).box(1.94, 0.08, 3.8, "#d9a93c", 0, 1.62);
        for (let i = 0; i < 34; i++) k.add(new SphereGeometry(0.2 + (i % 4) * 0.05, 5, 4).rotateY(i), i % 3 ? "#1b1d20" : "#30343a", -0.62 + ((i * 7) % 11) * 0.125, 1.86 + ((i * 5) % 7) * 0.035, -1.65 + i * 0.1);
      },
      (k, g) => coach(k, g, { body: "#8a4a2b", roof: "#3b3f43", belt: "#e6c27a" }),
    ],
  },
  metro: {
    paint: "#2f9e57",
    head: [0, 3.0, 0.4],
    flipLast: true,
    cars: [metroCab, (k, g, p) => coach(k, g, { body: "#d3d8da", roof: "#aeb5b9", belt: p, doors: "#e6eaeb" }), metroCab],
  },
  freight: {
    paint: "#e07b2a",
    head: [0.4, 2.95, 1.3],
    cars: [
      (k, g, p) => {
        chassis(k);
        k.box(1.96, 0.12, 4.15, "#f2c94c", 0, 0.7);
        k.soft(1.5, 1.3, 2.7, p, 0, 1.4, -0.7, 0.08).soft(1.94, 1.7, 1.2, p, 0, 1.6, 1.25, 0.1);
        k.box(1.98, 0.6, 0.8, GLASS, 0, 1.95, 1.25).soft(1.6, 0.6, 0.08, GLASS, 0, 1.95, 1.85, 0.04);
        for (let i = 0; i < 8; i++) k.box(1.54, 0.8, 0.08, "#7c3f12", 0, 1.45, -1.85 + i * 0.3);
        k.pole(0.14, 0.14, 0.3, DARK, 0, 2.05, -0.6);
        for (let i = 0; i < 5; i++) k.box(0.28, 0.28, 0.05, i % 2 ? "#f2c94c" : DARK, -0.72 + i * 0.36, 0.72, 2.09);
        k.both((e) => k.box(0.04, 0.5, 3, CHROME, e * 0.95, 1.05, -0.6));
        g.both((e) => g.soft(0.3, 0.2, 0.08, LAMP, e * 0.62, 1.2, 1.86, 0.04));
      },
      (k) => {
        chassis(k);
        box(k, -1.02, 1.95, "#2b7a9b");
        box(k, 1.02, 1.95, "#c4453a");
      },
      (k) => {
        // tank wagon
        chassis(k);
        k.bar("z", 0.84, 3.3, "#dfe3e4", 0, 1.5).add(new SphereGeometry(0.84, 18, 12).scale(1, 1, 0.45), "#dfe3e4", 0, 1.5, 1.65).add(new SphereGeometry(0.84, 18, 12).scale(1, 1, 0.45), "#dfe3e4", 0, 1.5, -1.65);
        for (const z of [-1.1, 1.1]) k.bar("z", 0.86, 0.1, "#8d959b", 0, 1.5, z);
        k.bar("z", 0.855, 0.5, "#e07b2a", 0, 1.5).pole(0.26, 0.26, 0.24, "#8d959b", 0, 2.28, 0);
      },
    ],
  },
  tour: {
    paint: "#e2574c",
    head: [0.55, 2.95, -1.2],
    funnel: [0, 3.05, 1.75],
    cars: [(k, g, p) => boiler(k, g, { boiler: "#3f9fb5", cab: p, wheels: "#e2574c", bands: "#f2c94c" }), open("#57a773"), open("#e08bb0")],
  },
};

export const trainModel = once((kind: TrainKind, paint?: string): TrainModel => {
  const spec = TRAIN_SPECS[kind];
  const cars = spec.cars.map((draw, i) => {
    const k = new Body();
    const g = new Body();
    draw(k, g, paint ?? spec.paint);
    // a wagon without lamps still needs something to bake
    g.box(0.1, 0.08, 0.04, TAIL, 0.8, 0.62, -2.06);
    const [body, glow] = [k.bake(), g.bake()];
    if (spec.flipLast && i === spec.cars.length - 1) {
      body.rotateY(Math.PI);
      glow.rotateY(Math.PI);
    }
    return { body, glow };
  });
  return { cars, head: spec.head, funnel: spec.funnel };
});

/** Remember results by their arguments: models are built the first time they are seen. */
function once<A extends (string | number | undefined)[], R>(f: (...a: A) => R) {
  const made = new Map<string, R>();
  return (...a: A): R => {
    const key = a.join("|");
    if (!made.has(key)) made.set(key, f(...a));
    return made.get(key)!;
  };
}
