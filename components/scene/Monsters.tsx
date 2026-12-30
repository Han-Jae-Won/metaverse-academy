"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { AdditiveBlending, type Group } from "three";
import { ANIMALS, penViewPoint } from "@/lib/animals";
import type { HallId } from "@/lib/halls";
import { myPos } from "@/lib/multiplayer";
import { MAX_MONSTERS, REVIEW_DAYS, monsterName, useMonsters, type Monster } from "@/lib/review";
import { useStore } from "@/lib/store";
import { BUILDINGS, CAMPFIRE_POS, GUESTBOOK_POS, OX_O_POS, OX_X_POS, PENS, STUDY_ZONE_POS, doorPoint, resolveCollision } from "./layout";

type Spot = [number, number];

/** Where each monster stands, by question key. Read by the player (who is near?) and the minimap. */
export const monsterSpots = new Map<string, Spot>();
let spotsHall: HallId | null = null;

export function nearestMonster(): { key: string; d: number } | null {
  let best: { key: string; d: number } | null = null;
  for (const [key, [x, z]] of monsterSpots) {
    const d = Math.hypot(x - myPos.x, z - myPos.z);
    if (!best || d < best.d) best = { key, d };
  }
  return best;
}

/** A free place on the open grass just outside the plaza, inside the tree line. */
function findSpot(): Spot | null {
  const busy: { at: Spot; gap: number }[] = [
    ...BUILDINGS.map((b) => ({ at: doorPoint(b), gap: 5 })),
    { at: STUDY_ZONE_POS, gap: 7 },
    { at: CAMPFIRE_POS, gap: 6 },
    { at: GUESTBOOK_POS, gap: 4.5 },
    { at: [3.5, 9], gap: 4.5 }, // notice board
    { at: OX_O_POS, gap: 5 },
    { at: OX_X_POS, gap: 5 },
    { at: [myPos.x, myPos.z], gap: 6 },
    ...ANIMALS.filter((a) => PENS.some((p) => p.id === a.id)).map((a) => ({ at: penViewPoint(a), gap: 4 })),
    ...[...monsterSpots.values()].map((at) => ({ at, gap: 4.5 })),
  ];
  for (let i = 0; i < 400; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 10.5 + Math.random() * 4;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    if (busy.some(({ at, gap }) => Math.hypot(at[0] - x, at[1] - z) < gap)) continue;
    const [cx, cz] = resolveCollision(x, z, 1.5);
    if (Math.hypot(cx - x, cz - z) > 0.05) continue;
    return [x, z];
  }
  return null;
}

/** Questions to review, walking around as little monsters. Step up to one to answer it. */
export function Monsters() {
  const { waiting } = useMonsters();
  const hallId = useStore((s) => s.hallId);
  // Monsters already out keep their place; a beaten one makes room for the next in line.
  const placed = useMemo(() => {
    // another hall has its buildings elsewhere
    if (spotsHall !== hallId) monsterSpots.clear();
    spotsHall = hallId;
    const out = waiting.slice(0, MAX_MONSTERS);
    for (const key of [...monsterSpots.keys()]) if (!out.some((m) => m.key === key)) monsterSpots.delete(key);
    for (const m of out) {
      if (monsterSpots.has(m.key)) continue;
      const spot = findSpot();
      if (spot) monsterSpots.set(m.key, spot);
    }
    return out.filter((m) => monsterSpots.has(m.key));
  }, [waiting, hallId]);
  return (
    <>
      {placed.map((m) => (
        <MonsterModel key={m.key} m={m} at={monsterSpots.get(m.key)!} />
      ))}
    </>
  );
}

const COLORS = ["#a855f7", "#ec4899", "#14b8a6", "#f97316", "#6366f1"];

function MonsterModel({ m, at }: { m: Monster; at: Spot }) {
  const body = useRef<Group>(null);
  const seed = parseInt(m.key, 36);
  const color = COLORS[seed % COLORS.length];
  const horns = m.kind === "python";
  // it grows a little each time it comes back
  const size = 0.85 + m.step * 0.2;

  useFrame(({ clock }, dt) => {
    const g = body.current;
    if (!g) return;
    const t = clock.elapsedTime * 3.2 + (seed % 7);
    const hop = Math.abs(Math.sin(t));
    g.position.y = hop * 0.35;
    const squash = 0.88 + hop * 0.18;
    g.scale.set(size * (1.94 - squash), size * squash, size * (1.94 - squash));
    const turn = Math.atan2(myPos.x - at[0], myPos.z - at[1]) - g.rotation.y;
    g.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 4);
  });

  return (
    <group position={[at[0], 0, at[1]]}>
      <group ref={body}>
        <mesh position={[0, 0.75, 0]} castShadow>
          <sphereGeometry args={[0.78, 24, 18]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.3} roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.6, 0.5]} scale={[1, 0.85, 0.68]}>
          <sphereGeometry args={[0.5, 18, 14]} />
          <meshStandardMaterial color="#fef3c7" roughness={0.7} />
        </mesh>
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh position={[s * 0.27, 1.08, 0.56]}>
              <sphereGeometry args={[0.2, 14, 12]} />
              <meshStandardMaterial color="#ffffff" roughness={0.3} />
            </mesh>
            <mesh position={[s * 0.25, 1.08, 0.73]}>
              <sphereGeometry args={[0.09, 10, 8]} />
              <meshStandardMaterial color="#111827" roughness={0.2} />
            </mesh>
            {horns ? (
              <mesh position={[s * 0.42, 1.52, 0]} rotation={[0, 0, -s * 0.45]} castShadow>
                <coneGeometry args={[0.14, 0.45, 10]} />
                <meshStandardMaterial color="#fde68a" />
              </mesh>
            ) : (
              <mesh position={[s * 0.45, 1.5, 0]} castShadow>
                <sphereGeometry args={[0.22, 12, 10]} />
                <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.3} roughness={0.45} />
              </mesh>
            )}
            <mesh position={[s * 0.32, 0.1, 0.25]}>
              <sphereGeometry args={[0.2, 12, 8]} />
              <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.3} roughness={0.5} />
            </mesh>
          </group>
        ))}
      </group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]} raycast={() => null}>
        <ringGeometry args={[1.4, 1.6, 36]} />
        <meshBasicMaterial color="#c084fc" transparent opacity={0.8} />
      </mesh>
      <mesh position={[0, 6, 0]} raycast={() => null}>
        <cylinderGeometry args={[0.25, 0.8, 12, 12, 1, true]} />
        <meshBasicMaterial color="#c084fc" transparent opacity={0.22} fog={false} depthWrite={false} blending={AdditiveBlending} />
      </mesh>
      <Html position={[0, 2.7, 0]} center distanceFactor={14} zIndexRange={[4, 0]} style={{ pointerEvents: "none" }}>
        <div className="whitespace-nowrap rounded-full bg-violet-700/85 px-3 py-0.5 text-sm font-bold text-white">
          👾 {monsterName(m.kind)} {"★".repeat(m.step)}
          {"☆".repeat(Math.max(0, REVIEW_DAYS.length - m.step))}
        </div>
      </Html>
    </group>
  );
}
