"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { CylinderGeometry, DodecahedronGeometry, LatheGeometry, MeshPhysicalMaterial, SphereGeometry, TorusGeometry, Vector2, type Group } from "three";
import { Kit } from "./kit";
import { DOLMEN, LOTS, RAIN_GAUGE } from "./layout";
import { PlaceLabel, furnitureMat } from "./Plaza";

const GOLD = "#dcaa35";
const JADE = "#3f9a72";
const WOOD = "#7d5230";
const SAND = "#e9c983";
const CLAY = "#b5713f";
const STONE = "#a7a49b";

/** Where each roof ends, so what stands on it touches it (heights from Architecture.tsx). */
const GLASS: [number, number, number] = [LOTS.west.pos[0] + 2.4, 6.75, LOTS.west.pos[1]];
const POT: [number, number, number] = [LOTS.east.pos[0] - 1, 6, LOTS.east.pos[1] + 0.4];
const CROWN: [number, number, number] = [LOTS.north.pos[0], 8.2, LOTS.north.pos[1] - 0.7];
/** Name plates move up over what stands on the roof. */
export const HISTORY_LABEL_LIFT: Record<string, number> = { timetrip: 4.2, relic: 3 };

const lathe = (points: [number, number][], seg = 32) => new LatheGeometry(points.map(([r, y]) => new Vector2(r, y)), seg);

/** Frame and sand of the hourglass, around its own middle so it can turn over. */
function hourglass() {
  const k = new Kit().frame([0, 0]);
  for (const e of [-1, 1]) k.pole(1.25, 1.25, 0.24, WOOD, 0, e * 1.75 - 0.12, 0, 28);
  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + (i * Math.PI) / 2;
    k.pole(0.09, 0.09, 3.5, WOOD, Math.cos(a) * 1.08, -1.75, Math.sin(a) * 1.08);
  }
  k.add(lathe([[0, -1.6], [0.78, -1.6], [0.8, -1.2], [0.45, -0.85], [0, -0.7]]), SAND);
  k.add(lathe([[0, 0.08], [0.07, 0.1], [0.5, 0.7], [0, 0.62]]), SAND);
  k.pole(0.03, 0.03, 0.9, SAND, 0, -0.8, 0, 6);
  return k.bake();
}
const bulbs = () => lathe([[0.86, -1.62], [0.9, -1.2], [0.6, -0.6], [0.12, 0], [0.6, 0.6], [0.9, 1.2], [0.86, 1.62]], 28);

/** The comb-pattern pot and the gold crown on the other two roofs, the dolmen and the rain gauge on the lawn. */
function buildRelics() {
  const k = new Kit().frame([POT[0], POT[2]], 0, POT[1]);
  // stands in a ring of sand, as it did by the river
  k.pole(1.5, 1.8, 0.5, "#d9b679", 0, 0, 0, 28);
  k.add(lathe([[0.1, 0.2], [0.7, 0.8], [1.15, 1.7], [1.38, 2.7], [1.42, 3.3], [1.28, 3.3], [1.2, 2.7], [0, 2.2]], 36), CLAY);
  k.add(new TorusGeometry(1.36, 0.08, 8, 36).rotateX(Math.PI / 2), "#d29463", 0, 3.3, 0);
  for (let row = 0; row < 6; row++) {
    const y = 1.25 + row * 0.32;
    const r = 0.95 + 0.46 * Math.min(1, (y - 1.25) / 1.5);
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2;
      k.add(new CylinderGeometry(0.022, 0.022, 0.26, 4).rotateX(row % 2 ? 0.7 : -0.7).rotateY(-a), "#5f361d", Math.cos(a) * (r + 0.02), y, Math.sin(a) * (r + 0.02));
    }
  }

  k.frame([CROWN[0], CROWN[2]], 0, CROWN[1]);
  k.add(new CylinderGeometry(1.75, 1.75, 0.55, 40, 1, true), GOLD, 0, 0.35, 0);
  k.add(new CylinderGeometry(1.68, 1.68, 0.55, 40, 1), "#a8741a", 0, 0.34, 0);
  for (const y of [0.1, 0.62]) k.add(new TorusGeometry(1.76, 0.05, 6, 40).rotateX(Math.PI / 2), "#f3cf62", 0, y, 0);
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    k.add(new SphereGeometry(0.09, 8, 6), i % 2 ? JADE : "#fff0b5", Math.cos(a) * 1.78, 0.36, Math.sin(a) * 1.78);
  }
  // three branches shaped like the letter 出 in front, two antlers behind
  for (const turn of [-0.75, 0, 0.75]) {
    k.frame([CROWN[0] + Math.sin(turn) * 1.72, CROWN[2] + Math.cos(turn) * 1.72], turn, CROWN[1]);
    k.box(0.2, 2.9, 0.08, GOLD, 0, 1.95, 0);
    k.add(new SphereGeometry(0.17, 10, 8), "#f3cf62", 0, 3.5, 0);
    for (const y of [1.25, 1.95, 2.65]) {
      k.box(0.98, 0.17, 0.08, GOLD, 0, y, 0);
      for (const e of [-1, 1]) {
        k.box(0.17, 0.5, 0.08, GOLD, e * 0.42, y + 0.22, 0);
        k.add(new SphereGeometry(0.1, 8, 6), JADE, e * 0.42, y + 0.28, 0.09);
      }
    }
  }
  for (const e of [-1, 1]) {
    k.frame([CROWN[0] + e * 1.3, CROWN[2] - 1.15], 0, CROWN[1]);
    k.add(new CylinderGeometry(0.09, 0.12, 3, 8).rotateZ(-e * 0.18), GOLD, e * 0.25, 2, 0);
    for (const y of [1.6, 2.4]) k.add(new CylinderGeometry(0.06, 0.08, 1, 8).rotateZ(-e * 0.85), GOLD, e * (0.55 + (y - 1.6) * 0.18), y + 0.35, 0);
  }

  // two upright slabs, a filling stone and a capstone
  k.frame([DOLMEN[0], DOLMEN[1]], 0.18);
  for (const e of [-1, 1]) k.box(0.42, 1.5, 2.1, STONE, e * 0.85, 0.75, 0);
  k.box(1.3, 1.2, 0.28, "#8d8a80", 0, 0.6, -0.7);
  k.add(new DodecahedronGeometry(1, 1).scale(2.1, 0.42, 1.65), "#b4b0a5", 0, 1.85, 0);
  k.add(new DodecahedronGeometry(0.3, 0).scale(1.2, 0.6, 1), "#8d8a80", 1.5, 0.12, 0.9);

  k.frame([RAIN_GAUGE[0], RAIN_GAUGE[1]]);
  k.box(1.15, 0.7, 1.15, STONE, 0, 0.35, 0);
  k.box(1.25, 0.12, 1.25, "#c2beb3", 0, 0.72, 0);
  k.pole(0.24, 0.24, 1.15, "#4f5d63", 0, 0.76, 0, 20);
  for (const y of [0.8, 1.18, 1.56, 1.9]) k.add(new TorusGeometry(0.25, 0.035, 6, 24).rotateX(Math.PI / 2), "#7e8f95", 0, y, 0);
  k.add(new CylinderGeometry(0.2, 0.2, 0.02, 20), "#6fb2dc", 0, 1.915, 0);
  return k.bake();
}

const glassMat = new MeshPhysicalMaterial({ color: "#d8eef2", transparent: true, opacity: 0.32, roughness: 0.08, depthWrite: false });
/** Seconds the sand runs before the hourglass turns over, and how long the turn takes. */
const RUN = 9;
const TURN = 1.6;

export function HistoryYard() {
  const relics = useMemo(buildRelics, []);
  const frame = useMemo(hourglass, []);
  const glass = useMemo(bulbs, []);
  const turning = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (!turning.current) return;
    const t = Math.max(0, (clock.elapsedTime % (RUN + TURN)) - RUN) / TURN;
    // a full turn, so the sand is on the right side again when it stops
    turning.current.rotation.z = t * t * (3 - 2 * t) * Math.PI * 2;
  });
  return (
    <>
      <mesh geometry={relics} material={furnitureMat} castShadow receiveShadow raycast={() => null} />
      <group ref={turning} position={[GLASS[0], GLASS[1] + 1.95, GLASS[2]]}>
        <mesh geometry={frame} material={furnitureMat} castShadow raycast={() => null} />
        <mesh geometry={glass} material={glassMat} raycast={() => null} />
      </group>
      <PlaceLabel position={[DOLMEN[0], 3.3, DOLMEN[1]]} scale={18}>
        <span>🗿</span> 고인돌
      </PlaceLabel>
      <PlaceLabel position={[RAIN_GAUGE[0], 2.8, RAIN_GAUGE[1]]} scale={18}>
        <span>🌧️</span> 측우기
      </PlaceLabel>
    </>
  );
}
