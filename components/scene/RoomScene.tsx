"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { Group } from "three";
import type { HatId, Look } from "@/lib/shop";
import { Avatar } from "./Avatar";

export type RoomShareData = {
  n: string; // owner name
  c: string; // avatar color
  h: HatId; // hat
  l?: Look; // look
  r: string[]; // placed room item values
  k: number; // certificate count
  s?: number; // total study minutes
};

export function encodeRoomData(data: RoomShareData): string {
  const json = JSON.stringify(data);
  const bytes = new TextEncoder().encode(json);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeRoomData(encoded: string): RoomShareData | null {
  try {
    const pad = encoded.replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(pad);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const parsed = JSON.parse(new TextDecoder().decode(bytes)) as RoomShareData;
    if (!parsed || typeof parsed.n !== "string") return null;
    return {
      n: parsed.n.slice(0, 12),
      c: typeof parsed.c === "string" ? parsed.c : "#60a5fa",
      h: parsed.h ?? "none",
      l: parsed.l ?? {},
      r: Array.isArray(parsed.r) ? parsed.r.slice(0, 16) : [],
      k: Number(parsed.k) || 0,
      s: Number(parsed.s) || 0,
    };
  } catch {
    return null;
  }
}

function SpinningGlobe() {
  const g = useRef<Group>(null);
  useFrame((_, dt) => {
    if (g.current) g.current.rotation.y += dt * 0.7;
  });
  return (
    <group position={[-1.05, 1.05, -0.35]}>
      <mesh position={[0, -0.14, 0]}>
        <cylinderGeometry args={[0.12, 0.16, 0.06, 12]} />
        <meshStandardMaterial color="#78350f" />
      </mesh>
      <group ref={g} position={[0, 0.08, 0]}>
        <mesh castShadow>
          <sphereGeometry args={[0.18, 16, 14]} />
          <meshStandardMaterial color="#38bdf8" roughness={0.4} />
        </mesh>
        <mesh position={[0.08, 0.05, 0.12]}>
          <boxGeometry args={[0.1, 0.08, 0.04]} />
          <meshStandardMaterial color="#4ade80" />
        </mesh>
      </group>
    </group>
  );
}

function RoomWorld({ data }: { data: RoomShareData }) {
  const has = (v: string) => data.r.includes(v);
  const starlight = has("starlight");
  const lamp = has("lamp");

  return (
    <>
      <color attach="background" args={[starlight ? "#0f172a" : "#fef3c7"]} />
      <ambientLight intensity={starlight ? 0.45 : 0.75} />
      <directionalLight position={[4, 6, 5]} intensity={starlight ? 0.9 : 1.4} castShadow />
      {lamp && <pointLight position={[1.1, 1.8, -0.3]} color="#fde68a" intensity={5} distance={7} />}
      {starlight && <pointLight position={[0, 2.8, 0]} color="#a78bfa" intensity={4.5} distance={9} />}

      {/* Cozy diorama floor + back & left walls */}
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <boxGeometry args={[4.4, 0.1, 3.8]} />
        <meshStandardMaterial color="#d4a373" roughness={0.85} />
      </mesh>
      {/* Rug */}
      <mesh position={[0, 0.01, 0.45]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[1.25, 28]} />
        <meshStandardMaterial color={starlight ? "#312e81" : "#fef08a"} roughness={1} />
      </mesh>
      {/* Back wall */}
      <mesh position={[0, 1.45, -1.85]} receiveShadow>
        <boxGeometry args={[4.4, 3.0, 0.12]} />
        <meshStandardMaterial color={starlight ? "#1e1b4b" : "#fffbeb"} roughness={0.9} />
      </mesh>
      {/* Left wall */}
      <mesh position={[-2.15, 1.45, 0]} receiveShadow>
        <boxGeometry args={[0.12, 3.0, 3.8]} />
        <meshStandardMaterial color={starlight ? "#1e293b" : "#fef9c3"} roughness={0.9} />
      </mesh>

      {/* Window on left wall */}
      <mesh position={[-2.07, 1.75, -0.2]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[1.3, 1.1]} />
        <meshStandardMaterial
          color={starlight ? "#1d4ed8" : "#7dd3fc"}
          emissive={starlight ? "#312e81" : "#bae6fd"}
          emissiveIntensity={0.45}
        />
      </mesh>

      {/* Earned certificate plaques on back wall */}
      {Array.from({ length: Math.min(4, Math.max(0, data.k)) }).map((_, i) => (
        <group key={i} position={[-1.05 + i * 0.72, 2.05, -1.76]}>
          <mesh>
            <boxGeometry args={[0.56, 0.42, 0.04]} />
            <meshStandardMaterial color="#ca8a04" metalness={0.4} roughness={0.4} />
          </mesh>
          <mesh position={[0, 0, 0.025]}>
            <planeGeometry args={[0.46, 0.32]} />
            <meshStandardMaterial color="#fffbeb" />
          </mesh>
        </group>
      ))}

      {/* Main study desk */}
      <group position={[0, 0, -0.9]}>
        <mesh position={[0, 0.84, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.9, 0.1, 1.25]} />
          <meshStandardMaterial color="#e6ccb2" roughness={0.7} />
        </mesh>
        {[
          [-1.3, -0.5],
          [1.3, -0.5],
          [-1.3, 0.5],
          [1.3, 0.5],
        ].map(([x, z], i) => (
          <mesh key={i} position={[x, 0.42, z]} castShadow>
            <boxGeometry args={[0.1, 0.84, 0.1]} />
            <meshStandardMaterial color="#7f5539" />
          </mesh>
        ))}

        {/* Monitor */}
        <mesh position={[0, 1.26, -0.32]} castShadow>
          <boxGeometry args={[0.95, 0.6, 0.06]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
        <mesh position={[0, 1.26, -0.285]}>
          <planeGeometry args={[0.85, 0.5]} />
          <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={0.5} />
        </mesh>
        <mesh position={[0, 0.94, -0.32]}>
          <boxGeometry args={[0.12, 0.16, 0.12]} />
          <meshStandardMaterial color="#334155" />
        </mesh>

        {/* RGB Keyboard */}
        {has("keyboard") && (
          <mesh position={[0, 0.91, 0.12]}>
            <boxGeometry args={[0.68, 0.04, 0.24]} />
            <meshStandardMaterial color="#0f172a" emissive="#ec4899" emissiveIntensity={0.9} />
          </mesh>
        )}

        {/* Warm Lamp */}
        {lamp && (
          <group position={[1.08, 0.89, -0.25]}>
            <mesh position={[0, 0.22, 0]}>
              <cylinderGeometry args={[0.03, 0.08, 0.44, 10]} />
              <meshStandardMaterial color="#334155" />
            </mesh>
            <mesh position={[0, 0.46, 0]}>
              <coneGeometry args={[0.18, 0.2, 12]} />
              <meshStandardMaterial color="#fef08a" emissive="#facc15" emissiveIntensity={1.8} />
            </mesh>
          </group>
        )}

        {/* Globe */}
        {has("globe") && <SpinningGlobe />}

        {/* Mug */}
        {has("mug") && (
          <mesh position={[0.68, 0.99, 0.25]} castShadow>
            <cylinderGeometry args={[0.08, 0.07, 0.18, 12]} />
            <meshStandardMaterial color="#f97316" />
          </mesh>
        )}

        {/* Books stack */}
        {has("books") && (
          <group position={[-1.12, 0.94, 0.25]}>
            <mesh position={[0, 0, 0]} castShadow>
              <boxGeometry args={[0.38, 0.08, 0.28]} />
              <meshStandardMaterial color="#2563eb" />
            </mesh>
            <mesh position={[0.02, 0.08, -0.01]} rotation={[0, 0.15, 0]} castShadow>
              <boxGeometry args={[0.35, 0.08, 0.26]} />
              <meshStandardMaterial color="#dc2626" />
            </mesh>
            <mesh position={[-0.01, 0.16, 0.01]} rotation={[0, -0.1, 0]} castShadow>
              <boxGeometry args={[0.32, 0.07, 0.24]} />
              <meshStandardMaterial color="#16a34a" />
            </mesh>
          </group>
        )}

        {/* Mini Cactus */}
        {has("cactus") && (
          <group position={[-0.65, 0.95, -0.25]}>
            <mesh position={[0, 0, 0]}>
              <cylinderGeometry args={[0.08, 0.06, 0.12, 10]} />
              <meshStandardMaterial color="#b45309" />
            </mesh>
            <mesh position={[0, 0.14, 0]}>
              <capsuleGeometry args={[0.05, 0.12, 6, 8]} />
              <meshStandardMaterial color="#15803d" />
            </mesh>
          </group>
        )}

        {/* Cat Figurine */}
        {has("catfig") && (
          <group position={[0.65, 0.99, -0.25]}>
            <mesh>
              <sphereGeometry args={[0.1, 12, 10]} />
              <meshStandardMaterial color="#fbbf24" />
            </mesh>
            <mesh position={[-0.05, 0.1, 0]}>
              <coneGeometry args={[0.035, 0.07, 4]} />
              <meshStandardMaterial color="#fbbf24" />
            </mesh>
            <mesh position={[0.05, 0.1, 0]}>
              <coneGeometry args={[0.035, 0.07, 4]} />
              <meshStandardMaterial color="#fbbf24" />
            </mesh>
          </group>
        )}

        {/* Golden Trophy */}
        {has("trophy") && (
          <group position={[1.15, 0.95, 0.28]}>
            <mesh position={[0, 0, 0]}>
              <cylinderGeometry args={[0.09, 0.11, 0.08, 12]} />
              <meshStandardMaterial color="#451a03" />
            </mesh>
            <mesh position={[0, 0.16, 0]}>
              <cylinderGeometry args={[0.12, 0.05, 0.24, 12]} />
              <meshStandardMaterial color="#facc15" metalness={0.7} roughness={0.2} />
            </mesh>
          </group>
        )}
      </group>

      {/* Floor Plant */}
      {has("plant") && (
        <group position={[-1.65, 0, 0.65]}>
          <mesh position={[0, 0.22, 0]} castShadow>
            <cylinderGeometry args={[0.24, 0.18, 0.44, 12]} />
            <meshStandardMaterial color="#c2410c" />
          </mesh>
          <mesh position={[0, 0.68, 0]} castShadow>
            <dodecahedronGeometry args={[0.38, 0]} />
            <meshStandardMaterial color="#16a34a" flatShading />
          </mesh>
        </group>
      )}

      {/* Starlight Mood Lamp */}
      {starlight && (
        <mesh position={[1.65, 0.35, 0.6]}>
          <icosahedronGeometry args={[0.26, 0]} />
          <meshStandardMaterial color="#c4b5fd" emissive="#8b5cf6" emissiveIntensity={2.2} />
        </mesh>
      )}

      {/* Owner Avatar sitting/standing happily */}
      <group position={[0, 0.05, 0.45]} rotation={[0, Math.PI, 0]} scale={0.78}>
        <Avatar color={data.c} hat={data.h} look={data.l} emote="sit" />
      </group>

      <OrbitControls enablePan={false} minDistance={3.2} maxDistance={7.5} maxPolarAngle={Math.PI / 2.1} target={[0, 1, -0.3]} />
    </>
  );
}

export default function RoomScene({ data }: { data: RoomShareData }) {
  return (
    <Canvas shadows dpr={[1, 1.5]} camera={{ position: [2.8, 2.7, 4.2], fov: 42 }}>
      <RoomWorld data={data} />
    </Canvas>
  );
}
