"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { InstancedMesh } from "three";
import { useGraphics } from "@/lib/graphics";
import { puffGeo, puffMat, putPuff } from "./puffs";
import type { V3 } from "./vehicleKit";

const steam = puffMat("#e9e7e2");
const thinSteam = puffMat("#e9e7e2", { cheap: true });

/** Steam or smoke that rises from a funnel and trails off behind. */
export function Smoke({ at }: { at: V3 }) {
  const m = useRef<InstancedMesh>(null);
  // big soft balls drawn over each other are dear to phones
  const high = useGraphics((s) => s.quality) === "high";
  const n = high ? 14 : 7;
  useFrame(({ clock }) => {
    if (!m.current) return;
    for (let i = 0; i < n; i++) {
      const u = (clock.elapsedTime * 0.42 + i / n) % 1;
      putPuff(m.current, i, Math.sin(i * 2.4) * 0.35 * u, u * 2.4, -(u ** 1.6) * 6, 0.24 + u * 1.15, 0.9 * Math.min(1, u * 12) * (1 - u) ** 1.2);
    }
    m.current.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh key={n} ref={m} args={[puffGeo, high ? steam : thinSteam, n]} position={at} frustumCulled={false} raycast={() => null} />;
}
