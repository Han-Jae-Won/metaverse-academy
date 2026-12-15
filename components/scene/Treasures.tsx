"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, type Group } from "three";
import { treasureGotToday, treasureSpots, useAdventure } from "@/lib/adventure";
import { myPos } from "@/lib/multiplayer";

/** Today's treasure hunt: spinning gold coins with a light beam you can see from far away. Walk into one to collect it. */
export function Treasures() {
  const spots = useMemo(() => treasureSpots(), []);
  const got = useAdventure((s) => treasureGotToday(s));
  const refs = useRef<(Group | null)[]>([]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    spots.forEach(([x, z], i) => {
      const g = refs.current[i];
      if (!g) return;
      g.rotation.y = t * 2.2 + i;
      g.position.y = 1.1 + Math.sin(t * 2 + i) * 0.18;
      if (Math.hypot(myPos.x - x, myPos.z - z) < 1.7) useAdventure.getState().collectTreasure(i);
    });
  });

  return (
    <>
      {spots.map(([x, z], i) =>
        got.includes(i) ? null : (
          <group key={i} position={[x, 0, z]}>
            <group ref={(el) => void (refs.current[i] = el)}>
              <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
                <cylinderGeometry args={[0.55, 0.55, 0.14, 20]} />
                <meshStandardMaterial color="#facc15" metalness={0.9} roughness={0.25} emissive="#b45309" emissiveIntensity={0.35} />
              </mesh>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.36, 0.36, 0.16, 20]} />
                <meshStandardMaterial color="#fde047" metalness={0.8} roughness={0.3} />
              </mesh>
            </group>
            {/* light beam */}
            <mesh position={[0, 6, 0]} raycast={() => null}>
              <cylinderGeometry args={[0.25, 0.7, 12, 12, 1, true]} />
              <meshBasicMaterial color="#fde68a" transparent opacity={0.28} depthWrite={false} blending={AdditiveBlending} />
            </mesh>
          </group>
        ),
      )}
    </>
  );
}
