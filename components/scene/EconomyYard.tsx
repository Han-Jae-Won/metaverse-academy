"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { CapsuleGeometry, ConeGeometry, CylinderGeometry, ExtrudeGeometry, Shape, SphereGeometry, TorusGeometry, type Mesh } from "three";
import { starsAll, useEcon } from "@/lib/econ";
import { AWNINGS, shopWith, type ShopStyle } from "@/lib/myShop";
import { useStore } from "@/lib/store";
import { Kit } from "./kit";
import { CART_ENTRY, LEMON_CART, LOTS } from "./layout";
import { SpotRing, furnitureMat } from "./Plaza";

const LEMON = "#f5cf2e";
const LEAF = "#4f9440";
const GOLD = "#e8b32f";
const GOLD_EDGE = "#c48f1a";
const PINK = "#eb9aa8";
const PINK_DARK = "#cf7284";
const OAK = "#a9774a";

/** Where each roof ends, so what stands on it touches it (heights from Architecture.tsx). */
const GLASS: [number, number, number] = [LOTS.west.pos[0] + 2.4, 6.75, LOTS.west.pos[1]];
const COINS: [number, number, number] = [LOTS.east.pos[0], 6.35, LOTS.east.pos[1] + 0.3];
const PIG: [number, number, number] = [LOTS.north.pos[0], 8.5, LOTS.north.pos[1] - 0.7];
/** Name plates move up over what stands on the roof. */
export const ECONOMY_LABEL_LIFT: Record<string, number> = { stall: 4.2, decade: 4 };

/** A glass of lemonade as tall as a floor, with a slice on the rim and a whole lemon beside it. */
function lemonade() {
  const k = new Kit().frame([GLASS[0], GLASS[2]], 0, GLASS[1]);
  k.pole(0.97, 0.95, 0.16, "#e6f2f3", 0, 0, 0, 32);
  k.pole(1.2, 0.97, 2.4, "#f7dc5a", 0, 0.16, 0, 32);
  k.pole(1.25, 1.2, 0.34, "#e6f2f3", 0, 2.56, 0, 32);
  k.pole(1.14, 1.14, 0.06, "#fbeb9c", 0, 2.88, 0, 28);
  k.add(new TorusGeometry(1.24, 0.07, 8, 36).rotateX(Math.PI / 2), "#ffffff", 0, 2.92, 0);
  for (const [x, z, t] of [[-0.4, 0.3, 0.3], [0.35, -0.35, 0.8]] as const) k.box(0.55, 0.55, 0.55, "#f4fbfc", x, 2.95, z, t);
  // straw
  k.add(new CylinderGeometry(0.09, 0.09, 3, 10).rotateZ(-0.28), "#d9483b", 0.75, 3.5, 0.1);
  // slice on the rim, facing the plaza
  k.add(new CylinderGeometry(0.72, 0.72, 0.16, 28).rotateX(Math.PI / 2), LEMON, -0.95, 3.05, 0.55);
  k.add(new CylinderGeometry(0.6, 0.6, 0.18, 28).rotateX(Math.PI / 2), "#fdf3b5", -0.95, 3.05, 0.55);
  for (let i = 0; i < 3; i++) k.add(new CylinderGeometry(0.03, 0.03, 1.16, 5).rotateZ((i * Math.PI) / 3), LEMON, -0.95, 3.05, 0.65);
  // whole lemon
  k.add(new SphereGeometry(0.78, 22, 16).scale(1.25, 1, 1), LEMON, 1.6, 0.76, 1.1);
  k.add(new SphereGeometry(0.22, 12, 8), LEMON, 2.62, 0.76, 1.1);
  k.add(new SphereGeometry(0.4, 12, 8).scale(1.2, 0.18, 0.6).rotateZ(0.4), LEAF, 0.75, 1.35, 1.1);
  return k.bake();
}

/** Piles of coins, each higher than the last, with a plant growing out of the tallest. */
function coins() {
  const k = new Kit().frame([COINS[0], COINS[2]], 0, COINS[1]);
  [3, 6, 10].forEach((n, i) => {
    const x = -2.1 + i * 2.05;
    for (let c = 0; c < n; c++) {
      const dx = Math.sin(c * 2.4 + i) * 0.05;
      k.pole(0.9, 0.9, 0.2, GOLD, x + dx, c * 0.23, 0, 28);
      k.pole(0.86, 0.86, 0.03, GOLD_EDGE, x + dx, c * 0.23 + 0.2, 0, 28);
    }
    k.pole(0.66, 0.66, 0.05, "#f6d365", x, n * 0.23, 0, 24);
  });
  const x = 2;
  k.add(new CylinderGeometry(0.07, 0.1, 1.3, 8), LEAF, x, 2.95, 0);
  for (const [e, h, s] of [[-1, 3.2, 1], [1, 3.4, 1.1], [-1, 3.62, 0.7]] as const) k.add(new SphereGeometry(0.5, 14, 8).scale(1.1 * s, 0.16, 0.55 * s).rotateZ(e * 0.5), "#66ad4c", x + e * 0.48 * s, h, 0);
  return k.bake();
}

/** The piggy bank of the notebook house, looking over the plaza. */
function pig() {
  const k = new Kit().frame([PIG[0], PIG[2]], 0, PIG[1]);
  for (const x of [-0.75, 0.75]) for (const z of [-0.65, 0.65]) k.pole(0.3, 0.26, 0.8, PINK_DARK, x, -0.15, z, 12);
  k.add(new SphereGeometry(1.35, 28, 20).scale(1.05, 0.95, 1.15), PINK, 0, 1.6, 0);
  k.add(new CylinderGeometry(0.5, 0.56, 0.5, 20).rotateX(Math.PI / 2), PINK_DARK, 0, 1.55, 1.6);
  for (const e of [-1, 1]) {
    k.add(new SphereGeometry(0.1, 10, 8).scale(1, 1.5, 0.5), "#6e2f3d", e * 0.18, 1.55, 1.86);
    k.add(new SphereGeometry(0.15, 12, 10), "#2a1a1e", e * 0.58, 2.1, 1.2);
    k.add(new SphereGeometry(0.05, 8, 6), "#ffffff", e * 0.58 + 0.05, 2.17, 1.33);
    k.cone(0.32, 0.6, PINK_DARK, e * 0.78, 2.5, 0.55, 10);
  }
  k.add(new TorusGeometry(0.24, 0.07, 8, 18), PINK_DARK, 0, 1.9, -1.6);
  // the slot
  k.box(0.95, 0.06, 0.22, "#6e2f3d", 0, 2.86, 0);
  return k.bake();
}

const CREAM = "#fbf8f1";
const TONES = ["#d8576f", "#5a9fd4", "#e8a92f", "#5fb59a", "#a874c4"];
const ball = (r: number, sx = 1, sy = 1, sz = 1) => new SphereGeometry(r, 16, 12).scale(sx, sy, sz);
/** A flat outline as a thin plate facing +z. */
function plate(points: [number, number][]) {
  const s = new Shape();
  points.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  return new ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false });
}
/** On the front of the cart, around height 0.9. */
const SIGNS: Record<string, (k: Kit) => void> = {
  lemon: (k) => void k.add(ball(0.17, 1.3, 1, 0.3), LEMON, 0, 0.9, 0.61),
  star: (k) => void k.add(plate(Array.from({ length: 10 }, (_, i): [number, number] => [Math.sin((i * Math.PI) / 5) * (i % 2 ? 0.1 : 0.22), Math.cos((i * Math.PI) / 5) * (i % 2 ? 0.1 : 0.22)])), "#e8a92f", 0, 0.88, 0.59),
  heart: (k) =>
    void k.add(plate(Array.from({ length: 28 }, (_, i) => (i / 28) * Math.PI * 2).map((a): [number, number] => [0.0125 * 16 * Math.sin(a) ** 3, 0.0125 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))])), "#d8576f", 0, 0.92, 0.59),
  coin: (k) => void k.add(new CylinderGeometry(0.22, 0.22, 0.05, 24).rotateX(Math.PI / 2), GOLD_EDGE, 0, 0.9, 0.61).add(new CylinderGeometry(0.16, 0.16, 0.07, 24).rotateX(Math.PI / 2), "#f6d365", 0, 0.9, 0.61),
};
/** On the lawn, west of the cart. */
const SIDES: Record<string, (k: Kit) => void> = {
  none: () => {},
  pots: (k) =>
    [-2.5, -1.85].forEach((x, i) => {
      k.pole(0.26, 0.18, 0.4, "#b5653f", x, 0, 0.2, 16).pole(0.03, 0.03, 0.5, LEAF, x, 0.38, 0.2, 6);
      k.add(ball(0.16, 1.2, 0.2, 0.6), "#66ad4c", x + 0.12, 0.6, 0.2);
      for (let p = 0; p < 6; p++) k.add(ball(0.11), TONES[i * 2], x + Math.cos((p * Math.PI) / 3) * 0.15, 0.95 + Math.sin((p * Math.PI) / 3) * 0.15, 0.2);
      k.add(ball(0.09), "#fffaf0", x, 0.95, 0.27);
    }),
  table: (k) => {
    k.pole(0.28, 0.32, 0.06, "#7c5433", -2.3, 0, 0.1, 20).pole(0.05, 0.05, 2.1, "#f4efe2", -2.3, 0, 0.1).pole(0.62, 0.62, 0.07, OAK, -2.3, 0.78, 0.1, 28);
    for (let i = 0; i < 8; i++) k.add(new ConeGeometry(0.95, 0.5, 8, 1, true, (i * Math.PI) / 4, Math.PI / 4), i % 2 ? CREAM : "#e2574c", -2.3, 2.15, 0.1);
    k.pole(0.09, 0.07, 0.2, "#f7e06a", -2.05, 0.85, 0.3, 12);
  },
  // sits and looks at whoever comes
  dog: (k) => {
    const [x, z] = [-2.2, 0.35];
    k.add(new CapsuleGeometry(0.22, 0.3, 6, 14).rotateX(-0.35), "#c98a4b", x, 0.38, z - 0.08);
    k.add(ball(0.23), "#c98a4b", x, 0.86, z + 0.1).add(ball(0.12, 1, 0.8, 1), "#f3dfc2", x, 0.8, z + 0.29).add(ball(0.045), "#2a1a1e", x, 0.85, z + 0.4);
    for (const e of [-1, 1]) {
      k.add(ball(0.032), "#2a1a1e", x + e * 0.09, 0.93, z + 0.3).add(ball(0.11, 0.45, 1.2, 0.7), "#8a5a2c", x + e * 0.22, 0.84, z + 0.08);
      k.add(new CapsuleGeometry(0.06, 0.3, 4, 8), "#c98a4b", x + e * 0.12, 0.2, z + 0.16).add(ball(0.12, 0.8, 0.7, 1.3), "#c98a4b", x + e * 0.19, 0.09, z - 0.02);
    }
    k.add(new TorusGeometry(0.17, 0.03, 6, 18).rotateX(Math.PI / 2), "#d9483b", x, 0.66, z + 0.04);
  },
  snowman: (k) => {
    k.add(ball(0.46), "#f0a03a", -2.3, 0.44, 0.1).add(ball(0.34), LEMON, -2.3, 1.1, 0.1).add(ball(0.25), "#d8576f", -2.3, 1.58, 0.1);
    k.pole(0.025, 0.03, 0.2, "#6b4a2c", -2.3, 1.8, 0.1, 6).add(ball(0.12, 1.3, 0.25, 0.7).rotateZ(0.4), LEAF, -2.17, 1.94, 0.1);
    for (const e of [-1, 1]) k.add(ball(0.035), "#2a1a1e", -2.3 + e * 0.09, 1.62, 0.33);
    for (const y of [1, 1.18]) k.add(ball(0.035), "#2a1a1e", -2.3, y, 0.44);
  },
};
/** Under or beside the front edge of the awning. */
const LIGHTS: Record<string, (k: Kit) => void> = {
  none: () => {},
  flags: (k) =>
    [-1.2, -0.6, 0, 0.6, 1.2].forEach((x, i) => {
      const y = 2.68 + (x * x) / 10;
      k.add(plate([[-0.17, 0], [0.17, 0], [0, -0.34]]), TONES[i], x, y, 0.86);
      if (i < 4) k.add(new CylinderGeometry(0.012, 0.012, 0.62, 5).rotateZ(Math.PI / 2 + (x < -0.1 ? -1 : 1) * 0.08), "#7c5433", x + 0.3, y - (x < -0.1 ? 0.02 : -0.02), 0.88);
    }),
  bulbs: (k) => [-1.35, -0.9, -0.45, 0, 0.45, 0.9, 1.35].forEach((x) => k.add(ball(0.09), "#ffe08a", x, 2.76, 0.9).pole(0.03, 0.03, 0.08, "#3f4a44", x, 2.83, 0.9, 6)),
  balloons: (k) =>
    [[1.55, 3.9, 0], [1.95, 3.6, 1], [1.7, 3.25, 2]].forEach(([x, y, i]) => {
      k.add(ball(0.26, 1, 1.2, 1), TONES[i], x, y, 0.4);
      const [dx, dy] = [1.32 - x, 1.6 - (y - 0.3)];
      k.add(new CylinderGeometry(0.01, 0.01, Math.hypot(dx, dy), 4).rotateZ(-Math.atan2(dx, dy)), "#8a949c", x + dx / 2, y - 0.3 + dy / 2, 0.45);
    }),
};

/** A small cart that sells lemonade on the lawn, dressed by the learner. */
function cart(style: ShopStyle) {
  const k = new Kit().frame(LEMON_CART);
  k.box(2.6, 0.9, 1.1, OAK, 0, 0.85, 0).box(2.9, 0.12, 1.4, "#7c5433", 0, 1.36, 0);
  k.box(1.9, 0.5, 0.06, "#fdf6d8", 0, 0.9, 0.57);
  for (const x of [-0.95, 0.95]) for (const z of [-0.6, 0.6]) k.add(new TorusGeometry(0.36, 0.06, 8, 22), "#3f4a44", x, 0.42, z);
  for (const x of [-1.3, 1.3]) for (const z of [-0.55, 0.55]) k.pole(0.05, 0.05, 1.6, "#f4efe2", x, 1.4, z, 8);
  // striped awning
  for (let i = 0; i < 8; i++) k.box(0.4, 0.1, 1.9, i % 2 ? CREAM : AWNINGS[style.awning], -1.4 + i * 0.4, 3.05, 0, 0.16);
  // jug, cups and lemons
  k.pole(0.2, 0.24, 0.5, "#f7e06a", -0.8, 1.42, 0.1, 16);
  for (let i = 0; i < 3; i++) k.pole(0.11, 0.08, 0.24, "#e6f2f3", -0.25 + i * 0.3, 1.42, 0.3, 12);
  for (const [x, y, z] of [[0.85, 1.54, 0.05], [1.12, 1.54, 0.05], [0.98, 1.54, 0.3], [0.98, 1.74, 0.13]]) k.add(ball(0.14, 1.25), LEMON, x, y, z);
  SIGNS[style.sign](k);
  SIDES[style.side](k);
  LIGHTS[style.lights](k);
  return k.bake();
}

function MyCart() {
  const saved = useEcon((s) => s.shop);
  const stars = useEcon(starsAll);
  const near = useStore((s) => s.nearby === "econ:shop");
  const geo = useMemo(() => cart(shopWith(saved, stars)), [saved, stars]);
  useEffect(() => () => geo.dispose(), [geo]);
  return (
    <>
      <mesh geometry={geo} material={furnitureMat} castShadow receiveShadow raycast={() => null} />
      <SpotRing at={CART_ENTRY} near={near} />
    </>
  );
}

export function EconomyYard() {
  const still = useMemo(() => [lemonade(), coins(), pig()], []);
  const coin = useMemo(() => new Kit().add(new CylinderGeometry(0.42, 0.42, 0.1, 24).rotateX(Math.PI / 2), GOLD).add(new CylinderGeometry(0.3, 0.3, 0.12, 20).rotateX(Math.PI / 2), "#f6d365").bake(), []);
  const drop = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    if (!drop.current) return;
    // turns in the air for a while, then goes into the slot
    const t = (clock.elapsedTime * 0.28) % 1;
    const fall = Math.max(0, (t - 0.6) / 0.4);
    drop.current.position.set(PIG[0], PIG[1] + 4.7 + Math.sin(t * 8) * 0.12 * (1 - fall) - fall * fall * 2.6, PIG[2]);
    drop.current.rotation.y = (1 - Math.min(1, t / 0.6)) * Math.PI * 4;
    drop.current.scale.setScalar(Math.min(1, t * 8));
  });
  return (
    <>
      {still.map((geo, i) => (
        <mesh key={i} geometry={geo} material={furnitureMat} castShadow receiveShadow raycast={() => null} />
      ))}
      <MyCart />
      <mesh ref={drop} geometry={coin} material={furnitureMat} castShadow raycast={() => null} />
    </>
  );
}
