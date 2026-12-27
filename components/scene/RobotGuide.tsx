"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { CapsuleGeometry, CylinderGeometry, ExtrudeGeometry, MeshStandardMaterial, Shape, SphereGeometry, TorusGeometry, type Group } from "three";
import { useAiNotes } from "@/lib/aiNotes";
import { reducedMotion } from "@/lib/motion";
import { myPos } from "@/lib/multiplayer";
import { ROBOT_TONES, wearing, type RobotStyle } from "@/lib/myRobot";
import { useStore } from "@/lib/store";
import { Kit } from "./kit";
import { SpotRing, furnitureMat } from "./Plaza";
import { ROBOT_ENTRY, ROBOT_POS } from "./layout";

const SHELL = "#eef1f0";
const JOINT = "#46545c";
const eyeMat = new MeshStandardMaterial({ color: "#9fe6ff", emissive: "#5fd0f5", emissiveIntensity: 1.1, roughness: 0.4 });

/** A flat outline as a thin plate facing +z. */
function plate(points: [number, number][], depth: number) {
  const s = new Shape();
  points.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  return new ExtrudeGeometry(s, { depth, bevelEnabled: false });
}
const starPoints = (r: number) => Array.from({ length: 10 }, (_, i): [number, number] => [Math.sin((i * Math.PI) / 5) * (i % 2 ? r * 0.45 : r), Math.cos((i * Math.PI) / 5) * (i % 2 ? r * 0.45 : r)]);

/** What the chest screen shows, around its middle at height 1.76. */
const CHESTS: Record<string, (lit: Kit) => void> = {
  // three layers of dots joined by lines
  net: (lit) => {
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
  },
  heart: (lit) => {
    const at = (a: number): [number, number] => [0.0105 * 16 * Math.sin(a) ** 3, 0.0105 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))];
    lit.add(plate(Array.from({ length: 32 }, (_, i) => at((i / 32) * Math.PI * 2)), 0.03), "#ffffff", 0, 1.78, 0.69);
  },
  bolt: (lit) => void lit.add(plate([[0.06, 0.2], [-0.14, -0.03], [-0.02, -0.03], [-0.06, -0.2], [0.14, 0.04], [0.02, 0.04]], 0.03), "#ffffff", 0, 1.76, 0.69),
  bars: (lit) => [0.12, 0.26, 0.36, 0.2, 0.1].forEach((h, i) => lit.box(0.07, h, 0.03, "#ffffff", (i - 2) * 0.125, 1.76, 0.7)),
};
/** Both eyes, on the face of the head. */
const EYES: Record<string, (eyes: Kit) => void> = {
  round: (k) => [-1, 1].forEach((e) => k.add(new SphereGeometry(0.085, 14, 10), "#ffffff", e * 0.2, 0.54, 0.51)),
  smile: (k) => [-1, 1].forEach((e) => k.add(new TorusGeometry(0.085, 0.026, 8, 16, Math.PI), "#ffffff", e * 0.2, 0.52, 0.54)),
  wink: (k) => {
    k.add(new SphereGeometry(0.085, 14, 10), "#ffffff", -0.2, 0.54, 0.51);
    k.box(0.19, 0.045, 0.04, "#ffffff", 0.2, 0.54, 0.54);
  },
  star: (k) => [-1, 1].forEach((e) => k.add(plate(starPoints(0.125), 0.04), "#ffffff", e * 0.2, 0.54, 0.52)),
};
/** On top of the head, which ends at height 1. */
const HEADS: Record<string, (head: Kit, lit: Kit) => void> = {
  antenna: (k, lit) => {
    k.add(new CylinderGeometry(0.025, 0.025, 0.34, 6), JOINT, 0, 1.12, 0);
    lit.add(new SphereGeometry(0.075, 12, 8), "#ffffff", 0, 1.32, 0);
  },
  sprout: (k) => {
    k.add(new CylinderGeometry(0.03, 0.03, 0.3, 6), "#3d8a55", 0, 1.1, 0);
    for (const e of [-1, 1]) k.add(new SphereGeometry(0.2, 14, 8).scale(1, 0.22, 0.6).rotateZ(e * 0.45), "#62b26f", e * 0.18, 1.32, 0);
  },
  fan: (k) => {
    k.add(new CylinderGeometry(0.03, 0.03, 0.3, 6), JOINT, 0, 1.12, 0);
    for (const [a, c] of [[0.5, "#d9772b"], [0.5 + Math.PI / 2, "#e9b93c"]] as const) k.add(new SphereGeometry(0.46, 16, 8).scale(1, 0.05, 0.22).rotateY(a), c, 0, 1.28, 0);
    k.add(new SphereGeometry(0.07, 10, 8), JOINT, 0, 1.3, 0);
  },
  grad: (k) => {
    k.add(new CylinderGeometry(0.38, 0.42, 0.2, 20), "#25323a", 0, 1.03, 0);
    k.box(0.98, 0.05, 0.98, "#33444e", 0, 1.16, 0);
    k.add(new CylinderGeometry(0.018, 0.018, 0.34, 6), "#e9b93c", 0.44, 1.0, 0.44);
    k.add(new SphereGeometry(0.06, 8, 6), "#e9b93c", 0.44, 0.82, 0.44);
  },
  crown: (k) => {
    k.add(new CylinderGeometry(0.36, 0.34, 0.16, 24), "#e0ac2c", 0, 1.05, 0);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + Math.PI / 2;
      k.cone(0.12, 0.28, "#e9b93c", Math.cos(a) * 0.29, 1.1, Math.sin(a) * 0.29, 8);
      k.add(new SphereGeometry(0.045, 8, 6), "#c2452f", Math.cos(a) * 0.29, 1.4, Math.sin(a) * 0.29);
    }
  },
};

const limb = (r: number, h: number) => new CapsuleGeometry(r, h, 4, 12);

function build(style: RobotStyle) {
  const TRIM = ROBOT_TONES[style.color];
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

  // a small screen on the chest
  const lit = new Kit();
  body.box(0.78, 0.5, 0.1, "#1d2b31", 0, 1.76, 0.64);
  CHESTS[style.chest](lit);

  // head, around its own neck
  const head = new Kit();
  head.add(new CapsuleGeometry(0.5, 0.42, 8, 24).rotateZ(Math.PI / 2), SHELL, 0, 0.5, 0);
  head.add(new CapsuleGeometry(0.34, 0.42, 6, 20).rotateZ(Math.PI / 2).scale(1, 1, 0.5), "#1d2b31", 0, 0.5, 0.36);
  for (const e of [-1, 1]) head.add(new CylinderGeometry(0.17, 0.17, 0.14, 16).rotateZ(Math.PI / 2), TRIM, e * 0.74, 0.5, 0);
  const eyes = new Kit();
  EYES[style.eyes](eyes);
  eyes.add(new TorusGeometry(0.1, 0.018, 6, 14, Math.PI).rotateZ(Math.PI), "#ffffff", 0, 0.4, 0.525);
  HEADS[style.head](head, eyes);

  // the arm that waves, around its shoulder
  const arm = new Kit();
  arm.add(limb(0.13, 0.55), SHELL, 0, 0.45, 0);
  arm.add(new SphereGeometry(0.18, 14, 10), JOINT, 0, 0.92, 0);
  for (const a of [-0.5, 0, 0.5]) arm.add(limb(0.05, 0.13).rotateZ(-a), JOINT, Math.sin(a) * 0.23, 0.92 + Math.cos(a) * 0.23, 0);
  return { body: body.bake(), lit: lit.bake(), head: head.bake(), eyes: eyes.bake(), arm: arm.bake() };
}

/** The AI hall's robot: it looks at you when you come near, and waves. The learner dresses it (lib/myRobot.ts). */
export function RobotGuide() {
  const near = useStore((s) => s.nearby === "ai:robot");
  const saved = useAiNotes((s) => s.robot);
  const done = useAiNotes((s) => s.done.length);
  const geo = useMemo(() => build(wearing(saved, done)), [saved, done]);
  useEffect(() => () => Object.values(geo).forEach((g) => g.dispose()), [geo]);
  const head = useRef<Group>(null);
  const arm = useRef<Group>(null);
  const still = useMemo(reducedMotion, []);
  useFrame(({ clock }, dt) => {
    if (!head.current || !arm.current) return;
    const t = clock.elapsedTime;
    const [dx, dz] = [myPos.x - ROBOT_POS[0], myPos.z - ROBOT_POS[1]];
    const close = Math.hypot(dx, dz) < 9;
    const look = close ? Math.max(-1, Math.min(1, Math.atan2(dx, dz))) : still ? 0 : Math.sin(t * 0.4) * 0.35;
    const k = 1 - Math.exp(-dt * 4);
    head.current.rotation.y += (look - head.current.rotation.y) * k;
    const raise = close ? -0.55 + (still ? 0 : Math.sin(t * 5) * 0.28) : -2.7;
    arm.current.rotation.z += (raise - arm.current.rotation.z) * k;
  });
  return (
    <>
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
      <SpotRing at={ROBOT_ENTRY} near={near} />
    </>
  );
}
