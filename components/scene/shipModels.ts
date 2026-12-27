import {
  BufferGeometry,
  CylinderGeometry,
  DoubleSide,
  ExtrudeGeometry,
  Float32BufferAttribute,
  MeshStandardMaterial,
  Shape,
  SphereGeometry,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { ShipKind } from "@/lib/rides";
import { Kit } from "./kit";

/** Ships of every kind, baked into one mesh per vessel. Waterline is y = 0 and the bow points along +z. */
export const shipMat = new MeshStandardMaterial({
  vertexColors: true,
  metalness: 0.18,
  roughness: 0.46,
  side: DoubleSide,
});

const WHITE = "#f7f5ef";
const CREAM = "#f2ead9";
const GLASS = "#1f3344";
const DARK = "#222930";
const TEAK = "#b98552";
const OAK = "#6e4726";
const GOLD = "#eab308";
const LAMP = "#fff3cf";
const PORT = "#ef4444";
const STARBOARD = "#22c55e";

export type ShipModel = {
  body: BufferGeometry;
  glow: BufferGeometry;
  /** Where the rider's head and shoulders appear on deck. */
  head: [number, number, number];
  /** Funnel mouth for smoke puffs, if the ship has an engine stack. */
  funnel?: [number, number, number];
  /** Stern z and half-width for the foam wake behind the hull. */
  stern: number;
  beam: number;
};

class Hull extends Kit {
  soft(w: number, h: number, d: number, color: string, x = 0, y = 0, z = 0, r = 0.12) {
    return this.add(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2, h / 2, d / 2)), color, x, y, z);
  }
  both(f: (e: 1 | -1) => void) {
    f(-1);
    f(1);
    return this;
  }
  /** Side profile extruded across width `w`. */
  side(points: [number, number][], w: number, color: string, x = 0) {
    const s = new Shape();
    points.forEach(([z, y], i) => (i ? s.lineTo(z, y) : s.moveTo(z, y)));
    s.closePath();
    const b = Math.min(0.06, w / 4);
    const g = new ExtrudeGeometry(s, { depth: w - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2 });
    return this.add(g.translate(0, 0, b - w / 2).rotateY(-Math.PI / 2), color, x);
  }
}

/** Tapers the forward half (+z) of a hull geometry into a pointed ship's bow and flares it slightly upward. */
function shapeHull<T extends BufferGeometry>(g: T, halfLen: number, sharp = 0.78, sheer = 0.18): T {
  const p = g.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    const z = p.getZ(i);
    const y = p.getY(i);
    if (z > 0) {
      const u = Math.min(1, z / halfLen);
      p.setX(i, p.getX(i) * (1 - Math.pow(u, 1.55) * sharp));
      p.setZ(i, z * (1 + u * u * 0.14));
      p.setY(i, y + u * u * sheer);
    } else {
      const u = Math.min(1, -z / halfLen);
      p.setX(i, p.getX(i) * (1 - u * u * 0.16));
      p.setY(i, y + u * u * sheer * 0.45);
    }
  }
  g.computeVertexNormals();
  return g;
}

/** Classic marine hull shell + sheer stripe + flat deck. */
function addBoatHull(k: Hull, w: number, h: number, halfLen: number, hullColor: string, stripeColor: string, deckColor: string, sharp = 0.8) {
  k.add(
    shapeHull(new SphereGeometry(1, 28, 10, 0, Math.PI * 2, Math.PI * 0.46, Math.PI * 0.54).scale(w, h, halfLen), halfLen, sharp),
    hullColor,
    0,
    h * 0.62,
    0,
  );
  k.add(
    shapeHull(new CylinderGeometry(1, 0.96, 0.18, 28, 1, true).scale(w * 1.02, 1, halfLen * 1.01), halfLen, sharp),
    stripeColor,
    0,
    h * 0.64,
    0,
  );
  k.add(
    shapeHull(new CylinderGeometry(1, 1, 0.08, 28).scale(w * 0.93, 1, halfLen * 0.95), halfLen * 0.95, sharp),
    deckColor,
    0,
    h * 0.56,
    0,
  );
}

/** Fore-and-aft triangular sail filled with wind. */
function triSail(z0: number, z1: number, y0: number, y1: number, belly: number) {
  const N = 6;
  const at = (i: number, j: number) => {
    const u = i / N;
    const w = (j / N) * (1 - u);
    return [Math.sin(w * Math.PI) * (1 - u) * belly, y0 + (y1 - y0) * u, z0 + (z1 - z0) * w];
  };
  const pos: number[] = [];
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < N; j++) {
      for (const [a, b] of [[0, 0], [0, 1], [1, 0], [1, 0], [0, 1], [1, 1]]) pos.push(...at(i + a, j + b));
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new Float32BufferAttribute(new Array((pos.length / 3) * 2).fill(0), 2));
  g.computeVertexNormals();
  return g;
}

/** Square-rigged billowing sail across local x, bulging forward (+z). */
function squareSail(width: number, y0: number, y1: number, zMast: number, belly: number) {
  const N = 6;
  const at = (i: number, j: number) => {
    const u = i / N;
    const v = j / N;
    const x = (u - 0.5) * width * (1 - (1 - v) * 0.08);
    const y = y0 + (y1 - y0) * v;
    const z = zMast + Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * belly;
    return [x, y, z];
  };
  const pos: number[] = [];
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < N; j++) {
      for (const [a, b] of [[0, 0], [0, 1], [1, 0], [1, 0], [0, 1], [1, 1]]) pos.push(...at(i + a, j + b));
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new Float32BufferAttribute(new Array((pos.length / 3) * 2).fill(0), 2));
  g.computeVertexNormals();
  return g;
}

function navLights(g: Hull, x: number, y: number, z: number) {
  g.soft(0.14, 0.14, 0.18, PORT, -x, y, z, 0.05);
  g.soft(0.14, 0.14, 0.18, STARBOARD, x, y, z, 0.05);
}

type Spec = {
  paint: string;
  head: [number, number, number];
  funnel?: [number, number, number];
  stern: number;
  beam: number;
  build: (k: Hull, g: Hull, paint: string) => void;
};

const SHIP_SPECS: Record<ShipKind, Spec> = {
  ferry: {
    paint: "#1d6fb8",
    head: [0, 2.38, 1.55],
    funnel: [0, 3.35, -1.05],
    stern: -3.6,
    beam: 1.6,
    build: (k, g, p) => {
      addBoatHull(k, 1.65, 1.05, 3.7, p, WHITE, "#cbd5e1", 0.78);
      // Main passenger cabin + upper wheelhouse
      k.soft(2.35, 0.9, 4.3, WHITE, 0, 1.08, -0.25, 0.18);
      k.soft(2.42, 0.14, 4.45, p, 0, 1.55, -0.25, 0.06);
      k.soft(1.85, 0.72, 2.1, WHITE, 0, 1.92, 0.35, 0.14);
      // Bridge wrap-around windows
      k.soft(1.9, 0.32, 1.5, GLASS, 0, 1.98, 0.55, 0.08);
      // Passenger windows & glowing portholes
      for (let i = 0; i < 5; i++) {
        const z = -1.8 + i * 0.82;
        k.both((e) => k.box(0.05, 0.34, 0.52, GLASS, e * 1.18, 1.12, z));
        g.both((e) => g.box(0.04, 0.24, 0.42, LAMP, e * 1.19, 1.12, z));
      }
      // Twin orange lifeboats
      k.both((e) => k.soft(0.28, 0.24, 0.95, "#f97316", e * 1.12, 1.78, -1.35, 0.1));
      // Funnel & radar mast
      k.pole(0.28, 0.34, 0.95, p, 0, 2.25, -1.05, 14);
      k.pole(0.3, 0.3, 0.2, DARK, 0, 3.12, -1.05, 14);
      k.pole(0.05, 0.07, 1.1, WHITE, 0, 2.28, 0.65, 8);
      k.box(0.65, 0.07, 0.14, WHITE, 0, 3.25, 0.65);
      navLights(g, 0.96, 2.12, 0.95);
      g.soft(0.2, 0.2, 0.2, LAMP, 0, 3.42, 0.65, 0.08);
    },
  },
  cruise: {
    paint: "#0ea5e9",
    head: [0, 3.05, 1.65],
    funnel: [0, 4.15, -1.55],
    stern: -4.5,
    beam: 1.85,
    build: (k, g, p) => {
      addBoatHull(k, 1.85, 1.2, 4.6, "#162a45", p, TEAK, 0.82);
      // Three tiered white passenger decks
      k.soft(2.65, 0.78, 5.6, WHITE, 0, 1.12, -0.35, 0.2);
      k.soft(2.42, 0.72, 4.7, WHITE, 0, 1.82, -0.3, 0.18);
      k.soft(2.12, 0.64, 3.4, WHITE, 0, 2.46, -0.1, 0.16);
      // Forward observation bridge wing
      k.soft(2.5, 0.34, 0.85, GLASS, 0, 2.5, 1.35, 0.12);
      k.soft(2.56, 0.12, 0.95, WHITE, 0, 2.72, 1.35, 0.05);
      // Rooftop swimming pool on sun deck
      k.soft(0.95, 0.08, 1.45, "#38bdf8", 0, 2.8, -0.25, 0.04);
      // Rows of illuminated balcony cabins
      for (const [y, count, z0] of [[1.14, 6, -2.4], [1.84, 5, -1.95]] as const) {
        for (let i = 0; i < count; i++) {
          g.both((e) => g.box(0.05, 0.24, 0.52, LAMP, e * (y < 1.5 ? 1.33 : 1.22), y, z0 + i * 0.86));
        }
      }
      // Signature winged cruise funnel
      k.side([[-2.1, 2.72], [-1.1, 2.72], [-1.35, 4.02], [-2.05, 4.02]], 0.72, p);
      k.box(1.55, 0.1, 0.48, WHITE, 0, 3.75, -1.68);
      k.box(0.58, 0.16, 0.62, DARK, 0, 4.06, -1.7);
      navLights(g, 1.25, 2.55, 1.45);
    },
  },
  speedboat: {
    paint: "#e11d48",
    head: [0, 1.26, -0.2],
    stern: -2.8,
    beam: 1.15,
    build: (k, g, p) => {
      addBoatHull(k, 1.16, 0.74, 2.95, WHITE, p, CREAM, 0.88);
      // Sleek racing foredeck stripe
      k.add(
        shapeHull(new CylinderGeometry(0.92, 0.92, 0.12, 24).scale(0.55, 1, 1.55), 1.55, 0.9),
        p,
        0,
        0.52,
        1.1,
      );
      // Raked wraparound windshield
      k.side([[-0.15, 0.52], [0.95, 0.52], [0.35, 1.02], [-0.28, 0.98]], 1.58, GLASS);
      // Cockpit seats & rear sunpad
      k.soft(1.42, 0.36, 0.48, CREAM, 0, 0.64, -0.55, 0.08);
      k.soft(1.52, 0.32, 0.95, p, 0, 0.62, -1.55, 0.1);
      // Sport radar arch / spoiler
      k.both((e) => k.box(0.1, 0.78, 0.24, WHITE, e * 0.78, 0.92, -1.05, -0.28));
      k.box(1.66, 0.1, 0.32, WHITE, 0, 1.3, -1.16);
      // Twin outboard motors at stern
      k.both((e) => k.soft(0.32, 0.52, 0.44, DARK, e * 0.42, 0.48, -2.82, 0.08));
      navLights(g, 0.8, 1.32, -1.16);
      g.soft(0.38, 0.12, 0.1, LAMP, 0, 0.58, 2.55, 0.04);
    },
  },
  yacht: {
    paint: "#1e3a8a",
    head: [0, 1.45, -0.95],
    stern: -3.3,
    beam: 1.25,
    build: (k, g, p) => {
      addBoatHull(k, 1.26, 0.88, 3.4, p, GOLD, TEAK, 0.84);
      // Low streamlined cabin coachroof with skylight
      k.soft(1.52, 0.46, 2.35, WHITE, 0, 0.72, 0.15, 0.16);
      k.soft(1.58, 0.18, 1.55, GLASS, 0, 0.78, 0.2, 0.08);
      // Cockpit benches & helm wheel
      k.both((e) => k.box(0.32, 0.22, 1.35, WHITE, e * 0.64, 0.62, -1.75));
      k.pole(0.04, 0.05, 0.55, WHITE, 0, 0.55, -2.15, 8);
      k.add(new CylinderGeometry(0.26, 0.26, 0.05, 16).rotateX(Math.PI / 2), GOLD, 0, 1.05, -2.12);
      // Tall white mast, boom, mainsail and foresail (stays below 5.2m rail clearance)
      k.pole(0.06, 0.08, 4.35, WHITE, 0, 0.75, 0.45, 10);
      k.box(0.07, 0.07, 2.35, WHITE, 0, 1.22, -0.75);
      k.add(triSail(0.38, -1.85, 1.28, 4.95, 0.42), WHITE);
      k.add(triSail(0.55, 2.95, 0.95, 4.55, -0.34), CREAM);
      // Pennant at masthead
      k.add(new CylinderGeometry(0.01, 0.36, 0.03, 3).rotateX(Math.PI / 2).rotateY(Math.PI / 2), p, 0, 5.12, 0.32);
      navLights(g, 0.78, 0.82, 0.95);
      g.both((e) => g.box(0.04, 0.14, 0.85, LAMP, e * 0.78, 0.76, 0.15));
    },
  },
  pirate: {
    paint: "#7c2d12",
    head: [0, 2.38, -1.85],
    stern: -3.7,
    beam: 1.55,
    build: (k, g, p) => {
      addBoatHull(k, 1.55, 1.12, 3.7, OAK, GOLD, TEAK, 0.76);
      // Raised forecastle and captain's quarterdeck
      k.soft(2.15, 0.62, 1.55, p, 0, 1.02, 1.95, 0.1);
      k.soft(2.3, 0.95, 1.85, p, 0, 1.22, -2.25, 0.12);
      k.box(2.38, 0.12, 1.92, GOLD, 0, 1.72, -2.25);
      // Bowsprit spar projecting ahead
      k.box(0.14, 0.14, 1.9, OAK, 0, 1.25, 3.65, -0.24);
      // decorative cannon ports along hull sides
      for (const z of [-0.9, 0, 0.9]) {
        k.both((e) => k.box(0.18, 0.22, 0.24, DARK, e * 1.46, 0.78, z));
      }
      // Foremast & mainmast with crow's nest and billowing square sails (max y ~ 5.15m)
      for (const [z, top] of [[1.25, 4.55], [-0.45, 4.95]] as const) {
        k.pole(0.08, 0.11, top - 0.6, OAK, 0, 0.65, z, 10);
        k.box(2.3, 0.09, 0.09, OAK, 0, 2.15, z);
        k.box(1.85, 0.08, 0.08, OAK, 0, top - 0.45, z);
        k.add(squareSail(2.18, 2.15, top - 0.48, z + 0.05, 0.48), CREAM);
      }
      // Crow's nest tub & dark pirate banner at mainmast peak
      k.pole(0.32, 0.24, 0.36, OAK, 0, 3.85, -0.45, 10);
      k.box(0.05, 0.42, 0.72, DARK, 0, 4.92, -0.82);
      k.box(0.07, 0.16, 0.18, WHITE, 0, 4.94, -0.82);
      // Warm glowing stern captain's lanterns
      g.both((e) => g.soft(0.22, 0.3, 0.22, "#fbbf24", e * 0.85, 1.95, -3.15, 0.08));
      g.box(1.3, 0.24, 0.06, LAMP, 0, 1.32, -3.18);
    },
  },
  tug: {
    paint: "#ea580c",
    head: [0, 2.12, 0.45],
    funnel: [0, 3.08, -0.65],
    stern: -2.6,
    beam: 1.4,
    build: (k, g, p) => {
      // Plump, friendly harbour tugboat with rubber tyre bumpers
      addBoatHull(k, 1.42, 0.98, 2.7, p, DARK, TEAK, 0.68);
      k.soft(1.75, 0.72, 2.2, CREAM, 0, 1.0, -0.15, 0.16);
      k.soft(1.38, 0.68, 1.35, WHITE, 0, 1.66, 0.2, 0.14);
      k.soft(1.44, 0.12, 1.5, p, 0, 2.02, 0.2, 0.05);
      // Big round wheelhouse windows
      k.soft(1.42, 0.32, 0.92, GLASS, 0, 1.72, 0.36, 0.08);
      // Tall chugging smokestack
      k.pole(0.22, 0.26, 1.35, DARK, 0, 1.7, -0.65, 12);
      k.pole(0.25, 0.25, 0.22, p, 0, 2.62, -0.65, 12);
      // Rubber bow & side fenders
      k.soft(0.95, 0.26, 0.34, DARK, 0, 0.78, 2.55, 0.14);
      for (const z of [-1.2, 0, 1.1]) {
        k.both((e) => k.add(new CylinderGeometry(0.24, 0.24, 0.16, 12).rotateZ(Math.PI / 2), DARK, e * 1.38, 0.72, z));
      }
      // Lifebuoy rings on cabin walls
      k.both((e) => k.add(new CylinderGeometry(0.24, 0.24, 0.08, 14).rotateZ(Math.PI / 2), "#ef4444", e * 0.9, 1.06, -0.55));
      navLights(g, 0.78, 1.9, 0.72);
      g.both((e) => g.add(new CylinderGeometry(0.14, 0.14, 0.06, 12).rotateZ(Math.PI / 2), LAMP, e * 0.89, 1.06, 0.35));
    },
  },
};

const cache = new Map<string, ShipModel>();

export function shipModel(kind: ShipKind, paint?: string): ShipModel {
  const s = SHIP_SPECS[kind];
  const tone = paint || s.paint;
  const key = `${kind}:${tone}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const body = new Hull();
  const glow = new Hull();
  s.build(body, glow, tone);
  const model: ShipModel = {
    body: body.bake(),
    glow: glow.bake(),
    head: s.head,
    funnel: s.funnel,
    stern: s.stern,
    beam: s.beam,
  };
  cache.set(key, model);
  return model;
}
