"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { CylinderGeometry, MeshStandardMaterial, SphereGeometry, TorusGeometry, type Mesh } from "three";
import { Kit } from "./kit";
import { GARDEN_BEDS, LOTS } from "./layout";
import { PlaceLabel, furnitureMat } from "./Plaza";

const STEEL = "#aab4b8";
const DARK = "#39434a";
const RED = "#c2452f";
const WHITE = "#fbf8f1";

/** Where each roof ends, so what stands on it touches it (heights from Architecture.tsx). */
const POT: [number, number, number] = [LOTS.west.pos[0] + 2.4, 6.75, LOTS.west.pos[1]];
const FRIDGE: [number, number, number] = [LOTS.east.pos[0] - 1, 6, LOTS.east.pos[1] + 0.6];
const HAT: [number, number, number] = [LOTS.north.pos[0], 7.7, LOTS.north.pos[1] - 0.7];
/** Name plates move up over what stands on the roof. */
export const COOKING_LABEL_LIFT: Record<string, number> = { cook: 3.4, kitchen: 3 };

/** Things to eat and cook with, as big as cars, on the roofs of the cooking hall. */
function buildRoofs() {
  const pot = new Kit().frame([POT[0], POT[2]], 0, POT[1]);
  pot.pole(1.55, 1.45, 1.7, RED, 0, 0, 0, 32);
  pot.add(new TorusGeometry(1.56, 0.1, 8, 36).rotateX(Math.PI / 2), "#93301f", 0, 1.7, 0);
  pot.pole(1.42, 1.42, 0.05, "#e8a23c", 0, 1.58, 0, 28);
  for (const e of [-1, 1]) pot.add(new TorusGeometry(0.34, 0.1, 8, 16), DARK, e * 1.72, 1.25, 0);
  // what is cooking: carrot, potato and greens on the soup
  pot.add(new SphereGeometry(0.34, 12, 8), "#e0712a", -0.55, 1.68, 0.45);
  pot.add(new SphereGeometry(0.38, 12, 8), "#ecd49a", 0.5, 1.68, 0.6);
  pot.add(new SphereGeometry(0.3, 12, 8), "#4f8f3f", 0.05, 1.7, -0.5);
  // ladle
  pot.add(new CylinderGeometry(0.07, 0.07, 2.2, 8).rotateZ(-0.5), STEEL, 1.05, 2.4, -0.35);

  const fridge = new Kit().frame([FRIDGE[0], FRIDGE[2]], -0.6, FRIDGE[1]);
  fridge.box(1.9, 3, 1.5, "#dfe9e4", 0, 1.7, 0);
  fridge.box(1.94, 0.05, 1.54, DARK, 0, 2.25, 0);
  fridge.box(1.8, 1.9, 0.08, "#8fbfa8", 0, 1.22, 0.78);
  fridge.box(1.8, 0.86, 0.08, "#8fbfa8", 0, 2.74, 0.78);
  fridge.box(0.09, 0.8, 0.12, STEEL, -0.7, 1.7, 0.88);
  fridge.box(0.09, 0.45, 0.12, STEEL, -0.7, 2.65, 0.88);
  for (const [x, y, c] of [[0.3, 1.5, "#d9483b"], [0.5, 1.1, "#e9b93c"], [0.1, 0.95, "#4f8f3f"]] as const) fridge.add(new CylinderGeometry(0.13, 0.13, 0.05, 12).rotateX(Math.PI / 2), c, x, y, 0.84);

  const hat = new Kit().frame([HAT[0], HAT[2]], 0, HAT[1]);
  hat.pole(1.5, 1.42, 1.5, WHITE, 0, 0, 0, 32);
  hat.pole(1.54, 1.5, 0.28, "#b8402c", 0, 0.1, 0, 32);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    hat.add(new SphereGeometry(0.86, 16, 12), WHITE, Math.cos(a) * 1.15, 1.95, Math.sin(a) * 1.15);
  }
  hat.add(new SphereGeometry(1.25, 18, 12), WHITE, 0, 2.3, 0);
  return [pot, fridge, hat].map((k) => k.bake());
}

/** Raised beds with the vegetables the recipes use. */
function buildGarden() {
  const k = new Kit();
  GARDEN_BEDS.forEach(([x, z], bed) => {
    k.frame([x, z]);
    k.box(3.3, 0.34, 1.7, "#9a7048", 0, 0.17, 0);
    k.box(3.1, 0.06, 1.5, "#5b4330", 0, 0.35, 0);
    for (let i = 0; i < 4; i++)
      for (const row of [-0.38, 0.38]) {
        const px = -1.15 + i * 0.77;
        if (bed === 0) {
          // tomatoes on stakes
          k.pole(0.025, 0.025, 1.05, "#c9a26a", px, 0.35, row, 5);
          k.add(new SphereGeometry(0.24, 8, 6).scale(1, 1.6, 1), "#4d8a3c", px, 0.82, row);
          for (const [dx, dy, dz] of [[0.18, 0.72, 0.14], [-0.16, 0.95, 0.16], [0.04, 0.6, 0.22]]) k.add(new SphereGeometry(0.085, 8, 6), "#d8402f", px + dx, dy, row + dz);
        } else if (bed === 1) {
          // lettuce
          k.add(new SphereGeometry(0.27, 9, 6).scale(1, 0.55, 1), "#8fc255", px, 0.43, row);
          k.add(new SphereGeometry(0.16, 8, 6), "#b7dc7d", px, 0.53, row);
        } else {
          // carrots, shoulders out of the soil
          k.cone(0.11, 0.16, "#e2762b", px, 0.36, row, 9);
          for (const t of [-0.35, 0, 0.35]) k.add(new CylinderGeometry(0.02, 0.03, 0.42, 4).rotateZ(t), "#4f9440", px - t * 0.3, 0.66, row);
        }
      }
  });
  return k.bake();
}

const steamMat = new MeshStandardMaterial({ color: "#ffffff", transparent: true, opacity: 0.4, roughness: 1, depthWrite: false });
const PUFFS = 5;

export function CookingYard() {
  const [pot, fridge, hat] = useMemo(buildRoofs, []);
  const garden = useMemo(buildGarden, []);
  const puff = useMemo(() => new SphereGeometry(0.42, 10, 8), []);
  const puffs = useRef<(Mesh | null)[]>([]);
  useFrame(({ clock }) => {
    puffs.current.forEach((m, i) => {
      if (!m) return;
      const t = (clock.elapsedTime * 0.22 + i / PUFFS) % 1;
      m.position.set(POT[0] + Math.sin(i * 2.3 + t * 4) * 0.4, POT[1] + 2 + t * 3.2, POT[2]);
      // grows out of the soup and thins away again
      m.scale.setScalar(Math.sin(t * Math.PI) * (0.7 + t));
    });
  });
  const [first] = GARDEN_BEDS;
  return (
    <>
      {[pot, fridge, hat, garden].map((geo, i) => (
        <mesh key={i} geometry={geo} material={furnitureMat} castShadow receiveShadow raycast={() => null} />
      ))}
      {Array.from({ length: PUFFS }, (_, i) => (
        <mesh key={i} ref={(m) => void (puffs.current[i] = m)} geometry={puff} material={steamMat} raycast={() => null} />
      ))}
      <PlaceLabel position={[first[0], 2.3, first[1]]} scale={18}>
        <span>🥕</span> 요리관 텃밭
      </PlaceLabel>
    </>
  );
}
