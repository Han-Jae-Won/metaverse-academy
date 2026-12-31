"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { ConeGeometry, CylinderGeometry, IcosahedronGeometry, MeshStandardMaterial, SphereGeometry, type Group } from "three";
import { useLab } from "@/lib/lab";
import { seedOf, type SeedId } from "@/lib/labScience";
import { reducedMotion } from "@/lib/motion";
import { useStore } from "@/lib/store";
import { Kit } from "./kit";
import { LampLight } from "./lights";
import { PlaceLabel, SpotRing, furnitureMat } from "./Plaza";
import { LAB_ENTRY, LAB_POS } from "./villagePlan";

const WALL = "#eef2ee";
const TRIM = "#2f6f73";
const STEEL = "#4a565c";
const WOOD = "#a87c52";

/** Open-fronted lab: a bench with the volcano and the ramp, shelves of flasks, and a glass house for plants. Local front is +z, toward the camera. */
function build() {
  const k = new Kit().frame(LAB_POS);
  const lit = new Kit().frame(LAB_POS);
  // paved front, kept below the height of SpotRing
  k.box(9.2, 0.03, 6, "#c9ccc6", 0, 0.015, 4.2);
  for (let i = 0; i < 6; i++) k.box(9.2, 0.008, 0.05, "#aeb3ad", 0, 0.032, 1.7 + i);
  k.box(8, 0.2, 4.2, "#b4bab6", 0, 0.1, 0);
  k.box(7.6, 3, 0.2, WALL, 0, 1.7, -1.8);
  k.box(0.2, 3, 3.6, WALL, 3.7, 1.7, -0.1);
  k.box(0.24, 3, 0.24, TRIM, 3.65, 1.7, 1.7);
  k.box(0.24, 3, 0.24, TRIM, 0.95, 1.7, 1.7);
  // flat roof over the lab half
  k.box(3.3, 0.28, 4.4, TRIM, 2.3, 3.34, 0);
  k.box(3.05, 0.1, 4.1, "#dfe5e1", 2.3, 3.52, 0);
  // blackboard and shelf of flasks
  k.box(2, 1, 0.08, "#24453c", 2.35, 2.45, -1.66);
  k.add(new ConeGeometry(0.28, 0.42, 3), "#f3efe2", 1.95, 2.42, -1.6);
  for (let i = 0; i < 3; i++) k.box(0.7, 0.04, 0.02, "#dfe9e1", 2.75, 2.65 - i * 0.2, -1.6);
  k.box(2.4, 0.07, 0.42, WOOD, 2.35, 1.62, -1.5);
  ["#e2705c", "#f2c33c", "#58a9c4", "#7db65a"].forEach((c, i) => {
    lit.cone(0.15, 0.3, c, 1.5 + i * 0.55, 1.66, -1.45, 12);
    k.pole(0.045, 0.045, 0.14, "#dbe7ea", 1.5 + i * 0.55, 1.9, -1.45, 8);
  });
  // bench across the front, with the ramp on it
  k.box(6.9, 0.12, 1, "#dfe5e1", 0.1, 1.16, 1.7);
  k.box(6.6, 0.92, 0.7, TRIM, 0.1, 0.66, 1.7);
  for (let i = 0; i < 5; i++) k.box(0.95, 0.62, 0.03, "#3c8287", -2.54 + i * 1.32, 0.68, 2.06);
  k.box(0.4, 0.5, 0.4, "#c06a3e", 1.15, 1.47, 1.7);
  k.box(0.4, 0.25, 0.42, "#3f6f8f", 1.2, 1.35, 1.7);
  const board = new CylinderGeometry(0.03, 0.03, 1.5, 6).rotateZ(Math.PI / 2 - 0.35);
  k.add(board, WOOD, 1.95, 1.5, 1.55);
  k.add(new CylinderGeometry(0.03, 0.03, 1.5, 6).rotateZ(Math.PI / 2 - 0.35), WOOD, 1.95, 1.5, 1.85);
  k.add(new SphereGeometry(0.15, 14, 10), "#8a939b", 1.6, 1.8, 1.7);
  // volcano model in the middle of the bench
  k.pole(0.16, 0.66, 0.72, "#7d5a45", 0, 1.22, 1.7, 12);
  lit.pole(0.14, 0.14, 0.05, "#ff7a4d", 0, 1.92, 1.7, 12);
  lit.add(new CylinderGeometry(0.05, 0.09, 0.66, 6).rotateX(-0.6), "#ff7a4d", 0.06, 1.58, 2.14);
  // glass house on the west half
  for (const x of [-3.7, -2.15, -0.6]) {
    k.box(0.09, 3, 0.09, STEEL, x, 1.7, 1.7);
    k.box(0.09, 3, 0.09, STEEL, x, 1.7, -1.6);
    k.add(new CylinderGeometry(0.045, 0.045, 2.05, 6).rotateX(-0.95), STEEL, x, 3.78, 0.87);
    k.add(new CylinderGeometry(0.045, 0.045, 2.05, 6).rotateX(0.95), STEEL, x, 3.78, -0.77);
  }
  k.box(3.2, 0.09, 0.09, STEEL, -2.15, 4.36, 0.05);
  for (const z of [1.7, -1.6]) k.box(3.2, 0.09, 0.09, STEEL, -2.15, 3.2, z);
  for (const [i, x] of [-3.2, -2.15, -1.1].entries()) {
    k.box(0.9, 0.5, 0.6, WOOD, x, 0.45, -1.2);
    for (const e of [-0.2, 0.05, 0.25]) k.add(new IcosahedronGeometry(0.28, 0), ["#5f8a3f", "#4c7536", "#6f9549"][i], x + e, 1 + Math.abs(e) * 0.8, -1.2 + e * 0.4);
    k.add(new IcosahedronGeometry(0.12, 0), ["#e2705c", "#f2c33c", "#f7f2e6"][i], x, 1.45, -1.1);
  }
  // lamps under the roof
  for (const x of [1.5, 3]) lit.add(new SphereGeometry(0.13, 10, 8), "#eaf7ff", x, 3.1, 1.2);
  return [k.bake(), lit.bake()];
}

function buildGlass() {
  const k = new Kit().frame(LAB_POS);
  k.box(0.04, 3, 3.3, "#cfe8ee", -3.72, 1.7, 0);
  for (const e of [-1, 1]) k.box(3.1, 0.03, 2, "#cfe8ee", -2.15, 3.78, 0.05 + e * 0.8, e * 0.62);
  return k.bake();
}

/** The sign: a flask as tall as a person, on the roof. */
function buildFlask() {
  const k = new Kit();
  k.pole(0.3, 0.95, 1.3, "#dcebf0", 0, 0, 0, 24);
  k.pole(0.28, 0.28, 0.7, "#dcebf0", 0, 1.3, 0, 20);
  k.pole(0.37, 0.37, 0.12, "#dcebf0", 0, 1.96, 0, 20);
  k.pole(0.62, 1, 0.72, "#3aa0a4", 0, 0.02, 0, 24);
  return k.bake();
}

const PETAL: Record<SeedId, string> = { bean: "#e9c7ea", morning: "#5b62c9", sunflower: "#f8c93c", tomato: "#d63a2a" };
/** Your own plant, standing at the front of the bench. */
function buildPot(seed: SeedId | null, day: number) {
  const k = new Kit().frame(LAB_POS);
  const [x, y, z] = [-2.2, 1.22, 1.75];
  k.pole(0.32, 0.23, 0.42, "#c06a45", x, y, z, 16);
  k.pole(0.36, 0.36, 0.1, "#d17c55", x, y + 0.38, z, 16);
  k.pole(0.3, 0.3, 0.02, "#5a3d2a", x, y + 0.47, z, 14);
  const now = seed && day > 0 ? seedOf(seed).days[Math.min(day, seedOf(seed).days.length) - 1] : null;
  if (!seed || !now?.cm) return k.bake();
  const h = 0.12 + 1.15 * Math.sqrt(now.cm / seedOf(seed).days.at(-1)!.cm);
  const foot = y + 0.48;
  k.pole(0.03, 0.045, h, "#5c9a45", x, foot, z, 6);
  const leaves = Math.max(1, Math.floor(h / 0.24));
  for (let i = 0; i < leaves; i++)
    for (const e of [-1, 1]) {
      const leaf = new SphereGeometry(0.15, 8, 6);
      leaf.scale(1, 0.25, 0.6);
      leaf.rotateZ(e * 0.35);
      k.add(leaf, i % 2 ? "#4f8f3d" : "#66a34a", x + e * 0.17, foot + h * ((i + 0.8) / (leaves + 0.3)), z + (i % 2 ? 0.06 : -0.06));
    }
  if (["flower", "ripe"].includes(now.stage)) {
    if (seed === "sunflower") {
      k.add(new CylinderGeometry(0.3, 0.3, 0.05, 16).rotateX(Math.PI / 2 - 0.2), PETAL.sunflower, x, foot + h, z + 0.05);
      k.add(new CylinderGeometry(0.16, 0.16, 0.08, 14).rotateX(Math.PI / 2 - 0.2), "#6b4423", x, foot + h, z + 0.07);
    } else for (const [i, e] of [-0.2, 0.02, 0.2].entries()) k.add(new SphereGeometry(0.1, 10, 8), now.stage === "flower" && seed === "tomato" ? "#f5cf33" : PETAL[seed], x + e, foot + h * (0.95 - i * 0.22), z + 0.15);
  }
  return k.bake();
}

const glow = new MeshStandardMaterial({ vertexColors: true, roughness: 0.4, emissive: "#ffffff" });
const glass = new MeshStandardMaterial({ vertexColors: true, transparent: true, opacity: 0.28, roughness: 0.1, metalness: 0.1, depthWrite: false });
const bubbleGeo = new SphereGeometry(1, 12, 8);
const bubbleMat = new MeshStandardMaterial({ color: "#7fd0cf", transparent: true, opacity: 0.75, roughness: 0.15 });
const BUBBLES = 5;

export function ScienceLab({ lampsOn = false }: { lampsOn?: boolean }) {
  const near = useStore((s) => s.nearby === "lab");
  const seed = useLab((s) => s.plant?.seed ?? null);
  const day = useLab((s) => s.plant?.watered.length ?? 0);
  const [solid, lit] = useMemo(build, []);
  const panes = useMemo(buildGlass, []);
  const flask = useMemo(buildFlask, []);
  const pot = useMemo(() => buildPot(seed, day), [seed, day]);
  const bubbles = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (!bubbles.current) return;
    const t = reducedMotion() ? 0 : clock.elapsedTime;
    bubbles.current.children.forEach((b, i) => {
      const p = (t * 0.22 + i / BUBBLES) % 1;
      b.position.set(Math.sin(t * 1.3 + i * 2) * 0.22 * p, 2.1 + p * 1.7, Math.cos(i * 3) * 0.1);
      b.scale.setScalar(0.11 + 0.13 * Math.sin(p * Math.PI));
    });
  });
  glow.emissiveIntensity = lampsOn ? 0.35 : 0.06;
  const [x, z] = LAB_POS;
  return (
    <>
      <mesh geometry={solid} material={furnitureMat} castShadow receiveShadow raycast={() => null} />
      <mesh geometry={lit} material={glow} raycast={() => null} />
      <mesh geometry={pot} material={furnitureMat} castShadow raycast={() => null} />
      <mesh geometry={panes} material={glass} raycast={() => null} />
      <group position={[x + 2.3, 3.58, z + 0.3]}>
        <mesh geometry={flask} material={furnitureMat} castShadow raycast={() => null} />
        <group ref={bubbles}>
          {Array.from({ length: BUBBLES }, (_, i) => (
            <mesh key={i} geometry={bubbleGeo} material={bubbleMat} raycast={() => null} />
          ))}
        </group>
      </group>
      {lampsOn && <LampLight position={[x + 1, 3, z + 3.4]} color="#e6f3ff" intensity={13} distance={12} />}
      <PlaceLabel position={[x, 7.3, z]} scale={20}>
        <span>🧪</span> 과학 실험실
      </PlaceLabel>
      <SpotRing at={LAB_ENTRY} near={near} />
    </>
  );
}
