"use client";

import { useEffect, useMemo, useRef } from "react";
import { Html } from "@react-three/drei";
import { Color, ConeGeometry, CylinderGeometry, IcosahedronGeometry, MeshStandardMaterial, Object3D, type BufferGeometry, type InstancedMesh } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { weather, weathered } from "./materials";
import { BuildingModel, buildingLabelY, useWindowLights } from "./Architecture";
import { Fountain, Lamps, Meadow, PlaceLabel, PlazaFloor, PlazaGarden, SpotRing, Walks, boardGeometry, furnitureMat } from "./Plaza";
import { useGraphics } from "@/lib/graphics";
import { useStore } from "@/lib/store";
import { BUILDINGS, CAMPFIRE_POS, FISHING_ENTRY, FISHING_POS, FISHING_RADIUS, GUESTBOOK_POS, STUDY_ZONE_POS, WORLD_RADIUS, doorPoint, seeded, type BuildingDef } from "./layout";
import { NOTICE_BOARD, moveTarget } from "./Player";
import { Npcs } from "./Npcs";
import { Landmarks } from "./Landmarks";
import { Treasures } from "./Treasures";
import { Monsters } from "./Monsters";
import { RandomScenes } from "./RandomScenes";
import { MeditationGarden, Zoo } from "./Zoo";
import { StudyZone } from "./StudyZone";
import { Campfire } from "./Campfire";
import { OxArena } from "./OxArena";
import { FishingPond } from "./FishingPond";
import { ANIMALS, PEN_RADIUS, penViewPoint } from "@/lib/animals";
import { LANDMARKS, TOUR_ROAD_RADIUS, viewDir, viewPoint } from "@/lib/landmarks";
import type { Hall } from "@/lib/halls";

export function World({ hall, lampsOn = false }: { hall: Hall; lampsOn?: boolean }) {
  useWindowLights(lampsOn);
  const free = useMemo(() => openLawn(hall), [hall]);
  return (
    <>
      <Ground ground={hall.theme.ground} />
      <PlazaFloor accent={hall.accent} />
      <PlazaGarden accent={hall.accent} />
      <Meadow accent={hall.accent} free={free} />
      <Walks />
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
      <FishingPond lampsOn={lampsOn} />
      <Lamps lampsOn={lampsOn} />
      <Trees leaves={hall.theme.leaves} zoo={hall.kind === "zoo"} pond={hall.kind === "meditation"} />
      <Npcs hall={hall} />
      <Landmarks />
      <Treasures />
      <Monsters />
      <RandomScenes />
      {hall.kind === "zoo" && <Zoo />}
      {hall.kind === "meditation" && <MeditationGarden />}
    </>
  );
}

/** Pull a bright theme colour toward a natural one, so grass looks like grass but each hall keeps its tint. */
function natural(theme: string, real: string, k: number) {
  return new Color(theme).lerp(new Color(real), k);
}

function Ground({ ground }: { ground: string }) {
  // grass with darker and drier patches
  const groundMat = useMemo(() => weathered({ roughness: 1 }, { scale: 7, strength: 0.16, tint: "#7a7a3a" }), []);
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
        <primitive object={groundMat} attach="material" color={natural(ground, "#789a45", 0.78)} />
      </mesh>
    </>
  );
}

/** Ring road linking the ten outer landmarks. */
const roadMat = weathered({ color: "#d9c9a3", roughness: 1 }, { scale: 1.2, strength: 0.25, tint: "#8a7350" });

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

function Building({ b }: { b: BuildingDef }) {
  const [dx, dz] = doorPoint(b);
  const nearby = useStore((s) => s.nearby === b.id);
  return (
    <group>
      <BuildingModel b={b} />
      <PlaceLabel position={[b.pos[0] + b.door[0] * 1.5, buildingLabelY(b), b.pos[1] + b.door[1] * 1.5]} scale={22}>
        <span>{b.emoji}</span> {b.label}
      </PlaceLabel>
      <SpotRing at={[dx, dz]} near={nearby} />
    </group>
  );
}

const noticeGeo = boardGeometry("#34434b");
const guestbookGeo = boardGeometry("#24453c");

function NoticeBoard() {
  const near = useStore((s) => s.nearby === "plaza");
  return (
    <group>
      <group position={[NOTICE_BOARD[0], 0, NOTICE_BOARD[1]]} rotation={[0, -0.4, 0]}>
        <mesh geometry={noticeGeo} material={furnitureMat} castShadow />
        <Html position={[0, 1.6, 0.1]} transform distanceFactor={4} zIndexRange={[3, 0]} style={{ pointerEvents: "none" }}>
          <div className="w-[180px] text-center text-[24px] font-bold leading-tight text-[#f3efe2]">안내판</div>
        </Html>
      </group>
      <SpotRing at={[NOTICE_BOARD[0], NOTICE_BOARD[1] + 1.0]} r={0.95} near={near} />
    </group>
  );
}

function GuestbookBoard() {
  const near = useStore((s) => s.nearby === "guestbook");
  return (
    <group>
      <group position={[GUESTBOOK_POS[0], 0, GUESTBOOK_POS[1]]} rotation={[0, 0.4, 0]}>
        <mesh geometry={guestbookGeo} material={furnitureMat} castShadow />
        <Html position={[0, 1.6, 0.1]} transform distanceFactor={4} zIndexRange={[3, 0]} style={{ pointerEvents: "none" }}>
          <div className="w-[180px] text-center text-[24px] font-bold leading-tight text-[#f3efe2]">방명록</div>
        </Html>
      </group>
      <SpotRing at={[GUESTBOOK_POS[0], GUESTBOOK_POS[1] + 1.0]} r={0.95} near={near} />
    </group>
  );
}

/** Lawn that is free for shrubs and flowers: off the walks, buildings and activity corners. */
function openLawn(hall: Hall) {
  return (x: number, z: number) =>
    Math.hypot(x, z) > 11.6 &&
    Math.abs(Math.hypot(x, z) - TOUR_ROAD_RADIUS) > 2.2 &&
    !(Math.abs(x) < 4 && z > 0 && z < 26) &&
    BUILDINGS.every((b) => {
      const [dx, dz] = doorPoint(b);
      const inside = Math.abs(x - b.pos[0]) < b.size[0] / 2 + 1.4 && Math.abs(z - b.pos[1]) < b.size[2] / 2 + 1.4;
      return !inside && distToSegment(x, z, 0, 0, dx, dz) > 2.4 && Math.hypot(x - dx, z - dz) > 2.6;
    }) &&
    LANDMARKS.every((l) => {
      const [vx, vz] = viewPoint(l);
      return Math.hypot(x - l.pos[0], z - l.pos[1]) > 8 && Math.hypot(x - vx, z - vz) > 2.5;
    }) &&
    Math.hypot(x - STUDY_ZONE_POS[0], z - STUDY_ZONE_POS[1]) > 6 &&
    Math.hypot(x - CAMPFIRE_POS[0], z - CAMPFIRE_POS[1]) > 5 &&
    !nearPond(x, z, 1.5) &&
    !(hall.kind === "meditation" && Math.hypot(x, z - 26) < 7.5) &&
    !(hall.kind === "zoo" &&
      ANIMALS.some((a) => {
        const [vx, vz] = penViewPoint(a);
        return Math.hypot(x - a.pen[0], z - a.pen[1]) < PEN_RADIUS + 1.5 || Math.hypot(x - vx, z - vz) < 2.5;
      }));
}

/** On the pond, its deck, or where the camera stands behind someone fishing. */
function nearPond(x: number, z: number, gap: number) {
  const [px, pz] = FISHING_POS;
  return Math.hypot(x - px, z - pz) < FISHING_RADIUS + gap || distToSegment(x, z, px, pz, FISHING_ENTRY[0], FISHING_ENTRY[1] - 6) < 3 + gap;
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
      if (inPen || inPond || inStudyOrFire || nearPond(x, z, 3)) continue;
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
