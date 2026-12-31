"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  AdditiveBlending,
  BoxGeometry,
  CircleGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  IcosahedronGeometry,
  InstancedBufferAttribute,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PlaneGeometry,
  Shape,
  ShapeGeometry,
  SphereGeometry,
  TorusGeometry,
  Vector3,
  type BufferGeometry,
  type Group,
  type InstancedMesh,
} from "three";
import { festivalOn, type FestivalId } from "@/lib/festival";
import { foundToday, shownFestival, useFestival } from "@/lib/festivalNotes";
import { useGraphics } from "@/lib/graphics";
import { reducedMotion } from "@/lib/motion";
import { myPos } from "@/lib/multiplayer";
import { today, useStore } from "@/lib/store";
import { festivalSpots } from "./festivalSpots";
import { boughMat } from "./foliage";
import { Kit } from "./kit";
import { leafy, type Blob } from "./Trees";
import { seeded } from "./layout";
import { LampLight } from "./lights";
import { PlaceLabel, SpotRing, furnitureMat } from "./Plaza";
import { FESTIVAL_ENTRY, FESTIVAL_POS, HOUSES, faceIn } from "./villagePlan";

/**
 * The festival ground and the village dressed for the season. What is on when comes from lib/festival.ts.
 * Everything standing still is baked into two meshes (plain and glowing), and whatever drifts by is one instanced mesh.
 */
const WOOD = "#8a5f3d";
const LEAF = "#2f5d43";
const SNOW = "#f3f8fd";
const PUMPKIN = "#e87d20";

const glow = new MeshStandardMaterial({ vertexColors: true, roughness: 0.5, emissive: "#ffffff" });
// the glowing parts shine in their own colour
glow.onBeforeCompile = (s) => {
  s.fragmentShader = s.fragmentShader.replace("#include <emissivemap_fragment>", "totalEmissiveRadiance *= vColor.rgb;");
};

type Build = { k: Kit; lit: Kit; boughs: Blob[] };

/* ---------------- small things used in several places ---------------- */

function snowman({ k }: Build, x: number, z: number, s: number, scarf: string) {
  const ball = (r: number, y: number) => k.add(new SphereGeometry(r * s, 16, 12), SNOW, x, y * s, z);
  ball(0.62, 0.5);
  ball(0.45, 1.3);
  ball(0.33, 1.93);
  k.add(new TorusGeometry(0.34 * s, 0.09 * s, 8, 18).rotateX(Math.PI / 2), scarf, x, 1.66 * s, z);
  k.box(0.15 * s, 0.42 * s, 0.07 * s, scarf, x + 0.17 * s, 1.42 * s, z + 0.43 * s, 0.1);
  k.add(new ConeGeometry(0.055 * s, 0.32 * s, 8).rotateX(Math.PI / 2), "#ee8a2c", x, 1.92 * s, z + 0.45 * s);
  for (const e of [-1, 1]) {
    k.add(new SphereGeometry(0.045 * s, 8, 6), "#27313a", x + e * 0.12 * s, 2.02 * s, z + 0.29 * s);
    k.add(new CylinderGeometry(0.025 * s, 0.035 * s, 0.75 * s, 5).rotateZ(-e * 1.05), WOOD, x + e * 0.72 * s, 1.5 * s, z);
  }
  for (const y of [1.15, 1.4]) k.add(new SphereGeometry(0.045 * s, 8, 6), "#27313a", x, y * s, z + 0.44 * s);
  k.pole(0.35 * s, 0.35 * s, 0.05 * s, "#27313a", x, 2.18 * s, z, 16);
  k.pole(0.22 * s, 0.22 * s, 0.32 * s, "#27313a", x, 2.2 * s, z, 16);
}

/** Ribbed pumpkin sitting on the ground, with a glowing face toward the camera when `face`. */
function pumpkin({ k, lit }: Build, x: number, z: number, r: number, face: boolean, y = 0) {
  const n = 9;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.PI / 2;
    k.add(new SphereGeometry(r * 0.66, 10, 8).scale(1, 1.12, 1), i % 2 ? PUMPKIN : "#d96c15", x + Math.cos(a) * r * 0.42, y + r * 0.72, z + Math.sin(a) * r * 0.42);
  }
  k.add(new CylinderGeometry(r * 0.09, r * 0.16, r * 0.45, 6).rotateZ(0.25), "#4f7a34", x, y + r * 1.55, z);
  if (!face) return;
  const front = z + r * 1.09;
  const tri = (dx: number, dy: number, s: number) => lit.add(new CylinderGeometry(s * r, s * r, 0.05 * r, 3).rotateX(Math.PI / 2), "#ffd34d", x + dx * r, y + dy * r, front - Math.abs(dx) * r * 0.22);
  tri(-0.34, 0.98, 0.17);
  tri(0.34, 0.98, 0.17);
  tri(0, 0.76, 0.08);
  const smile = new Shape();
  smile.moveTo(-0.5 * r, 0);
  smile.quadraticCurveTo(0, -0.42 * r, 0.5 * r, 0);
  smile.lineTo(0.2 * r, -0.08 * r);
  smile.lineTo(0.12 * r, -0.01 * r);
  smile.lineTo(0.02 * r, -0.1 * r);
  smile.lineTo(-0.16 * r, -0.1 * r);
  smile.closePath();
  lit.add(new ShapeGeometry(smile, 10), "#ffd34d", x, y + 0.6 * r, front + 0.02);
}

/** Five petals lying flat. */
function flowerGeo(r: number, color: string) {
  const k = new Kit();
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    k.add(new SphereGeometry(r * 0.52, 10, 6).scale(1.15, 0.3, 0.85).rotateY(-a), color, Math.cos(a) * r * 0.62, 0, Math.sin(a) * r * 0.62);
  }
  k.add(new SphereGeometry(r * 0.24, 8, 6), "#f6c445", 0, r * 0.12, 0);
  return k;
}

/** Paper lantern in red over blue, as hung on Korean festival nights. */
function lantern({ k, lit }: Build, x: number, y: number, z: number, s = 1) {
  lit.add(new CylinderGeometry(0.17 * s, 0.19 * s, 0.2 * s, 10), "#d8453f", x, y + 0.1 * s, z);
  lit.add(new CylinderGeometry(0.19 * s, 0.17 * s, 0.2 * s, 10), "#3565a8", x, y - 0.1 * s, z);
  k.add(new CylinderGeometry(0.1 * s, 0.12 * s, 0.05 * s, 8), "#f1dba8", x, y + 0.23 * s, z);
  k.add(new CylinderGeometry(0.02 * s, 0.05 * s, 0.22 * s, 6), "#f1dba8", x, y - 0.3 * s, z);
}

/* ---------------- centrepieces, at the west side of the ground ---------------- */

const CENTRE: Record<FestivalId, (b: Build) => void> = {
  snow: (b) => {
    const { k, lit } = b;
    const [x, z] = [-1.9, -0.9];
    k.pole(1.5, 1.7, 0.16, SNOW, x, 0, z, 22);
    k.pole(0.24, 0.3, 0.9, WOOD, x, 0.1, z, 8);
    const tiers: [number, number, number][] = [[1.75, 1.9, 0.8], [1.42, 1.7, 1.95], [1.08, 1.5, 3.0], [0.72, 1.3, 3.95]];
    tiers.forEach(([r, h, y], t) => {
      k.cone(r, h, t % 2 ? "#376b4e" : LEAF, x, y, z, 14);
      k.cone(r * 0.55, h * 0.56, SNOW, x, y + h * 0.47, z, 14);
      const n = 11 - t * 2;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + t * 0.4;
        lit.add(new SphereGeometry(0.105, 10, 8), ["#e23b3b", "#f6c445", "#4aa3df", "#f4f8fc"][(i + t) % 4], x + Math.cos(a) * r * 0.93, y + h * 0.09, z + Math.sin(a) * r * 0.93);
      }
    });
    // star with five points
    const star = new Shape();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
      const r = i % 2 ? 0.17 : 0.42;
      star[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r);
    }
    lit.add(new ShapeGeometry(star), "#ffd34d", x, 5.5, z + 0.03);
    lit.add(new ShapeGeometry(star).rotateY(Math.PI), "#ffd34d", x, 5.5, z - 0.03);
    // presents
    for (const [dx, dz, s, c, r] of [[-1.35, 1.25, 0.62, "#c23b3b", "#f6e3b0"], [1.2, 1.35, 0.5, "#3f7fb5", "#ffffff"], [0.45, 1.6, 0.38, "#3f8f63", "#f6c445"]] as const) {
      k.box(s, s * 0.8, s, c, x + dx, s * 0.4 + 0.05, z + dz);
      k.box(s * 0.18, s * 0.82, s * 1.02, r, x + dx, s * 0.4 + 0.06, z + dz);
      k.box(s * 1.02, s * 0.82, s * 0.18, r, x + dx, s * 0.4 + 0.06, z + dz);
      for (const e of [-1, 1]) k.add(new TorusGeometry(s * 0.14, s * 0.05, 6, 12).rotateZ(e * 0.6), r, x + dx + e * s * 0.13, s * 0.92, z + dz);
    }
    snowman(b, -4.0, 0.5, 0.95, "#c23b3b");
  },
  halloween: (b) => {
    const { k } = b;
    pumpkin(b, -1.9, -0.9, 1.7, true);
    pumpkin(b, -3.95, 0.6, 0.62, true);
    pumpkin(b, -0.1, 0.75, 0.45, true);
    pumpkin(b, -3.1, 1.35, 0.36, false);
    // hay bales behind, and a bare tree with a friendly ghost
    for (const [x, y, z] of [[-4.2, 0.35, -1.6], [-3.9, 1.05, -1.7]] as const) {
      k.box(1.3, 0.7, 0.8, "#d8b25a", x, y, z);
      for (const e of [-0.35, 0.35]) k.box(0.06, 0.73, 0.83, "#a37a35", x + e, y, z);
    }
    const limb = (from: Vector3, to: Vector3, r: number) => {
      const d = to.clone().sub(from);
      const g = new CylinderGeometry(r * 0.55, r, d.length(), 6);
      const o = new Object3D();
      o.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), d.normalize());
      g.applyQuaternion(o.quaternion);
      const m = from.clone().add(to).multiplyScalar(0.5);
      k.add(g, "#4b3a35", m.x, m.y, m.z);
    };
    const v = (x: number, y: number, z: number) => new Vector3(x, y, z);
    limb(v(0.35, 0, -2.2), v(0.2, 2.4, -2.3), 0.28);
    limb(v(0.2, 2.3, -2.3), v(-0.9, 4.2, -2.2), 0.17);
    limb(v(0.2, 2.3, -2.3), v(1.3, 4.0, -2.4), 0.16);
    limb(v(0.75, 3.1, -2.35), v(0.55, 4.6, -2.3), 0.1);
    limb(v(-0.4, 3.35, -2.25), v(-1.7, 3.8, -2.2), 0.09);
    const ghost: [number, number] = [0.95, -1.3];
    k.add(new SphereGeometry(0.42, 16, 12), "#f6f4ff", ghost[0], 2.25, ghost[1]);
    k.pole(0.42, 0.58, 0.85, "#f6f4ff", ghost[0], 1.4, ghost[1], 16);
    for (const e of [-1, 1]) k.add(new SphereGeometry(0.065, 8, 6).scale(1, 1.4, 0.6), "#27313a", ghost[0] + e * 0.15, 2.32, ghost[1] + 0.38);
    k.add(new SphereGeometry(0.055, 8, 6).scale(1.4, 1, 0.6), "#e0708f", ghost[0], 2.14, ghost[1] + 0.41);
  },
  blossom: (b) => {
    const { k } = b;
    const [x, z] = [-1.9, -0.9];
    k.pole(1.55, 1.7, 0.16, "#b9b3a8", x, 0, z, 22);
    k.pole(1.35, 1.35, 0.1, "#7c9a4c", x, 0.14, z, 22);
    k.pole(0.24, 0.42, 2.5, "#5b4036", x, 0.1, z, 9);
    for (const [e, y] of [[-1, 2.3], [1, 2.1]] as const) k.add(new CylinderGeometry(0.12, 0.18, 1.5, 6).rotateZ(-e * 0.85), "#5b4036", x + e * 0.6, y + 0.35, z);
    const rnd = seeded(23);
    const tones = ["#f8b3ca", "#fcd3e0", "#f49dbb", "#fde4ec"];
    for (let i = 0; i < 46; i++) {
      const a = i * 2.4;
      const h = rnd();
      const r = Math.sqrt(1 - (h * 2 - 1) ** 2) * 1.75 * Math.sqrt(0.35 + rnd() * 0.65);
      b.boughs.push([FESTIVAL_POS[0] + x + Math.cos(a) * r, 2.75 + h * 2.1, FESTIVAL_POS[1] + z + Math.sin(a) * r * 0.85, 0.56 + rnd() * 0.26, new Color(tones[i % 4])]);
    }
    for (const [dx, y, dz] of [[-1.35, 2.35, 0.8], [0, 2.15, 1.45], [1.3, 2.4, 0.75]] as const) lantern(b, x + dx, y, z + dz, 1.15);
    // picnic mat with a lunch box
    k.box(1.9, 0.03, 1.3, "#e06a63", -3.7, 0.05, 1.25);
    for (let i = 0; i < 4; i++) k.box(0.16, 0.005, 1.3, "#fbeedb", -4.4 + i * 0.47, 0.068, 1.25);
    k.box(0.55, 0.18, 0.4, "#7a4a30", -3.9, 0.16, 1.15);
    for (let i = 0; i < 6; i++) k.add(new SphereGeometry(0.07, 8, 6), ["#f8b3ca", "#fdf6e6", "#9dbb62"][i % 3], -4.07 + (i % 3) * 0.17, 0.28, 1.07 + Math.floor(i / 3) * 0.16);
    k.pole(0.09, 0.07, 0.16, "#fdf6e6", -3.2, 0.07, 1.45, 10);
  },
};

/** Awning stripes and what lies on the counter. */
const STALL: Record<FestivalId | "none", { stripes: [string, string]; goods: (b: Build, x: number) => void }> = {
  snow: {
    stripes: ["#c23b3b", "#f7f3ea"],
    goods: ({ k }, x) => {
      for (let i = 0; i < 3; i++) {
        k.pole(0.12, 0.1, 0.22, ["#c23b3b", "#3f7fb5", "#3f8f63"][i], x - 0.7 + i * 0.36, 1.13, 1.05, 12);
        k.add(new SphereGeometry(0.1, 10, 6).scale(1, 0.4, 1), "#fdf6e6", x - 0.7 + i * 0.36, 1.35, 1.05);
      }
      k.add(new SphereGeometry(0.24, 14, 10), "#dcecf7", x + 0.75, 1.42, 1);
      k.pole(0.2, 0.25, 0.12, WOOD, x + 0.75, 1.12, 1, 12);
    },
  },
  halloween: {
    stripes: ["#5a3f7d", "#ee8a2c"],
    goods: (b, x) => {
      pumpkin(b, x + 0.75, 1, 0.24, false, 1.1);
      for (let i = 0; i < 9; i++) b.k.add(new SphereGeometry(0.09, 8, 6), ["#e2555a", "#f6c445", "#6aa84f", "#8e62c4"][i % 4], x - 0.75 + (i % 5) * 0.2, 1.2 + (i > 4 ? 0.12 : 0), 0.95 + (i % 2) * 0.14);
    },
  },
  blossom: {
    stripes: ["#f39ab8", "#fff6ee"],
    goods: ({ k }, x) => {
      for (let i = 0; i < 3; i++) {
        k.add(new CylinderGeometry(0.012, 0.012, 0.6, 5).rotateZ(1.2), WOOD, x - 0.55 + i * 0.1, 1.2, 0.85 + i * 0.16);
        for (let j = 0; j < 3; j++) k.add(new SphereGeometry(0.08, 10, 8), ["#f8b3ca", "#fdf6e6", "#9dbb62"][j], x - 0.72 + i * 0.1 + j * 0.15, 1.26 - j * 0.055, 0.85 + i * 0.16);
      }
      k.pole(0.12, 0.09, 0.3, "#7fb0c9", x + 0.75, 1.12, 1, 12);
      for (let i = 0; i < 5; i++) k.add(new IcosahedronGeometry(0.11, 0), i % 2 ? "#f8b3ca" : "#fcd3e0", x + 0.75 + Math.cos(i * 1.26) * 0.13, 1.52 + (i % 2) * 0.08, 1 + Math.sin(i * 1.26) * 0.13);
    },
  },
  none: { stripes: ["#2f7f79", "#f7f3ea"], goods: () => {} },
};

function stall(b: Build, id: FestivalId | "none") {
  const { k, lit } = b;
  const x = 2.2;
  const { stripes, goods } = STALL[id];
  k.box(3.1, 0.12, 2.3, "#b9b3a8", x, 0.06, -0.3);
  for (const e of [-1, 1]) for (const z of [-1.2, 1]) k.pole(0.07, 0.08, z > 0 ? 2.5 : 2.85, WOOD, x + e * 1.4, 0.05, z, 8);
  k.box(2.9, 1.6, 0.08, "#e9d9bb", x, 0.95, -1.2);
  k.box(2.95, 0.95, 0.55, WOOD, x, 0.58, 1);
  for (let i = 0; i < 6; i++) k.box(0.42, 0.75, 0.03, i % 2 ? "#9b6d47" : "#a97a52", x - 1.18 + i * 0.47, 0.58, 1.29);
  k.box(3.1, 0.08, 0.75, "#dccdb2", x, 1.08, 1);
  for (let i = 0; i < 8; i++) {
    k.box(0.42, 0.06, 2.95, stripes[i % 2], x - 1.47 + i * 0.42, 2.78, -0.02, 0.14);
    k.add(new CylinderGeometry(0.21, 0.21, 0.05, 14, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2), stripes[i % 2], x - 1.47 + i * 0.42, 2.57, 1.45);
  }
  for (const dx of [-0.9, 0, 0.9]) lit.add(new SphereGeometry(0.09, 10, 8), "#ffe3a8", x + dx, 2.3, 0.9);
  goods(b, x);
}

/* ---------------- around the plaza and the lawn ---------------- */

/** Angles of the plaza's big lanterns, joined by strings; the south stays open for the view. */
const STRINGS: [number, number][] = [
  [-22.5, 22.5],
  [157.5, 202.5],
  [202.5, 247.5],
  [247.5, 292.5],
  [292.5, 337.5],
];

function garlands(b: Build, id: FestivalId) {
  const { k, lit } = b;
  const at = (deg: number) => new Vector3(Math.cos((deg * Math.PI) / 180) * 8.9, 3.95, Math.sin((deg * Math.PI) / 180) * 8.9);
  for (const [from, to] of STRINGS) {
    const [p, q] = [at(from), at(to)];
    const N = 12;
    let last = p;
    for (let i = 1; i <= N; i++) {
      const t = i / N;
      const c = p.clone().lerp(q, t);
      c.y -= Math.sin(Math.PI * t) * 0.75;
      const d = c.clone().sub(last);
      const g = new BoxGeometry(0.025, 0.025, d.length());
      const o = new Object3D();
      o.lookAt(d);
      g.applyQuaternion(o.quaternion);
      k.add(g, "#2a333b", (c.x + last.x) / 2, (c.y + last.y) / 2, (c.z + last.z) / 2);
      if (i < N) {
        if (id === "snow") lit.add(new SphereGeometry(0.115, 10, 8), ["#e23b3b", "#f6c445", "#3f9a5d", "#4aa3df"][i % 4], c.x, c.y - 0.13, c.z);
        else if (id === "blossom" && i % 2 === 0) lantern(b, c.x, c.y - 0.34, c.z, 0.95);
        else if (id === "halloween") {
          if (i % 2) lit.add(new SphereGeometry(0.17, 10, 8).scale(1, 0.82, 1), PUMPKIN, c.x, c.y - 0.18, c.z);
          else k.add(new ConeGeometry(0.16, 0.34, 3).rotateX(Math.PI).rotateY(Math.atan2(q.x - p.x, q.z - p.z)), "#5a3f7d", c.x, c.y - 0.2, c.z);
        }
      }
      last = c;
    }
  }
}

function lawn(b: Build, id: FestivalId, free: (x: number, z: number) => boolean) {
  const { k } = b;
  const rnd = seeded(id === "snow" ? 311 : id === "halloween" ? 523 : 733);
  const put: [number, number][] = [];
  const want = id === "blossom" ? 60 : 30;
  for (let guard = 0; put.length < want && guard < 3000; guard++) {
    const a = rnd() * Math.PI * 2;
    const r = 12.5 + rnd() * 27;
    const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
    if (!free(x, z) || put.some(([px, pz]) => Math.hypot(px - x, pz - z) < (id === "blossom" ? 2.5 : 4.5))) continue;
    put.push([x, z]);
    const i = put.length;
    if (id === "snow") {
      if (i % 4 === 0) snowman(b, x, z, 0.62 + rnd() * 0.25, ["#c23b3b", "#3f7fb5", "#d99a2b"][i % 3]);
      else k.add(new SphereGeometry(0.8 + rnd() * 0.7, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.32, 0.75), SNOW, x, 0, z);
    } else if (id === "halloween") {
      const s = 0.32 + rnd() * 0.32;
      pumpkin(b, x, z, s, i % 2 === 0);
      if (i % 3 === 0) pumpkin(b, x + s * 1.9, z + 0.25, s * 0.55, false);
    } else {
      // petals gathered on the grass
      for (let j = 0; j < 12; j++)
        k.add(new CircleGeometry(0.09 + rnd() * 0.07, 5).rotateX(-Math.PI / 2), j % 3 ? "#f8b3ca" : "#fde4ec", x + (rnd() - 0.5) * 2.2, 0.05 + rnd() * 0.02, z + (rnd() - 0.5) * 1.8);
    }
  }
}

/** Snow lying on the roofs of the cottages. */
function snowyRoofs({ k }: Build) {
  for (const h of HOUSES) {
    k.frame(h.pos, faceIn(h.pos));
    k.gable(h.w + 0.78, 1.96, h.d + 0.62, SNOW, 0, 0.27 + h.h, 0, "plaster");
  }
  k.frame([0, 0]);
}

/** What stands in the village for the festival, and the festival ground itself, which stays open all year. */
export function FestivalGround({ free, lampsOn = false }: { free: (x: number, z: number) => boolean; lampsOn?: boolean }) {
  const near = useStore((s) => s.nearby === "festival");
  const f = useMemo(shownFestival, []);
  const [solid, lit, crown] = useMemo((): [BufferGeometry, BufferGeometry, BufferGeometry | null] => {
    const b: Build = { k: new Kit().frame(FESTIVAL_POS), lit: new Kit().frame(FESTIVAL_POS), boughs: [] };
    stall(b, f?.id ?? "none");
    if (f) {
      CENTRE[f.id](b);
      b.k.frame([0, 0]);
      b.lit.frame([0, 0]);
      garlands(b, f.id);
      lawn(b, f.id, free);
      if (f.id === "snow") snowyRoofs(b);
    }
    return [b.k.bake(), b.lit.bake(), b.boughs.length ? leafy(b.boughs, 9, 0.42, 1) : null];
  }, [f, free]);
  useEffect(
    () => () => {
      solid.dispose();
      lit.dispose();
      crown?.dispose();
    },
    [solid, lit, crown],
  );
  glow.emissiveIntensity = lampsOn ? 1.1 : 0.35;
  const [x, z] = FESTIVAL_POS;
  return (
    <>
      <mesh geometry={solid} material={furnitureMat} castShadow receiveShadow raycast={() => null} />
      {crown && <mesh geometry={crown} material={boughMat} castShadow receiveShadow raycast={() => null} />}
      <mesh geometry={lit} material={glow} raycast={() => null} />
      {f && lampsOn && <LampLight position={[x - 0.5, 3, z + 2.2]} color={f.id === "halloween" ? "#ffa04d" : "#ffd9a0"} intensity={18} distance={13} />}
      <PlaceLabel position={[x + (f ? 0.3 : 2.2), f ? 6.2 : 3.9, z]} scale={20}>
        <span>{f?.emoji ?? "🎪"}</span> {f?.name ?? "축제 마당"}
      </PlaceLabel>
      <SpotRing at={FESTIVAL_ENTRY} near={near} />
      {f && <Drift id={f.id} />}
      <Pieces />
    </>
  );
}

/* ---------------- in the air ---------------- */

const o = new Object3D();
const tint = new Color();

/** A bat with open wings, seen from any side. */
function batGeo(): BufferGeometry {
  const s = new Shape();
  s.moveTo(0, 0.1);
  for (const e of [1, -1]) {
    const p = (x: number, y: number): [number, number] => [x * e, y];
    if (e < 0) s.lineTo(0, 0.1);
    s.quadraticCurveTo(...p(0.25, 0.1), ...p(0.42, 0.34));
    s.quadraticCurveTo(...p(0.75, 0.25), ...p(0.95, -0.12));
    s.quadraticCurveTo(...p(0.72, 0.02), ...p(0.55, -0.14));
    s.quadraticCurveTo(...p(0.35, 0), ...p(0, -0.22));
  }
  return new ShapeGeometry(s, 6);
}

const DRIFT: Record<FestivalId, { n: [low: number, high: number]; geo: () => BufferGeometry; colors: string[]; size: number }> = {
  snow: { n: [170, 380], geo: () => new IcosahedronGeometry(1, 0), colors: ["#ffffff", "#eaf4ff"], size: 0.075 },
  blossom: { n: [80, 170], geo: () => new PlaneGeometry(0.17, 0.23), colors: ["#ffc9dc", "#ffe3ec", "#ffb3cd"], size: 1 },
  halloween: { n: [9, 14], geo: batGeo, colors: ["#3a2b4f", "#4b3766"], size: 0.62 },
};

/** Snow, petals or bats around the walker for as long as the festival is on. One draw call; stands still for people who asked for less motion. */
function Drift({ id }: { id: FestivalId }) {
  const mesh = useRef<InstancedMesh>(null);
  const high = useGraphics((s) => s.quality) === "high";
  const spec = DRIFT[id];
  const n = spec.n[high ? 1 : 0];
  const geo = useMemo(() => spec.geo(), [spec]);
  const mat = useMemo(() => new MeshBasicMaterial({ color: "#ffffff", side: DoubleSide, transparent: id !== "halloween", opacity: id === "halloween" ? 1 : 0.92 }), [id]);
  const rnd = useMemo(() => {
    const r = seeded(97);
    return Array.from({ length: n }, () => [r(), r(), r(), r()]);
  }, [n]);
  useEffect(() => {
    const m = mesh.current;
    if (!m) return;
    m.instanceColor = new InstancedBufferAttribute(new Float32Array(n * 3), 3);
    for (let i = 0; i < n; i++) m.setColorAt(i, tint.set(spec.colors[i % spec.colors.length]));
    m.instanceColor.needsUpdate = true;
    mat.needsUpdate = true;
    return () => {
      geo.dispose();
      mat.dispose();
    };
  }, [geo, mat, n, spec]);
  useFrame(({ clock, camera }) => {
    const m = mesh.current;
    if (!m) return;
    m.visible = !reducedMotion();
    if (!m.visible) return;
    const t = clock.elapsedTime;
    const [wide, deep, tall] = [34, 34, 11];
    const wrap = (v: number, size: number) => ((v % size) + size) % size;
    for (let i = 0; i < n; i++) {
      const [a, b, c, d] = rnd[i];
      if (id === "halloween") {
        // each bat circles its own spot above the plaza and the lawn
        const turn = t * (0.35 + c * 0.35) * (d < 0.5 ? 1 : -1) + a * 6.28;
        const r = 3.5 + b * 6;
        const [cx, cz] = [(a - 0.5) * 34, -14 + (d - 0.5) * 26];
        o.position.set(cx + Math.cos(turn) * r, 4.6 + c * 2.6 + Math.sin(t * 1.7 + a * 9) * 0.5, cz + Math.sin(turn) * r);
        o.rotation.set(-0.35, Math.sin(turn) * 0.5, Math.sin(t * 2 + b * 6) * 0.2);
        o.scale.set(spec.size, spec.size * (0.55 + Math.abs(Math.sin(t * 9 + a * 20)) * 0.75), spec.size);
      } else {
        // a block of air that moves with the walker; what leaves one side comes in at the other
        const wind = id === "snow" ? 0.35 : 0.9;
        const x = wrap(a * wide + t * wind + Math.sin(t * 0.9 + d * 6) * 0.5 - myPos.x, wide) - wide / 2;
        const z = wrap(b * deep + Math.cos(t * 0.7 + c * 6) * 0.4 - myPos.z, deep) - deep * 0.68;
        const y = tall - wrap(c * tall + t * (id === "snow" ? 0.9 + d * 0.6 : 0.5 + d * 0.45), tall);
        o.position.set(myPos.x + x, y, myPos.z + z);
        if (id === "snow") o.rotation.set(0, 0, 0);
        else o.rotation.set(t * (0.8 + d * 1.4), a * 6 + t * 0.7, t * (0.5 + c));
        // nothing right in front of the lens
        const clear = Math.max(0, Math.min(1, (o.position.distanceTo(camera.position) - 4) / 3));
        o.scale.setScalar(spec.size * (0.7 + d * 0.7) * Math.min(1, (tall - y) * 2, y * 5) * clear);
      }
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh key={n} ref={mesh} args={[geo, mat, n]} frustumCulled={false} raycast={() => null} />;
}

/* ---------------- pieces to find ---------------- */

const PIECE: Record<FestivalId, () => BufferGeometry> = {
  snow: () => {
    const k = new Kit();
    for (let i = 0; i < 6; i++) {
      const turn = (i / 6) * Math.PI * 2;
      k.add(new BoxGeometry(0.1, 0.62, 0.1).translate(0, 0.33, 0).rotateZ(turn), "#bfe3fb");
      for (const e of [-1, 1]) k.add(new BoxGeometry(0.07, 0.24, 0.08).translate(0, 0.12, 0).rotateZ(e * 0.9).translate(0, 0.36, 0).rotateZ(turn), "#8fcbf2");
    }
    return k.bake();
  },
  halloween: () => {
    const k = new Kit().add(new SphereGeometry(0.34, 16, 12), "#e2555a");
    for (const e of [-1, 1]) k.add(new ConeGeometry(0.27, 0.36, 10).rotateZ((e * Math.PI) / 2), "#f6c445", e * 0.45, 0, 0);
    for (const x of [-0.12, 0.12]) k.add(new TorusGeometry(0.325, 0.035, 6, 20).rotateY(Math.PI / 2), "#fff3df", x, 0, 0);
    return k.bake();
  },
  blossom: () => flowerGeo(0.48, "#f58db2").bake().rotateX(Math.PI / 2),
};
const beamMat = new MeshBasicMaterial({ color: "#ffe9b0", transparent: true, opacity: 0.3, depthWrite: false, blending: AdditiveBlending });
const beamGeo = new CylinderGeometry(0.2, 0.55, 8, 12, 1, true).translate(0, 4, 0);

/** Today's pieces with a light over each. Walk into one to pick it up. Only on real festival days. */
function Pieces() {
  const day = today();
  const on = festivalOn(day);
  const f = on && shownFestival()?.id === on.id ? on : null;
  const got = useFestival(foundToday);
  const spots = useMemo(() => (f ? festivalSpots(day) : []), [f, day]);
  const geo = useMemo(() => (f ? PIECE[f.id]() : null), [f]);
  const refs = useRef<(Group | null)[]>([]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    spots.forEach(([x, z], i) => {
      const g = refs.current[i];
      if (!g) return;
      g.rotation.y = t * 1.3 + i;
      g.position.y = 1.15 + Math.sin(t * 2 + i) * 0.15;
      if (Math.hypot(myPos.x - x, myPos.z - z) < 1.7) useFestival.getState().collect(i);
    });
  });
  if (!geo) return null;
  return (
    <>
      {spots.map(([x, z], i) =>
        got.includes(i) ? null : (
          <group key={i} position={[x, 0, z]}>
            <group ref={(el) => void (refs.current[i] = el)}>
              <mesh geometry={geo} material={glow} castShadow raycast={() => null} />
            </group>
            <mesh geometry={beamGeo} material={beamMat} raycast={() => null} />
          </group>
        ),
      )}
    </>
  );
}
