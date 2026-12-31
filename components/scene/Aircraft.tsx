"use client";

import { useRef, type Ref } from "react";
import { useFrame } from "@react-three/fiber";
import { CylinderGeometry, DoubleSide, LatheGeometry, MeshBasicMaterial, SphereGeometry, Vector2, type BufferGeometry, type Group, type Mesh } from "three";
import { useGraphics } from "@/lib/graphics";
import { Eye, Rider, WindowGlass, type Who } from "./Rider";
import { nightGlow } from "./materials";
import { AMBER, Body, CHROME, DARK, GLASS, LAMP, SEAT, STEEL, Shell, TYRE, WHITE, cabinMat, cleanMat, clothMat, once, sheet, type V3 } from "./vehicleKit";

/** The aircraft you can ride: airliner, helicopter and hot-air balloon. All face +z. Trip.tsx moves them. */

const blur = new MeshBasicMaterial({ color: "#8d99a5", transparent: true, opacity: 0.13, side: DoubleSide, depthWrite: false });
const flameMat = new MeshBasicMaterial({ color: "#ffb347", transparent: true, opacity: 0.8, toneMapped: false });

function Part({ geo, mat = cleanMat, shadow = true }: { geo: BufferGeometry; mat?: typeof cleanMat | MeshBasicMaterial; shadow?: boolean }) {
  // in light mode the shadow, far below, is not worth drawing everything twice
  const high = useGraphics((s) => s.quality) === "high";
  return <mesh geometry={geo} material={mat} castShadow={shadow && high} raycast={() => null} dispose={null} />;
}

type Section = { at: V3; chord: number; thick: number };
/** A wing or fin with a real aerofoil section, from root to tip through the sections in between. `up` stands it on end. */
function foil(k: Body, list: Section[], color: string | ((along: number, back: number) => string), up = false) {
  const N = 9;
  const shape: [number, number][] = [];
  const h = (c: number) => 1.48 * Math.sqrt(c) - 0.63 * c - 1.76 * c * c + 1.42 * c ** 3 - 0.51 * c ** 4;
  for (let i = 0; i <= N; i++) shape.push([1 - Math.cos((i / N) * (Math.PI / 2)), 1]);
  const ring = [...shape.map(([c]) => [c, h(c)]), ...shape.slice(0, -1).reverse().map(([c]) => [c, -0.7 * h(c)])];
  sheet(
    k,
    list.length,
    ring.length,
    (i, j) => {
      const { at, chord, thick } = list[i];
      const [c, t] = ring[j];
      const z = at[2] - c * chord;
      return up ? [at[0] + t * thick * chord, at[1], z] : [at[0], at[1] + t * thick * chord, z];
    },
    (i, j) => (typeof color === "string" ? color : color(i, (ring[j][0] + ring[j + 1][0]) / 2)),
    undefined,
    "both",
  );
  const tip = list[list.length - 1];
  sheet(k, 2, N + 1, (i, j) => {
    const c = shape[j][0];
    const t = (i ? 1 : -0.7) * h(c) * tip.thick * tip.chord;
    return up ? [tip.at[0] + t, tip.at[1], tip.at[2] - c * tip.chord] : [tip.at[0], tip.at[1] + t, tip.at[2] - c * tip.chord];
  }, () => (typeof color === "string" ? color : color(list.length - 1, 0.5)), undefined, "both");
}

// ── airliner ─────────────────────────────────────────────────────────────
const JET_Y = 1.1;
/** The hull from tail to nose: [z, radius, how far its middle rises]. */
const HULL: [number, number, number][] = [
  [-7.1, 0.1, 0.62], [-6.9, 0.2, 0.6], [-6.2, 0.42, 0.48], [-5.2, 0.7, 0.29], [-4.2, 0.91, 0.12], [-3.2, 1.02, 0.02], [-2.4, 1.05, 0],
  [3.4, 1.05, 0], [4.2, 1.03, -0.01], [4.9, 0.95, -0.04], [5.5, 0.81, -0.1], [5.95, 0.63, -0.17], [6.25, 0.44, -0.24], [6.42, 0.26, -0.28], [6.5, 0.02, -0.31],
];
function hullAt(z: number): [number, number] {
  let i = 0;
  while (i < HULL.length - 2 && HULL[i + 1][0] < z) i++;
  const [a, b] = [HULL[i], HULL[i + 1]];
  const f = Math.max(0, Math.min(1, (z - a[0]) / (b[0] - a[0])));
  return [a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
}
/** A point on the hull: `deg` 0 is straight out to the right, 90 the top. */
const skin = (z: number, deg: number, lift = 0): V3 => {
  const [r, dy] = hullAt(z);
  const a = (deg * Math.PI) / 180;
  return [Math.cos(a) * (r + lift), JET_Y + dy + Math.sin(a) * (r + lift), z];
};
/** A thin layer on both flanks of the hull. */
function decal(k: Body, z0: number, z1: number, a0: number, a1: number, color: string, lift = 0.008, nz = 2, na = 2) {
  for (const e of [1, -1])
    sheet(k, nz + 1, na + 1, (i, j) => {
      const [x, y, z] = skin(z0 + ((z1 - z0) * i) / nz, a0 + ((a1 - a0) * (e > 0 ? j : na - j)) / na, lift);
      return [x * e, y, z];
    }, () => color);
}
const jet = once((paint: string) => {
  const k = new Body();
  const zs = [...HULL.map((h) => h[0]), -1.2, 0, 1.2, 2.4, -6.6, -5.7, -4.7].sort((a, b) => a - b);
  const N = 32;
  sheet(k, zs.length, N + 1, (i, j) => skin(zs[i], -90 + (j / N) * 360), (i, j) => {
    const under = Math.abs(j + 0.5 - N / 2) > N * 0.36;
    return zs[i] < -4.8 ? paint : under ? "#aeb6bd" : WHITE;
  });
  // cheat line, cabin windows, doors
  decal(k, -4.8, 4.2, -4, 1.5, paint, 0.012, 45, 1);
  decal(k, -4.8, 4.2, -7, -5.4, AMBER, 0.012, 45, 1);
  for (let z = -4.3; z < 4.0; z += 0.265) if (Math.abs(z - 0.3) > 0.2) decal(k, z, z + 0.125, 9.5, 20, GLASS, 0.007, 1, 2);
  for (const z of [-4.75, 4.25]) {
    for (const [a, b] of [[z, z + 0.015], [z + 0.4, z + 0.415]]) decal(k, a, b, -12, 34, DARK, 0.007, 1, 5);
    decal(k, z, z + 0.415, 33, 34, DARK, 0.007, 3, 1);
    decal(k, z + 0.13, z + 0.28, 16, 25, GLASS, 0.008, 1, 1);
  }
  // cockpit windows wrap round the nose
  decal(k, 5.1, 5.42, 26, 50, GLASS, 0.008, 3, 3);
  decal(k, 5.46, 5.78, 33, 62, GLASS, 0.008, 3, 3);
  decal(k, 5.5, 5.8, 65, 88, GLASS, 0.008, 3, 3);
  k.both((e) => {
    // wing with slats, flaps, ailerons, and an upturned tip
    const y = JET_Y - 0.5;
    foil(k, [
      { at: [e * 0.6, y, 2.1], chord: 3.1, thick: 0.13 },
      { at: [e * 2.4, y + 0.12, 0.9], chord: 1.9, thick: 0.12 },
      { at: [e * 6.1, y + 0.42, -1.5], chord: 0.85, thick: 0.1 },
      { at: [e * 6.35, y + 0.52, -1.72], chord: 0.72, thick: 0.09 },
    ], (_i, c) => (c < 0.07 ? "#d9dde0" : "#a9b1b8"));
    foil(k, [
      { at: [e * 6.35, y + 0.5, -1.72], chord: 0.72, thick: 0.07 },
      { at: [e * 6.55, y + 0.95, -2.0], chord: 0.5, thick: 0.07 },
      { at: [e * 6.62, y + 1.35, -2.25], chord: 0.3, thick: 0.07 },
    ], paint, true);
    for (const [x, z, h] of [[1.7, -0.95, 0.09], [3.2, -1.2, 0.19], [4.6, -1.75, 0.3]]) k.add(new SphereGeometry(1, 10, 6).scale(0.055, 0.075, 0.5), "#a9b1b8", e * x, y + h - 0.12, z);
    k.rod([e * 1.0, y + 0.07, -0.72], [e * 5.9, y + 0.4, -2.12], 0.008, DARK, 4);
    k.add(new SphereGeometry(0.05, 8, 6), e < 0 ? "#2fd06a" : "#ff3b30", e * 6.36, y + 0.55, -1.7, "lamp");
    // tailplane
    foil(k, [{ at: [e * 0.25, JET_Y + 0.66, -5.2], chord: 1.5, thick: 0.1 }, { at: [e * 2.5, JET_Y + 0.84, -6.5], chord: 0.6, thick: 0.09 }], "#c3c9ce");
    // engine: cowling, fan with a spinner, exhaust, pylon
    const [ex, ey, ez] = [e * 2.35, JET_Y - 1.02, 1.35];
    const cowl = new LatheGeometry([[0.36, -0.95], [0.4, -0.6], [0.5, 0], [0.52, 0.5], [0.5, 0.78], [0.46, 0.86], [0.42, 0.84], [0.4, 0.7], [0.39, 0.45]].map(([r, h]) => new Vector2(r, h)), 26).rotateX(Math.PI / 2);
    k.add(cowl, paint, ex, ey, ez).ring("z", 0.462, 0.035, CHROME, ex, ey, ez + 0.83, Math.PI * 2, 28);
    k.bar("z", 0.4, 0.03, DARK, ex, ey, ez + 0.4, 0.4, 24).add(new SphereGeometry(0.11, 14, 8).scale(1, 1, 1.7), DARK, ex, ey, ez + 0.45);
    for (let i = 0; i < 18; i++) k.add(new CylinderGeometry(0.03, 0.045, 0.3, 4).scale(1, 1, 0.25).rotateY(0.6).translate(0, 0.24, 0).rotateZ((i / 18) * Math.PI * 2), STEEL, ex, ey, ez + 0.46);
    k.bar("z", 0.27, 0.7, STEEL, ex, ey, ez - 1.1, 0.33, 20).add(new CylinderGeometry(0.02, 0.17, 0.5, 14).rotateX(-Math.PI / 2), DARK, ex, ey, ez - 1.55);
    k.side([[ez - 1.0, ey + 0.3], [ez + 0.35, ey + 0.46], [ez - 0.1, ey + 0.66], [ez - 1.3, ey + 0.66]], 0.09, "#a9b1b8", ex);
    k.bar("z", 0.05, 0.04, LAMP, e * 0.95, y + 0.12, 1.88);
  });
  // fairing under the wing, tail fin in the airline's colour with a stripe
  k.add(new SphereGeometry(1, 24, 12).scale(0.98, 0.5, 2.6), "#aeb6bd", 0, JET_Y - 0.72, 0.5);
  foil(k, [
    { at: [0, JET_Y + 0.75, -4.0], chord: 2.7, thick: 0.05 },
    { at: [0, JET_Y + 1.25, -4.75], chord: 1.95, thick: 0.06 },
    { at: [0, JET_Y + 2.05, -5.42], chord: 1.4, thick: 0.06 },
    { at: [0, JET_Y + 2.35, -5.67], chord: 1.2, thick: 0.06 },
    { at: [0, JET_Y + 3.1, -6.3], chord: 0.7, thick: 0.06 },
  ], (i) => (i === 2 ? WHITE : paint), true);
  k.add(new SphereGeometry(0.05, 8, 6), "#ff3b30", 0, JET_Y + 1.09, 0.6, "lamp").add(new SphereGeometry(0.05, 8, 6), "#ff3b30", 0, JET_Y - 1.24, 0.6, "lamp");
  const gear = new Body();
  const tyre = (x: number, y: number, z: number, r: number) => gear.bar("x", r, 0.12, TYRE, x, y, z, r, 18).bar("x", r * 0.55, 0.13, STEEL, x, y, z, r * 0.55, 12);
  gear.both((e) => {
    gear.pole(0.055, 0.055, 1.0, CHROME, e * 1.05, -0.6, -0.4, 10).rod([e * 1.05, 0.0, -0.4], [e * 0.5, 0.4, -0.4], 0.03, STEEL);
    for (const d of [-0.11, 0.11]) tyre(e * 1.05 + d, -0.62, -0.4, 0.27);
    tyre(e * 0.08, -0.66, 4.2, 0.2);
    gear.soft(0.03, 0.4, 0.5, WHITE, e * 1.28, 0.1, -0.4, 0.01);
  });
  gear.pole(0.045, 0.045, 0.9, CHROME, 0, -0.66, 4.2, 10).bar("z", 0.06, 0.04, LAMP, 0, -0.2, 4.28);
  return { body: k.bake(), gear: gear.bake() };
});

export function Airliner({ ref, paint = "#1c4f9e" }: { ref: Ref<Group>; paint?: string }) {
  const wheels = useRef<Group>(null);
  useFrame(() => {
    // wheels up after take-off
    const w = wheels.current;
    if (w) w.visible = (w.parent?.position.y ?? 0) < 9;
  });
  const m = jet(paint);
  return (
    <group ref={ref}>
      <Part geo={m.body} />
      <group ref={wheels}>
        <Part geo={m.gear} />
      </group>
      {/* the window seat over the wing */}
      <Eye at={[-1.6, JET_Y + 0.95, -3.4]} turn={0.22} tilt={-0.16} />
    </group>
  );
}

// ── helicopter ───────────────────────────────────────────────────────────
const ROTOR = 4.2;
const heli = once((paint: string) => {
  const k = new Body();
  const glass = new Body();
  const s = new Shell(
    {
      z: [-1.5, 2.1],
      W: (z) => 1.02 - 0.05 * Math.max(0, z) ** 2 - 0.13 * Math.max(0, -z - 0.3) ** 1.6,
      sill: 0.72,
      shoulder: (z) => 2.3 - 0.17 * Math.max(0, z - 0.4) ** 2,
      crown: (z) => 2.62 - 0.27 * Math.max(0, z - 0.4) ** 1.6,
      turn: [0.45, 0.42],
      belly: 0.3,
      lean: 0.05,
      ends: [[0.9, 0.5, 0.42, 0.55], [1.1, 0.5, 0.36, 0.2]],
      bow: [0.05, 0.2],
      step: 0.14,
      zs: [0.95],
      ys: [0.98, 1.22, 1.28, 1.36],
      color: (z, q) => (z > 0.95 && q > 0.5517 ? null : q > 0.431 && q < 0.4828 ? WHITE : q < 0.224 ? "#c3c9ce" : paint),
    },
    k,
    glass,
  );
  // side doors with big windows, then the bubble in front
  s.window(-0.02, 0.82, 1.36, 2.02).window(-1.0, -0.2, 1.4, 2.0);
  s.build();
  const q0 = s.q(1.36);
  s.patch(glass, 0.95, 2.1, q0, 3, GLASS, -0.008, 14);
  s.patch(k, 0.92, 0.98, q0, 3, paint, 0.006, 12);
  // the frame down the middle of the bubble
  sheet(k, 13, 3, (i, j) => { const [, y, z] = s.at(0.95 + (i / 12) * 1.15, 2.95, 0.008); return [(j - 1) * 0.03, y, z]; }, () => paint, undefined, "both");
  for (const z of [-0.1, 0.9]) s.seam(z, 0.2, 1.4);
  k.both((e) => k.soft(0.03, 0.03, 0.16, CHROME, e * 1.02, 1.3, 0.08, 0.01));
  // engine housing with intakes and exhaust
  k.add(new SphereGeometry(1, 26, 14).scale(0.52, 0.42, 1.25), paint, 0, 2.62, -0.55);
  k.both((e) => k.add(new SphereGeometry(0.17, 14, 8).scale(1, 1, 0.8), DARK, e * 0.36, 2.72, 0.28).bar("z", 0.1, 0.4, STEEL, e * 0.26, 2.7, -1.72, 0.12, 14).bar("z", 0.08, 0.41, DARK, e * 0.26, 2.7, -1.73, 0.1, 12));
  // tail boom, tailplane, fin and skid
  k.add(new CylinderGeometry(0.14, 0.42, 4.6, 20).rotateX(-Math.PI / 2), paint, 0, 2.02, -3.5);
  k.add(new CylinderGeometry(0.306, 0.32, 0.24, 20).rotateX(-Math.PI / 2), WHITE, 0, 2.02, -2.55);
  k.both((e) => foil(k, [{ at: [e * 0.1, 2.05, -4.5], chord: 0.6, thick: 0.1 }, { at: [e * 1.05, 2.05, -4.62], chord: 0.42, thick: 0.1 }], "#c3c9ce"));
  foil(k, [{ at: [0, 1.4, -6.0], chord: 0.35, thick: 0.1 }, { at: [0, 2.0, -5.5], chord: 0.85, thick: 0.1 }, { at: [0, 3.35, -6.15], chord: 0.5, thick: 0.1 }], (i) => (i === 1 ? paint : WHITE), true);
  k.rod([0, 1.45, -5.9], [0, 1.2, -6.3], 0.03, STEEL).add(new SphereGeometry(0.06, 8, 6), "#ff3b30", 0, 3.42, -6.35, "lamp").add(new SphereGeometry(0.055, 8, 6), "#ff3b30", 0, 0.72, 0.1, "lamp");
  k.rod([0.02, 2.02, -5.75], [0.3, 2.3, -5.95], 0.05, STEEL, 8);
  // mast, hub, skids, steps, landing lamp
  k.pole(0.09, 0.13, 0.7, STEEL, 0, 2.9, -0.1, 12);
  k.both((e) => {
    k.rod([e * 1.2, 0.08, -1.7], [e * 1.2, 0.08, 1.75], 0.055, STEEL, 10).rod([e * 1.2, 0.08, 1.75], [e * 1.2, 0.36, 2.2], 0.055, STEEL, 10);
    for (const z of [-0.85, 0.95]) k.rod([e * 1.2, 0.08, z], [e * 0.98, 0.52, z], 0.045, STEEL, 8).rod([e * 0.98, 0.52, z], [0, 0.82, z], 0.045, STEEL, 8);
    k.soft(0.2, 0.03, 0.5, DARK, e * 1.2, 0.36, 0.4, 0.01);
    k.add(new SphereGeometry(0.05, 8, 6), e < 0 ? "#2fd06a" : "#ff3b30", e * 1.04, 1.16, -0.4, "lamp");
  });
  k.bar("z", 0.09, 0.06, LAMP, 0, 0.84, 1.62);
  // inside: floor, four seats, panel, stick
  k.box(1.7, 0.04, 2.6, "#3a3431", 0, 0.98, 0.25);
  k.both((e) => {
    for (const z of [0.2, -0.75]) k.soft(0.6, 0.14, 0.46, SEAT, e * 0.42, 1.14, z, 0.05).soft(0.58, 0.62, 0.12, SEAT, e * 0.42, 1.48, z - 0.26, 0.05);
    k.rod([e * 0.42, 1.0, 0.72], [e * 0.42, 1.42, 0.62], 0.018, DARK);
  });
  k.soft(0.9, 0.42, 0.22, "#2b2a29", 0, 1.28, 1.24, 0.06, "rubber");
  for (let i = 0; i < 4; i++) k.bar("z", 0.055, 0.02, i % 2 ? "#7fc4d8" : WHITE, -0.27 + i * 0.18, 1.36, 1.125, 0.055, 12);
  const rotor = new Body();
  rotor.bar("x", 0.05, 0.9, STEEL).bar("z", 0.05, 0.9, STEEL).pole(0.16, 0.16, 0.14, DARK, 0, -0.07, 0, 14);
  for (let i = 0; i < 4; i++) {
    const [c, n] = [Math.cos((i * Math.PI) / 2), Math.sin((i * Math.PI) / 2)];
    // blades droop a little and are twisted
    sheet(rotor, 7, 5, (a, b) => {
      const r = 0.4 + (a / 6) * (ROTOR - 0.4);
      const w = (b / 4 - 0.5) * 0.24;
      const y = -0.035 * r + w * (0.28 - 0.04 * r) + (b % 4 ? 0.014 : 0);
      return [c * r - n * w, y, n * r + c * w];
    }, (a) => (a === 5 ? AMBER : DARK), "rubber", "both");
  }
  const tail = new Body().bar("x", 0.05, 0.16, STEEL);
  for (let i = 0; i < 4; i++) tail.add(new CylinderGeometry(0.05, 0.05, 0.8, 4).scale(0.3, 1, 1).translate(0, 0.42, 0).rotateX((i * Math.PI) / 2), i % 2 ? DARK : WHITE);
  return { body: k.bake(), glass: glass.bake(), rotor: rotor.bake(), tail: tail.bake() };
});

type RiderProps = Who & { ref: Ref<Group> };

export function Helicopter({ ref, color, hat, look }: RiderProps) {
  const rotor = useRef<Group>(null);
  const tail = useRef<Group>(null);
  useFrame((_, dt) => {
    if (rotor.current) rotor.current.rotation.y += Math.min(dt, 0.1) * 27;
    if (tail.current) tail.current.rotation.x += Math.min(dt, 0.1) * 38;
  });
  const m = heli(look.ride ?? "#b3352b");
  return (
    <group ref={ref}>
      <Part geo={m.body} mat={cabinMat} />
      <WindowGlass geo={m.glass} />
      <group ref={rotor} position={[0, 3.55, -0.1]}>
        <Part geo={m.rotor} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} material={blur} raycast={() => null}>
          <circleGeometry args={[ROTOR, 40]} />
        </mesh>
      </group>
      <group ref={tail} position={[0.36, 2.33, -5.97]}>
        <Part geo={m.tail} />
      </group>
      <Rider color={color} hat={hat} look={look} at={[0.42, 0.93, 0.24]} scale={0.62} eye={[0.3, 2.0, 0.62]} />
    </group>
  );
}

// ── hot-air balloon ──────────────────────────────────────────────────────
/** Outline of the envelope from the crown down to the mouth: [radius, height]. */
const BAG: [number, number][] = [[0.02, 12.4], [0.9, 12.28], [1.8, 11.9], [2.65, 11.25], [3.3, 10.4], [3.66, 9.4], [3.72, 8.5], [3.5, 7.5], [3.02, 6.5], [2.38, 5.6], [1.72, 4.85], [1.2, 4.35], [0.92, 4.05]];
const GORES = 20;
const bag = once((paint: string) => {
  const k = new Body();
  const P = 5;
  const tones = [paint, "#e9dfc8", paint, "#d99b36"];
  for (let g = 0; g < GORES; g++)
    // each strip of cloth swells between its seams
    sheet(k, P, BAG.length, (i, j) => {
      const a = ((g + i / (P - 1)) / GORES) * Math.PI * 2;
      const [r, y] = BAG[j];
      const swell = r + Math.sin((i / (P - 1)) * Math.PI) * 0.045 * Math.min(1, r / 1.5);
      return [Math.sin(a) * swell, y, Math.cos(a) * swell];
    }, (_i, j) => (j === 5 ? "#e9dfc8" : tones[g % 4]), "plaster");
  // load tapes and the ring at the mouth, with a fireproof skirt
  for (let g = 0; g < GORES; g++) {
    const a = (g / GORES) * Math.PI * 2;
    for (let j = 1; j < BAG.length - 1; j++) k.rod([Math.sin(a) * (BAG[j][0] + 0.01), BAG[j][1], Math.cos(a) * (BAG[j][0] + 0.01)], [Math.sin(a) * (BAG[j + 1][0] + 0.01), BAG[j + 1][1], Math.cos(a) * (BAG[j + 1][0] + 0.01)], 0.012, "#cdbf9f", 3, "plaster");
  }
  sheet(k, 25, 2, (i, j) => [Math.sin((i / 24) * Math.PI * 2) * (j ? 0.93 : 0.8), j ? 4.07 : 3.72, Math.cos((i / 24) * Math.PI * 2) * (j ? 0.93 : 0.8)], () => "#4a3f36", "plaster", "both");
  // wicker basket: rows of cane woven past uprights, a padded leather rim
  const cane = ["#a87a45", "#8f6435"];
  k.box(2.0, 0.1, 2.0, "#6b4a2a", 0, 0.05).box(0.12, 0.06, 2.2, "#5b3d22", 0.6, -0.02).box(0.12, 0.06, 2.2, "#5b3d22", -0.6, -0.02);
  const side = (f: (x: number, z: number, along: number) => void) => k.both((e) => {
    f(e, 0, 1);
    f(0, e, 0);
  });
  for (let r = 0; r < 13; r++) {
    const y = 0.13 + r * 0.072;
    side((x, z, along) => {
      for (let i = 0; i < 10; i++) {
        const out = (i + r) % 2 ? 0.985 : 1.015;
        const at = -0.9 + i * 0.2;
        k.add(new CylinderGeometry(0.036, 0.036, 0.21, 5, 1, true).rotateX(Math.PI / 2).rotateY(along ? 0 : Math.PI / 2), cane[(i * 3 + r) % 5 ? 0 : 1], along ? x * out : at, y, along ? at : z * out, "wood");
      }
    });
  }
  side((x, z, along) => {
    k.soft(along ? 0.17 : 2.2, 0.13, along ? 2.2 : 0.17, "#4b2f20", x, 1.09, z, 0.06, "rubber");
    k.soft(along ? 0.1 : 2.12, 0.1, along ? 2.12 : 0.1, "#4b2f20", x, 0.12, z, 0.04, "rubber");
  });
  k.both((e) => {
    k.both((f) => {
      k.pole(0.07, 0.07, 1.05, "#6b4a2a", e * 0.99, 0.05, f * 0.99, 10);
      // padded uprights to the burner frame, then wires up to the mouth
      k.rod([e * 0.97, 1.1, f * 0.97], [e * 0.6, 2.95, f * 0.6], 0.045, "#4b2f20", 8, "rubber");
      k.rod([e * 0.6, 2.95, f * 0.6], [e * 0.62, 4.1, f * 0.62], 0.01, STEEL, 4).rod([e * 0.6, 2.95, f * 0.6], [e * 0.2, 4.1, f * 0.86], 0.01, STEEL, 4).rod([e * 0.6, 2.95, f * 0.6], [e * 0.86, 4.1, f * 0.2], 0.01, STEEL, 4);
      // gas bottles in the corners
      k.pole(0.15, 0.15, 0.62, STEEL, e * 0.72, 0.12, f * 0.72, 14).add(new SphereGeometry(0.15, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.6, 1), STEEL, e * 0.72, 0.74, f * 0.72);
      // sandbags
      k.add(new SphereGeometry(0.13, 12, 8).scale(1, 1.5, 0.8), "#a08c66", e * 1.16, 0.6, f * 0.5, "plaster").rod([e * 1.12, 0.75, f * 0.5], [e * 1.07, 1.1, f * 0.5], 0.01, "#cdbf9f", 4, "plaster");
    });
    k.rod([e * 0.6, 2.95, -0.6], [e * 0.6, 2.95, 0.6], 0.03, STEEL, 8).rod([-0.6, 2.95, e * 0.6], [0.6, 2.95, e * 0.6], 0.03, STEEL, 8);
    k.pole(0.14, 0.11, 0.3, CHROME, e * 0.19, 2.96, 0, 16);
    for (let i = 0; i < 3; i++) k.add(new CylinderGeometry(0.145, 0.145, 0.018, 16, 1, true), "#b5703c", e * 0.19, 3.02 + i * 0.07, 0, "chrome");
  });
  k.rod([-0.6, 2.95, 0], [0.6, 2.95, 0], 0.025, STEEL, 8);
  return k.bake();
});

export function Balloon({ ref, color, hat, look }: RiderProps) {
  const sway = useRef<Group>(null);
  const flame = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    sway.current?.rotation.set(Math.sin(t * 0.8) * 0.025, 0, Math.sin(t * 1.1) * 0.03);
    // the burner roars every few seconds
    const on = t % 3.2 < 1.5;
    // at night the cloth lights up with every burst
    clothMat.emissiveIntensity = nightGlow.value * (on ? 0.8 + Math.sin(t * 23) * 0.1 : 0.12);
    flame.current?.scale.set(1, on ? 1 + Math.sin(t * 31) * 0.18 : 0.25, 1);
  });
  return (
    <group ref={ref}>
      <group ref={sway}>
        <Part geo={bag(look.ride ?? "#b3352b")} mat={clothMat} />
        <group position={[0, 3.6, 0]}>
          <mesh ref={flame} material={flameMat} raycast={() => null}>
            <coneGeometry args={[0.16, 1.0, 12]} />
          </mesh>
        </group>
        <Rider color={color} hat={hat} look={look} at={[0, 0.1, 0]} scale={0.8} sits={false} eye={[0, 1.86, 0.8]} tilt={-0.22} />
      </group>
    </group>
  );
}
