"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { CanvasTexture, CylinderGeometry, DodecahedronGeometry, MeshStandardMaterial, SRGBColorSpace, SphereGeometry, type Group } from "three";
import { useStore } from "@/lib/store";
import { Kit } from "./kit";
import { seeded } from "./layout";
import { ground } from "./materials";
import { boulder, natureMat } from "./nature";
import { LampLight } from "./lights";
import { PlaceLabel, SpotRing, furnitureMat } from "./Plaza";
import { RETRO_ENTRY, RETRO_POS } from "./villagePlan";

const CREAM = "#f3e4c3";
const TEAL = "#3f7d78";
const RED = "#c8493a";
const WOOD = "#7c5539";
const CHALK = "#f6efe0";
const GOODS = ["#c8493a", "#e9b44c", "#3f7d78", "#5b6fb0", "#e58fb1", "#f6efe0"];

/** Corner shop with game cabinets, and a dirt yard set out for alley games. Local front is +z, toward the camera. */
function build() {
  const k = new Kit().frame(RETRO_POS);
  const lit = new Kit().frame(RETRO_POS);
  const rnd = seeded(1988);

  // yard: packed earth with a kerb of stones
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    if (Math.sin(a) < -0.55 || Math.sin(a) > 0.9) continue;
    k.add(boulder(0.15 + rnd() * 0.12, i, 1).scale(1.2, 0.8, 1), ["#a39a8d", "#b8b0a3", "#8d857a"][i % 3], Math.cos(a) * 7.2, 0.06, 5.2 + Math.sin(a) * 5.4, "rock");
  }

  // shop
  k.box(9, 0.2, 3.8, "#b9b3a8", 0, 0.1, 0);
  k.box(8.6, 3.1, 3.2, CREAM, 0, 1.7, -0.1);
  k.gable(9.4, 1.35, 4.4, "#4f6f7c", 0, 3.2, -0.1);
  for (let i = 0; i < 19; i++) for (const e of [-1, 1]) k.box(0.07, 0.07, 2.55, "#3d5863", -4.5 + i * 0.5, 3.93, -0.1 + e * 1.1, e * 0.55);
  // sign board
  k.box(7.4, 0.95, 0.16, TEAL, 0, 3.55, 2.02);
  k.box(7.6, 0.1, 0.22, WOOD, 0, 4.07, 2.02);
  k.box(7.6, 0.1, 0.22, WOOD, 0, 3.03, 2.02);
  for (const x of [-3.2, 3.2]) k.box(0.14, 0.9, 0.7, WOOD, x, 3.5, 1.7);
  // striped awning
  for (let i = 0; i < 16; i++) k.box(0.55, 0.05, 1.5, i % 2 ? CHALK : RED, -4.13 + i * 0.55, 2.68, 2.1, 0.32);
  for (let i = 0; i < 16; i++) k.box(0.55, 0.22, 0.05, i % 2 ? CHALK : RED, -4.13 + i * 0.55, 2.36, 2.82);
  // window full of sweets and toys
  k.box(3.3, 1.75, 0.12, WOOD, -2.35, 1.45, 1.52);
  lit.box(3.05, 1.5, 0.06, "#ffe9b8", -2.35, 1.45, 1.58);
  for (let r = 0; r < 2; r++) {
    k.box(3.05, 0.06, 0.34, WOOD, -2.35, 0.78 + r * 0.75, 1.72);
    for (let i = 0; i < 9; i++) {
      const c = GOODS[(i * 5 + r * 2) % GOODS.length];
      if ((i + r) % 3 === 0) k.pole(0.12, 0.12, 0.4, c, -3.7 + i * 0.34, 0.81 + r * 0.75, 1.74, 8);
      else k.box(0.24, 0.3 + (i % 2) * 0.14, 0.16, c, -3.7 + i * 0.34, 0.98 + r * 0.75, 1.74);
    }
  }
  // sliding door
  k.box(1.7, 2.2, 0.12, TEAL, 0.55, 1.3, 1.52);
  for (const x of [0.15, 0.95]) lit.box(0.62, 1.3, 0.05, "#dfeee4", x, 1.6, 1.6);

  // two game cabinets, the kind that stood outside every corner shop
  for (const [x, c] of [[2.35, RED], [3.6, "#4b5f9e"]] as const) {
    k.box(0.95, 1.05, 0.85, c, x, 0.72, 2.1);
    k.box(0.95, 0.95, 0.6, c, x, 1.68, 1.98);
    k.box(0.95, 0.3, 0.72, "#e9b44c", x, 2.18, 2.04);
    k.box(0.95, 0.1, 0.5, "#2a333b", x, 1.27, 2.42, 0.3);
    k.box(0.8, 0.62, 0.05, "#1c2430", x, 1.72, 2.29);
    lit.box(0.68, 0.5, 0.04, c === RED ? "#8fe3c0" : "#ffd28a", x, 1.72, 2.32);
    k.pole(0.025, 0.025, 0.16, "#d9d4c8", x - 0.24, 1.32, 2.5, 6);
    k.add(new SphereGeometry(0.055, 8, 6), RED, x - 0.24, 1.5, 2.5);
    for (let b = 0; b < 3; b++) k.pole(0.045, 0.045, 0.04, ["#e9b44c", "#f6efe0", "#3f7d78"][b], x + 0.06 + b * 0.13, 1.33, 2.46, 8);
    // little stool
    k.pole(0.24, 0.24, 0.07, RED, x, 0.42, 3.1, 14);
    for (const [lx, lz] of [[-0.13, -0.13], [0.13, -0.13], [-0.13, 0.13], [0.13, 0.13]]) k.pole(0.025, 0.025, 0.42, "#d9d4c8", x + lx, 0, 3.1 + lz, 5);
  }

  // telegraph pole with a lamp
  k.pole(0.13, 0.17, 6.4, "#8c8078", 5.35, 0, 0.6, 10);
  k.box(1.7, 0.12, 0.12, "#5e524e", 5.35, 5.8, 0.6);
  for (const x of [-0.7, 0, 0.7]) k.pole(0.06, 0.08, 0.2, CHALK, 5.35 + x, 5.86, 0.6, 8);
  k.box(0.9, 0.07, 0.07, "#5e524e", 5.0, 4.3, 0.85);
  k.cone(0.34, 0.26, TEAL, 4.6, 4.12, 0.95, 14);
  lit.add(new SphereGeometry(0.14, 10, 8), "#fff1cf", 4.6, 4.08, 0.95);
  k.box(0.42, 0.62, 0.3, RED, 5.35, 1.3, 0.85);

  // 사방치기: hopscotch drawn on the ground
  const cell = (x: number, z: number, w = 0.95) => {
    for (const e of [-1, 1]) {
      k.box(w, 0.012, 0.07, CHALK, x, 0.03, z + e * 0.475);
      k.box(0.07, 0.012, 0.95, CHALK, x + (e * w) / 2, 0.03, z);
    }
  };
  const hx = -4.35;
  for (const [dx, i] of [[0, 0], [0, 1], [-0.5, 2], [0.5, 2], [0, 3], [-0.5, 4], [0.5, 4]]) cell(hx + dx, 7.7 - i * 0.95);
  k.add(new CylinderGeometry(0.95, 0.95, 0.012, 20, 1, false, Math.PI / 2, Math.PI), "#e2c79c", hx, 0.026, 3.4);
  k.box(0.32, 0.07, 0.26, "#8d857a", hx + 0.1, 0.06, 6.7);

  // 비석치기: a row of standing stones and the throwing line
  for (let i = 0; i < 4; i++) k.box(0.34, 0.62 + (i % 2) * 0.08, 0.13, ["#a39a8d", "#b8b0a3", "#8d857a", "#aea698"][i], 2.7 + i * 0.72, 0.33, 4.5);
  k.box(3, 0.012, 0.08, CHALK, 3.8, 0.03, 7.6);
  k.box(0.36, 0.1, 0.3, "#6f8790", 3.2, 0.07, 7.3);
  // 딱지 on the ground
  for (const [x, z, c, r] of [[1.35, 4.3, RED, 0.3], [1.75, 4.75, "#5b6fb0", -0.4]] as const) {
    const g = new CylinderGeometry(0.3, 0.3, 0.06, 4).rotateY(r);
    k.add(g, c, x, 0.06, z);
    k.add(new CylinderGeometry(0.17, 0.17, 0.02, 4).rotateY(r + Math.PI / 4), CHALK, x, 0.1, z);
  }
  // low bench with 공기 stones and a jegi
  k.box(1.7, 0.1, 0.75, "#b98a5c", -1.7, 0.42, 3.05);
  for (const x of [-2.4, -1]) k.box(0.1, 0.38, 0.65, WOOD, x, 0.19, 3.05);
  for (let i = 0; i < 5; i++) k.add(new DodecahedronGeometry(0.06, 0), GOODS[i], -2.15 + (i % 3) * 0.17, 0.52, 3.0 + Math.floor(i / 3) * 0.17);
  k.pole(0.07, 0.07, 0.03, "#c99a3a", -1.25, 0.47, 3.05, 10);
  for (let i = 0; i < 6; i++) k.add(new CylinderGeometry(0.02, 0.02, 0.3, 4).translate(0, 0.15, 0).rotateZ(0.5).rotateY(i * 1.05), GOODS[i], -1.25, 0.5, 3.05);
  return [k.bake(), lit.bake()];
}

/** Packed earth, worn smooth by games. */
const yardMat = ground("earth", { color: "#b8946a" });
const glow = new MeshStandardMaterial({ vertexColors: true, roughness: 0.4, emissive: "#ffd9a0" });

/** Hand-painted shop sign. */
function signTexture() {
  const cv = document.createElement("canvas");
  cv.width = 720;
  cv.height = 84;
  const g = cv.getContext("2d")!;
  g.fillStyle = TEAL;
  g.fillRect(0, 0, 720, 84);
  g.fillStyle = "#ffe9b8";
  g.font = "800 58px 'Pretendard Variable', 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText("추 억 의   놀 이 마 당", 360, 45);
  const t = new CanvasTexture(cv);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export function RetroCorner({ lampsOn = false }: { lampsOn?: boolean }) {
  const near = useStore((s) => s.nearby === "retro");
  const [solid, lit] = useMemo(build, []);
  const sign = useMemo(signTexture, []);
  const tops = useRef<Group>(null);
  const top = useMemo(() => new Kit().cone(0.26, 0.3, "#c08a52", 0, 0, 0, 14).pole(0.26, 0.26, 0.06, RED, 0, 0.3, 0, 14).bake().rotateX(Math.PI).translate(0, 0.36, 0), []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    tops.current?.children.forEach((m, i) => {
      // spinning tops wander a little and wobble
      m.position.set(-1.1 + i * 0.95 + Math.sin(t * 0.7 + i * 2) * 0.18, 0.02, 6.9 + Math.cos(t * 0.6 + i) * 0.2);
      m.rotation.set(Math.sin(t * 5 + i) * 0.09, t * 22, Math.cos(t * 5 + i) * 0.09);
    });
  });
  glow.emissiveIntensity = lampsOn ? 0.9 : 0.12;
  return (
    <>
      <mesh geometry={solid} material={natureMat} castShadow receiveShadow raycast={() => null} />
      <mesh position={[RETRO_POS[0], 0.016, RETRO_POS[1] + 5.2]} rotation={[-Math.PI / 2, 0, 0]} scale={[7.2, 5.4, 1]} material={yardMat} receiveShadow raycast={() => null}>
        <circleGeometry args={[1, 48]} />
      </mesh>
      <mesh geometry={lit} material={glow} raycast={() => null} />
      <mesh position={[RETRO_POS[0], 3.55, RETRO_POS[1] + 2.11]} raycast={() => null}>
        <planeGeometry args={[7.2, 0.84]} />
        <meshStandardMaterial map={sign} roughness={0.8} />
      </mesh>
      <group ref={tops} position={[RETRO_POS[0], 0, RETRO_POS[1]]}>
        {[0, 1].map((i) => (
          <mesh key={i} geometry={top} material={furnitureMat} raycast={() => null} />
        ))}
      </group>
      {lampsOn && <LampLight position={[RETRO_POS[0] + 3, 3.4, RETRO_POS[1] + 3.6]} color="#ffd9a0" intensity={16} distance={14} />}
      <PlaceLabel position={[RETRO_POS[0], 6, RETRO_POS[1]]} scale={20}>
        <span>🪀</span> 추억의 놀이마당
      </PlaceLabel>
      <SpotRing at={RETRO_ENTRY} near={near} />
    </>
  );
}
