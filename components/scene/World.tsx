"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { Color, ConeGeometry, CylinderGeometry, IcosahedronGeometry, MeshStandardMaterial, Object3D, type BufferGeometry, type InstancedMesh, type Mesh } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { weather, weathered } from "./materials";
import { useGraphics } from "@/lib/graphics";
import { useStore } from "@/lib/store";
import { BUILDINGS, CAMPFIRE_POS, FOUNTAIN_RADIUS, GUESTBOOK_POS, STUDY_ZONE_POS, WORLD_RADIUS, doorPoint, seeded, type BuildingDef } from "./layout";
import { NOTICE_BOARD, moveTarget } from "./Player";
import { Npcs } from "./Npcs";
import { Landmarks } from "./Landmarks";
import { Treasures } from "./Treasures";
import { Monsters } from "./Monsters";
import { MeditationGarden, Zoo } from "./Zoo";
import { StudyZone } from "./StudyZone";
import { Campfire } from "./Campfire";
import { OxArena } from "./OxArena";
import { ANIMALS, PEN_RADIUS, penViewPoint } from "@/lib/animals";
import { LANDMARKS, TOUR_ROAD_RADIUS, viewDir, viewPoint } from "@/lib/landmarks";
import type { Hall } from "@/lib/halls";

export function World({ hall, lampsOn = false }: { hall: Hall; lampsOn?: boolean }) {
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
      <GuestbookBoard />
      <StudyZone lampsOn={lampsOn} />
      <Campfire lampsOn={lampsOn} />
      <OxArena />
      <Lamps lampsOn={lampsOn} />
      <Trees leaves={hall.theme.leaves} zoo={hall.kind === "zoo"} pond={hall.kind === "meditation"} />
      <Npcs hall={hall} />
      <Landmarks />
      <Treasures />
      <Monsters />
      {hall.kind === "zoo" && <Zoo />}
      {hall.kind === "meditation" && <MeditationGarden />}
    </>
  );
}

/** Pull a bright theme colour toward a natural one, so grass looks like grass but each hall keeps its tint. */
function natural(theme: string, real: string, k: number) {
  return new Color(theme).lerp(new Color(real), k);
}

function Ground({ ground, plaza }: { ground: string; plaza: string }) {
  // grass with darker and drier patches
  const groundMat = useMemo(() => weathered({ roughness: 1 }, { scale: 7, strength: 0.28, tint: "#6b5b2e" }), []);
  const plazaMat = useMemo(() => weathered({ roughness: 0.85 }, { scale: 0.6, strength: 0.2, tint: "#6b6257" }), []);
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
        <primitive object={groundMat} attach="material" color={natural(ground, "#5a7f36", 0.65)} />
      </mesh>
      {/* plaza */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow raycast={() => null}>
        <circleGeometry args={[8, 48]} />
        <primitive object={plazaMat} attach="material" color={natural(plaza, "#b8ad9c", 0.5)} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]} raycast={() => null}>
        <ringGeometry args={[7.6, 8, 48]} />
        <meshStandardMaterial color="#a8a29e" />
      </mesh>
    </>
  );
}

/** Ring road linking the ten outer landmarks. */
const plinthMat = weathered({ color: "#a8a29e", roughness: 0.95 }, { scale: 0.4, strength: 0.25, tint: "#57534e" });
const roadMat = weathered({ color: "#d9c9a3", roughness: 1 }, { scale: 1.2, strength: 0.25, tint: "#8a7350" });
const pathMat = weathered({ color: "#e7e5e4", roughness: 0.9 }, { scale: 0.7, strength: 0.18, tint: "#78716c" });

function TourRoad() {
  return (
    <>
      {[TOUR_ROAD_RADIUS, 80, 100, 120].map((r) => (
        <mesh key={r} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.011, 0]} receiveShadow raycast={() => null}>
          <ringGeometry args={[r - 1.3, r + 1.3, 160]} />
          <primitive object={roadMat} attach="material" />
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
          <primitive object={pathMat} attach="material" />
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
  const wallMat = useMemo(() => weathered({ color: b.color, roughness: 0.85 }, { scale: 1.1, strength: 0.14, tint: "#4b4038", grime: 1 }), [b.color]);
  const roofMat = useMemo(() => weathered({ color: b.roof, roughness: 0.75 }, { scale: 0.5, strength: 0.2, tint: "#3f2f25" }), [b.roof]);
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
          <primitive object={wallMat} attach="material" />
        </mesh>
        {/* roof */}
        <mesh position={[0, h + 1.1, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[Math.max(w, d) * 0.78, 2.2, 4]} />
          <primitive object={roofMat} attach="material" />
        </mesh>
        {/* stone plinth */}
        <mesh position={[0, 0.2, 0]} receiveShadow castShadow>
          <boxGeometry args={[w + 0.5, 0.4, d + 0.5]} />
          <primitive object={plinthMat} attach="material" />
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
  const near = useStore((s) => s.nearby === "plaza");
  return (
    <group>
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
            <span className="text-[11px] font-medium">원 안으로 걸어가세요</span>
          </div>
        </Html>
      </group>
      <mesh position={[NOTICE_BOARD[0], 0.03, NOTICE_BOARD[1] + 1.0]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
        <ringGeometry args={[0.75, 1.0, 32]} />
        <meshBasicMaterial color={near ? "#facc15" : "#fde68a"} transparent opacity={near ? 0.95 : 0.65} />
      </mesh>
    </group>
  );
}

function GuestbookBoard() {
  const near = useStore((s) => s.nearby === "guestbook");
  return (
    <group>
      <group position={[GUESTBOOK_POS[0], 0, GUESTBOOK_POS[1]]} rotation={[0, 0.4, 0]}>
        {[-0.9, 0.9].map((x) => (
          <mesh key={x} position={[x, 0.8, 0]} castShadow>
            <cylinderGeometry args={[0.07, 0.07, 1.6, 8]} />
            <meshStandardMaterial color="#1e3a5f" />
          </mesh>
        ))}
        <mesh position={[0, 1.6, 0]} castShadow>
          <boxGeometry args={[2.2, 1.2, 0.12]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        <mesh position={[0, 1.6, 0.07]}>
          <planeGeometry args={[2.0, 1.0]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
        <Html position={[0, 1.6, 0.1]} transform distanceFactor={4} zIndexRange={[3, 0]} style={{ pointerEvents: "none" }}>
          <div className="w-[180px] text-center text-[15px] font-bold leading-tight text-emerald-200">
            ✍️ 방명록 칠판
            <br />
            <span className="text-[11px] font-medium text-slate-200">원 안으로 걸어가세요</span>
          </div>
        </Html>
      </group>
      <mesh position={[GUESTBOOK_POS[0], 0.03, GUESTBOOK_POS[1] + 1.0]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
        <ringGeometry args={[0.75, 1.0, 32]} />
        <meshBasicMaterial color={near ? "#34d399" : "#a7f3d0"} transparent opacity={near ? 0.95 : 0.65} />
      </mesh>
    </group>
  );
}

function Trees({ leaves: leafTone, zoo, pond }: { leaves: [number, number]; zoo: boolean; pond: boolean }) {
  const items = useMemo(() => {
    const rnd = seeded(42);
    const out: { x: number; z: number; s: number; pine: boolean; rot: number }[] = [];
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
      const inStudyOrFire =
        Math.hypot(x - STUDY_ZONE_POS[0], z - STUDY_ZONE_POS[1]) < 6.5 ||
        Math.hypot(x - CAMPFIRE_POS[0], z - CAMPFIRE_POS[1]) < 5.5;
      if (inPen || inPond || inStudyOrFire) continue;
      if (clear && !blocksSpawnView) out.push({ x, z, s: 0.7 + rnd() * 0.6, pine: rnd() < 0.55, rot: rnd() * Math.PI * 2 });
    }
    return out;
  }, []);

  // Split the forest into map tiles so the camera (and the sun's shadow camera)
  // only draws the tiles it can actually see.
  const chunks = useMemo(() => {
    const map = new Map<string, typeof items>();
    for (const t of items) {
      const k = `${Math.floor(t.x / 36)},${Math.floor(t.z / 36)}`;
      if (!map.has(k)) map.set(k, []);
      map.get(k)!.push(t);
    }
    return [...map.values()];
  }, [items]);
  const shadows = useGraphics((s) => s.quality) === "high";
  return (
    <>
      {chunks.map((list, i) => (
        <TreeChunk key={i} items={list} seed={i} leafTone={leafTone} shadows={shadows} />
      ))}
    </>
  );
}

type TreeItem = { x: number; z: number; s: number; pine: boolean; rot: number };

function TreeChunk({ items, seed, leafTone, shadows }: { items: TreeItem[]; seed: number; leafTone: [number, number]; shadows: boolean }) {
  const trunks = useRef<InstancedMesh>(null);
  const pineLeaves = useRef<InstancedMesh>(null);
  const broadLeaves = useRef<InstancedMesh>(null);
  const pines = useMemo(() => items.filter((t) => t.pine), [items]);
  const broad = useMemo(() => items.filter((t) => !t.pine), [items]);

  useEffect(() => {
    const o = new Object3D();
    const rnd = seeded(7 + seed);
    const c = new Color();
    items.forEach((t, i) => {
      o.position.set(t.x, 0.6 * t.s * (t.pine ? 1 : 1.3), t.z);
      o.rotation.set(0, t.rot, 0);
      o.scale.set(t.s, t.s * (t.pine ? 1 : 1.3), t.s);
      o.updateMatrix();
      trunks.current?.setMatrixAt(i, o.matrix);
    });
    const place = (list: TreeItem[], mesh: InstancedMesh | null, light: number) => {
      if (!mesh) return;
      list.forEach((t, i) => {
        o.position.set(t.x, 0, t.z);
        o.rotation.set(0, t.rot, 0);
        o.scale.setScalar(t.s);
        o.updateMatrix();
        mesh.setMatrixAt(i, o.matrix);
        mesh.setColorAt(i, c.setHSL(leafTone[0] + rnd() * 0.07 - 0.02, leafTone[1] * (0.75 + rnd() * 0.3), light + rnd() * 0.08));
      });
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.computeBoundingSphere();
    };
    place(pines, pineLeaves.current, 0.2);
    place(broad, broadLeaves.current, 0.27);
    if (trunks.current) {
      trunks.current.instanceMatrix.needsUpdate = true;
      trunks.current.computeBoundingSphere();
    }
  }, [items, pines, broad, leafTone, seed]);

  return (
    <>
      <instancedMesh ref={trunks} args={[trunkGeo, barkMat, items.length]} castShadow={shadows} raycast={() => null} />
      {pines.length > 0 && <instancedMesh ref={pineLeaves} args={[pineGeo, leafMat, pines.length]} castShadow={shadows} receiveShadow raycast={() => null} />}
      {broad.length > 0 && <instancedMesh ref={broadLeaves} args={[broadGeo, leafMat, broad.length]} castShadow={shadows} receiveShadow raycast={() => null} />}
    </>
  );
}

// Tree shapes: a layered conifer and a round broadleaf crown, each one merged mesh.
const trunkGeo = new CylinderGeometry(0.14, 0.26, 1.2, 5, 1, true);
const pineGeo = (() => {
  const layers: BufferGeometry[] = [
    [1.25, 1.5, 1.55],
    [0.98, 1.35, 2.35],
    [0.7, 1.2, 3.1],
    [0.42, 1.0, 3.75],
  ].map(([r, h, y]) => new ConeGeometry(r, h, 7, 1, true).translate(0, y, 0));
  return mergeGeometries(layers)!;
})();
const broadGeo = (() => {
  const blobs: BufferGeometry[] = [
    [0, 2.5, 0, 1.15],
    [0.65, 2.15, 0.25, 0.85],
    [-0.6, 2.2, -0.2, 0.9],
    [0.1, 2.0, -0.7, 0.8],
    [-0.2, 3.05, 0.2, 0.75],
  ].map(([x, y, z, r]) => new IcosahedronGeometry(r, 0).translate(x, y, z));
  return mergeGeometries(blobs)!;
})();
const barkMat = weathered({ color: "#5b3a24", roughness: 1 }, { scale: 0.15, strength: 0.35, tint: "#2b1d14" });
const leafMat = weather(new MeshStandardMaterial({ color: "#ffffff", roughness: 0.9, flatShading: true }), {
  scale: 0.35,
  strength: 0.25,
  tint: "#1f3a1a",
});

function distToSegment(px: number, pz: number, ax: number, az: number, bx: number, bz: number) {
  const vx = bx - ax,
    vz = bz - az;
  const t = Math.max(0, Math.min(1, ((px - ax) * vx + (pz - az) * vz) / (vx * vx + vz * vz)));
  return Math.hypot(px - (ax + t * vx), pz - (az + t * vz));
}

function Lamps({ lampsOn = false }: { lampsOn?: boolean }) {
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
            <meshStandardMaterial color="#fef08a" emissive="#fde047" emissiveIntensity={lampsOn ? 2.4 : 0.8} />
          </mesh>
          {lampsOn && i % 2 === 0 && <pointLight position={[0, 2.8, 0]} color="#fde68a" intensity={4.5} distance={14} decay={2} />}
        </group>
      ))}
    </>
  );
}
