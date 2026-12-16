"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { InstancedMesh, Object3D, type Group, type Mesh, type PointLight } from "three";
import { CAMPFIRE_POS } from "./layout";
import { useStore } from "@/lib/store";
import { useStudy } from "@/lib/study";

const SPARKS = 18;
const dummy = new Object3D();

/**
 * Cozy 3D campfire ("불멍존") with stone ring, logs, animated flames,
 * instanced rising sparks (1 draw call), flickering warm light, and seating logs.
 */
export function Campfire({ lampsOn = false }: { lampsOn?: boolean }) {
  const near = useStore((s) => s.nearby === "campfire");
  const isFire = useStudy((s) => s.mode === "campfire");
  const flame = useRef<Group>(null);
  const sparks = useRef<InstancedMesh>(null);
  const light = useRef<PointLight>(null);
  const ring = useRef<Mesh>(null);

  const sparkSeeds = useMemo(
    () =>
      Array.from({ length: SPARKS }, (_, i) => ({
        phase: (i / SPARKS) * 2.2,
        angle: i * 2.39996,
        rad: 0.15 + (i % 5) * 0.08,
        speed: 0.7 + (i % 4) * 0.25,
      })),
    [],
  );

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (ring.current) ring.current.scale.setScalar(1 + Math.sin(t * 3) * 0.08);
    if (flame.current) {
      flame.current.scale.set(
        1 + Math.sin(t * 11) * 0.08,
        1 + Math.sin(t * 15 + 1) * 0.14,
        1 + Math.cos(t * 13) * 0.08,
      );
      flame.current.rotation.y = t * 1.4;
    }
    if (light.current) {
      const base = lampsOn || isFire ? 9 : 4.5;
      light.current.intensity = base + Math.sin(t * 14) * 1.1 + Math.cos(t * 23) * 0.6;
    }
    if (sparks.current) {
      for (let i = 0; i < SPARKS; i++) {
        const s = sparkSeeds[i];
        const u = ((t * s.speed + s.phase) % 1.8) / 1.8;
        const r = s.rad + Math.sin(t * 3 + i) * 0.12;
        dummy.position.set(Math.cos(s.angle + t * 0.6) * r, 0.35 + u * 2.4, Math.sin(s.angle + t * 0.6) * r);
        const sc = (1 - u) * 0.09;
        dummy.scale.setScalar(sc);
        dummy.updateMatrix();
        sparks.current.setMatrixAt(i, dummy.matrix);
      }
      sparks.current.instanceMatrix.needsUpdate = true;
    }
  });

  const stones = 10;

  return (
    <group>
      <group position={[CAMPFIRE_POS[0], 0, CAMPFIRE_POS[1]]}>
        {/* Gravel pit */}
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[2.5, 24]} />
          <meshStandardMaterial color="#57534e" roughness={1} />
        </mesh>

        {/* Stone ring */}
        {Array.from({ length: stones }).map((_, i) => {
          const a = (i / stones) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 1.05, 0.18, Math.sin(a) * 1.05]} castShadow>
              <dodecahedronGeometry args={[0.26, 0]} />
              <meshStandardMaterial color={i % 2 ? "#78716c" : "#a8a29e"} roughness={0.95} />
            </mesh>
          );
        })}

        {/* Crossed logs */}
        {[0, Math.PI / 3, (2 * Math.PI) / 3].map((rot, i) => (
          <mesh key={i} position={[0, 0.16, 0]} rotation={[Math.PI / 2, 0, rot]} castShadow>
            <cylinderGeometry args={[0.11, 0.13, 1.35, 7]} />
            <meshStandardMaterial color="#451a03" roughness={0.95} />
          </mesh>
        ))}

        {/* Glowing ember bed */}
        <mesh position={[0, 0.12, 0]}>
          <sphereGeometry args={[0.45, 12, 8]} />
          <meshStandardMaterial color="#ea580c" emissive="#f97316" emissiveIntensity={2} />
        </mesh>

        {/* Animated flames */}
        <group ref={flame} position={[0, 0.25, 0]}>
          <mesh position={[0, 0.42, 0]}>
            <coneGeometry args={[0.42, 1.05, 7]} />
            <meshStandardMaterial color="#f97316" emissive="#fb923c" emissiveIntensity={2.2} transparent opacity={0.9} />
          </mesh>
          <mesh position={[0, 0.34, 0]}>
            <coneGeometry args={[0.26, 0.72, 6]} />
            <meshStandardMaterial color="#fde047" emissive="#fef08a" emissiveIntensity={2.8} />
          </mesh>
        </group>

        {/* Rising sparks (single instanced draw call) */}
        <instancedMesh ref={sparks} args={[undefined, undefined, SPARKS]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshBasicMaterial color="#fde047" />
        </instancedMesh>

        {/* Warm flickering firelight */}
        <pointLight ref={light} position={[0, 1.1, 0]} color="#fb923c" intensity={6} distance={15} decay={2} />

        {/* 3 Sitting logs around the campfire */}
        {[-0.6, Math.PI * 0.4, Math.PI * 1.15].map((a, i) => (
          <mesh
            key={i}
            position={[Math.cos(a) * 2.35, 0.24, Math.sin(a) * 2.35]}
            rotation={[Math.PI / 2, 0, a]}
            castShadow
            receiveShadow
          >
            <cylinderGeometry args={[0.24, 0.26, 1.5, 8]} />
            <meshStandardMaterial color="#78350f" roughness={0.9} />
          </mesh>
        ))}

        <Html position={[0, 2.7, 0]} center distanceFactor={20} zIndexRange={[5, 0]} style={{ pointerEvents: "none" }}>
          <div className="whitespace-nowrap rounded-2xl border-2 border-white bg-orange-50/95 px-3 py-1 text-sm font-bold text-orange-900 shadow">
            🔥 모닥불 불멍존
          </div>
        </Html>
      </group>

      {/* Interaction Ring */}
      <mesh
        ref={ring}
        position={[CAMPFIRE_POS[0] - 2.6, 0.04, CAMPFIRE_POS[1]]}
        rotation={[-Math.PI / 2, 0, 0]}
        raycast={() => null}
      >
        <ringGeometry args={[0.85, 1.1, 32]} />
        <meshBasicMaterial color={near ? "#fb923c" : "#fed7aa"} transparent opacity={near ? 0.95 : 0.75} />
      </mesh>
    </group>
  );
}
