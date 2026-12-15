"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { Color, Object3D, type InstancedMesh, type Mesh } from "three";
import { useStore } from "@/lib/store";
import { BUILDINGS, FOUNTAIN_RADIUS, WORLD_RADIUS, doorPoint, seeded, type BuildingDef } from "./layout";
import { NOTICE_BOARD, moveTarget } from "./Player";
import { Npcs } from "./Npcs";
import { Landmarks } from "./Landmarks";
import { MeditationGarden, Zoo } from "./Zoo";
import { ANIMALS, PEN_RADIUS, penViewPoint } from "@/lib/animals";
import { LANDMARKS, TOUR_ROAD_RADIUS, viewDir, viewPoint } from "@/lib/landmarks";
import type { Hall } from "@/lib/halls";

export function World({ hall }: { hall: Hall }) {
  return (
    <>
      <Ground ground={hall.theme.ground} plaza={hall.theme.plaza} />
      <Paths />
      <TourRoad />
      <Fountain />
      {BUILDINGS.map((b) => (
        <Building key={b.id} b={b} />
      ))}
      <NoticeBoard />
      <Lamps />
      <Trees leaves={hall.theme.leaves} zoo={hall.kind === "zoo"} pond={hall.kind === "meditation"} />
      <Npcs hall={hall} />
      <Landmarks />
      {hall.kind === "zoo" && <Zoo />}
      {hall.kind === "meditation" && <MeditationGarden />}
    </>
  );
}

function Ground({ ground, plaza }: { ground: string; plaza: string }) {
  return (
    <>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
        onClick={(e) => {
          e.stopPropagation();
          if (useStore.getState().panel) return;
          moveTarget.current = [e.point.x, e.point.z];
        }}
      >
        <circleGeometry args={[WORLD_RADIUS + 45, 96]} />
        <meshStandardMaterial color={ground} roughness={1} />
      </mesh>
      {/* plaza */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow raycast={() => null}>
        <circleGeometry args={[8, 48]} />
        <meshStandardMaterial color={plaza} roughness={0.9} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]} raycast={() => null}>
        <ringGeometry args={[7.6, 8, 48]} />
        <meshStandardMaterial color="#a8a29e" />
      </mesh>
    </>
  );
}

/** Ring road linking the ten outer landmarks. */
function TourRoad() {
  return (
    <>
      {[TOUR_ROAD_RADIUS, 80, 100, 120].map((r) => (
        <mesh key={r} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.011, 0]} receiveShadow raycast={() => null}>
          <ringGeometry args={[r - 1.3, r + 1.3, 160]} />
          <meshStandardMaterial color="#e7d8b5" roughness={1} />
        </mesh>
      ))}
    </>
  );
}

function Paths() {
  const segments = useMemo(
    () =>
      BUILDINGS.map((b) => {
        const [x, z] = doorPoint(b);
        const len = Math.hypot(x, z);
        return { id: b.id, mid: [x / 2, z / 2] as const, len, angle: Math.atan2(x, z) };
      }),
    [],
  );
  return (
    <>
      {segments.map((s) => (
        <mesh
          key={s.id}
          position={[s.mid[0], 0.012, s.mid[1]]}
          rotation={[-Math.PI / 2, 0, s.angle]}
          receiveShadow
          raycast={() => null}
        >
          <planeGeometry args={[2.4, s.len]} />
          <meshStandardMaterial color="#f5f5f4" roughness={0.9} />
        </mesh>
      ))}
    </>
  );
}

function Fountain() {
  const water = useRef<Mesh>(null);
  const jet = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (water.current) water.current.position.y = 0.55 + Math.sin(t * 2) * 0.03;
    if (jet.current) jet.current.scale.y = 1 + Math.sin(t * 5) * 0.12;
  });
  return (
    <group>
      <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[FOUNTAIN_RADIUS, FOUNTAIN_RADIUS + 0.2, 0.7, 32]} />
        <meshStandardMaterial color="#cbd5e1" />
      </mesh>
      <mesh ref={water} position={[0, 0.55, 0]}>
        <cylinderGeometry args={[FOUNTAIN_RADIUS - 0.2, FOUNTAIN_RADIUS - 0.2, 0.3, 32]} />
        <meshStandardMaterial color="#38bdf8" transparent opacity={0.8} roughness={0.1} />
      </mesh>
      <mesh position={[0, 1.2, 0]} castShadow>
        <cylinderGeometry args={[0.25, 0.4, 1.4, 16]} />
        <meshStandardMaterial color="#e2e8f0" />
      </mesh>
      <mesh ref={jet} position={[0, 2.4, 0]}>
        <coneGeometry args={[0.5, 1.2, 16, 1, true]} />
        <meshStandardMaterial color="#7dd3fc" transparent opacity={0.55} />
      </mesh>
    </group>
  );
}

function Building({ b }: { b: BuildingDef }) {
  const [w, h, d] = b.size;
  const [dx, dz] = doorPoint(b);
  const nearby = useStore((s) => s.nearby === b.id);
  const ring = useRef<Mesh>(null);
  const doorRot = Math.atan2(b.door[0], b.door[1]);
  useFrame(({ clock }) => {
    if (ring.current) {
      const s = 1 + Math.sin(clock.elapsedTime * 3) * 0.08;
      ring.current.scale.set(s, s, s);
    }
  });

  return (
    <group>
      <group position={[b.pos[0], 0, b.pos[1]]}>
        <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[w, h, d]} />
          <meshStandardMaterial color={b.color} roughness={0.8} />
        </mesh>
        {/* roof */}
        <mesh position={[0, h + 1.1, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[Math.max(w, d) * 0.78, 2.2, 4]} />
          <meshStandardMaterial color={b.roof} roughness={0.7} />
        </mesh>
        {/* front face: door + windows, rotated toward the plaza */}
        <group rotation={[0, doorRot, 0]}>
          <group position={[0, 0, (Math.abs(b.door[0]) > 0 ? w : d) / 2 + 0.01]}>
            <mesh position={[0, 1.2, 0]}>
              <planeGeometry args={[1.6, 2.4]} />
              <meshStandardMaterial color="#78350f" />
            </mesh>
            {[-1, 1].map((side) => (
              <mesh key={side} position={[side * 2.3, h * 0.62, 0]}>
                <planeGeometry args={[1.3, 1.1]} />
                <meshStandardMaterial color="#e0f2fe" emissive="#bae6fd" emissiveIntensity={0.25} />
              </mesh>
            ))}
          </group>
        </group>
      </group>
      <Html
        position={[dx - b.door[0] * 1.0, Math.min(h - 0.4, 4.2), dz - b.door[1] * 1.0]}
        center
        distanceFactor={22}
        zIndexRange={[5, 0]}
        style={{ pointerEvents: "none" }}
      >
        <div className="whitespace-nowrap rounded-2xl border-2 border-white bg-white/90 px-4 py-1.5 text-lg font-bold text-slate-800 shadow-lg">
          {b.emoji} {b.label}
        </div>
      </Html>
      {/* glowing ring in front of the door */}
      <mesh ref={ring} position={[dx, 0.03, dz]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
        <ringGeometry args={[1.0, 1.3, 32]} />
        <meshBasicMaterial color={nearby ? "#facc15" : "#ffffff"} transparent opacity={nearby ? 0.95 : 0.6} />
      </mesh>
    </group>
  );
}

function NoticeBoard() {
  return (
    <group position={[NOTICE_BOARD[0], 0, NOTICE_BOARD[1]]} rotation={[0, -0.4, 0]}>
      {[-0.9, 0.9].map((x) => (
        <mesh key={x} position={[x, 0.8, 0]} castShadow>
          <cylinderGeometry args={[0.07, 0.07, 1.6, 8]} />
          <meshStandardMaterial color="#78350f" />
        </mesh>
      ))}
      <mesh position={[0, 1.6, 0]} castShadow>
        <boxGeometry args={[2.2, 1.2, 0.12]} />
        <meshStandardMaterial color="#a16207" />
      </mesh>
      <mesh position={[0, 1.6, 0.07]}>
        <planeGeometry args={[2.0, 1.0]} />
        <meshStandardMaterial color="#fef9c3" />
      </mesh>
      <Html position={[0, 1.6, 0.1]} transform distanceFactor={4} zIndexRange={[3, 0]} style={{ pointerEvents: "none" }}>
        <div className="w-[180px] text-center text-[15px] font-bold leading-tight text-amber-900">
          📋 안내판
          <br />
          <span className="text-[11px] font-medium">가까이 와서 E 키</span>
        </div>
      </Html>
    </group>
  );
}

function Trees({ leaves: leafTone, zoo, pond }: { leaves: [number, number]; zoo: boolean; pond: boolean }) {
  const trunks = useRef<InstancedMesh>(null);
  const leaves = useRef<InstancedMesh>(null);
  const items = useMemo(() => {
    const rnd = seeded(42);
    const out: { x: number; z: number; s: number }[] = [];
    let guard = 0;
    while (out.length < 420 && guard++ < 12000) {
      const a = rnd() * Math.PI * 2;
      const r = 15 + rnd() * (WORLD_RADIUS + 8 - 15);
      if ([TOUR_ROAD_RADIUS, 80, 100, 120].some((rr) => Math.abs(r - rr) < 3)) continue;
      const x = Math.cos(a) * r,
        z = Math.sin(a) * r;
      const clear = BUILDINGS.every((b) => {
        const [dx, dz] = doorPoint(b);
        const insideBox = Math.abs(x - b.pos[0]) < b.size[0] / 2 + 2.5 && Math.abs(z - b.pos[1]) < b.size[2] / 2 + 2.5;
        const nearPath = distToSegment(x, z, 0, 0, dx, dz) < 2.6;
        return !insideBox && !nearPath;
      }) && LANDMARKS.every((l) => {
        const [vx, vz] = viewPoint(l);
        const [fx, fz] = viewDir(l);
        // keep the camera's line of sight (behind the viewpoint) clear too
        const sight = distToSegment(x, z, vx, vz, vx + fx * 30, vz + fz * 30) > 3.5;
        return Math.hypot(x - l.pos[0], z - l.pos[1]) > 9 && Math.hypot(x - vx, z - vz) > 4 && sight;
      });
      const blocksSpawnView = z > 8 && z < 34 && Math.abs(x) < 12;
      const inPen =
        zoo &&
        ANIMALS.some((a) => {
          const [vx, vz] = penViewPoint(a);
          return Math.hypot(x - a.pen[0], z - a.pen[1]) < PEN_RADIUS + 2.5 || Math.hypot(x - vx, z - vz) < 3;
        });
      const inPond = pond && Math.hypot(x, z - 26) < 7;
      if (inPen || inPond) continue;
      if (clear && !blocksSpawnView) out.push({ x, z, s: 0.7 + rnd() * 0.6 });
    }
    return out;
  }, []);

  useEffect(() => {
    {
      const o = new Object3D();
      const rnd = seeded(7);
      items.forEach((t, i) => {
        o.position.set(t.x, 0.6 * t.s, t.z);
        o.scale.setScalar(t.s);
        o.updateMatrix();
        trunks.current?.setMatrixAt(i, o.matrix);
        o.position.set(t.x, 2.1 * t.s, t.z);
        o.updateMatrix();
        leaves.current?.setMatrixAt(i, o.matrix);
        leaves.current?.setColorAt(i, new Color().setHSL(leafTone[0] + rnd() * 0.08, leafTone[1], 0.32 + rnd() * 0.1));
      });
      if (trunks.current) trunks.current.instanceMatrix.needsUpdate = true;
      if (leaves.current) {
        leaves.current.instanceMatrix.needsUpdate = true;
        if (leaves.current.instanceColor) leaves.current.instanceColor.needsUpdate = true;
      }
    }
  }, [items]);

  return (
    <>
      <instancedMesh ref={trunks} args={[undefined, undefined, items.length]} castShadow raycast={() => null}>
        <cylinderGeometry args={[0.18, 0.25, 1.2, 6]} />
        <meshStandardMaterial color="#92400e" />
      </instancedMesh>
      <instancedMesh ref={leaves} args={[undefined, undefined, items.length]} castShadow raycast={() => null}>
        <coneGeometry args={[1.1, 2.6, 7]} />
        <meshStandardMaterial color="#ffffff" />
      </instancedMesh>
    </>
  );
}

function distToSegment(px: number, pz: number, ax: number, az: number, bx: number, bz: number) {
  const vx = bx - ax,
    vz = bz - az;
  const t = Math.max(0, Math.min(1, ((px - ax) * vx + (pz - az) * vz) / (vx * vx + vz * vz)));
  return Math.hypot(px - (ax + t * vx), pz - (az + t * vz));
}

function Lamps() {
  const spots = useMemo(() => {
    const out: [number, number][] = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      out.push([Math.cos(a) * 8.8, Math.sin(a) * 8.8]);
    }
    return out;
  }, []);
  return (
    <>
      {spots.map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 1.4, 0]} castShadow>
            <cylinderGeometry args={[0.07, 0.1, 2.8, 8]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
          <mesh position={[0, 2.9, 0]}>
            <sphereGeometry args={[0.25, 12, 12]} />
            <meshStandardMaterial color="#fef08a" emissive="#fde047" emissiveIntensity={0.8} />
          </mesh>
        </group>
      ))}
    </>
  );
}
