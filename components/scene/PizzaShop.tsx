"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { CylinderGeometry, MeshStandardMaterial, SphereGeometry, type Group } from "three";
import { useStore } from "@/lib/store";
import { Kit } from "./kit";
import { LampLight } from "./lights";
import { PlaceLabel, SpotRing, furnitureMat } from "./Plaza";
import { PIZZA_ENTRY, PIZZA_POS } from "./villagePlan";

const WALL = "#f4e6cc";
const BRICK = "#b5573d";
const GREEN = "#4f7a52";
const RED = "#c8493a";
const CREAM = "#f8f1e2";
const WOOD = "#7c5539";
const CRUST = "#c98a45";
const CHEESE = "#f3c04b";

/** A pizza lying flat, `r` wide, with its top at `y`. */
function pizza(k: Kit, r: number, x: number, y: number, z: number, missing = 0) {
  const arc = Math.PI * 2 * (1 - missing);
  k.add(new CylinderGeometry(r, r, 0.06, 24, 1, false, 0, arc), CRUST, x, y - 0.03, z);
  k.add(new CylinderGeometry(r * 0.87, r * 0.87, 0.02, 24, 1, false, 0, arc), CHEESE, x, y + 0.005, z);
  for (let i = 0; i < 7; i++) {
    const a = ((i + 0.5) / 7) * arc;
    k.add(new CylinderGeometry(r * 0.13, r * 0.13, 0.02, 10), RED, x + Math.sin(a) * r * 0.58, y + 0.02, z + Math.cos(a) * r * 0.58);
  }
}

/** Open-fronted shop with a brick oven inside the counter, and two tables. Local front is +z, toward the camera. */
function build() {
  const k = new Kit().frame(PIZZA_POS);
  const lit = new Kit().frame(PIZZA_POS);
  // paved front, kept below the height of SpotRing
  k.box(9.6, 0.03, 6, "#cfc4b2", 0, 0.015, 4.2);
  for (let i = 0; i < 6; i++) k.box(9.6, 0.008, 0.05, "#b5a994", 0, 0.032, 1.7 + i);
  // floor, back and side walls, with a wide opening to the front
  k.box(8, 0.2, 4.2, "#b9b3a8", 0, 0.1, 0);
  k.box(7.6, 3, 0.2, WALL, 0, 1.7, -1.8);
  for (const e of [-1, 1]) {
    k.box(0.2, 3, 3.6, WALL, e * 3.7, 1.7, -0.1);
    k.box(0.5, 3, 0.3, BRICK, e * 3.6, 1.7, 1.7);
  }
  k.box(7.6, 0.5, 0.3, WALL, 0, 2.95, 1.7);
  k.gable(8.6, 1.5, 4.9, "#8d4a3a", 0, 3.2, 0);
  // brick oven with a fire, and its chimney through the roof
  k.add(new SphereGeometry(1.15, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), BRICK, -1.9, 1.15, -0.75);
  k.box(2.3, 1, 1.9, "#9c4a34", -1.9, 0.7, -0.75);
  k.box(1.05, 0.65, 0.2, "#2b211e", -1.9, 1.5, 0.27);
  lit.box(0.8, 0.32, 0.06, "#ff9d3c", -1.9, 1.38, 0.38);
  k.box(0.75, 2.9, 0.75, BRICK, -1.9, 3.9, -0.95);
  k.box(0.95, 0.18, 0.95, "#8b8177", -1.9, 5.4, -0.95);
  // shelf with boxes
  k.box(2.6, 0.08, 0.5, WOOD, 1.7, 1.9, -1.45);
  for (let i = 0; i < 5; i++) k.box(0.9, 0.11, 0.42, i % 2 ? CREAM : "#e3d2b0", 1.1, 2 + i * 0.12, -1.45);
  for (let i = 0; i < 3; i++) k.pole(0.11, 0.11, 0.36, [RED, GREEN, "#d99a2b"][i], 2.1 + i * 0.32, 1.94, -1.45, 8);
  // counter with today's pizzas
  k.box(6.7, 0.95, 0.75, GREEN, 0, 0.67, 1.7);
  for (let i = 0; i < 8; i++) k.box(0.06, 0.8, 0.03, "#3f6442", -2.95 + i * 0.84, 0.67, 2.09);
  k.box(6.95, 0.1, 0.95, "#dccdb2", 0, 1.19, 1.7);
  pizza(k, 0.42, -1.9, 1.32, 1.7);
  pizza(k, 0.42, -0.6, 1.32, 1.7, 0.25);
  pizza(k, 0.42, 0.7, 1.32, 1.7, 0.5);
  k.box(0.62, 0.3, 0.42, "#39434a", 2.3, 1.39, 1.65);
  k.box(0.5, 0.24, 0.06, "#a9c7c9", 2.3, 1.64, 1.55, -0.3);
  // striped awning
  for (let i = 0; i < 14; i++) {
    const c = [GREEN, CREAM, RED, CREAM][i % 4];
    k.box(0.58, 0.05, 1.5, c, -3.77 + i * 0.58, 2.83, 2.45, 0.32);
    k.box(0.58, 0.24, 0.05, c, -3.77 + i * 0.58, 2.49, 3.16);
  }
  // two tables with parasols, one on each side of the way in
  for (const e of [-1, 1]) {
    const [x, z] = [e * 3.6, 5.4];
    k.pole(0.62, 0.62, 0.07, CREAM, x, 0.82, z, 20);
    k.pole(0.06, 0.09, 2.6, WOOD, x, 0.05, z, 8);
    k.pole(0.35, 0.4, 0.07, "#6f675d", x, 0.05, z, 14);
    k.cone(1.35, 0.55, e < 0 ? RED : GREEN, x, 2.35, z, 8);
    pizza(k, 0.26, x - e * 0.28, 0.95, z + 0.26, e < 0 ? 0.25 : 0.5);
    for (const s of [-1, 1]) {
      k.pole(0.27, 0.27, 0.07, WOOD, x + s * 1.02, 0.5, z, 14);
      k.pole(0.05, 0.08, 0.48, "#4a4a48", x + s * 1.02, 0.04, z, 6);
    }
  }
  // lamps under the front beam
  for (const x of [-2.4, 0, 2.4]) lit.add(new SphereGeometry(0.13, 10, 8), "#fff1cf", x, 2.62, 1.4);
  return [k.bake(), lit.bake()];
}

/** The sign: a pizza standing on the roof, one slice pulled out. */
function buildSign() {
  const k = new Kit();
  pizza(k, 1.25, 0, 0, 0, 1 / 6);
  const a = Math.PI * 2 * (11 / 12);
  const [dx, dz] = [Math.sin(a) * 0.32, Math.cos(a) * 0.32];
  const w = Math.PI / 3;
  k.add(new CylinderGeometry(1.25, 1.25, 0.06, 8, 1, false, a - w / 2, w), CRUST, dx, -0.03, dz);
  k.add(new CylinderGeometry(1.09, 1.09, 0.02, 8, 1, false, a - w / 2, w), CHEESE, dx, 0.005, dz);
  k.add(new CylinderGeometry(0.17, 0.17, 0.02, 10), RED, dx + Math.sin(a) * 0.72, 0.02, dz + Math.cos(a) * 0.72);
  return k.bake().rotateX(Math.PI / 2);
}

const glow = new MeshStandardMaterial({ vertexColors: true, roughness: 0.4, emissive: "#ffb765" });

export function PizzaShop({ lampsOn = false }: { lampsOn?: boolean }) {
  const near = useStore((s) => s.nearby === "pizza");
  const [solid, lit] = useMemo(build, []);
  const signGeo = useMemo(buildSign, []);
  const sign = useRef<Group>(null);
  useFrame(({ clock }) => {
    // sways instead of turning, so its face always shows
    if (sign.current) sign.current.rotation.y = Math.sin(clock.elapsedTime * 0.8) * 0.35;
  });
  glow.emissiveIntensity = lampsOn ? 0.9 : 0.25;
  const [x, z] = PIZZA_POS;
  return (
    <>
      <mesh geometry={solid} material={furnitureMat} castShadow receiveShadow raycast={() => null} />
      <mesh geometry={lit} material={glow} raycast={() => null} />
      <group ref={sign} position={[x + 1.2, 5.1, z + 1.9]}>
        <mesh geometry={signGeo} material={furnitureMat} castShadow raycast={() => null} />
      </group>
      <mesh position={[x + 1.2, 4, z + 1.85]} material={furnitureMat} geometry={useMemo(() => new Kit().pole(0.07, 0.07, 1.5, "#5e524e", 0, -0.75, 0, 8).bake(), [])} raycast={() => null} />
      {lampsOn && <LampLight position={[x, 3, z + 3.4]} color="#ffd9a0" intensity={14} distance={12} />}
      <PlaceLabel position={[x, 7.1, z]} scale={20}>
        <span>🍕</span> 피자 가게
      </PlaceLabel>
      <SpotRing at={PIZZA_ENTRY} near={near} />
    </>
  );
}
