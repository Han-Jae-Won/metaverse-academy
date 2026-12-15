"use client";

import { useMemo, useRef, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import type { Group, Mesh } from "three";
import { ANIMALS, PEN_RADIUS, penViewPoint, type Animal, type AnimalKind } from "@/lib/animals";
import { useStore } from "@/lib/store";

const HABITAT: Record<AnimalKind, string> = {
  lion: "#d9b26f",
  elephant: "#c9a77c",
  giraffe: "#d6c18a",
  panda: "#7cb06a",
  penguin: "#e0f2fe",
  monkey: "#6aa35a",
  zebra: "#cdb88a",
  rabbit: "#8cc56f",
  bear: "#7a9a5c",
  flamingo: "#7dd3fc",
};

/** Animal pens around the zoo plaza. */
export function Zoo() {
  return (
    <>
      {ANIMALS.map((a) => (
        <Pen key={a.id} a={a} />
      ))}
    </>
  );
}

function Pen({ a }: { a: Animal }) {
  const near = useStore((s) => s.nearby === `animal:${a.id}`);
  const got = useStore((s) => s.animals.includes(a.id));
  const ring = useRef<Mesh>(null);
  const [vx, vz] = penViewPoint(a);
  useFrame(({ clock }) => {
    if (ring.current) ring.current.scale.setScalar(1 + Math.sin(clock.elapsedTime * 3) * 0.08);
  });
  const posts = 18;
  return (
    <group>
      <group position={[a.pen[0], 0, a.pen[1]]}>
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow raycast={() => null}>
          <circleGeometry args={[PEN_RADIUS, 40]} />
          <meshStandardMaterial color={HABITAT[a.id]} roughness={1} />
        </mesh>
        {(a.id === "penguin" || a.id === "flamingo") && (
          <mesh position={[0.6, 0.04, -0.8]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
            <circleGeometry args={[1.5, 32]} />
            <meshStandardMaterial color="#38bdf8" roughness={0.15} metalness={0.1} />
          </mesh>
        )}
        {Array.from({ length: posts }).map((_, i) => {
          const t = (i / posts) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(t) * PEN_RADIUS, 0.45, Math.sin(t) * PEN_RADIUS]} castShadow>
              <cylinderGeometry args={[0.06, 0.07, 0.9, 6]} />
              <meshStandardMaterial color="#8b5a2b" roughness={0.9} />
            </mesh>
          );
        })}
        {[0.35, 0.75].map((y) => (
          <mesh key={y} position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <torusGeometry args={[PEN_RADIUS, 0.035, 6, 64]} />
            <meshStandardMaterial color="#a16207" roughness={0.8} />
          </mesh>
        ))}
        <Wander seed={a.pen[0] * 13 + a.pen[1]} radius={PEN_RADIUS - 1.2} speed={a.id === "penguin" || a.id === "rabbit" ? 0.9 : 0.6}>
          <AnimalModel kind={a.id} />
        </Wander>
        <Html position={[0, 3.6, 0]} center distanceFactor={18} zIndexRange={[4, 0]} style={{ pointerEvents: "none" }}>
          <div className="whitespace-nowrap rounded-xl border-2 border-white bg-lime-50/95 px-3 py-1 text-sm font-bold text-emerald-900 shadow">
            {a.emoji} {a.name} · {a.en} {got && "📖"}
          </div>
        </Html>
      </group>
      <mesh ref={ring} position={[vx, 0.03, vz]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
        <ringGeometry args={[0.8, 1.05, 32]} />
        <meshBasicMaterial color={near ? "#facc15" : "#fde68a"} transparent opacity={near ? 0.95 : 0.7} />
      </mesh>
    </group>
  );
}

/** Moves its child slowly between random points inside the pen, pausing now and then. */
function Wander({ children, seed, radius, speed }: { children: ReactNode; seed: number; radius: number; speed: number }) {
  const g = useRef<Group>(null);
  const st = useRef({ x: 0, z: 0, tx: 0, tz: 0, wait: 0, h: 0, rnd: Math.abs(Math.sin(seed)) });
  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const s = st.current;
    if (s.wait > 0) s.wait -= dt;
    else {
      const dx = s.tx - s.x,
        dz = s.tz - s.z;
      const d = Math.hypot(dx, dz);
      if (d < 0.1) {
        s.rnd = (s.rnd * 9301 + 49297) % 233280;
        const a = (s.rnd / 233280) * Math.PI * 2;
        const r = Math.sqrt(((s.rnd * 7) % 233280) / 233280) * radius;
        s.tx = Math.cos(a) * r;
        s.tz = Math.sin(a) * r;
        s.wait = 1.5 + ((s.rnd * 3) % 233280) / 233280 * 3;
      } else {
        s.x += (dx / d) * speed * dt;
        s.z += (dz / d) * speed * dt;
        const target = Math.atan2(dx, dz);
        let diff = target - s.h;
        diff = Math.atan2(Math.sin(diff), Math.cos(diff));
        s.h += diff * Math.min(1, dt * 4);
      }
    }
    if (g.current) {
      g.current.position.set(s.x, s.wait > 0 ? 0 : Math.abs(Math.sin(clock.elapsedTime * 8)) * 0.04, s.z);
      g.current.rotation.y = s.h;
    }
  });
  return <group ref={g}>{children}</group>;
}

function M({ p, s = [1, 1, 1], c, r = [0, 0, 0], geo = "sphere", rough = 0.85 }: { p: [number, number, number]; s?: [number, number, number]; c: string; r?: [number, number, number]; geo?: "sphere" | "box" | "cyl" | "cone"; rough?: number }) {
  return (
    <mesh position={p} scale={s} rotation={r} castShadow>
      {geo === "sphere" && <sphereGeometry args={[0.5, 20, 14]} />}
      {geo === "box" && <boxGeometry args={[1, 1, 1]} />}
      {geo === "cyl" && <cylinderGeometry args={[0.5, 0.5, 1, 10]} />}
      {geo === "cone" && <coneGeometry args={[0.5, 1, 10]} />}
      <meshStandardMaterial color={c} roughness={rough} />
    </mesh>
  );
}

function Legs({ c, h, w, d, t = 0.16 }: { c: string; h: number; w: number; d: number; t?: number }) {
  return (
    <>
      {[
        [w, d],
        [-w, d],
        [w, -d],
        [-w, -d],
      ].map(([x, z]) => (
        <M key={`${x}${z}`} geo="cyl" p={[x, h / 2, z]} s={[t, h, t]} c={c} />
      ))}
    </>
  );
}

function Eyes({ y, z, x = 0.12, size = 0.07 }: { y: number; z: number; x?: number; size?: number }) {
  return (
    <>
      <M p={[x, y, z]} s={[size, size, size]} c="#111827" rough={0.3} />
      <M p={[-x, y, z]} s={[size, size, size]} c="#111827" rough={0.3} />
    </>
  );
}

export function AnimalModel({ kind }: { kind: AnimalKind }) {
  const body = useMemo(() => {
    switch (kind) {
      case "lion":
        return (
          <group>
            <Legs c="#c8963e" h={0.7} w={0.28} d={0.5} t={0.18} />
            <M p={[0, 0.95, 0]} s={[0.8, 0.65, 1.5]} c="#d4a24c" />
            <M p={[0, 1.35, 0.85]} s={[1.05, 1.05, 0.7]} c="#8b4513" />
            <M p={[0, 1.35, 1.05]} s={[0.6, 0.6, 0.6]} c="#d4a24c" />
            <M p={[0, 1.22, 1.35]} s={[0.25, 0.2, 0.2]} c="#3f2a14" />
            <Eyes y={1.45} z={1.3} />
            <M geo="cyl" p={[0, 1.0, -0.95]} r={[0.9, 0, 0]} s={[0.06, 0.8, 0.06]} c="#c8963e" />
            <M p={[0, 0.75, -1.3]} s={[0.18, 0.18, 0.18]} c="#5b3a1a" />
          </group>
        );
      case "elephant":
        return (
          <group scale={1.25}>
            <Legs c="#8a8d91" h={0.9} w={0.38} d={0.5} t={0.32} />
            <M p={[0, 1.4, 0]} s={[1.2, 1.1, 1.7]} c="#9ca3af" />
            <M p={[0, 1.65, 1.0]} s={[0.85, 0.85, 0.8]} c="#9ca3af" />
            <M p={[0.55, 1.65, 0.95]} r={[0, 0.3, 0]} s={[0.12, 0.8, 0.7]} c="#a1a1aa" />
            <M p={[-0.55, 1.65, 0.95]} r={[0, -0.3, 0]} s={[0.12, 0.8, 0.7]} c="#a1a1aa" />
            <M geo="cyl" p={[0, 1.05, 1.45]} r={[0.25, 0, 0]} s={[0.16, 1.0, 0.16]} c="#9ca3af" />
            <M geo="cone" p={[0.2, 1.3, 1.45]} r={[1.4, 0, 0]} s={[0.07, 0.4, 0.07]} c="#f5f5f4" />
            <M geo="cone" p={[-0.2, 1.3, 1.45]} r={[1.4, 0, 0]} s={[0.07, 0.4, 0.07]} c="#f5f5f4" />
            <Eyes y={1.8} z={1.35} x={0.28} />
          </group>
        );
      case "giraffe":
        return (
          <group>
            <Legs c="#e3b04b" h={1.4} w={0.25} d={0.45} t={0.13} />
            <M p={[0, 1.65, 0]} s={[0.7, 0.65, 1.3]} c="#e8b54f" />
            <M geo="cyl" p={[0, 2.7, 0.5]} r={[0.35, 0, 0]} s={[0.22, 2.2, 0.22]} c="#e8b54f" />
            <M p={[0, 3.75, 0.95]} s={[0.35, 0.35, 0.6]} c="#e8b54f" />
            <M geo="cyl" p={[0.1, 4.05, 0.85]} s={[0.04, 0.25, 0.04]} c="#7c4a1e" />
            <M geo="cyl" p={[-0.1, 4.05, 0.85]} s={[0.04, 0.25, 0.04]} c="#7c4a1e" />
            <Eyes y={3.85} z={1.15} x={0.13} size={0.06} />
            {[
              [0.3, 1.8, 0.2],
              [-0.3, 1.6, -0.3],
              [0.28, 1.5, -0.4],
              [-0.3, 1.85, 0.35],
              [0.1, 2.3, 0.4],
              [0, 2.9, 0.6],
            ].map(([x, y, z], i) => (
              <M key={i} p={[x, y, z]} s={[0.22, 0.22, 0.22]} c="#9a5b1f" />
            ))}
          </group>
        );
      case "panda":
        return (
          <group>
            <Legs c="#111827" h={0.45} w={0.3} d={0.35} t={0.24} />
            <M p={[0, 0.85, 0]} s={[0.95, 0.85, 1.1]} c="#f8fafc" />
            <M p={[0, 0.8, 0]} s={[1.0, 0.45, 0.5]} c="#111827" />
            <M p={[0, 1.4, 0.55]} s={[0.75, 0.68, 0.68]} c="#f8fafc" />
            <M p={[0.26, 1.75, 0.5]} s={[0.22, 0.22, 0.15]} c="#111827" />
            <M p={[-0.26, 1.75, 0.5]} s={[0.22, 0.22, 0.15]} c="#111827" />
            <M p={[0.15, 1.45, 0.85]} s={[0.18, 0.22, 0.1]} c="#111827" />
            <M p={[-0.15, 1.45, 0.85]} s={[0.18, 0.22, 0.1]} c="#111827" />
            <M p={[0, 1.3, 0.9]} s={[0.1, 0.07, 0.07]} c="#111827" />
            <M geo="cyl" p={[0.45, 0.9, 0.7]} r={[0.5, 0, 0.3]} s={[0.05, 0.9, 0.05]} c="#65a30d" />
          </group>
        );
      case "penguin":
        return (
          <group>
            <M p={[0, 0.6, 0]} s={[0.6, 1.1, 0.55]} c="#111827" />
            <M p={[0, 0.55, 0.1]} s={[0.45, 0.9, 0.45]} c="#f8fafc" />
            <M p={[0, 1.25, 0.02]} s={[0.4, 0.4, 0.4]} c="#111827" />
            <M geo="cone" p={[0, 1.2, 0.27]} r={[1.57, 0, 0]} s={[0.1, 0.2, 0.1]} c="#f59e0b" />
            <Eyes y={1.32} z={0.18} x={0.09} size={0.05} />
            <M p={[0.33, 0.7, 0]} r={[0, 0, 0.3]} s={[0.1, 0.55, 0.25]} c="#111827" />
            <M p={[-0.33, 0.7, 0]} r={[0, 0, -0.3]} s={[0.1, 0.55, 0.25]} c="#111827" />
            <M p={[0.12, 0.03, 0.12]} s={[0.15, 0.05, 0.25]} c="#f59e0b" />
            <M p={[-0.12, 0.03, 0.12]} s={[0.15, 0.05, 0.25]} c="#f59e0b" />
          </group>
        );
      case "monkey":
        return (
          <group>
            <M geo="cyl" p={[0.18, 0.3, 0]} s={[0.1, 0.6, 0.1]} c="#6b3e1f" />
            <M geo="cyl" p={[-0.18, 0.3, 0]} s={[0.1, 0.6, 0.1]} c="#6b3e1f" />
            <M p={[0, 0.85, 0]} s={[0.55, 0.7, 0.45]} c="#7c4a24" />
            <M p={[0, 0.82, 0.12]} s={[0.35, 0.5, 0.3]} c="#d6a77a" />
            <M p={[0, 1.38, 0.05]} s={[0.5, 0.48, 0.45]} c="#7c4a24" />
            <M p={[0, 1.33, 0.22]} s={[0.36, 0.3, 0.2]} c="#e2b48a" />
            <M p={[0.28, 1.42, 0]} s={[0.15, 0.18, 0.08]} c="#e2b48a" />
            <M p={[-0.28, 1.42, 0]} s={[0.15, 0.18, 0.08]} c="#e2b48a" />
            <Eyes y={1.45} z={0.25} x={0.08} size={0.05} />
            <M geo="cyl" p={[0.38, 1.05, 0.1]} r={[0, 0, -2.6]} s={[0.07, 0.65, 0.07]} c="#7c4a24" />
            <M geo="cyl" p={[-0.38, 0.9, 0.1]} r={[0, 0, 0.4]} s={[0.07, 0.6, 0.07]} c="#7c4a24" />
            <M geo="cyl" p={[0, 0.8, -0.45]} r={[-0.8, 0, 0]} s={[0.05, 0.8, 0.05]} c="#7c4a24" />
            <M p={[0.38, 1.4, 0.15]} s={[0.25, 0.3, 0.15]} c="#facc15" />
          </group>
        );
      case "zebra":
        return (
          <group>
            <Legs c="#f8fafc" h={0.85} w={0.25} d={0.5} t={0.13} />
            <M p={[0, 1.15, 0]} s={[0.7, 0.65, 1.45]} c="#f8fafc" />
            {[-0.5, -0.25, 0, 0.25, 0.5].map((z) => (
              <M key={z} p={[0, 1.15, z]} s={[0.72, 0.67, 0.08]} c="#111827" />
            ))}
            <M geo="cyl" p={[0, 1.6, 0.7]} r={[0.6, 0, 0]} s={[0.25, 0.8, 0.25]} c="#f8fafc" />
            <M p={[0, 1.95, 1.05]} r={[0.9, 0, 0]} s={[0.28, 0.65, 0.3]} c="#f8fafc" />
            <M p={[0, 1.85, 0.75]} r={[0.6, 0, 0]} s={[0.07, 0.8, 0.12]} c="#111827" />
            <M p={[0, 1.75, 1.35]} s={[0.2, 0.2, 0.2]} c="#111827" />
            <Eyes y={2.05} z={1.1} x={0.14} size={0.05} />
          </group>
        );
      case "rabbit":
        return (
          <group scale={0.9}>
            <M p={[0, 0.35, 0]} s={[0.5, 0.5, 0.65]} c="#f5f5f4" />
            <M p={[0, 0.65, 0.3]} s={[0.38, 0.36, 0.38]} c="#f5f5f4" />
            <M p={[0.08, 1.0, 0.25]} r={[-0.15, 0, 0.1]} s={[0.1, 0.5, 0.06]} c="#f5f5f4" />
            <M p={[-0.08, 1.0, 0.25]} r={[-0.15, 0, -0.1]} s={[0.1, 0.5, 0.06]} c="#f5f5f4" />
            <M p={[0.08, 1.0, 0.28]} r={[-0.15, 0, 0.1]} s={[0.05, 0.4, 0.02]} c="#fda4af" />
            <M p={[-0.08, 1.0, 0.28]} r={[-0.15, 0, -0.1]} s={[0.05, 0.4, 0.02]} c="#fda4af" />
            <Eyes y={0.7} z={0.46} x={0.1} size={0.05} />
            <M p={[0, 0.62, 0.49]} s={[0.05, 0.04, 0.04]} c="#fb7185" />
            <M p={[0, 0.45, -0.35]} s={[0.18, 0.18, 0.18]} c="#ffffff" />
          </group>
        );
      case "bear":
        return (
          <group>
            <Legs c="#5b3a1e" h={0.55} w={0.33} d={0.45} t={0.26} />
            <M p={[0, 1.0, 0]} s={[1.0, 0.95, 1.45]} c="#6b4423" />
            <M p={[0, 1.4, 0.85]} s={[0.7, 0.65, 0.65]} c="#6b4423" />
            <M p={[0, 1.3, 1.15]} s={[0.32, 0.26, 0.3]} c="#a47148" />
            <M p={[0, 1.36, 1.3]} s={[0.1, 0.08, 0.06]} c="#111827" />
            <M p={[0.25, 1.72, 0.8]} s={[0.18, 0.18, 0.1]} c="#5b3a1e" />
            <M p={[-0.25, 1.72, 0.8]} s={[0.18, 0.18, 0.1]} c="#5b3a1e" />
            <Eyes y={1.5} z={1.12} x={0.15} size={0.06} />
          </group>
        );
      case "flamingo":
        return (
          <group>
            <M geo="cyl" p={[0, 0.7, 0]} s={[0.04, 1.4, 0.04]} c="#fb7185" />
            <M geo="cyl" p={[0.08, 1.1, -0.05]} r={[0, 0, 1.1]} s={[0.035, 0.5, 0.035]} c="#fb7185" />
            <M p={[0, 1.6, 0]} s={[0.45, 0.42, 0.75]} c="#f9a8d4" />
            <M p={[0, 1.65, -0.35]} r={[0.6, 0, 0]} s={[0.25, 0.15, 0.35]} c="#f472b6" />
            <M geo="cyl" p={[0, 2.15, 0.3]} r={[-0.25, 0, 0]} s={[0.07, 0.9, 0.07]} c="#f9a8d4" />
            <M p={[0, 2.6, 0.38]} s={[0.2, 0.2, 0.24]} c="#f9a8d4" />
            <M geo="cone" p={[0, 2.5, 0.55]} r={[2.2, 0, 0]} s={[0.07, 0.25, 0.07]} c="#111827" />
            <Eyes y={2.65} z={0.45} x={0.07} size={0.035} />
          </group>
        );
    }
  }, [kind]);
  return body;
}

/** Stone lanterns, a lotus pond and cushions for the meditation garden. */
export function MeditationGarden() {
  const lotus = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (lotus.current) lotus.current.position.y = Math.sin(clock.elapsedTime * 0.8) * 0.02;
  });
  return (
    <group>
      {/* pond between the two halls */}
      <mesh position={[0, 0.03, 26]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow raycast={() => null}>
        <circleGeometry args={[5, 48]} />
        <meshStandardMaterial color="#5eaed1" roughness={0.1} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0.05, 26]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
        <ringGeometry args={[5, 5.6, 48]} />
        <meshStandardMaterial color="#a8a29e" roughness={1} />
      </mesh>
      <group ref={lotus}>
        {[
          [-2, 25],
          [1.5, 27.5],
          [2.2, 24.2],
          [-1, 28.3],
        ].map(([x, z], i) => (
          <group key={i} position={[x, 0.08, z]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.55, 16]} />
              <meshStandardMaterial color="#4d7c0f" />
            </mesh>
            {Array.from({ length: 6 }).map((_, k) => (
              <mesh key={k} position={[Math.cos((k / 6) * Math.PI * 2) * 0.12, 0.15, Math.sin((k / 6) * Math.PI * 2) * 0.12]} rotation={[0.5 * Math.cos((k / 6) * Math.PI * 2), 0, -0.5 * Math.sin((k / 6) * Math.PI * 2)]}>
                <coneGeometry args={[0.09, 0.3, 6]} />
                <meshStandardMaterial color="#fbcfe8" emissive="#f9a8d4" emissiveIntensity={0.2} />
              </mesh>
            ))}
          </group>
        ))}
      </group>
      {/* stone lanterns */}
      {[
        [-7, 4],
        [7, 4],
        [-7, -6],
        [7, -6],
      ].map(([x, z]) => (
        <group key={`${x}${z}`} position={[x, 0, z]}>
          <mesh position={[0, 0.5, 0]} castShadow>
            <cylinderGeometry args={[0.15, 0.25, 1, 8]} />
            <meshStandardMaterial color="#a8a29e" roughness={1} />
          </mesh>
          <mesh position={[0, 1.15, 0]}>
            <boxGeometry args={[0.55, 0.4, 0.55]} />
            <meshStandardMaterial color="#d6d3d1" emissive="#fde68a" emissiveIntensity={0.6} />
          </mesh>
          <mesh position={[0, 1.5, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[0.55, 0.35, 4]} />
            <meshStandardMaterial color="#78716c" roughness={1} />
          </mesh>
        </group>
      ))}
      {/* cushions around the plaza */}
      {Array.from({ length: 6 }).map((_, i) => {
        const a = (i / 6) * Math.PI * 2 + 0.3;
        return (
          <mesh key={i} position={[Math.cos(a) * 5.2, 0.12, Math.sin(a) * 5.2]} castShadow>
            <cylinderGeometry args={[0.45, 0.5, 0.22, 16]} />
            <meshStandardMaterial color={["#c4b5fd", "#a5b4fc", "#f9a8d4"][i % 3]} roughness={1} />
          </mesh>
        );
      })}
    </group>
  );
}
