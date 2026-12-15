"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import type { Mesh } from "three";
import { LANDMARKS, viewPoint, type Landmark } from "@/lib/landmarks";
import { useStore } from "@/lib/store";

/** Stylised world landmarks around the north edge of the campus. */
export function Landmarks() {
  return (
    <>
      {LANDMARKS.map((l) => (
        <LandmarkSite key={l.id} l={l} />
      ))}
    </>
  );
}

function LandmarkSite({ l }: { l: Landmark }) {
  const near = useStore((s) => s.nearby === `landmark:${l.id}`);
  const stamped = useStore((s) => s.stamps.includes(l.id));
  const ring = useRef<Mesh>(null);
  const [vx, vz] = viewPoint(l);
  useFrame(({ clock }) => {
    if (ring.current) ring.current.scale.setScalar(1 + Math.sin(clock.elapsedTime * 3) * 0.08);
  });
  const height = { eiffel: 22, liberty: 15, namsan: 19, pyramid: 9 }[l.id] ?? 12;
  return (
    <group>
      <group position={[l.pos[0], 0, l.pos[1]]}>
        {l.id === "eiffel" && <Eiffel />}
        {l.id === "liberty" && <Liberty />}
        {l.id === "namsan" && <Namsan />}
        {l.id === "pyramid" && <Pyramid />}
        <Html position={[0, height + 1.5, 0]} center distanceFactor={26} zIndexRange={[5, 0]} style={{ pointerEvents: "none" }}>
          <div className="whitespace-nowrap rounded-2xl border-2 border-white bg-amber-50/95 px-4 py-1.5 text-lg font-bold text-amber-900 shadow-lg">
            {l.emoji} {l.name} {l.flag} {stamped && "✅"}
          </div>
        </Html>
      </group>
      <mesh ref={ring} position={[vx, 0.03, vz]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
        <ringGeometry args={[1.0, 1.3, 32]} />
        <meshBasicMaterial color={near ? "#facc15" : "#fde68a"} transparent opacity={near ? 0.95 : 0.7} />
      </mesh>
    </group>
  );
}

const iron = "#8b5a2b";

function Eiffel() {
  return (
    <group>
      {/* base plaza */}
      <mesh position={[0, 0.05, 0]} receiveShadow>
        <boxGeometry args={[11, 0.1, 11]} />
        <meshStandardMaterial color="#d6d3d1" />
      </mesh>
      {[
        [4.5, 2.4, 6, 3],
        [2.4, 1.1, 7, 9.5],
        [1.1, 0.15, 8.5, 17.25],
      ].map(([rb, rt, h, y], i) => (
        <group key={i}>
          <mesh position={[0, y, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <cylinderGeometry args={[rt, rb, h, 4, 4, true]} />
            <meshStandardMaterial color={iron} wireframe />
          </mesh>
          <mesh position={[0, y, 0]} rotation={[0, Math.PI / 4, 0]}>
            <cylinderGeometry args={[rt * 0.92, rb * 0.92, h, 4, 1, true]} />
            <meshStandardMaterial color={iron} transparent opacity={0.35} side={2} />
          </mesh>
        </group>
      ))}
      {[6, 13].map((y, i) => (
        <mesh key={y} position={[0, y, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <cylinderGeometry args={[i ? 1.4 : 2.8, i ? 1.4 : 2.8, 0.5, 4]} />
          <meshStandardMaterial color="#6b4423" />
        </mesh>
      ))}
      <mesh position={[0, 22, 0]}>
        <cylinderGeometry args={[0.05, 0.12, 2, 6]} />
        <meshStandardMaterial color="#e5e7eb" />
      </mesh>
    </group>
  );
}

function Liberty() {
  const copper = "#5fb39b";
  return (
    <group>
      <mesh position={[0, 2.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[6, 5, 6]} />
        <meshStandardMaterial color="#d6c7a1" />
      </mesh>
      <mesh position={[0, 5.4, 0]} castShadow>
        <boxGeometry args={[4, 0.8, 4]} />
        <meshStandardMaterial color="#c8b78e" />
      </mesh>
      {/* robe */}
      <mesh position={[0, 8.6, 0]} castShadow>
        <coneGeometry args={[1.7, 6, 12]} />
        <meshStandardMaterial color={copper} />
      </mesh>
      <mesh position={[0, 11.8, 0]} castShadow>
        <sphereGeometry args={[0.7, 16, 16]} />
        <meshStandardMaterial color={copper} />
      </mesh>
      {/* crown */}
      {Array.from({ length: 7 }).map((_, i) => {
        const a = -Math.PI / 2 + ((i - 3) / 7) * Math.PI;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.6, 12.5, Math.sin(a) * -0.6]} rotation={[Math.sin(a) * 0.8, 0, Math.cos(a) * -0.8]}>
            <coneGeometry args={[0.1, 0.8, 4]} />
            <meshStandardMaterial color={copper} />
          </mesh>
        );
      })}
      {/* raised arm + torch */}
      <mesh position={[0.9, 12.6, 0]} rotation={[0, 0, -0.2]} castShadow>
        <cylinderGeometry args={[0.22, 0.28, 2.6, 8]} />
        <meshStandardMaterial color={copper} />
      </mesh>
      <mesh position={[1.15, 14.1, 0]}>
        <cylinderGeometry args={[0.35, 0.2, 0.5, 8]} />
        <meshStandardMaterial color="#d4af37" metalness={0.6} roughness={0.3} />
      </mesh>
      <Flame position={[1.15, 14.65, 0]} />
      {/* tablet */}
      <mesh position={[-1.1, 9.8, 0.6]} rotation={[0.2, 0, 0.3]}>
        <boxGeometry args={[0.7, 1.2, 0.2]} />
        <meshStandardMaterial color={copper} />
      </mesh>
    </group>
  );
}

function Flame({ position }: { position: [number, number, number] }) {
  const m = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    if (m.current) m.current.scale.y = 1 + Math.sin(clock.elapsedTime * 9) * 0.15;
  });
  return (
    <mesh ref={m} position={position}>
      <coneGeometry args={[0.3, 0.8, 10]} />
      <meshStandardMaterial color="#fbbf24" emissive="#f97316" emissiveIntensity={1.2} />
    </mesh>
  );
}

function Namsan() {
  return (
    <group>
      {/* hill */}
      <mesh position={[0, 0, 0]} scale={[1, 0.45, 1]} receiveShadow castShadow>
        <sphereGeometry args={[5.5, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#4d7c0f" />
      </mesh>
      <mesh position={[0, 2.6, 0]} castShadow>
        <cylinderGeometry args={[1.0, 1.3, 1.4, 16]} />
        <meshStandardMaterial color="#e5e7eb" />
      </mesh>
      <mesh position={[0, 8.5, 0]} castShadow>
        <cylinderGeometry args={[0.45, 0.65, 11, 16]} />
        <meshStandardMaterial color="#f8fafc" />
      </mesh>
      <mesh position={[0, 13.8, 0]} castShadow>
        <cylinderGeometry args={[1.6, 1.1, 1.6, 20]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.3} />
      </mesh>
      <mesh position={[0, 13.8, 0]}>
        <cylinderGeometry args={[1.62, 1.62, 0.4, 20]} />
        <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={0.5} />
      </mesh>
      <mesh position={[0, 15.0, 0]}>
        <cylinderGeometry args={[0.9, 1.4, 0.8, 20]} />
        <meshStandardMaterial color="#e2e8f0" />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0, 16.2 + i * 1, 0]}>
          <cylinderGeometry args={[0.12 - i * 0.03, 0.15 - i * 0.03, 1, 8]} />
          <meshStandardMaterial color={i % 2 ? "#ffffff" : "#ef4444"} />
        </mesh>
      ))}
    </group>
  );
}

function Pyramid() {
  const sand = "#e7c98a";
  return (
    <group>
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[8, 32]} />
        <meshStandardMaterial color="#f3dfa8" />
      </mesh>
      <mesh position={[0, 4, 0]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
        <coneGeometry args={[6.2, 8, 4]} />
        <meshStandardMaterial color={sand} flatShading />
      </mesh>
      <mesh position={[-5.5, 1.6, -3]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[2.4, 3.2, 4]} />
        <meshStandardMaterial color="#d9b872" flatShading />
      </mesh>
      {/* palm */}
      <group position={[5.5, 0, 3]}>
        <mesh position={[0, 1.6, 0]} rotation={[0, 0, 0.15]}>
          <cylinderGeometry args={[0.12, 0.18, 3.2, 6]} />
          <meshStandardMaterial color="#92400e" />
        </mesh>
        {Array.from({ length: 5 }).map((_, i) => (
          <mesh key={i} position={[0.25, 3.2, 0]} rotation={[0.6, (i / 5) * Math.PI * 2, 0]}>
            <boxGeometry args={[0.25, 0.05, 1.6]} />
            <meshStandardMaterial color="#16a34a" />
          </mesh>
        ))}
      </group>
    </group>
  );
}
