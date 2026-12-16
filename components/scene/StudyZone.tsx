"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import type { Mesh } from "three";
import { STUDY_SEATS, STUDY_ZONE_POS } from "./layout";
import { useStore } from "@/lib/store";
import { useStudy } from "@/lib/study";

/**
 * 3D Open-Air Reading Pavilion / Pomodoro Study Zone ("온라인 독서실").
 * 4 wooden desks with warm lamps; sitting at a desk puts the avatar in focus mode
 * with an overhead Pomodoro countdown visible to nearby players.
 */
export function StudyZone({ lampsOn = false }: { lampsOn?: boolean }) {
  const near = useStore((s) => s.nearby === "study");
  const mode = useStudy((s) => s.mode);
  const ring = useRef<Mesh>(null);

  useFrame(({ clock }) => {
    if (ring.current) ring.current.scale.setScalar(1 + Math.sin(clock.elapsedTime * 3) * 0.08);
  });

  return (
    <group>
      {/* Wooden deck platform */}
      <mesh position={[STUDY_ZONE_POS[0], 0.05, STUDY_ZONE_POS[1]]} receiveShadow>
        <boxGeometry args={[6.2, 0.1, 5.4]} />
        <meshStandardMaterial color="#b08968" roughness={0.9} />
      </mesh>
      {/* Pergola pillars & roof slats */}
      {[
        [-2.8, -2.4],
        [2.8, -2.4],
        [-2.8, 2.4],
        [2.8, 2.4],
      ].map(([dx, dz], i) => (
        <mesh key={i} position={[STUDY_ZONE_POS[0] + dx, 1.85, STUDY_ZONE_POS[1] + dz]} castShadow>
          <boxGeometry args={[0.2, 3.6, 0.2]} />
          <meshStandardMaterial color="#7f5539" roughness={0.85} />
        </mesh>
      ))}
      <mesh position={[STUDY_ZONE_POS[0], 3.7, STUDY_ZONE_POS[1]]} castShadow>
        <boxGeometry args={[6.5, 0.18, 5.7]} />
        <meshStandardMaterial color="#9c6644" roughness={0.85} />
      </mesh>

      {/* 4 Study Desks */}
      {STUDY_SEATS.map((seat, idx) => (
        <group key={seat.id} position={[seat.pos[0], 0.1, seat.pos[1] - 0.65]}>
          {/* Desk tabletop */}
          <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.6, 0.09, 0.85]} />
            <meshStandardMaterial color="#e6ccb2" roughness={0.75} />
          </mesh>
          {/* Legs */}
          {[
            [-0.7, -0.34],
            [0.7, -0.34],
            [-0.7, 0.34],
            [0.7, 0.34],
          ].map(([lx, lz], j) => (
            <mesh key={j} position={[lx, 0.36, lz]} castShadow>
              <boxGeometry args={[0.08, 0.72, 0.08]} />
              <meshStandardMaterial color="#5c4033" />
            </mesh>
          ))}
          {/* Open book */}
          <mesh position={[-0.12, 0.79, 0.05]} rotation={[0, 0.1, 0]}>
            <boxGeometry args={[0.42, 0.04, 0.3]} />
            <meshStandardMaterial color={idx % 2 === 0 ? "#fef3c7" : "#dbeafe"} />
          </mesh>
          {/* Desk lamp */}
          <mesh position={[0.52, 0.88, -0.22]}>
            <cylinderGeometry args={[0.03, 0.06, 0.28, 8]} />
            <meshStandardMaterial color="#334155" metalness={0.4} />
          </mesh>
          <mesh position={[0.52, 1.05, -0.22]}>
            <coneGeometry args={[0.14, 0.16, 10]} />
            <meshStandardMaterial
              color="#fef08a"
              emissive="#fbbf24"
              emissiveIntensity={lampsOn || mode === "study" ? 1.5 : 0.4}
            />
          </mesh>
          {/* Chair */}
          <mesh position={[0, 0.42, 0.65]} castShadow>
            <boxGeometry args={[0.58, 0.08, 0.54]} />
            <meshStandardMaterial color="#7c2d12" />
          </mesh>
          <mesh position={[0, 0.76, 0.88]} castShadow>
            <boxGeometry args={[0.58, 0.62, 0.08]} />
            <meshStandardMaterial color="#7c2d12" />
          </mesh>
        </group>
      ))}

      {/* Warm study light at night */}
      {lampsOn && <pointLight position={[STUDY_ZONE_POS[0], 2.9, STUDY_ZONE_POS[1]]} color="#fde68a" intensity={6} distance={12} decay={2} />}

      {/* Label */}
      <Html position={[STUDY_ZONE_POS[0], 4.4, STUDY_ZONE_POS[1]]} center distanceFactor={20} zIndexRange={[5, 0]} style={{ pointerEvents: "none" }}>
        <div className="whitespace-nowrap rounded-2xl border-2 border-white bg-amber-50/95 px-3 py-1 text-sm font-bold text-amber-900 shadow">
          📖 3D 뽀모도로 독서실
        </div>
      </Html>

      {/* Interaction Ring */}
      <mesh
        ref={ring}
        position={[STUDY_ZONE_POS[0] + 3.6, 0.04, STUDY_ZONE_POS[1]]}
        rotation={[-Math.PI / 2, 0, 0]}
        raycast={() => null}
      >
        <ringGeometry args={[0.9, 1.15, 32]} />
        <meshBasicMaterial color={near ? "#facc15" : "#fde68a"} transparent opacity={near ? 0.95 : 0.7} />
      </mesh>
    </group>
  );
}
