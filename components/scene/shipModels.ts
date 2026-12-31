import { CylinderGeometry, SphereGeometry, TorusGeometry, type BufferGeometry } from "three";
import type { ShipKind } from "@/lib/rides";
import { AMBER, Body, CHROME, CREAM, DARK, GLASS, LAMP, OAK, SPAR, STEEL, TEAK, TYRE, WHITE, once, sheet, type V3 } from "./vehicleKit";

/** Ships of every kind, one mesh each. The waterline is y = 0 and the bow points along +z. */
const ROPE = "#b9a67c";
const CANVAS = "#e6dcc4";
const BOOT = "#7a2a20";
const PORT = "#ef4444";
const STARBOARD = "#22c55e";

export type ShipModel = {
  body: BufferGeometry;
  /** Where the rider stands or sits, how big, and which. */
  seat: V3;
  scale: number;
  sits: boolean;
  /** Where to look out from. */
  eye: V3;
  /** Funnel mouth, if the ship has an engine stack. */
  funnel?: V3;
  /** Stern z and half-width, for the wake. */
  stern: number;
  beam: number;
};

type Hull = {
  /** Half the width and half the length. */
  w: number;
  len: number;
  /** Height of the rail amidships, and how much it rises to the bow. */
  top: number;
  sheer?: number;
  /** How far the bow leans out over the water. */
  rake?: number;
  /** Depth of the deck below the rail. */
  well?: number;
  /** Fullness of the bow: small is sharp. */
  full?: number;
  paint: string;
  stripe: string;
  deck?: string;
  under?: string;
  planked?: boolean;
};

/** A real hull: keel, waterline, flared bow, transom, bulwark and a planked deck. Returns where its rail and deck are. */
function hull(k: Body, o: Hull) {
  const { w, len, top, sheer = 0.35, rake = 0.7, well = 0.16, full = 2.2 } = o;
  const NZ = 34;
  const along = (i: number) => -len + 2 * len * (i / NZ);
  const front = (z: number) => Math.max(0, z / len);
  const half = (z: number) => w * (z > 0 ? Math.max(0.012, 1 - front(z) ** full) : 1 - 0.15 * (z / len) ** 2);
  const rail = (z: number) => top + (z > 0 ? sheer * front(z) ** 2 : sheer * 0.25 * (z / len) ** 2);
  const keel = -0.5;
  // heights: under water, the boot line, then up the side
  const rows = [keel, -0.32, -0.14, 0.03, 0.09];
  const share = o.planked ? [0.16, 0.3, 0.44, 0.58, 0.72, 0.84, 1] : [0.3, 0.6, 0.82, 0.92, 1];
  const n = rows.length + share.length;
  const height = (z: number, j: number) => (j < rows.length ? rows[j] : 0.09 + (rail(z) - 0.09) * share[j - rows.length]);
  const side = (z: number, y: number): V3 => {
    const t = Math.max(0, (y - keel) / (rail(z) - keel));
    const f = front(z);
    const round = 1 - (1 - t) ** 3.2;
    // amidships the side stands upright; at the bow it is a V that flares out
    const x = half(z) * (round * (1 - f) + t ** 1.25 * f);
    return [x, y, z + rake * f ** 3 * t - 0.25 * f * (1 - t)];
  };
  const tint = (j: number) => (j < 3 ? o.under ?? BOOT : j === 3 ? WHITE : j === n - 2 || (!o.planked && j === n - 3) ? o.stripe : o.planked && j % 2 ? shade(o.paint) : o.paint);
  for (const e of [1, -1]) sheet(k, NZ + 1, n, (i, j) => {
    const jj = e > 0 ? j : n - 1 - j;
    const [x, y, z] = side(along(i), height(along(i), jj));
    return [x * e, y, z];
  }, (_i, j) => tint(e > 0 ? j : n - 2 - j), o.planked ? "wood" : undefined);
  sheet(k, 2, n, (i, j) => {
    const [x, y, z] = side(-len, height(-len, j));
    return [(i ? 1 : -1) * x, y, z];
  }, (_i, j) => tint(j), o.planked ? "wood" : undefined);
  const deckY = (z: number) => rail(z) - well;
  sheet(k, NZ + 1, 9, (i, j) => {
    const [x, , z] = side(along(i), deckY(along(i)));
    return [x * 0.985 * (j / 4 - 1), deckY(along(i)), z];
  }, () => o.deck ?? TEAK, "wood", "back");
  // the inside of the bulwark, from the deck up
  const board = o.planked ? shade(o.paint) : o.stripe;
  for (const e of [1, -1]) sheet(k, NZ + 1, 2, (i, j) => {
    const [x, y, z] = side(along(i), (e > 0) === (j > 0) ? rail(along(i)) : deckY(along(i)));
    return [x * e * 0.985, y, z];
  }, () => board, o.planked ? "wood" : undefined, "back");
  sheet(k, 2, 2, (i, j) => {
    const [x, y, z] = side(-len, j ? rail(-len) : deckY(-len));
    return [(i ? 1 : -1) * x, y, z + 0.015];
  }, () => board, o.planked ? "wood" : undefined, "back");
  // varnished cap along the rail
  k.both((e) => {
    for (let i = 0; i < NZ; i += 2) {
      const [a, b] = [along(i), along(i + 2)].map((z) => side(z, rail(z)));
      k.rod([a[0] * e, a[1], a[2]], [b[0] * e, b[1], b[2]], 0.035, o.planked ? SPAR : TEAK, 5, "wood");
    }
  });
  const [x, y] = side(-len, rail(-len));
  k.rod([-x, y, -len], [x, y, -len], 0.035, TEAK, 5, "wood");
  /** Guard rail on posts, from z0 to z1. */
  const guard = (z0: number, z1: number, h = 0.3, color = CHROME) =>
    k.both((e) => {
      const m = Math.max(2, Math.round((z1 - z0) / 0.45));
      const p = Array.from({ length: m + 1 }, (_, i) => side(z0 + ((z1 - z0) * i) / m, rail(z0 + ((z1 - z0) * i) / m)));
      p.forEach(([px, py, pz], i) => {
        k.rod([px * e * 0.98, py, pz], [px * e * 0.98, py + h, pz], 0.012, color, 4);
        if (i) for (const f of [0.5, 1]) k.rod([p[i - 1][0] * e * 0.98, p[i - 1][1] + h * f, p[i - 1][2]], [px * e * 0.98, py + h * f, pz], 0.01, color, 4);
      });
    });
  /** A thing on the ship's side, `y` above the water. */
  const on = (z: number, y: number) => side(z, y);
  return { guard, on, rail, deckY, tip: side(len, rail(len)) };
}
const shade = (hex: string) => `#${[1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * 0.82).toString(16).padStart(2, "0")).join("")}`;

/** A deckhouse: rounded walls, a row of framed windows down each side and across the front, and an overhanging roof. */
function house(k: Body, w: number, h: number, d: number, y: number, z: number, o: { n: number; front?: number; band?: string; wall?: string; roof?: string; size?: [number, number]; lit?: boolean }) {
  const { n, front = 3, wall = WHITE, roof = WHITE, size = [0.66, 0.42] } = o;
  k.soft(w, h, d, wall, 0, y + h / 2, z, 0.1).soft(w + 0.14, 0.07, d + 0.18, roof, 0, y + h + 0.02, z, 0.03);
  if (o.band) k.soft(w + 0.02, 0.07, d + 0.02, o.band, 0, y + 0.12, z, 0.02);
  const wy = y + h * 0.58;
  const wh = h * size[1];
  const step = (d - 0.24) / n;
  k.both((e) => {
    for (let i = 0; i < n; i++) {
      const wz = z - d / 2 + 0.12 + step * (i + 0.5);
      k.box(0.02, wh + 0.05, step * size[0] + 0.05, STEEL, (e * w) / 2, wy, wz).box(0.03, wh, step * size[0], GLASS, (e * w) / 2, wy, wz);
      // a lit strip in the window's lower edge glows at night
      if (o.lit !== false) k.box(0.034, wh * 0.16, step * size[0] * 0.92, LAMP, (e * w) / 2, wy + wh * 0.4, wz);
    }
  });
  const fs = (w - 0.2) / front;
  for (let i = 0; i < front; i++) k.box(fs * 0.86 + 0.04, wh + 0.05, 0.02, STEEL, -w / 2 + 0.1 + fs * (i + 0.5), wy, z + d / 2).box(fs * 0.86, wh, 0.03, GLASS, -w / 2 + 0.1 + fs * (i + 0.5), wy, z + d / 2);
}

function stack(k: Body, r: number, h: number, paint: string, y: number, z: number) {
  k.pole(r, r * 1.12, h, paint, 0, y, z, 20).pole(r * 1.03, r * 1.03, h * 0.16, WHITE, 0, y + h * 0.55, z, 20).pole(r * 1.05, r * 1.05, h * 0.17, DARK, 0, y + h * 0.86, z, 20);
  k.rod([r * 1.1, y + 0.05, z - r * 0.6], [r * 1.1, y + h * 0.9, z - r * 0.6], 0.025, STEEL, 5);
}
function mast(k: Body, y: number, h: number, z: number) {
  k.pole(0.03, 0.055, h, WHITE, 0, y, z, 8).box(0.6, 0.03, 0.03, WHITE, 0, y + h * 0.72, z).soft(0.62, 0.07, 0.1, WHITE, 0, y + h * 0.5, z + 0.1, 0.02);
  k.add(new SphereGeometry(0.045, 8, 6), LAMP, 0, y + h + 0.03, z).both((e) => k.rod([e * 0.28, y + h * 0.72, z], [0, y + h, z], 0.006, STEEL, 3));
}
const buoy = (k: Body, x: number, y: number, z: number, r = 0.15) => {
  for (let i = 0; i < 4; i++) k.add(new TorusGeometry(r, r * 0.3, 6, 6, Math.PI / 2 - 0.02).rotateZ((i * Math.PI) / 2).rotateY(Math.PI / 2), i % 2 ? WHITE : "#d8452e", x, y, z);
};
function lifeboat(k: Body, e: number, x: number, y: number, z: number) {
  k.add(new SphereGeometry(1, 16, 10).scale(0.17, 0.17, 0.5), "#e8662a", e * x, y, z).add(new SphereGeometry(1, 16, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(0.15, 0.17, 0.42), WHITE, e * x, y + 0.03, z);
  for (const d of [-0.3, 0.3]) k.rod([e * (x - 0.22), y - 0.18, z + d], [e * (x - 0.1), y + 0.32, z + d], 0.018, STEEL, 5).rod([e * (x - 0.1), y + 0.32, z + d], [e * x, y + 0.28, z + d], 0.018, STEEL, 5);
}
function navLights(k: Body, x: number, y: number, z: number) {
  k.both((e) => k.box(0.04, 0.09, 0.12, DARK, e * (x - 0.03), y, z).add(new SphereGeometry(0.04, 8, 6), e < 0 ? STARBOARD : PORT, e * x, y, z, "lamp"));
}
/** Anchor hanging at the bow. */
function anchor(k: Body, [x, y, z]: V3) {
  k.both((e) => k.rod([e * (x + 0.03), y + 0.14, z], [e * (x + 0.05), y - 0.1, z], 0.02, DARK, 5).add(new TorusGeometry(0.09, 0.02, 5, 10, Math.PI).rotateZ(Math.PI).rotateY(Math.PI / 2), DARK, e * (x + 0.05), y - 0.02, z));
}

/** Cloth with wind in it. `at` gives a corner-to-corner plane, `belly` pushes its middle out. */
function sail(k: Body, a: V3, b: V3, c: V3, d: V3, belly: V3, color: string, stripe?: string) {
  const N = 10;
  sheet(k, N + 1, N + 1, (i, j) => {
    const [u, v] = [i / N, j / N];
    const full = Math.sin(u * Math.PI) ** 0.8 * Math.sin(Math.min(1, v * 1.1) * Math.PI) ** 0.8;
    return [0, 1, 2].map((t) => (a[t] * (1 - u) + b[t] * u) * (1 - v) + (d[t] * (1 - u) + c[t] * u) * v + belly[t] * (full || 0)) as V3;
  }, (i) => (stripe && i % 4 > 1 ? stripe : color), "plaster", "both");
}

type Spec = Omit<ShipModel, "body"> & { paint: string; build: (k: Body, paint: string) => void };
const SPECS: Record<ShipKind, Spec> = {
  ferry: {
    paint: "#1d5c98",
    seat: [0.45, 1.66, -2.35],
    eye: [0, 2.15, 2.0],
    scale: 0.52,
    sits: false,
    funnel: [0, 3.35, -1.15],
    stern: -3.7,
    beam: 1.6,
    build: (k, p) => {
      const h = hull(k, { w: 1.6, len: 3.8, top: 0.78, paint: p, stripe: WHITE, deck: "#7f8a86", full: 2.8 });
      house(k, 2.5, 0.86, 4.9, 0.66, -0.55, { n: 8, front: 4, band: p });
      // open sun deck with benches behind the bridge
      house(k, 1.9, 0.78, 1.7, 1.62, 0.95, { n: 3, front: 4, size: [0.8, 0.5], roof: p });
      k.both((e) => {
        for (let z = -2.9; z < 0.05; z += 0.42) k.rod([e * 1.22, 1.6, z], [e * 1.22, 1.96, z], 0.014, CHROME, 4);
        for (const y of [1.78, 1.96]) k.rod([e * 1.22, y, -2.92], [e * 1.22, y, 0.1], 0.012, CHROME, 4);
        for (const z of [-0.35, -1.9]) k.soft(0.7, 0.05, 0.26, TEAK, e * 0.78, 1.82, z, 0.02, "wood").soft(0.7, 0.2, 0.04, TEAK, e * 0.78, 1.96, z - 0.13, 0.02, "wood");
        lifeboat(k, e, 1.42, 1.9, -1.1);
        for (let i = 0; i < 6; i++) {
          const [x, y, z] = h.on(-2.6 + i * 0.75, 0.42);
          k.bar("x", 0.065, 0.02, STEEL, x * e, y, z, 0.065, 12).bar("x", 0.047, 0.03, LAMP, x * e, y, z, 0.047, 10);
        }
      });
      for (const y of [1.78, 1.96]) k.rod([-1.22, y, -2.92], [1.22, y, -2.92], 0.012, CHROME, 4);
      stack(k, 0.3, 1.25, p, 1.6, -1.15);
      mast(k, 2.4, 0.95, 0.75);
      k.both((e) => buoy(k, e * 1.27, 1.0, 1.55, 0.11));
      h.guard(1.9, 3.6, 0.26, WHITE);
      anchor(k, h.on(3.0, 0.66));
      navLights(k, 1.0, 2.05, 1.3);
    },
  },
  cruise: {
    paint: "#1689bd",
    seat: [0.6, 2.72, -0.05],
    eye: [0, 3.1, 2.0],
    scale: 0.42,
    sits: false,
    funnel: [0, 4.05, -1.85],
    stern: -4.6,
    beam: 1.8,
    build: (k, p) => {
      const h = hull(k, { w: 1.75, len: 4.7, top: 1.0, sheer: 0.4, rake: 1.0, paint: WHITE, stripe: p, full: 2.5 });
      house(k, 2.9, 0.52, 6.7, 0.88, -0.75, { n: 15, front: 6, size: [0.72, 0.52] });
      house(k, 2.7, 0.5, 5.9, 1.45, -0.7, { n: 13, front: 6, size: [0.72, 0.52] });
      house(k, 2.45, 0.5, 5.0, 2.0, -0.55, { n: 11, front: 6, size: [0.72, 0.52] });
      // balconies: glass rails along each deck
      k.both((e) => {
        for (const [y, x, z0, z1] of [[0.94, 1.5, -4.0, 2.5], [1.5, 1.4, -3.55, 2.15], [2.06, 1.28, -2.95, 1.85]]) k.box(0.015, 0.15, z1 - z0, "#6d98a6", e * x, y + 0.09, (z0 + z1) / 2).box(0.03, 0.02, z1 - z0, CHROME, e * x, y + 0.175, (z0 + z1) / 2);
        for (const z of [-2.2, -1.0, 0.2]) lifeboat(k, e, 1.56, 1.38, z);
        for (let i = 0; i < 9; i++) {
          const [x, y, z] = h.on(-3.4 + i * 0.72, 0.5);
          k.bar("x", 0.045, 0.03, i % 3 ? GLASS : LAMP, x * e, y, z, 0.045, 10);
        }
        // sun beds
        for (let i = 0; i < 5; i++) k.soft(0.18, 0.05, 0.4, i % 2 ? WHITE : p, e * 0.95, 2.66, -1.5 + i * 0.42, 0.02).box(0.18, 0.04, 0.16, i % 2 ? WHITE : p, e * 0.95, 2.72, -1.7 + i * 0.42, 0.6);
      });
      // bridge with wings, pool, slide, funnel
      house(k, 1.7, 0.42, 1.0, 2.55, 1.25, { n: 2, front: 6, size: [0.85, 0.55], roof: p });
      k.soft(2.75, 0.2, 0.3, GLASS, 0, 2.78, 1.45, 0.06).soft(2.8, 0.06, 0.4, WHITE, 0, 2.91, 1.45, 0.02);
      k.soft(1.0, 0.1, 1.5, "#d9d2c2", 0, 2.6, -0.65, 0.04, "stone").soft(0.8, 0.03, 1.28, "#2aa7c4", 0, 2.65, -0.65, 0.01, "pane");
      k.side([[-2.55, 2.5], [-1.3, 2.5], [-1.62, 3.9], [-2.35, 3.9]], 0.7, p).side([[-2.47, 3.1], [-1.4, 3.1], [-1.46, 3.35], [-2.43, 3.35]], 0.73, WHITE);
      k.soft(1.5, 0.06, 0.42, WHITE, 0, 3.66, -2.1, 0.02).box(0.5, 0.16, 0.6, DARK, 0, 3.95, -1.98);
      mast(k, 2.98, 0.75, 1.1);
      h.guard(2.6, 4.5, 0.2, WHITE);
      anchor(k, h.on(3.7, 0.85));
      navLights(k, 1.42, 2.8, 1.45);
    },
  },
  speedboat: {
    paint: "#b8232f",
    seat: [0.36, 0.38, -0.42],
    eye: [0.36, 1.27, -0.2],
    scale: 0.6,
    sits: true,
    stern: -2.8,
    beam: 1.05,
    build: (k, p) => {
      const h = hull(k, { w: 1.08, len: 2.75, top: 0.6, sheer: 0.12, rake: 0.8, well: 0.26, full: 2.4, paint: p, stripe: WHITE, under: WHITE });
      // varnished foredeck with a chrome strip, cockpit open behind it
      sheet(k, 13, 9, (i, j) => {
        const z = 0.45 + (i / 12) * 2.28;
        const [x, , zz] = h.on(z, h.rail(z));
        const s = j / 4 - 1;
        return [x * s, h.rail(z) + 0.1 * (1 - s * s) * (1 - i / 14), zz];
      }, (_i, j) => (j === 3 || j === 4 ? "#8c5a30" : "#6f4323"), "wood", "back");
      k.rod([0, 0.71, 0.5], [0, 0.735, 3.3], 0.018, CHROME, 6);
      k.box(1.95, 0.24, 0.05, "#6f4323", 0, 0.52, 0.45);
      // curved windscreen in a chrome frame
      const N = 12;
      const arc = (i: number, t: number): V3 => {
        const a = (i / N - 0.5) * 2.3;
        return [Math.sin(a) * (0.98 - t * 0.12), 0.64 + t * 0.4, 0.08 + Math.cos(a) * 0.75 - t * 0.32];
      };
      for (let i = 0; i < N; i++) k.rod(arc(i, 1), arc(i + 1, 1), 0.018, CHROME, 5).rod(arc(i, 0), arc(i + 1, 0), 0.02, CHROME, 5);
      for (const i of [0, 4, 8, 12]) k.rod(arc(i, 0), arc(i, 1), 0.014, CHROME, 5);
      // dash, wheel, seats, sun pad, outboards
      k.soft(1.6, 0.2, 0.2, "#2b2a29", 0, 0.62, 0.36, 0.05, "rubber").ring("z", 0.15, 0.018, CHROME, 0.36, 0.72, 0.18);
      for (let i = 0; i < 3; i++) k.bar("z", 0.05, 0.02, WHITE, 0.2 + i * 0.16, 0.66, 0.255, 0.05, 12);
      k.both((e) => k.soft(0.6, 0.16, 0.5, CREAM, e * 0.4, 0.48, -0.42, 0.06).soft(0.6, 0.44, 0.13, CREAM, e * 0.4, 0.72, -0.72, 0.06).box(0.5, 0.02, 0.02, p, e * 0.4, 0.86, -0.655));
      k.soft(1.6, 0.2, 0.95, CREAM, 0, 0.56, -1.65, 0.07);
      for (let i = 0; i < 4; i++) k.box(0.02, 0.012, 0.9, p, -0.6 + i * 0.4, 0.665, -1.65);
      k.both((e) => {
        k.soft(0.3, 0.42, 0.42, DARK, e * 0.36, 0.72, -2.9, 0.1).soft(0.31, 0.07, 0.43, p, e * 0.36, 0.8, -2.9, 0.03).soft(0.12, 0.7, 0.2, DARK, e * 0.36, 0.2, -2.92, 0.04);
        k.soft(0.05, 0.05, 0.22, CHROME, e * 0.86, 0.66, -2.2, 0.02);
        k.rod([e * 0.85, 0.6, -1.0], [e * 0.72, 1.3, -1.35], 0.03, CHROME, 8);
      });
      k.rod([-0.72, 1.3, -1.35], [0.72, 1.3, -1.35], 0.03, CHROME, 8).soft(0.3, 0.05, 0.1, LAMP, 0, 1.35, -1.33, 0.02);
      navLights(k, 0.3, 0.78, 2.35);
    },
  },
  yacht: {
    paint: "#1c3563",
    seat: [0, 0.42, -2.75],
    eye: [0, 1.62, -2.5],
    scale: 0.6,
    sits: true,
    stern: -3.3,
    beam: 1.15,
    build: (k, p) => {
      const h = hull(k, { w: 1.15, len: 3.4, top: 0.66, sheer: 0.25, rake: 0.75, well: 0.1, full: 2.1, paint: p, stripe: "#c9a24a" });
      // low coachroof with long windows and hatches
      k.soft(1.35, 0.34, 2.7, WHITE, 0, 0.72, 0.25, 0.14).soft(1.1, 0.06, 2.2, TEAK, 0, 0.89, 0.25, 0.03, "wood");
      k.both((e) => k.soft(0.03, 0.13, 0.95, GLASS, e * 0.675, 0.75, 0.6, 0.01).soft(0.03, 0.13, 0.6, GLASS, e * 0.675, 0.75, -0.4, 0.01).box(0.035, 0.02, 1.7, LAMP, e * 0.675, 0.83, 0.2));
      k.soft(0.5, 0.05, 0.5, GLASS, 0, 0.93, 1.0, 0.02).box(0.5, 0.42, 0.03, OAK, 0, 0.7, -1.12);
      // cockpit: benches, coamings, wheel on its stand
      k.both((e) => k.soft(0.36, 0.14, 1.5, TEAK, e * 0.62, 0.64, -1.95, 0.03, "wood").soft(0.07, 0.26, 1.7, WHITE, e * 0.86, 0.74, -1.95, 0.03));
      k.pole(0.05, 0.07, 0.5, WHITE, 0, 0.56, -2.35, 10).ring("z", 0.3, 0.018, CHROME, 0, 1.06, -2.28);
      for (let i = 0; i < 3; i++) k.rod([Math.cos((i * Math.PI) / 3) * 0.3, 1.06 + Math.sin((i * Math.PI) / 3) * 0.3, -2.28], [-Math.cos((i * Math.PI) / 3) * 0.3, 1.06 - Math.sin((i * Math.PI) / 3) * 0.3, -2.28], 0.01, CHROME, 4);
      // rig: mast with spreaders, boom, shrouds, main and jib with seams
      const foot = 0.75;
      k.pole(0.045, 0.06, 4.3, WHITE, 0, foot, 0.5, 12).rod([0, 1.35, 0.45], [0, 1.4, -1.95], 0.045, WHITE, 10);
      k.both((e) => {
        k.rod([0, 3.4, 0.5], [e * 0.45, 3.45, 0.44], 0.018, WHITE, 5);
        k.rod([0, 5.0, 0.5], [e * 0.45, 3.45, 0.44], 0.007, STEEL, 3).rod([e * 0.45, 3.45, 0.44], [e * 1.08, 0.7, 0.3], 0.007, STEEL, 3);
      });
      k.rod([0, 5.0, 0.5], [0, 0.95, 3.95], 0.007, STEEL, 3).rod([0, 5.0, 0.5], [0, 0.75, -3.35], 0.007, STEEL, 3);
      sail(k, [0, 1.46, 0.42], [0, 1.5, -1.9], [0, 4.85, 0.3], [0, 4.92, 0.42], [0.42, 0, 0], CANVAS);
      sail(k, [0, 1.0, 3.75], [0.3, 1.05, 0.75], [0, 4.4, 0.92], [0, 4.45, 0.98], [0.45, 0, 0], WHITE);
      for (let i = 1; i < 5; i++) k.rod([0.2, 1.46 + i * 0.66, 0.36], [0.2, 1.5 + i * 0.64, 0.4 - (2.2 * (5 - i)) / 5], 0.008, ROPE, 3);
      sheet(k, 5, 2, (i, j) => [Math.sin(i * 1.4) * 0.05, 5.02 - j * 0.2 * (1 - i / 6), 0.45 - i * 0.12], () => p, "plaster", "both");
      h.guard(-3.2, 3.3, 0.24);
      anchor(k, h.on(3.0, 0.7));
      navLights(k, 0.35, 0.98, 2.9);
    },
  },
  pirate: {
    paint: "#6b2a18",
    seat: [0.35, 1.62, -2.35],
    eye: [0, 2.05, 2.1],
    scale: 0.58,
    sits: false,
    stern: -3.7,
    beam: 1.5,
    build: (k, p) => {
      const h = hull(k, { w: 1.48, len: 3.6, top: 1.05, sheer: 0.45, rake: 0.7, well: 0.3, full: 3, paint: OAK, stripe: "#b58a34", under: "#2f2a24", planked: true });
      // raised fore and quarter decks with rails of turned posts
      const raised = (z0: number, z1: number, y: number, w: number) => {
        k.soft(w * 2, y - 0.75, z1 - z0, p, 0, (y + 0.75) / 2, (z0 + z1) / 2, 0.05, "wood").box(w * 2 + 0.1, 0.07, z1 - z0 + 0.1, TEAK, 0, y, (z0 + z1) / 2);
        k.both((e) => {
          for (let z = z0 + 0.05; z <= z1; z += 0.24) k.pole(0.022, 0.03, 0.3, "#b58a34", e * w, y + 0.03, z, 6);
          k.box(0.09, 0.05, z1 - z0 + 0.08, SPAR, e * w, y + 0.35, (z0 + z1) / 2);
        });
      };
      raised(-3.55, -1.75, 1.6, 1.22);
      raised(1.55, 2.7, 1.32, 0.84);
      for (let i = 0; i < 8; i++) k.pole(0.022, 0.03, 0.3, "#b58a34", -1.05 + i * 0.3, 1.63, -3.52, 6);
      k.box(2.5, 0.05, 0.09, SPAR, 0, 1.95, -3.52);
      // stern windows, gilded frames and lanterns
      for (let i = 0; i < 4; i++) k.box(0.4, 0.42, 0.04, "#b58a34", -0.72 + i * 0.48, 1.24, -3.57).box(0.32, 0.34, 0.05, LAMP, -0.72 + i * 0.48, 1.24, -3.575).box(0.33, 0.02, 0.06, OAK, -0.72 + i * 0.48, 1.24, -3.575).box(0.02, 0.35, 0.06, OAK, -0.72 + i * 0.48, 1.24, -3.575);
      k.both((e) => {
        k.pole(0.03, 0.03, 0.3, DARK, e * 1.05, 1.95, -3.5, 6).pole(0.09, 0.07, 0.2, AMBER, e * 1.05, 2.25, -3.5, 8).add(new CylinderGeometry(0.01, 0.12, 0.1, 8), DARK, e * 1.05, 2.5, -3.5);
        // gun ports and cannon
        for (const z of [-1.2, -0.4, 0.4, 1.2]) {
          const [x, y] = h.on(z, 0.66);
          k.box(0.05, 0.26, 0.3, "#b58a34", e * x, y, z).box(0.06, 0.2, 0.24, DARK, e * x, y, z).bar("x", 0.065, 0.34, DARK, e * (x + 0.12), y, z, 0.065, 10);
        }
      });
      // ship's wheel
      k.ring("z", 0.22, 0.025, SPAR, 0.35, 2.05, -1.95).pole(0.05, 0.07, 0.42, SPAR, 0.35, 1.62, -1.92, 8);
      for (let i = 0; i < 4; i++) k.rod([0.35 + Math.cos((i * Math.PI) / 4) * 0.3, 2.05 + Math.sin((i * Math.PI) / 4) * 0.3, -1.95], [0.35 - Math.cos((i * Math.PI) / 4) * 0.3, 2.05 - Math.sin((i * Math.PI) / 4) * 0.3, -1.95], 0.014, SPAR, 4, "wood");
      // bowsprit, masts, yards, sails, shrouds with ratlines
      k.rod([0, 1.4, 2.9], [0, 2.1, 5.0], 0.06, SPAR, 8, "wood");
      for (const [z, top] of [[1.2, 4.7], [-0.75, 5.1]]) {
        k.pole(0.06, 0.11, top - 0.7, SPAR, 0, 0.7, z, 12);
        for (const [y, hw] of [[2.2, 1.35], [3.55, 1.1], [top - 0.25, 0.8]]) k.rod([-hw, y, z + 0.1], [hw, y, z + 0.1], 0.035, SPAR, 7, "wood");
        sail(k, [-1.22, 2.26, z + 0.12], [1.22, 2.26, z + 0.12], [1.02, 3.5, z + 0.12], [-1.02, 3.5, z + 0.12], [0, 0, 0.5], CANVAS, "#9c3226");
        sail(k, [-1.0, 3.62, z + 0.12], [1.0, 3.62, z + 0.12], [0.74, top - 0.3, z + 0.12], [-0.74, top - 0.3, z + 0.12], [0, 0, 0.36], CANVAS);
        k.both((e) => {
          const pts = [-0.35, 0, 0.35].map((d): [V3, V3] => [[e * 1.4, 1.1, z + d - 0.1], [e * 0.08, 3.5, z]]);
          for (const [a, b] of pts) k.rod(a, b, 0.01, ROPE, 3, "plaster");
          for (let i = 1; i < 8; i++) {
            const at = ([a, b]: [V3, V3]): V3 => [a[0] + ((b[0] - a[0]) * i) / 8, a[1] + ((b[1] - a[1]) * i) / 8, a[2] + ((b[2] - a[2]) * i) / 8];
            k.rod(at(pts[0]), at(pts[2]), 0.007, ROPE, 3, "plaster");
          }
        });
      }
      k.rod([0, 4.7, 1.2], [0, 2.05, 4.9], 0.01, ROPE, 3, "plaster").rod([0, 5.0, -0.75], [0, 4.6, 1.2], 0.01, ROPE, 3, "plaster").rod([0, 4.95, -0.75], [0, 1.95, -3.5], 0.01, ROPE, 3, "plaster");
      // crow's nest and the black flag
      k.pole(0.3, 0.22, 0.32, OAK, 0, 3.72, -0.95, 12);
      sheet(k, 9, 5, (i, j) => [Math.sin(i * 0.9) * 0.07 * (i / 8), 5.12 - j * 0.11, -0.8 - i * 0.1], () => "#1b1b1d", "plaster", "both");
      k.both((e) => k.add(new SphereGeometry(0.075, 10, 8).scale(0.4, 1, 1), WHITE, e * 0.03, 4.93, -1.18, "plaster").rod([e * 0.045, 4.76, -1.32], [e * 0.045, 4.84, -1.04], 0.016, WHITE, 4, "plaster"));
      // barrels and a hatch
      k.both((e) => k.pole(0.13, 0.13, 0.32, SPAR, e * 0.85, 0.78, 0.25, 12).pole(0.137, 0.137, 0.03, DARK, e * 0.85, 0.85, 0.25, 12).pole(0.137, 0.137, 0.03, DARK, e * 0.85, 1.0, 0.25, 12));
      k.box(0.8, 0.08, 0.7, SPAR, 0, 0.8, 0.25);
      for (let i = 0; i < 4; i++) k.box(0.7, 0.03, 0.03, DARK, 0, 0.85, 0.02 + i * 0.15);
    },
  },
  tug: {
    paint: "#c4531c",
    seat: [0.0, 0.72, -1.95],
    eye: [0, 2.15, 1.2],
    scale: 0.58,
    sits: false,
    funnel: [0, 3.2, -0.85],
    stern: -2.6,
    beam: 1.35,
    build: (k, p) => {
      const h = hull(k, { w: 1.38, len: 2.65, top: 0.85, sheer: 0.5, rake: 0.4, well: 0.2, full: 3.4, paint: "#23282c", stripe: p, deck: "#6f4a34" });
      house(k, 1.55, 0.78, 2.2, 0.68, -0.05, { n: 3, front: 3, wall: CREAM, band: p, size: [0.5, 0.4] });
      house(k, 1.35, 0.8, 1.2, 1.52, 0.35, { n: 2, front: 4, size: [0.8, 0.48], roof: p });
      stack(k, 0.26, 1.7, p, 1.5, -0.85);
      mast(k, 2.38, 0.85, 0.2);
      // rope fender on the nose, tyres hung on chains
      const [bx, by, bz] = h.tip;
      for (const y of [0, -0.17]) k.add(new TorusGeometry(0.42, 0.11, 8, 18, Math.PI).rotateX(Math.PI / 2), "#3b3228", bx * 0, by - 0.12 + y, bz - 0.34, "rubber");
      k.both((e) => {
        for (const z of [-1.7, -0.75, 0.2, 1.1]) {
          const [x, , zz] = h.on(z, 0.5);
          k.add(new TorusGeometry(0.17, 0.075, 8, 18).rotateY(Math.PI / 2), TYRE, e * (x + 0.05), 0.48, zz).rod([e * (x + 0.03), 0.64, zz], [e * (x + 0.02), 0.92, zz], 0.012, STEEL, 4);
        }
        buoy(k, e * 0.8, 1.2, -0.75, 0.14);
        k.pole(0.05, 0.05, 0.24, STEEL, e * 0.5, 0.66, -2.3, 8);
      });
      // towing hook, coil of rope, search light
      k.pole(0.12, 0.16, 0.26, STEEL, 0, 0.66, -1.45, 12).bar("x", 0.05, 0.4, STEEL, 0, 0.86, -1.45);
      for (let i = 0; i < 4; i++) k.add(new TorusGeometry(0.2 - i * 0.015, 0.035, 5, 16).rotateX(Math.PI / 2), ROPE, 0.75, 0.69 + i * 0.055, -1.6, "plaster");
      k.bar("z", 0.09, 0.14, DARK, 0.4, 2.46, 0.72, 0.09, 12).bar("z", 0.08, 0.02, LAMP, 0.4, 2.46, 0.8, 0.08, 12);
      h.guard(1.2, 2.4, 0.22, WHITE);
      navLights(k, 0.74, 2.05, 0.75);
    },
  },
};

export const shipModel = once((kind: ShipKind, paint?: string, light = false): ShipModel => {
  const { build, paint: own, ...rest } = SPECS[kind];
  const k = new Body();
  if (light) k.coarse = 0.05;
  build(k, paint || own);
  return { ...rest, body: k.bake() };
});
