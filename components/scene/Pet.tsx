"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Vector3, type Group, type Object3D } from "three";

/** A small pet that trots after its owner. `follow` is the owner's root object. */
export function Pet({ kind, follow }: { kind: string; follow: React.RefObject<Object3D | null> }) {
  const g = useRef<Group>(null);
  const body = useRef<Group>(null);
  const target = useRef(new Vector3());
  const placed = useRef(false);

  useFrame(({ clock }, dt) => {
    const o = follow.current;
    const p = g.current;
    if (!o || !p) return;
    p.visible = o.visible;
    const h = o.rotation.y;
    const flying = kind === "dragon";
    // stay just behind and to the side of the owner
    target.current.set(o.position.x - Math.sin(h) * 1.4 + Math.cos(h) * 0.9, flying ? 1.9 : 0, o.position.z - Math.cos(h) * 1.4 - Math.sin(h) * 0.9);
    if (!placed.current) {
      p.position.copy(target.current);
      placed.current = true;
    }
    const before = p.position.clone();
    const far = p.position.distanceTo(target.current);
    if (far > 12) p.position.copy(target.current); // teleported
    else p.position.lerp(target.current, Math.min(1, dt * 3.2));
    const mx = p.position.x - before.x,
      mz = p.position.z - before.z;
    const moving = Math.hypot(mx, mz) > dt * 0.4;
    if (moving) p.rotation.y = Math.atan2(mx, mz);
    if (body.current) {
      const t = clock.elapsedTime;
      const hop = kind === "bunny" ? 0.35 : 0.12;
      body.current.position.y = flying ? Math.sin(t * 2.5) * 0.2 : moving ? Math.abs(Math.sin(t * 10)) * hop : 0;
    }
  });

  return (
    <group ref={g}>
      <group ref={body}>{PET_MODELS[kind]?.()}</group>
    </group>
  );
}

const M = ({ c, ...p }: { c: string } & Record<string, unknown>) => <meshStandardMaterial color={c} {...p} />;
const eyes = (y: number, z: number, gap = 0.08) => (
  <>
    {[-1, 1].map((s) => (
      <mesh key={s} position={[s * gap, y, z]}>
        <sphereGeometry args={[0.035, 8, 6]} />
        <M c="#111827" />
      </mesh>
    ))}
  </>
);

export const PET_MODELS: Record<string, () => React.ReactNode> = {
  chick: () => (
    <>
      <mesh position={[0, 0.25, 0]} castShadow>
        <sphereGeometry args={[0.25, 14, 10]} />
        <M c="#fde047" />
      </mesh>
      <mesh position={[0, 0.27, 0.25]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.06, 0.12, 6]} />
        <M c="#f97316" />
      </mesh>
      {eyes(0.36, 0.2, 0.09)}
    </>
  ),
  bunny: () => (
    <>
      <mesh position={[0, 0.25, 0]} scale={[1, 0.9, 1.2]} castShadow>
        <sphereGeometry args={[0.25, 14, 10]} />
        <M c="#f8fafc" />
      </mesh>
      <mesh position={[0, 0.46, 0.2]} castShadow>
        <sphereGeometry args={[0.17, 12, 10]} />
        <M c="#f8fafc" />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.07, 0.72, 0.17]} rotation={[0, 0, -s * 0.12]}>
          <capsuleGeometry args={[0.04, 0.24, 4, 8]} />
          <M c="#f8fafc" />
        </mesh>
      ))}
      {eyes(0.5, 0.35, 0.07)}
      <mesh position={[0, 0.28, -0.3]}>
        <sphereGeometry args={[0.07, 8, 6]} />
        <M c="#ffffff" />
      </mesh>
    </>
  ),
  cat: () => (
    <>
      <mesh position={[0, 0.28, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <capsuleGeometry args={[0.16, 0.36, 4, 10]} />
        <M c="#fb923c" />
      </mesh>
      <mesh position={[0, 0.45, 0.32]} castShadow>
        <sphereGeometry args={[0.17, 12, 10]} />
        <M c="#fb923c" />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.09, 0.62, 0.3]}>
          <coneGeometry args={[0.06, 0.12, 4]} />
          <M c="#ea580c" />
        </mesh>
      ))}
      {eyes(0.48, 0.47, 0.07)}
      <mesh position={[0, 0.5, -0.36]} rotation={[-0.8, 0, 0]}>
        <capsuleGeometry args={[0.035, 0.36, 4, 6]} />
        <M c="#ea580c" />
      </mesh>
      {[-1, 1].flatMap((sx) => [-1, 1].map((sz) => (
        <mesh key={`${sx}${sz}`} position={[sx * 0.1, 0.08, sz * 0.15]}>
          <cylinderGeometry args={[0.04, 0.04, 0.18, 6]} />
          <M c="#fb923c" />
        </mesh>
      )))}
    </>
  ),
  dog: () => (
    <>
      <mesh position={[0, 0.32, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <capsuleGeometry args={[0.18, 0.38, 4, 10]} />
        <M c="#a16207" />
      </mesh>
      <mesh position={[0, 0.52, 0.34]} castShadow>
        <sphereGeometry args={[0.19, 12, 10]} />
        <M c="#a16207" />
      </mesh>
      <mesh position={[0, 0.47, 0.52]}>
        <sphereGeometry args={[0.07, 8, 6]} />
        <M c="#1f2937" />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.17, 0.5, 0.3]} rotation={[0, 0, s * 0.3]} scale={[0.5, 1, 0.8]}>
          <sphereGeometry args={[0.12, 8, 6]} />
          <M c="#713f12" />
        </mesh>
      ))}
      {eyes(0.58, 0.5, 0.08)}
      <mesh position={[0, 0.48, -0.36]} rotation={[-0.9, 0, 0]}>
        <capsuleGeometry args={[0.04, 0.22, 4, 6]} />
        <M c="#a16207" />
      </mesh>
      {[-1, 1].flatMap((sx) => [-1, 1].map((sz) => (
        <mesh key={`${sx}${sz}`} position={[sx * 0.11, 0.1, sz * 0.17]}>
          <cylinderGeometry args={[0.05, 0.05, 0.2, 6]} />
          <M c="#a16207" />
        </mesh>
      )))}
    </>
  ),
  penguin: () => (
    <>
      <mesh position={[0, 0.38, 0]} scale={[1, 1.35, 1]} castShadow>
        <sphereGeometry args={[0.26, 14, 10]} />
        <M c="#1f2937" />
      </mesh>
      <mesh position={[0, 0.36, 0.1]} scale={[0.85, 1.2, 0.8]}>
        <sphereGeometry args={[0.24, 14, 10]} />
        <M c="#f8fafc" />
      </mesh>
      <mesh position={[0, 0.58, 0.25]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.05, 0.12, 6]} />
        <M c="#f59e0b" />
      </mesh>
      {eyes(0.66, 0.2, 0.08)}
    </>
  ),
  dragon: () => (
    <>
      <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <capsuleGeometry args={[0.18, 0.45, 4, 10]} />
        <M c="#22c55e" />
      </mesh>
      <mesh position={[0, 0.18, 0.38]} castShadow>
        <sphereGeometry args={[0.2, 12, 10]} />
        <M c="#22c55e" />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.1, 0.38, 0.34]} rotation={[-0.4, 0, 0]}>
          <coneGeometry args={[0.04, 0.16, 5]} />
          <M c="#fde047" />
        </mesh>
      ))}
      {eyes(0.24, 0.55, 0.08)}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.38, 0.12, 0]} rotation={[0, 0, s * 0.5]} scale={[0.4, 0.04, 0.28]}>
          <sphereGeometry args={[1, 8, 6]} />
          <M c="#86efac" />
        </mesh>
      ))}
      <mesh position={[0, 0, -0.5]} rotation={[-Math.PI / 2 - 0.3, 0, 0]}>
        <coneGeometry args={[0.1, 0.4, 6]} />
        <M c="#16a34a" />
      </mesh>
    </>
  ),
};
