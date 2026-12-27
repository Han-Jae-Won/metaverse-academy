"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { CapsuleGeometry, CylinderGeometry, MeshStandardMaterial, SphereGeometry, TorusGeometry, type Group } from "three";
import { reducedMotion } from "@/lib/motion";
import { myPos } from "@/lib/multiplayer";
import { Kit } from "./kit";
import { furnitureMat } from "./Plaza";
import { ROBOT_POS } from "./layout";

const SHELL = "#eef1f0";
const JOINT = "#46545c";
const TRIM = "#2b6f8f";
const eyeMat = new MeshStandardMaterial({ color: "#9fe6ff", emissive: "#5fd0f5", emissiveIntensity: 1.1, roughness: 0.4 });

const limb = (r: number, h: number) => new CapsuleGeometry(r, h, 4, 12);

function build() {
  // plinth, legs and body
  const body = new Kit();
  body.add(new CylinderGeometry(1.15, 1.25, 0.3, 28), "#c9cfd0", 0, 0.15, 0);
  body.add(new CylinderGeometry(1.17, 1.17, 0.06, 28), TRIM, 0, 0.31, 0);
  for (const e of [-1, 1]) {
    body.add(limb(0.15, 0.3), JOINT, e * 0.33, 0.72, 0);
    body.add(limb(0.22, 0.14).rotateX(Math.PI / 2), SHELL, e * 0.33, 0.46, 0.08);
    body.add(new SphereGeometry(0.2, 14, 10), JOINT, e * 0.82, 1.98, 0);
  }
  body.add(new CapsuleGeometry(0.66, 0.5, 8, 24), SHELL, 0, 1.6, 0);
  body.add(new TorusGeometry(0.665, 0.035, 8, 32).rotateX(Math.PI / 2), TRIM, 0, 1.36, 0);
  body.add(new CylinderGeometry(0.2, 0.24, 0.24, 14), JOINT, 0, 2.52, 0);
  // the arm that hangs down
  body.add(limb(0.13, 0.55).rotateZ(-0.16), SHELL, -0.95, 1.55, 0.02);
  body.add(new SphereGeometry(0.17, 14, 10), JOINT, -1.03, 1.08, 0.04);

  // a small screen on the chest: three layers of dots joined by lines
  const lit = new Kit();
  body.box(0.78, 0.5, 0.1, "#1d2b31", 0, 1.76, 0.64);
  const layers = [2, 3, 1].map((n, i) => Array.from({ length: n }, (_, k): [number, number] => [(i - 1) * 0.25, 1.76 + (k - (n - 1) / 2) * 0.15]));
  layers.forEach((l, i) => {
    for (const [x, y] of l) {
      lit.add(new SphereGeometry(0.036, 8, 6), "#ffffff", x, y, 0.7);
      for (const [x2, y2] of layers[i + 1] ?? []) {
        const line = new CylinderGeometry(0.007, 0.007, Math.hypot(x2 - x, y2 - y), 5).rotateZ(Math.atan2(y2 - y, x2 - x) - Math.PI / 2);
        lit.add(line, "#ffffff", (x + x2) / 2, (y + y2) / 2, 0.695);
      }
    }
  });

  // head, around its own neck
  const head = new Kit();
  head.add(new CapsuleGeometry(0.5, 0.42, 8, 24).rotateZ(Math.PI / 2), SHELL, 0, 0.5, 0);
  head.add(new CapsuleGeometry(0.34, 0.42, 6, 20).rotateZ(Math.PI / 2).scale(1, 1, 0.5), "#1d2b31", 0, 0.5, 0.36);
  for (const e of [-1, 1]) head.add(new CylinderGeometry(0.17, 0.17, 0.14, 16).rotateZ(Math.PI / 2), TRIM, e * 0.74, 0.5, 0);
  head.add(new CylinderGeometry(0.025, 0.025, 0.34, 6), JOINT, 0, 1.12, 0);
  const eyes = new Kit();
  for (const e of [-1, 1]) eyes.add(new SphereGeometry(0.085, 14, 10), "#ffffff", e * 0.2, 0.54, 0.51);
  eyes.add(new TorusGeometry(0.1, 0.018, 6, 14, Math.PI).rotateZ(Math.PI), "#ffffff", 0, 0.4, 0.525);
  eyes.add(new SphereGeometry(0.075, 12, 8), "#ffffff", 0, 1.32, 0);

  // the arm that waves, around its shoulder
  const arm = new Kit();
  arm.add(limb(0.13, 0.55), SHELL, 0, 0.45, 0);
  arm.add(new SphereGeometry(0.18, 14, 10), JOINT, 0, 0.92, 0);
  for (const a of [-0.5, 0, 0.5]) arm.add(limb(0.05, 0.13).rotateZ(-a), JOINT, Math.sin(a) * 0.23, 0.92 + Math.cos(a) * 0.23, 0);
  return { body: body.bake(), lit: lit.bake(), head: head.bake(), eyes: eyes.bake(), arm: arm.bake() };
}

/** The AI hall's robot: it looks at you when you come near, and waves. */
export function RobotGuide() {
  const geo = useMemo(build, []);
  const head = useRef<Group>(null);
  const arm = useRef<Group>(null);
  const still = useMemo(reducedMotion, []);
  useFrame(({ clock }, dt) => {
    if (!head.current || !arm.current) return;
    const t = clock.elapsedTime;
    const [dx, dz] = [myPos.x - ROBOT_POS[0], myPos.z - ROBOT_POS[1]];
    const near = Math.hypot(dx, dz) < 9;
    const look = near ? Math.max(-1, Math.min(1, Math.atan2(dx, dz))) : still ? 0 : Math.sin(t * 0.4) * 0.35;
    const k = 1 - Math.exp(-dt * 4);
    head.current.rotation.y += (look - head.current.rotation.y) * k;
    const raise = near ? -0.55 + (still ? 0 : Math.sin(t * 5) * 0.28) : -2.7;
    arm.current.rotation.z += (raise - arm.current.rotation.z) * k;
  });
  return (
    <group position={[ROBOT_POS[0], 0, ROBOT_POS[1]]}>
      <mesh geometry={geo.body} material={furnitureMat} castShadow receiveShadow />
      <mesh geometry={geo.lit} material={eyeMat} />
      <group ref={head} position={[0, 2.6, 0]}>
        <mesh geometry={geo.head} material={furnitureMat} castShadow />
        <mesh geometry={geo.eyes} material={eyeMat} />
      </group>
      <group ref={arm} position={[0.88, 1.98, 0]} rotation={[0, 0, -2.7]}>
        <mesh geometry={geo.arm} material={furnitureMat} castShadow />
      </group>
    </group>
  );
}
