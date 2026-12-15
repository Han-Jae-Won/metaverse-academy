"use client";

import { forwardRef, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";
import type { HatId } from "@/lib/shop";
import type { Emote } from "@/lib/store";

type Props = {
  color: string;
  hat: HatId;
  emote?: Emote;
  /** 0..1 — how fast the avatar is walking, drives the leg/arm swing. */
  speedRef?: React.RefObject<number>;
};

/** A friendly bean-shaped student. The parent controls position/rotation. */
export const Avatar = forwardRef<Group, Props>(function Avatar({ color, hat, emote, speedRef }, ref) {
  const body = useRef<Group>(null);
  const armL = useRef<Group>(null);
  const armR = useRef<Group>(null);
  const legL = useRef<Group>(null);
  const legR = useRef<Group>(null);
  const t = useRef(0);
  const emoteT = useRef(0);
  const lastEmote = useRef<Emote>(null);

  useFrame((_, dt) => {
    const speed = speedRef?.current ?? 0;
    t.current += dt * (4 + speed * 8);
    if (emote !== lastEmote.current) {
      lastEmote.current = emote ?? null;
      emoteT.current = 0;
    }
    emoteT.current += dt;
    const swing = Math.sin(t.current) * 0.7 * speed;
    if (legL.current && legR.current) {
      legL.current.rotation.x = swing;
      legR.current.rotation.x = -swing;
    }
    let al = -swing,
      ar = swing,
      alz = 0.15,
      arz = -0.15,
      by = 0,
      bry = 0;
    const e = emoteT.current;
    switch (emote) {
      case "wave":
        ar = -Math.PI + 0.2;
        arz = -0.4 + Math.sin(e * 14) * 0.4;
        break;
      case "jump":
        by = Math.abs(Math.sin(e * 6)) * 1.0;
        al = ar = -Math.PI * 0.9;
        break;
      case "spin":
        bry = e * 10;
        alz = 1.2;
        arz = -1.2;
        break;
      case "clap": {
        const c = Math.sin(e * 18) * 0.25;
        al = ar = -1.3;
        alz = -0.35 + c;
        arz = 0.35 - c;
        break;
      }
    }
    if (armL.current && armR.current) {
      armL.current.rotation.set(al, 0, alz);
      armR.current.rotation.set(ar, 0, arz);
    }
    if (body.current) {
      body.current.position.y = by + Math.abs(Math.sin(t.current)) * 0.06 * speed;
      body.current.rotation.y = bry;
    }
  });

  return (
    <group ref={ref}>
      <group ref={body}>
        {/* torso */}
        <mesh position={[0, 1.05, 0]} castShadow>
          <capsuleGeometry args={[0.42, 0.55, 6, 16]} />
          <meshStandardMaterial color={color} roughness={0.6} />
        </mesh>
        {/* head */}
        <mesh position={[0, 1.95, 0]} castShadow>
          <sphereGeometry args={[0.38, 24, 24]} />
          <meshStandardMaterial color="#ffe4c4" roughness={0.7} />
        </mesh>
        {/* eyes (face +z) */}
        <mesh position={[-0.13, 2.0, 0.33]}>
          <sphereGeometry args={[0.055, 12, 12]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
        <mesh position={[0.13, 2.0, 0.33]}>
          <sphereGeometry args={[0.055, 12, 12]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
        {/* cheeks */}
        <mesh position={[-0.22, 1.88, 0.29]}>
          <sphereGeometry args={[0.05, 8, 8]} />
          <meshStandardMaterial color="#fda4af" />
        </mesh>
        <mesh position={[0.22, 1.88, 0.29]}>
          <sphereGeometry args={[0.05, 8, 8]} />
          <meshStandardMaterial color="#fda4af" />
        </mesh>
        {/* arms pivot at shoulders */}
        <group ref={armL} position={[-0.5, 1.4, 0]}>
          <mesh position={[0, -0.32, 0]} castShadow>
            <capsuleGeometry args={[0.11, 0.42, 4, 8]} />
            <meshStandardMaterial color={color} />
          </mesh>
        </group>
        <group ref={armR} position={[0.5, 1.4, 0]}>
          <mesh position={[0, -0.32, 0]} castShadow>
            <capsuleGeometry args={[0.11, 0.42, 4, 8]} />
            <meshStandardMaterial color={color} />
          </mesh>
        </group>
        <Hat hat={hat} />
      </group>
      {/* legs pivot at hips */}
      <group ref={legL} position={[-0.18, 0.55, 0]}>
        <mesh position={[0, -0.26, 0]} castShadow>
          <capsuleGeometry args={[0.13, 0.3, 4, 8]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
      </group>
      <group ref={legR} position={[0.18, 0.55, 0]}>
        <mesh position={[0, -0.26, 0]} castShadow>
          <capsuleGeometry args={[0.13, 0.3, 4, 8]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
      </group>
    </group>
  );
});

function Hat({ hat }: { hat: HatId }) {
  const y = 2.25;
  switch (hat) {
    case "grad":
      return (
        <group position={[0, y, 0]}>
          <mesh position={[0, 0.02, 0]}>
            <cylinderGeometry args={[0.3, 0.3, 0.16, 16]} />
            <meshStandardMaterial color="#111827" />
          </mesh>
          <mesh position={[0, 0.12, 0]} rotation={[0, Math.PI / 4, 0]}>
            <boxGeometry args={[0.75, 0.04, 0.75]} />
            <meshStandardMaterial color="#111827" />
          </mesh>
          <mesh position={[0.3, 0.0, 0.3]}>
            <cylinderGeometry args={[0.02, 0.02, 0.25, 6]} />
            <meshStandardMaterial color="#facc15" />
          </mesh>
        </group>
      );
    case "santa":
      return (
        <group position={[0, y - 0.05, 0]}>
          <mesh position={[0, 0.25, 0]} rotation={[0.25, 0, 0]}>
            <coneGeometry args={[0.32, 0.6, 16]} />
            <meshStandardMaterial color="#dc2626" />
          </mesh>
          <mesh position={[0, 0.0, 0]}>
            <torusGeometry args={[0.31, 0.07, 8, 20]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
          <mesh position={[0, 0.53, -0.14]}>
            <sphereGeometry args={[0.08, 10, 10]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
        </group>
      );
    case "crown":
      return (
        <group position={[0, y + 0.02, 0]}>
          <mesh>
            <cylinderGeometry args={[0.28, 0.28, 0.2, 8, 1, true]} />
            <meshStandardMaterial color="#facc15" metalness={0.8} roughness={0.25} side={2} />
          </mesh>
          {Array.from({ length: 6 }).map((_, i) => {
            const a = (i / 6) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.cos(a) * 0.27, 0.16, Math.sin(a) * 0.27]}>
                <coneGeometry args={[0.06, 0.14, 4]} />
                <meshStandardMaterial color="#facc15" metalness={0.8} roughness={0.25} />
              </mesh>
            );
          })}
        </group>
      );
    case "cap":
      return (
        <group position={[0, y - 0.08, 0]}>
          <mesh>
            <sphereGeometry args={[0.36, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#2563eb" />
          </mesh>
          <mesh position={[0, 0.0, 0.35]}>
            <boxGeometry args={[0.42, 0.04, 0.3]} />
            <meshStandardMaterial color="#1e40af" />
          </mesh>
        </group>
      );
    case "beanie":
      return (
        <group position={[0, y - 0.1, 0]}>
          <mesh>
            <sphereGeometry args={[0.37, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#f97316" />
          </mesh>
          <mesh position={[0, 0.4, 0]}>
            <sphereGeometry args={[0.1, 10, 10]} />
            <meshStandardMaterial color="#fef3c7" />
          </mesh>
        </group>
      );
    default:
      return null;
  }
}
