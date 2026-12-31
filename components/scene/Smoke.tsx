"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { InstancedMesh } from "three";
import { puffGeo, puffMat, putPuff } from "./puffs";
import type { V3 } from "./vehicleKit";

const steam = puffMat("#e9e7e2");
const PUFFS = 14;

/** Steam or smoke that rises from a funnel and trails off behind. */
export function Smoke({ at }: { at: V3 }) {
  const m = useRef<InstancedMesh>(null);
  useFrame(({ clock }) => {
    if (!m.current) return;
    for (let i = 0; i < PUFFS; i++) {
      const u = (clock.elapsedTime * 0.42 + i / PUFFS) % 1;
      putPuff(m.current, i, Math.sin(i * 2.4) * 0.35 * u, u * 2.4, -(u ** 1.6) * 6, 0.24 + u * 1.15, 0.9 * Math.min(1, u * 12) * (1 - u) ** 1.2);
    }
    m.current.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={m} args={[puffGeo, steam, PUFFS]} position={at} frustumCulled={false} raycast={() => null} />;
}
