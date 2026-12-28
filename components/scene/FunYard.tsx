"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { BufferGeometry, Color, Float32BufferAttribute, SphereGeometry, TorusGeometry, type Group } from "three";
import type { Hall } from "@/lib/halls";
import { reducedMotion } from "@/lib/motion";
import { useStore } from "@/lib/store";
import { Kit } from "./kit";
import { PlaceLabel, SpotRing, furnitureMat } from "./Plaza";
import { FUN_ENTRY, FUN_POS } from "./villagePlan";

const WOOD = "#8a5f3d";
const LIGHT = "#c79a6b";
const CREAM = "#fbf5e6";

/** A long workbench under a striped awning in the hall's colour, with something to try on it. */
function bench(accent: string) {
  const k = new Kit().frame(FUN_POS);
  k.box(5.2, 0.12, 2.6, "#d9c7a4", 0, 0.06, 0);
  for (const x of [-2.3, 2.3]) {
    k.pole(0.08, 0.1, 2.9, WOOD, x, 0.1, -0.95);
    k.pole(0.08, 0.1, 2.45, WOOD, x, 0.1, 0.95);
  }
  // awning: stripes that slope down to the front, with a scalloped edge
  const n = 8;
  const w = 5.2 / n;
  for (let i = 0; i < n; i++) {
    const c = i % 2 ? CREAM : accent;
    const x = -2.6 + w * (i + 0.5);
    k.box(w, 0.07, 2.5, c, x, 2.78, 0, 0.2);
    k.box(w, 0.26, 0.06, c, x, 2.41, 1.24);
  }
  // table and its shelf
  k.box(4.2, 0.14, 1.1, LIGHT, 0, 1.0, 0.1);
  for (const x of [-1.9, 1.9]) k.box(0.14, 0.86, 0.9, WOOD, x, 0.53, 0.1);
  k.box(3.7, 0.08, 0.8, WOOD, 0, 0.42, 0.1);
  for (const [x, c] of [[-1.2, "#c8553d"], [-0.2, "#2f7f79"], [0.9, "#d99a2b"]] as const) k.box(0.7, 0.42, 0.55, c, x, 0.67, 0.1);
  // on the table: blocks, a globe, an hourglass and pencils
  k.box(0.32, 0.32, 0.32, "#c8553d", -1.65, 1.23, 0.15).box(0.32, 0.32, 0.32, "#2f7f79", -1.28, 1.23, 0.1).box(0.32, 0.32, 0.32, "#d99a2b", -1.47, 1.55, 0.12);
  k.pole(0.2, 0.26, 0.08, WOOD, -0.45, 1.07, 0.1).pole(0.03, 0.03, 0.2, WOOD, -0.45, 1.12, 0.1);
  k.add(new SphereGeometry(0.27, 18, 14), "#4f93b8", -0.45, 1.56, 0.1);
  k.add(new TorusGeometry(0.32, 0.025, 6, 24).rotateY(0.6), "#c79a4b", -0.45, 1.56, 0.1);
  k.pole(0.19, 0.19, 0.05, WOOD, 0.45, 1.07, 0.1).pole(0.03, 0.16, 0.22, "#f0dca8", 0.45, 1.12, 0.1).pole(0.16, 0.03, 0.22, "#dfeaf0", 0.45, 1.34, 0.1).pole(0.19, 0.19, 0.05, WOOD, 0.45, 1.56, 0.1);
  k.pole(0.17, 0.14, 0.34, accent, 1.4, 1.07, 0.1, 14);
  for (const [dx, dz, c] of [[-0.06, 0, "#e4b93c"], [0.05, 0.05, "#c8553d"], [0.03, -0.06, "#5b6fb0"]] as const) k.pole(0.025, 0.025, 0.42, c, 1.4 + dx, 1.3, 0.1 + dz, 6);
  // the peg the kite is tied to
  k.pole(0.05, 0.06, 0.7, WOOD, 3.0, 0, 0.5);
  return k.bake();
}

/** A diamond kite in four colours, seen from both sides, with a tail of bows. */
function kite(accent: string) {
  const g = new BufferGeometry();
  const [top, right, bottom, left, mid] = [[0, 0.95, 0], [0.68, 0.2, 0], [0, -1.05, 0], [-0.68, 0.2, 0], [0, 0.2, 0.12]];
  const faces: [number[], number[], number[], string][] = [
    [top, left, mid, accent],
    [top, mid, right, "#f1c550"],
    [left, bottom, mid, "#f1c550"],
    [mid, bottom, right, accent],
  ];
  const pos: number[] = [];
  const color: number[] = [];
  for (const [a, b, c, hex] of faces) {
    const { r, g: green, b: blue } = new Color(hex);
    for (const p of [a, b, c, a, c, b]) {
      pos.push(...p);
      color.push(r, green, blue);
    }
  }
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new Float32BufferAttribute(color, 3));
  g.computeVertexNormals();
  return g;
}
function tail() {
  const k = new Kit();
  for (let i = 0; i < 4; i++) k.box(0.34, 0.12, 0.05, ["#c8553d", "#2f7f79", "#d99a2b", "#5b6fb0"][i], Math.sin(i * 1.4) * 0.16, -1.3 - i * 0.34, 0);
  k.pole(0.014, 0.014, 1.5, "#5e524e", 0, -2.5, 0, 5);
  return k.bake();
}

const KITE: [number, number, number] = [FUN_POS[0] + 3.2, 5.2, FUN_POS[1] - 0.4];

export function FunYard({ hall }: { hall: Hall }) {
  const near = useStore((s) => s.nearby === "fun");
  const [stall, sail, bows] = useMemo(() => [bench(hall.accent), kite(hall.accent), tail()], [hall.accent]);
  const fly = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (!fly.current || reducedMotion()) return;
    const t = clock.elapsedTime;
    fly.current.position.set(KITE[0] + Math.sin(t * 0.7) * 0.35, KITE[1] + Math.sin(t * 1.1) * 0.22, KITE[2]);
    fly.current.rotation.z = -0.25 + Math.sin(t * 0.9) * 0.14;
  });
  return (
    <group>
      <mesh geometry={stall} material={furnitureMat} castShadow receiveShadow />
      <group ref={fly} position={KITE} rotation={[0, 0, -0.25]}>
        <mesh geometry={sail} material={furnitureMat} castShadow />
        <mesh geometry={bows} material={furnitureMat} />
      </group>
      <PlaceLabel position={[FUN_POS[0], 3.9, FUN_POS[1]]} scale={20}>
        <span>🪁</span> 체험 마당
      </PlaceLabel>
      <SpotRing at={FUN_ENTRY} near={near} />
    </group>
  );
}
