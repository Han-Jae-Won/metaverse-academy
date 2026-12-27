"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Color, CylinderGeometry, MeshStandardMaterial, SphereGeometry, TorusGeometry, type Group } from "three";
import { Kit } from "./kit";
import { LOTS } from "./layout";
import { furnitureMat } from "./Plaza";

const GOLD = "#e2a92f";
const BRASS = "#c79a4b";
const CREAM = "#fbf5e6";
const TEAL = "#1f6f6b";

/** Where each roof ends, so what stands on it touches it (heights from Architecture.tsx). */
const MARK: [number, number, number] = [LOTS.west.pos[0] + 2.4, 6.75, LOTS.west.pos[1]];
const SCALE: [number, number, number] = [LOTS.east.pos[0], 5.95, LOTS.east.pos[1] + 0.3];
const BULB: [number, number, number] = [LOTS.north.pos[0], 8.45, LOTS.north.pos[1] - 0.7];
/** Name plates move up over what stands on the roof. */
export const TRIVIA_LABEL_LIFT: Record<string, number> = { trivia: 3.9, guess: 3.6 };

/** A question mark taller than a person, round like a toy, on a plinth. */
function questionMark() {
  const k = new Kit().frame([MARK[0], MARK[2]], 0, MARK[1]);
  k.box(2.2, 0.3, 1.5, "#7c5433", 0, 0.15, 0);
  k.add(new SphereGeometry(0.38, 20, 14), GOLD, 0, 0.66, 0);
  k.pole(0.27, 0.27, 0.62, GOLD, 0, 1.28, 0, 18);
  k.add(new SphereGeometry(0.27, 16, 12), GOLD, 0, 1.28, 0);
  // from the left end over the top and round to the stem
  const r = 0.86;
  const top = 2.76;
  k.add(new TorusGeometry(r, 0.27, 14, 40, Math.PI * 1.5).rotateZ(-Math.PI / 2), GOLD, 0, top, 0);
  k.add(new SphereGeometry(0.27, 16, 12), GOLD, -r, top, 0);
  k.add(new SphereGeometry(0.27, 16, 12), GOLD, 0, top - r, 0);
  return k.bake();
}

/** The post of the balance. Its beam is a group of its own so it can tip. */
function balancePost() {
  const k = new Kit().frame([SCALE[0], SCALE[2]], 0, SCALE[1]);
  k.pole(0.85, 1.05, 0.28, TEAL, 0, 0, 0, 28);
  k.pole(0.12, 0.2, 2.75, BRASS, 0, 0.28, 0, 14);
  k.add(new SphereGeometry(0.24, 16, 12), GOLD, 0, 3.1, 0);
  return k.bake();
}
const ARM = 1.75;
const beam = () => new Kit().box(ARM * 2, 0.16, 0.16, BRASS).add(new SphereGeometry(0.13, 10, 8), GOLD, -ARM).add(new SphereGeometry(0.13, 10, 8), GOLD, ARM).bake();

/** A pan on three cords, hanging from (0, 0, 0), with something on it. */
function pan(load: (k: Kit) => void) {
  const k = new Kit();
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.5;
    const lean = Math.atan2(0.72, 1.35);
    k.add(new CylinderGeometry(0.02, 0.02, Math.hypot(0.72, 1.35), 5).rotateZ(lean).rotateY(-a), "#5e524e", Math.cos(a) * 0.36, -0.68, Math.sin(a) * 0.36);
  }
  k.pole(0.82, 0.6, 0.16, BRASS, 0, -1.46, 0, 24);
  load(k);
  return k.bake();
}
const feathers = (k: Kit) => {
  for (const [x, z, c] of [[-0.25, 0.1, "#e4572e"], [0.2, -0.1, "#3f8fc4"], [0.05, 0.3, "#7fb069"]] as const) k.add(new SphereGeometry(0.27, 14, 10), c, x, -1.06, z);
};
const book = (k: Kit) => {
  k.box(0.95, 0.24, 0.7, "#5b4a91", 0, -1.18, 0).box(0.9, 0.16, 0.72, CREAM, 0.05, -1.18, 0);
  k.box(0.8, 0.22, 0.62, "#a8431f", 0.02, -0.95, 0).box(0.76, 0.14, 0.64, CREAM, 0.06, -0.95, 0);
};

const glass = new MeshStandardMaterial({ color: "#ffe9a3", emissive: new Color("#ffc53d"), emissiveIntensity: 0.5, roughness: 0.25 });
/** A light bulb standing on its cap: the glass glows, the cap does not. */
function bulbParts() {
  const cap = new Kit().frame([BULB[0], BULB[2]], 0, BULB[1]);
  cap.pole(0.62, 0.72, 0.24, "#39434a", 0, 0, 0, 24);
  for (let i = 0; i < 3; i++) {
    cap.pole(0.62, 0.62, 0.24, "#aab4b8", 0, 0.24 + i * 0.24, 0, 24);
    cap.add(new TorusGeometry(0.63, 0.07, 8, 28).rotateX(Math.PI / 2), "#8b979c", 0, 0.36 + i * 0.24, 0);
  }
  // short rays around the glass
  for (let i = 0; i < 7; i++) {
    const a = (i / 6 - 0.5) * Math.PI * 1.25;
    const ray = new CylinderGeometry(0.09, 0.09, 0.62, 8).translate(0, 2.12, 0).rotateZ(-a);
    cap.add(ray, GOLD, 0, 2.45, 0);
  }
  const bulb = new Kit().frame([BULB[0], BULB[2]], 0, BULB[1]);
  bulb.add(new SphereGeometry(1.35, 32, 24), "#ffffff", 0, 2.45, 0);
  bulb.pole(1.02, 0.6, 0.78, "#ffffff", 0, 0.92, 0, 28);
  return [cap.bake(), bulb.bake()];
}

/** On the roofs of the general knowledge hall: a question mark, a balance that tips to and fro, and a bulb that lights up like an idea. */
export function TriviaYard() {
  const [mark, post, arm, left, right] = useMemo(() => [questionMark(), balancePost(), beam(), pan(feathers), pan(book)], []);
  const [cap, bulb] = useMemo(bulbParts, []);
  const tip = useRef<Group>(null);
  const pans = useRef<(Group | null)[]>([]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const a = Math.sin(t * 0.7) * 0.16;
    if (tip.current) tip.current.rotation.z = a;
    // the pans follow the ends of the beam but keep hanging straight
    pans.current.forEach((p, i) => p?.position.set((i ? 1 : -1) * Math.cos(a) * ARM, (i ? 1 : -1) * Math.sin(a) * ARM, 0));
    glass.emissiveIntensity = 0.45 + Math.max(0, Math.sin(t * 0.9)) ** 3 * 0.6;
  });
  return (
    <>
      {[mark, post, cap].map((geo, i) => (
        <mesh key={i} geometry={geo} material={furnitureMat} castShadow receiveShadow raycast={() => null} />
      ))}
      <mesh geometry={bulb} material={glass} castShadow raycast={() => null} />
      <group position={[SCALE[0], SCALE[1] + 3.1, SCALE[2]]}>
        <group ref={tip}>
          <mesh geometry={arm} material={furnitureMat} castShadow raycast={() => null} />
        </group>
        {[left, right].map((geo, i) => (
          <group key={i} ref={(g) => void (pans.current[i] = g)} position={[i ? ARM : -ARM, 0, 0]}>
            <mesh geometry={geo} material={furnitureMat} castShadow raycast={() => null} />
          </group>
        ))}
      </group>
    </>
  );
}
