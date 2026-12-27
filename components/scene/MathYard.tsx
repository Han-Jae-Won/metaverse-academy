"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  BoxGeometry,
  ConeGeometry,
  CylinderGeometry,
  DodecahedronGeometry,
  IcosahedronGeometry,
  OctahedronGeometry,
  SphereGeometry,
  TetrahedronGeometry,
  type BufferGeometry,
  type Group,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { reducedMotion } from "@/lib/motion";
import { bake } from "./bake";
import { Kit } from "./kit";
import { useStore } from "@/lib/store";
import { LIFE_ENTRY, LIFE_POS, LOTS, SOLID_STANDS } from "./layout";
import { PlaceLabel, SpotRing, furnitureMat } from "./Plaza";

const OAK = "#a8743f";
const BRASS = "#c79a4b";
const PLUM = "#9b3d86";
const TEAL = "#2f8fa6";
const GOLD = "#e0a526";
const RED = "#d0523c";
const GREEN = "#5f9a4a";
const IVORY = "#fbf6ea";

/** Where each roof ends, so what stands on it touches it (heights from Architecture.tsx). */
const ABACUS: [number, number, number] = [LOTS.west.pos[0] + 2.4, 6.75, LOTS.west.pos[1]];
const SHAPES: [number, number, number] = [LOTS.east.pos[0], 6.15, LOTS.east.pos[1]];
const DOME: [number, number, number] = [LOTS.north.pos[0], 8.45, LOTS.north.pos[1] - 0.7];
/** Name plates move up over what stands on the roof. */
export const MATH_LABEL_LIFT: Record<string, number> = { "math:number": 4, "math:shape": 3.6 };

function buildRoofs() {
  // an abacus as big as a car, turned toward the plaza
  const abacus = new Kit().frame([ABACUS[0], ABACUS[2]], 0.55, ABACUS[1]);
  const [w, h] = [4.6, 3];
  abacus.box(w + 0.7, 0.26, 1.2, OAK, 0, 0.13);
  for (const e of [-1, 1]) abacus.box(0.24, h, 0.34, OAK, (e * w) / 2, h / 2 + 0.2);
  abacus.box(w + 0.24, 0.24, 0.34, OAK, 0, h + 0.2);
  [PLUM, GOLD, TEAL, RED].forEach((color, row) => {
    const y = 0.72 + row * 0.66;
    abacus.add(new CylinderGeometry(0.05, 0.05, w, 8).rotateZ(Math.PI / 2), BRASS, 0, y, 0);
    for (let i = 0; i < 8; i++) {
      // some beads are pushed over to the right, so it looks used
      const x = -w / 2 + 0.36 + i * 0.4 + (i >= 6 - row ? w - 0.72 - 7 * 0.4 : 0);
      abacus.add(new SphereGeometry(0.29, 14, 10).scale(0.62, 1, 1), color, x, y, 0);
    }
  });

  // building blocks on the barrel roof
  const shapes = new Kit().frame([SHAPES[0], SHAPES[2]], -0.55, SHAPES[1]);
  shapes.box(4.6, 0.55, 2.2, IVORY, 0, 0.27);
  shapes.box(1.5, 1.5, 1.5, TEAL, -1.35, 1.3);
  shapes.add(new ConeGeometry(0.85, 1.5, 28), RED, -1.35, 2.8, 0);
  shapes.pole(0.68, 0.68, 1.7, GOLD, 0.25, 0.55, 0, 28);
  shapes.add(new SphereGeometry(0.72, 24, 16), PLUM, 1.62, 1.26, 0);

  const ring = new Kit().frame([DOME[0], DOME[2]], 0, DOME[1]);
  ring.pole(0.7, 0.95, 0.3, BRASS, 0, 0, 0, 24);
  ring.pole(0.14, 0.26, 0.9, BRASS, 0, 0.2);

  const stands = new Kit();
  for (const at of SOLID_STANDS) {
    stands.frame(at);
    stands.pole(0.62, 0.7, 0.16, "#c9c2b6", 0, 0, 0, 24);
    stands.pole(0.3, 0.4, 0.72, IVORY, 0, 0.14, 0, 20);
    stands.pole(0.46, 0.36, 0.1, "#c9c2b6", 0, 0.84, 0, 24);
  }
  return [abacus, shapes, ring, stands, buildStall()].map((k) => k.bake());
}

/** A market stall with priced crates, a balance and a clock: maths you meet every day. */
function buildStall() {
  const k = new Kit().frame(LIFE_POS);
  k.box(4, 0.95, 1.1, OAK, 0, 0.475);
  k.box(4.2, 0.1, 1.3, "#e6d3b0", 0, 1);
  for (const x of [-2.05, 2.05]) for (const z of [-0.75, 0.75]) k.pole(0.06, 0.06, 2.75, "#5e524e", x, 0, z, 8);
  for (let i = 0; i < 9; i++) k.box(0.5, 0.07, 2.2, i % 2 ? IVORY : GREEN, -2 + i * 0.5, 2.8, 0.1, 0.2);
  // crates of fruit, each with a price tag at the front
  ([[-1.35, "#d8402f"], [-0.45, "#eaa32c"], [0.45, "#7fb04a"]] as const).forEach(([x, color], n) => {
    k.box(0.8, 0.26, 0.72, "#c99a5f", x, 1.18, 0.18);
    for (let i = 0; i < 6; i++) k.add(new SphereGeometry(0.135, 12, 9), color, x - 0.24 + (i % 3) * 0.24, 1.34, 0.03 + Math.floor(i / 3) * 0.27);
    k.box(0.5, 0.3, 0.03, IVORY, x, 0.72, 0.58);
    // a tag shows its price as bars, one to three
    for (let b = 0; b <= n; b++) k.box(0.09, 0.17, 0.02, PLUM, x + (b - n / 2) * 0.14, 0.72, 0.605);
  });
  k.pole(0.2, 0.26, 0.12, BRASS, 1.42, 1.05, 0.15, 16);
  k.pole(0.035, 0.035, 0.62, BRASS, 1.42, 1.1, 0.15, 8);
  k.box(1, 0.05, 0.05, BRASS, 1.42, 1.72, 0.15);
  for (const e of [-0.46, 0.46]) {
    k.box(0.02, 0.3, 0.02, BRASS, 1.42 + e, 1.56, 0.15);
    k.pole(0.21, 0.12, 0.08, BRASS, 1.42 + e, 1.35, 0.15, 16);
  }
  // round clock on a post, showing ten past ten
  k.pole(0.07, 0.09, 3.4, "#34434b", 2.95, 0, 0.2);
  k.add(new CylinderGeometry(0.62, 0.62, 0.2, 32).rotateX(Math.PI / 2), "#34434b", 2.95, 3.6, 0.2);
  k.add(new CylinderGeometry(0.53, 0.53, 0.04, 32).rotateX(Math.PI / 2), IVORY, 2.95, 3.6, 0.31);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    k.add(new BoxGeometry(0.04, i % 3 ? 0.06 : 0.12, 0.02).rotateZ(-a), "#34434b", 2.95 + Math.sin(a) * 0.45, 3.6 + Math.cos(a) * 0.45, 0.335);
  }
  k.add(new BoxGeometry(0.06, 0.26, 0.02).translate(0, 0.12, 0).rotateZ(1.05), PLUM, 2.95, 3.6, 0.345);
  k.add(new BoxGeometry(0.045, 0.38, 0.02).translate(0, 0.18, 0).rotateZ(-1.05), PLUM, 2.95, 3.6, 0.35);
  return k;
}

const PIPS: Record<number, [number, number][]> = {
  1: [[0, 0]],
  2: [[-1, -1], [1, 1]],
  3: [[-1, -1], [0, 0], [1, 1]],
  4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
  6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
};
/** One die with all six faces; opposite faces add up to seven. */
function die(size: number) {
  const parts: { geo: BufferGeometry; color: string }[] = [{ geo: new RoundedBoxGeometry(size, size, size, 4, size * 0.14), color: IVORY }];
  const half = size / 2;
  const turns: Record<number, [number, number]> = { 1: [0, 0], 6: [0, Math.PI], 2: [0, Math.PI / 2], 5: [0, -Math.PI / 2], 3: [-Math.PI / 2, 0], 4: [Math.PI / 2, 0] };
  for (const [face, dots] of Object.entries(PIPS)) {
    const [rx, ry] = turns[Number(face)];
    for (const [x, y] of dots) {
      const r = size * (face === "1" ? 0.13 : 0.085);
      const g = new SphereGeometry(r, 14, 10).scale(1, 1, 0.3).translate(x * size * 0.25, y * size * 0.25, half);
      parts.push({ geo: g.rotateX(rx).rotateY(ry), color: face === "1" ? RED : "#3b2137" });
    }
  }
  return bake(parts);
}

/** The five solids whose faces are all alike: 4, 6, 8, 12 and 20 of them. */
const SOLIDS: [() => BufferGeometry, string][] = [
  [() => new TetrahedronGeometry(0.62), RED],
  [() => new BoxGeometry(0.76, 0.76, 0.76), GOLD],
  [() => new OctahedronGeometry(0.62), GREEN],
  [() => new DodecahedronGeometry(0.58), TEAL],
  [() => new IcosahedronGeometry(0.6), PLUM],
];

export function MathYard() {
  const still = useMemo(buildRoofs, []);
  const big = useMemo(() => die(2.3), []);
  const solids = useMemo(() => SOLIDS.map(([make, color]) => bake([{ geo: make(), color }])), []);
  const calm = useMemo(reducedMotion, []);
  const dice = useRef<Group>(null);
  const spin = useRef<(Group | null)[]>([]);
  useFrame(({ clock }, dt) => {
    if (calm) return;
    if (dice.current) dice.current.rotation.y += Math.min(dt, 0.1) * 0.35;
    spin.current.forEach((g, i) => {
      if (!g) return;
      g.rotation.y = clock.elapsedTime * 0.5 + i;
      g.position.y = 1.72 + Math.sin(clock.elapsedTime * 1.2 + i * 1.3) * 0.07;
    });
  });
  const near = useStore((s) => s.nearby === "math:life");
  const mid = SOLID_STANDS[2];
  return (
    <>
      {still.map((geo, i) => (
        <mesh key={i} geometry={geo} material={furnitureMat} castShadow receiveShadow raycast={() => null} />
      ))}
      {/* balanced on a corner */}
      <group ref={dice} position={[DOME[0], DOME[1] + 1 + 2.3 * 0.8, DOME[2]]}>
        <mesh geometry={big} material={furnitureMat} rotation={[Math.atan(Math.SQRT1_2), 0, Math.PI / 4, "XZY"]} castShadow raycast={() => null} />
      </group>
      {SOLID_STANDS.map(([x, z], i) => (
        <group key={i} ref={(g) => void (spin.current[i] = g)} position={[x, 1.72, z]}>
          <mesh geometry={solids[i]} material={furnitureMat} rotation={[0.35, 0, 0.2]} castShadow raycast={() => null} />
        </group>
      ))}
      <SpotRing at={LIFE_ENTRY} near={near} />
      <PlaceLabel position={[LIFE_POS[0], 4, LIFE_POS[1]]} scale={18}>
        <span>🛒</span> 생활 수학 장터
      </PlaceLabel>
      <PlaceLabel position={[mid[0] - 1, 3.3, mid[1]]} scale={18}>
        <span>💎</span> 정다면체 정원
      </PlaceLabel>
    </>
  );
}
