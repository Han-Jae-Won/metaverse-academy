"use client";

import { useEffect, useMemo } from "react";
import {
  BoxGeometry,
  CircleGeometry,
  Color,
  CylinderGeometry,
  LatheGeometry,
  MeshStandardMaterial,
  PlaneGeometry,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  type BufferGeometry,
} from "three";
import { weathered } from "./materials";
import { bake, type Part } from "./bake";
import type { BuildingDef } from "./layout";

/**
 * Campus buildings. All share one material language (warm white walls, dark
 * metal, oak, and the building's own accent colour) but each lot has its own
 * silhouette, so you can tell the places apart from across the plaza.
 *
 * Local frame: the front faces +z, `w` runs along the front, `d` goes back.
 */
const WALL = "#f8f3e9";
const WALL_SHADE = "#d9d2c5";
const METAL = "#2a333b";
const OAK = "#b07f52";
const STONE = "#b9b3a8";
const GREEN = "#6f8f4a";
const SOIL = "#4f6b38";

const box = (w: number, h: number, d: number) => new BoxGeometry(w, h, d);

type Shape = { solid: Part[]; glass: Part[]; glow: Part[]; labelY: number };

/** A strip of windows with slim dark mullions, standing on z = front. */
function glazing(s: Shape, x: number, y: number, z: number, w: number, h: number, bays: number) {
  s.glass.push({ geo: new PlaneGeometry(w, h), color: "#ffffff", at: [x, y, z + 0.02] });
  for (let i = 0; i <= bays; i++) s.solid.push({ geo: box(0.08, h, 0.12), color: METAL, at: [x - w / 2 + (w * i) / bays, y, z + 0.05] });
  for (const e of [-1, 1]) s.solid.push({ geo: box(w + 0.08, 0.1, 0.14), color: METAL, at: [x, y + (e * h) / 2, z + 0.05] });
}

/** Side windows on both flanks. */
function flanks(s: Shape, w: number, y: number, z: number, len: number, h: number) {
  for (const e of [-1, 1]) {
    s.glass.push({ geo: new PlaneGeometry(len, h), color: "#ffffff", at: [e * (w / 2 + 0.02), y, z], rot: [0, (e * Math.PI) / 2, 0] });
    for (let i = 0; i <= 3; i++) s.solid.push({ geo: box(0.1, h, 0.08), color: METAL, at: [e * (w / 2 + 0.04), y, z - len / 2 + (len * i) / 3] });
  }
}

function entrance(s: Shape, z: number, accent: string, w = 2.2, h = 2.5) {
  s.glow.push({ geo: new PlaneGeometry(w, h), color: "#ffffff", at: [0, 0.3 + h / 2, z + 0.1] });
  for (const x of [-w / 2, 0, w / 2]) s.solid.push({ geo: box(0.1, h, 0.14), color: METAL, at: [x, 0.3 + h / 2, z + 0.12] });
  // canopy with an accent edge, and a doorstep
  s.solid.push({ geo: box(w + 1.4, 0.14, 1.1), color: METAL, at: [0, 0.42 + h, z + 0.5] });
  s.solid.push({ geo: box(w + 1.4, 0.2, 0.08), color: accent, at: [0, 0.42 + h, z + 1.06] });
  s.solid.push({ geo: box(w + 1, 0.14, 0.7), color: STONE, at: [0, 0.07, z + 0.75] });
}

/** Flat roof: slab, parapet and a planted bed. */
function flatRoof(s: Shape, w: number, y: number, d: number, z: number, accent: string, planted = true) {
  s.solid.push({ geo: box(w + 0.7, 0.24, d + 0.7), color: WALL, at: [0, y + 0.12, z] });
  s.solid.push({ geo: box(w + 0.74, 0.1, d + 0.74), color: accent, at: [0, y + 0.05, z] });
  if (planted) {
    s.solid.push({ geo: box(w - 0.5, 0.12, d - 0.5), color: SOIL, at: [0, y + 0.28, z] });
    s.solid.push({ geo: box(w - 0.9, 0.12, d - 0.9), color: GREEN, at: [0, y + 0.33, z] });
  } else {
    s.solid.push({ geo: box(w - 0.3, 0.06, d - 0.3), color: STONE, at: [0, y + 0.26, z] });
  }
}

const start = (w: number, d: number): Shape => ({
  solid: [{ geo: box(w + 0.8, 0.3, d + 0.8), color: STONE, at: [0, 0.15, 0] }],
  glass: [],
  glow: [],
  labelY: 5,
});

/** Lecture hall: a long glazed ground floor with an accent-clad upper floor sliding over it. */
function lecture(w: number, h: number, d: number, accent: string): Shape {
  const s = start(w, d);
  const h1 = h * 0.52;
  const h2 = h * 0.4;
  s.solid.push({ geo: box(w, h1, d), color: WALL, at: [0, 0.3 + h1 / 2, 0] });
  glazing(s, 0, 0.3 + h1 / 2, d / 2, w - 1, h1 - 0.7, 7);
  flanks(s, w, 0.4 + h1 / 2, -0.4, d - 2.4, h1 - 1.2);
  flatRoof(s, w, 0.3 + h1, d, 0, WALL_SHADE);
  const y2 = 0.55 + h1;
  const w2 = w * 0.78;
  const d2 = d * 0.62;
  const z2 = d / 2 - d2 / 2 + 0.5;
  s.solid.push({ geo: box(w2, h2, d2), color: accent, at: [0, y2 + h2 / 2, z2] });
  glazing(s, 0, y2 + h2 / 2, z2 + d2 / 2, w2 - 0.6, h2 - 0.7, 6);
  for (const e of [-1, 1]) for (let i = 0; i < 7; i++) s.solid.push({ geo: box(0.12, h2, 0.1), color: OAK, at: [e * (w2 / 2 + 0.05), y2 + h2 / 2, z2 - d2 / 2 + 0.4 + (i * (d2 - 0.8)) / 6] });
  flatRoof(s, w2, y2 + h2, d2, z2, METAL, false);
  // skylights
  for (const x of [-1, 1]) s.glass.push({ geo: box(w2 * 0.32, 0.2, d2 * 0.45), color: "#ffffff", at: [x * w2 * 0.22, y2 + h2 + 0.36, z2] });
  entrance(s, d / 2, accent);
  s.labelY = y2 + h2 + 1.2;
  return s;
}

/** Game zone: an arcade hall under a barrel vault with a glazed arch at the front. */
function arcade(w: number, h: number, d: number, accent: string): Shape {
  const s = start(w, d);
  const wall = h * 0.5;
  const r = w / 2;
  const squash = (h * 0.62) / r;
  s.solid.push({ geo: box(w, wall, d), color: WALL, at: [0, 0.3 + wall / 2, 0] });
  glazing(s, 0, 0.3 + wall / 2, d / 2, w - 1.2, wall - 0.6, 6);
  flanks(s, w, 0.4 + wall / 2, 0, d - 1.6, wall - 1.2);
  const vault = (rad: number, len: number) => {
    const g = new CylinderGeometry(rad, rad, len, 28, 1, false, -Math.PI / 2, Math.PI);
    g.rotateX(-Math.PI / 2);
    g.scale(1, squash, 1);
    return g;
  };
  s.solid.push({ geo: vault(r, d - 0.3), color: accent, at: [0, 0.3 + wall, 0] });
  for (let i = 0; i <= 5; i++) s.solid.push({ geo: vault(r + 0.14, 0.22), color: WALL, at: [0, 0.3 + wall, -d / 2 + 0.1 + (i * (d - 0.2)) / 5] });
  const arch = new CircleGeometry(r - 0.55, 28, 0, Math.PI);
  arch.scale(1, squash, 1);
  s.glass.push({ geo: arch, color: "#ffffff", at: [0, 0.3 + wall + 0.12, d / 2 + 0.04] });
  for (const a of [0.25, 0.5, 0.75]) {
    const len = r - 0.6;
    const ang = Math.PI * a;
    const ex = Math.cos(ang) * len;
    const ey = Math.sin(ang) * len * squash;
    s.solid.push({ geo: box(Math.hypot(ex, ey), 0.08, 0.08), color: METAL, at: [ex / 2, 0.42 + wall + ey / 2, d / 2 + 0.07], rot: [0, 0, Math.atan2(ey, ex)] });
  }
  s.solid.push({ geo: box(w + 0.4, 0.22, d + 0.4), color: WALL_SHADE, at: [0, 0.3 + wall, 0] });
  entrance(s, d / 2, accent);
  s.labelY = 0.3 + wall + r * squash + 1;
  return s;
}

/** Main hall at the head of the plaza: colonnade, glazed lobby and a ribbed dome. */
function rotunda(w: number, h: number, d: number, accent: string): Shape {
  const s = start(w, d);
  const wall = h * 0.62;
  const z = -0.7;
  s.solid.push({ geo: box(w - 0.4, wall, d - 1.8), color: WALL, at: [0, 0.3 + wall / 2, z] });
  glazing(s, 0, 0.3 + wall / 2, z + (d - 1.8) / 2, w - 2, wall - 0.9, 8);
  flanks(s, w - 0.4, 0.4 + wall / 2, z, d - 3.4, wall - 1.8);
  for (let i = 0; i < 6; i++) {
    const x = -w / 2 + 0.7 + (i * (w - 1.4)) / 5;
    s.solid.push({ geo: new CylinderGeometry(0.2, 0.24, wall, 14), color: WALL, at: [x, 0.3 + wall / 2, d / 2 - 0.4] });
    s.solid.push({ geo: box(0.62, 0.14, 0.62), color: WALL_SHADE, at: [x, 0.37, d / 2 - 0.4] });
  }
  flatRoof(s, w, 0.3 + wall, d, 0, accent, false);
  const y = 0.6 + wall;
  const r = Math.min(w, d) * 0.36;
  s.glass.push({ geo: new CylinderGeometry(r, r, 0.9, 32, 1, true), color: "#ffffff", at: [0, y + 0.45, z] });
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    s.solid.push({ geo: box(0.1, 0.9, 0.1), color: METAL, at: [Math.cos(a) * r, y + 0.45, z + Math.sin(a) * r] });
  }
  s.solid.push({ geo: new CylinderGeometry(r + 0.25, r + 0.25, 0.18, 32), color: WALL, at: [0, y + 0.95, z] });
  const dome = new SphereGeometry(r + 0.05, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2);
  dome.scale(1, 0.72, 1);
  s.solid.push({ geo: dome, color: accent, at: [0, y + 1.02, z] });
  for (let i = 0; i < 6; i++) {
    const rib = new TorusGeometry(r + 0.06, 0.05, 6, 28, Math.PI);
    rib.scale(1, 0.72, 1);
    s.solid.push({ geo: rib, color: "#e2c27a", at: [0, y + 1.02, z], rot: [0, (i / 6) * Math.PI, 0] });
  }
  s.solid.push({ geo: new CylinderGeometry(0.05, 0.12, 1.1, 8), color: "#e2c27a", at: [0, y + 1.5 + r * 0.72, z] });
  entrance(s, z + (d - 1.8) / 2, accent, 2.6, 2.8);
  s.labelY = wall + 1.7;
  return s;
}

/** Shop: big display windows under a striped awning, with a planted roof. */
function boutique(w: number, h: number, d: number, accent: string): Shape {
  const s = start(w, d);
  const wall = h * 0.82;
  s.solid.push({ geo: box(w, wall, d), color: WALL, at: [0, 0.3 + wall / 2, 0] });
  for (const e of [-1, 1]) glazing(s, e * w * 0.32, 1.45, d / 2, w * 0.26, 1.9, 2);
  flanks(s, w, 1.8, 0, d - 2.4, 1.6);
  s.glow.push({ geo: new PlaneGeometry(1.5, 2.3), color: "#ffffff", at: [0, 1.45, d / 2 + 0.06] });
  for (const x of [-0.78, 0.78]) s.solid.push({ geo: box(0.1, 2.4, 0.14), color: OAK, at: [x, 1.5, d / 2 + 0.08] });
  const n = 9;
  const aw = (w + 0.4) / n;
  for (let i = 0; i < n; i++) s.solid.push({ geo: box(aw, 0.08, 1.3), color: i % 2 ? WALL : accent, at: [-w / 2 - 0.2 + aw * (i + 0.5), 2.85, d / 2 + 0.55], rot: [0.42, 0, 0] });
  s.solid.push({ geo: box(w + 0.1, 0.5, 0.12), color: accent, at: [0, 3.5, d / 2 + 0.06] });
  flatRoof(s, w, 0.3 + wall, d, 0, OAK);
  s.solid.push({ geo: box(w + 0.6, 0.14, 0.7), color: STONE, at: [0, 0.07, d / 2 + 0.7] });
  s.labelY = wall + 1.5;
  return s;
}

/** Portal: a slim pavilion wrapped around a glowing ring you walk into. */
function gate(w: number, h: number, d: number, accent: string): Shape {
  const s = start(w, d);
  const back = d * 0.62;
  const z = d / 2 - back / 2 - 0.5;
  const wall = h * 0.72;
  s.solid.push({ geo: box(w - 0.6, wall, back), color: WALL, at: [0, 0.3 + wall / 2, z - 0.4] });
  flatRoof(s, w - 0.6, 0.3 + wall, back, z - 0.4, accent);
  const zf = d / 2 - 0.2;
  const r = 1.75;
  s.solid.push({ geo: new TorusGeometry(r, 0.24, 12, 44), color: accent, at: [0, r + 0.35, zf] });
  s.solid.push({ geo: new TorusGeometry(r + 0.3, 0.1, 8, 44), color: "#e2c27a", at: [0, r + 0.35, zf] });
  s.glow.push({ geo: new CircleGeometry(r - 0.1, 40), color: "#ffffff", at: [0, r + 0.35, zf - 0.05] });
  for (const e of [-1, 1]) s.solid.push({ geo: box(0.5, 0.9, 0.8), color: STONE, at: [e * 1.7, 0.6, zf] });
  s.solid.push({ geo: box(3.2, 0.14, 0.9), color: STONE, at: [0, 0.07, d / 2 + 0.6] });
  s.labelY = r * 2 + 1.7;
  return s;
}

const SHAPES = { west: lecture, east: arcade, north: rotunda, southeast: boutique, southwest: gate } as const;

// Shared by every building. Vertex colours carry the palette.
const solidMat = weathered({ vertexColors: true, roughness: 0.78 }, { scale: 1.6, strength: 0.06, tint: "#8a8072", grime: 0.35 });
const glassMat = new MeshStandardMaterial({ color: "#7fa3b3", roughness: 0.12, metalness: 0.55, emissive: "#ffcf87" });
const glowMat = new MeshStandardMaterial({ color: "#f3dcb4", roughness: 0.5, emissive: "#ffc877" });

/** Turn the window and doorway lights up in the evening. */
export function useWindowLights(on: boolean) {
  useEffect(() => {
    glassMat.emissiveIntensity = on ? 0.75 : 0.04;
    glowMat.emissiveIntensity = on ? 1.3 : 0.35;
  }, [on]);
}

export function buildingLabelY(b: BuildingDef) {
  return shapeFor(b).labelY;
}

/** The hall palette is tuned for flat UI cards. On a sunlit wall the same colours need calming down. */
function cladding(theme: string) {
  const c = new Color(theme);
  const hsl = { h: 0, s: 0, l: 0 };
  c.getHSL(hsl);
  return `#${c.setHSL(hsl.h, Math.min(hsl.s, 0.44), Math.min(0.42, Math.max(0.3, hsl.l))).getHexString()}`;
}

type Baked = { solid: BufferGeometry; glass: BufferGeometry | null; glow: BufferGeometry; labelY: number };
const cache = new Map<string, Baked>();

function shapeFor(b: BuildingDef): Baked {
  const key = `${b.lot}-${b.roof}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const [sx, h, sz] = b.size;
  const sideways = Math.abs(b.door[0]) > 0;
  const s = SHAPES[b.lot](sideways ? sz : sx, h, sideways ? sx : sz, cladding(b.roof));
  const made = { solid: bake(s.solid), glass: s.glass.length ? bake(s.glass) : null, glow: bake(s.glow), labelY: s.labelY };
  cache.set(key, made);
  return made;
}

export function BuildingModel({ b }: { b: BuildingDef }) {
  const m = useMemo(() => shapeFor(b), [b]);
  return (
    <group position={[b.pos[0], 0, b.pos[1]]} rotation={[0, Math.atan2(b.door[0], b.door[1]), 0]}>
      <mesh geometry={m.solid} material={solidMat} castShadow receiveShadow />
      {m.glass && <mesh geometry={m.glass} material={glassMat} />}
      <mesh geometry={m.glow} material={glowMat} />
    </group>
  );
}

/** Two-tier stone fountain basin, as one lathe. */
export function fountainProfile(r: number): BufferGeometry {
  const p = (x: number, y: number) => new Vector2(x, y);
  return bake([
    { geo: new LatheGeometry([p(0, 0.12), p(r - 0.35, 0.12), p(r - 0.3, 0.6), p(r - 0.05, 0.66), p(r + 0.05, 0.6), p(r, 0.42), p(r + 0.12, 0.12), p(r + 0.35, 0.1), p(r + 0.35, 0)], 48), color: "#e4dfd5" },
    { geo: new LatheGeometry([p(0.42, 0.1), p(0.3, 0.4), p(0.2, 0.9), p(0.24, 1.25), p(1.05, 1.5), p(1.15, 1.62), p(1.05, 1.62), p(0.9, 1.52), p(0, 1.45)], 36), color: "#efeae0" },
    { geo: new LatheGeometry([p(0.16, 1.45), p(0.11, 2.0), p(0.42, 2.18), p(0.48, 2.28), p(0.4, 2.28), p(0, 2.2)], 28), color: "#efeae0" },
  ]);
}
