"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  CircleGeometry,
  ConeGeometry,
  CylinderGeometry,
  IcosahedronGeometry,
  MeshStandardMaterial,
  SphereGeometry,
  type Group,
} from "three";
import { useDino } from "@/lib/dinoPlay";
import {
  DINOBOOK_ENTRY,
  DINOSAURS,
  DINO_CAMP_POS,
  DINO_CENTER,
  DINO_CLEARINGS,
  DINO_LANES,
  FOSSIL_ENTRY,
  LAGOON_POS,
  LAGOON_RADIUS,
  VOLCANO_POS,
  VOLCANO_RADIUS,
  type DinoId,
  type Dinosaur,
} from "@/lib/dinosaurs";
import { TRACK_SPOTS } from "@/lib/dinoNest";
import { useGraphics } from "@/lib/graphics";
import { useStore } from "@/lib/store";
import { movingSolids } from "@/lib/traffic";
import { clearOfTransit, coastR, distToSegment, zoneOf } from "@/lib/world/map";
import { BoneGate, DinoFlowers, Footprints, Geysers, Hatchery, PachyDuel } from "./DinoExtras";
import { Dino } from "./Dino";
import { Hubs, Land, Lanes, NearLabel } from "./Islands";
import { Kit } from "./kit";
import { clearOfLamps, lampsOf } from "./lampPlan";
import { seeded } from "./layout";
import { weathered } from "./materials";
import { SpotRing, furnitureMat } from "./Plaza";
import { Trees, type Tree } from "./Trees";
import { glowMat } from "./vehicleModels";

const BASALT = "#3a3836";
const BASALT_DARK = "#262423";
const LAVA = "#f97316";
const LAVA_CORE = "#fde047";
const SANDSTONE = "#c29b6b";
const BONE = "#efe8d4";
const WOOD = "#8a5d36";
const CANVAS = "#e8dec8";
const FERN = "#3f6f32";

const lagoonWaterMat = weathered(
  { color: "#2d8a86", roughness: 0.18, metalness: 0.12, transparent: true, opacity: 0.88 },
  { scale: 4.5, strength: 0.14, tint: "#1b5e5a" },
);
const steamGeo = new SphereGeometry(1, 10, 8);
const steamMat = new MeshStandardMaterial({
  color: "#e7e5e4",
  roughness: 1,
  transparent: true,
  opacity: 0.42,
  depthWrite: false,
});

function Volcano() {
  const { solid, lava } = useMemo(() => {
    const k = new Kit().frame(VOLCANO_POS);
    const g = new Kit().frame(VOLCANO_POS);
    // Layered basalt volcanic cone + broken caldera rim
    k.pole(5.6, VOLCANO_RADIUS, 6.2, BASALT, 0, 0, 0, 18);
    k.pole(4.1, 6.4, 4.4, BASALT_DARK, 0, 5.6, 0, 16);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const r = 4.1 + (i % 3) * 0.35;
      const h = 1.2 + (i % 4) * 0.45;
      k.add(
        new IcosahedronGeometry(1.15, 0).scale(1.1, h, 0.95),
        i % 2 ? BASALT : BASALT_DARK,
        Math.cos(a) * r,
        9.8,
        Math.sin(a) * r,
      );
      // Radial basalt ridges down the slopes
      const rr = VOLCANO_RADIUS * 0.72;
      k.add(
        new IcosahedronGeometry(2.2, 1).scale(1.2, 0.85, 1.5),
        i % 2 ? "#4a4642" : BASALT,
        Math.cos(a) * rr,
        1.4 + (i % 3) * 0.6,
        Math.sin(a) * rr,
      );
    }
    // Glowing lava crater & side magma fissure
    g.pole(3.3, 3.3, 0.25, LAVA, 0, 9.45, 0, 16);
    g.pole(1.7, 1.7, 0.3, LAVA_CORE, 0.3, 9.5, -0.2, 12);
    g.box(0.55, 2.8, 0.55, LAVA, -4.6, 6.8, 2.1, 0.42);
    return { solid: k.bake(), lava: g.bake() };
  }, []);

  const plumes = useRef<Group>(null);
  useFrame(({ clock }) => {
    plumes.current?.children.forEach((p, i) => {
      const u = (clock.elapsedTime * 0.18 + i / 8) % 1;
      p.position.set(Math.sin(i * 1.9 + u * 3) * (0.8 + u * 2.4), 10.2 + u * 11, Math.cos(i * 2.3) * (0.8 + u * 1.8));
      p.scale.setScalar(u > 0.85 ? (1 - u) * 14 : 1.1 + u * 2.6);
    });
  });

  return (
    <group>
      <mesh geometry={solid} material={furnitureMat} castShadow receiveShadow raycast={() => null} />
      <mesh geometry={lava} material={glowMat} raycast={() => null} />
      <group ref={plumes} position={[VOLCANO_POS[0], 0, VOLCANO_POS[1]]}>
        {Array.from({ length: 8 }, (_, i) => (
          <mesh key={i} geometry={steamGeo} material={steamMat} raycast={() => null} />
        ))}
      </group>
      <NearLabel at={VOLCANO_POS} y={12.4} within={56}>
        🌋 백악기 화산 분화구
      </NearLabel>
    </group>
  );
}

function PrehistoricLagoon() {
  const bankGeo = useMemo(() => {
    const k = new Kit().frame(LAGOON_POS);
    const rnd = seeded(909);
    // Muddy sand shelf + riverside boulders + prehistoric cycad/fern clumps
    k.add(new CircleGeometry(LAGOON_RADIUS + 1.8, 36).rotateX(-Math.PI / 2), "#b8a37e", 0, 0.015, 0);
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2 + rnd() * 0.2;
      const r = LAGOON_RADIUS + 0.4 + rnd() * 1.6;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      if (i % 3 === 0) {
        k.add(new IcosahedronGeometry(0.75 + rnd() * 0.65, 1).scale(1.3, 0.68, 1.1), "#6d6a61", x, 0.28, z);
      } else {
        // Prehistoric fern rosette
        for (let f = 0; f < 6; f++) {
          const fa = (f / 6) * Math.PI * 2 + rnd() * 0.3;
          const frond = new ConeGeometry(0.24, 1.35, 5)
            .scale(0.42, 1, 1)
            .rotateZ(0.82)
            .rotateY(fa);
          k.add(frond, f % 2 ? FERN : "#4d823b", x + Math.cos(fa) * 0.42, 0.42, z + Math.sin(fa) * 0.42);
        }
      }
    }
    return k.bake();
  }, []);
  const waterGeo = useMemo(() => new CircleGeometry(LAGOON_RADIUS, 40).rotateX(-Math.PI / 2), []);

  return (
    <group>
      <mesh geometry={bankGeo} material={furnitureMat} castShadow receiveShadow raycast={() => null} />
      <mesh
        geometry={waterGeo}
        material={lagoonWaterMat}
        position={[LAGOON_POS[0], 0.035, LAGOON_POS[1]]}
        receiveShadow
        raycast={() => null}
      />
    </group>
  );
}

function BaseCamp({ lampsOn }: { lampsOn: boolean }) {
  const nearFossil = useStore((s) => s.nearby === "fossil");
  const nearBook = useStore((s) => s.nearby === "dinobook");
  const { solid, glow } = useMemo(() => {
    const k = new Kit().frame(DINO_CAMP_POS, 0.35);
    const g = new Kit().frame(DINO_CAMP_POS, 0.35);
    // Wooden field tent deck & canvas awning
    k.box(4.8, 0.18, 3.8, WOOD, 0, 0.09, 0);
    for (const ex of [-2.1, 2.1]) {
      for (const ez of [-1.6, 1.6]) {
        k.pole(0.08, 0.09, 2.6, WOOD, ex, 0.18, ez, 8);
      }
    }
    k.gable(5.2, 1.05, 4.2, CANVAS, 0, 2.75, 0);
    k.box(5.26, 0.12, 4.26, "#b45309", 0, 2.72, 0);
    // Specimen research table + dinosaur skull fossil & ammonite on display
    k.box(2.4, 0.78, 1.1, "#6e4726", 0, 0.56, -0.35);
    k.box(0.75, 0.42, 0.48, BONE, -0.55, 1.14, -0.32);
    k.box(0.45, 0.22, 0.38, BONE, -0.1, 1.06, -0.32);
    k.add(new CylinderGeometry(0.24, 0.24, 0.12, 14).rotateX(Math.PI / 2), SANDSTONE, 0.65, 1.08, -0.35);
    // Camp lantern
    k.pole(0.12, 0.14, 0.32, "#292524", 1.0, 0.96, 0.1, 8);
    g.pole(0.09, 0.09, 0.2, "#fef08a", 1.0, 1.02, 0.1, 8);

    // Sandstone fossil excavation quarry beside the tent
    k.frame(FOSSIL_ENTRY, 0.2);
    k.box(3.1, 0.28, 2.5, SANDSTONE, 0, 0.14, -1.55);
    k.box(2.6, 0.14, 2.0, "#a88254", 0, 0.28, -1.55);
    // Partially exposed fossilized vertebrae & ribs in the sandstone bed
    for (let i = -2; i <= 2; i++) {
      k.box(0.16, 0.1, 0.22, BONE, i * 0.38, 0.37, -1.55);
      k.add(new CylinderGeometry(0.045, 0.035, 0.85, 7).rotateX(Math.PI / 2), BONE, i * 0.38, 0.36, -1.55);
    }
    return { solid: k.bake(), glow: g.bake() };
  }, []);

  return (
    <group>
      <mesh geometry={solid} material={furnitureMat} castShadow receiveShadow raycast={() => null} />
      {lampsOn && <mesh geometry={glow} material={glowMat} raycast={() => null} />}
      <NearLabel at={DINO_CAMP_POS} y={4.4} within={46}>
        ⛺ 공룡 탐사 본부
      </NearLabel>
      <NearLabel at={[FOSSIL_ENTRY[0], FOSSIL_ENTRY[1] - 1.4]} y={1.8} within={26}>
        🦴 화석 발굴터
      </NearLabel>
      <SpotRing at={FOSSIL_ENTRY} near={nearFossil} />
      <SpotRing at={DINOBOOK_ENTRY} near={nearBook} />
    </group>
  );
}

function DinoDeck({ d }: { d: Dinosaur }) {
  const near = useStore((s) => s.nearby === `dino:${d.id}`);
  const met = useDino((s) => s.met.includes(d.id));
  const yaw = Math.atan2(d.home[0] - d.view[0], d.home[1] - d.view[1]);
  const deckGeo = useMemo(() => {
    const k = new Kit().frame(d.view, yaw);
    // Low wooden overlook rail & angled field plaque facing the dinosaur's territory
    k.pole(0.07, 0.08, 0.92, WOOD, -1.05, 0, 1.05, 7);
    k.pole(0.07, 0.08, 0.92, WOOD, 1.05, 0, 1.05, 7);
    k.box(2.3, 0.09, 0.09, WOOD, 0, 0.88, 1.05);
    k.box(0.68, 0.44, 0.07, "#3f3a34", 0, 0.96, 1.08, -0.45);
    return k.bake();
  }, [d.view, yaw]);

  return (
    <group>
      <mesh geometry={deckGeo} material={furnitureMat} castShadow raycast={() => null} />
      <SpotRing at={d.view} near={near} />
      <NearLabel at={d.view} y={2.25} within={34}>
        <span>{d.emoji}</span> {d.name} · {d.en} {met && "📖"}
      </NearLabel>
    </group>
  );
}

const SPEED: Partial<Record<DinoId, number>> = { raptor: 2.6, gallimimus: 4.2, brachio: 0.85, ankylo: 1, therizino: 0.8, trex: 1.55, diplodocus: 0.8, dilophosaurus: 2, carnotaurus: 1.9, allosaurus: 1.6, styraco: 1.1 };
const GIRTH: Partial<Record<DinoId, number>> = { brachio: 2.4, raptor: 1.1, gallimimus: 1.1, diplodocus: 2.4, dilophosaurus: 1.3 };

/** Companions that keep their place beside the one that leads: sideways, behind, size. Calmer graphics draw only the first. */
const HERDS: Partial<Record<DinoId, [side: number, back: number, scale: number][]>> = {
  parasauro: [
    [2.6, 2.2, 0.42],
    [-3.6, 2.6, 0.86],
  ],
  gallimimus: [
    [2.4, 2.2, 0.9],
    [-2.3, 2.8, 0.95],
    [0.4, 5, 0.6],
  ],
  triceratops: [[2.8, 1.8, 0.4]],
  raptor: [[-1.9, 1.8, 0.92]],
  styraco: [[2.9, 1.9, 0.45]],
};

type Walk = { x: number; z: number; yaw: number };

function Companion({ kind, id, lead, spot: [side, back, scale], speed, seed }: { kind: DinoId; id: string; lead: { current: Walk }; spot: [number, number, number]; speed: number; seed: number }) {
  const group = useRef<Group>(null);
  const movingRef = useRef(0);
  const st = useRef<Walk | null>(null);
  useEffect(() => () => void movingSolids.delete(id), [id]);
  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const { x, z, yaw } = lead.current;
    const tx = x + Math.cos(yaw) * side - Math.sin(yaw) * back;
    const tz = z - Math.sin(yaw) * side - Math.cos(yaw) * back;
    const s = (st.current ??= { x: tx, z: tz, yaw });
    const d = Math.hypot(tx - s.x, tz - s.z);
    // set off only when left behind, then hurry a little to catch up
    const go = d > (movingRef.current > 0.3 ? 0.35 : 1.1);
    if (go) {
      const diff = Math.atan2(tx - s.x, tz - s.z) - s.yaw;
      s.yaw += Math.atan2(Math.sin(diff), Math.cos(diff)) * Math.min(1, dt * 3.5);
      const v = Math.min(speed * 1.35, d * 1.6) * Math.max(0.3, Math.cos(diff));
      s.x += Math.sin(s.yaw) * v * dt;
      s.z += Math.cos(s.yaw) * v * dt;
    }
    movingRef.current += ((go ? 1 : 0) - movingRef.current) * Math.min(1, dt * 5);
    group.current?.position.set(s.x, 0, s.z);
    if (group.current) group.current.rotation.y = s.yaw;
    movingSolids.set(id, [[s.x, s.z, (GIRTH[kind] ?? 1.85) * scale]]);
  });
  return (
    <group ref={group} scale={scale}>
      <Dino kind={kind} movingRef={movingRef} seed={seed} young={scale < 0.5} />
    </group>
  );
}

function RoamingLandDino({ d, index }: { d: Dinosaur; index: number }) {
  const group = useRef<Group>(null);
  const movingRef = useRef(0);
  const st = useRef({
    x: d.home[0],
    z: d.home[1],
    tx: d.home[0] + Math.cos(index) * d.roam * 0.6,
    tz: d.home[1] + Math.sin(index) * d.roam * 0.6,
    yaw: index * 1.1,
    wait: (index % 3) * 0.9,
    rnd: 1337 + index * 9173,
  });

  const speed = SPEED[d.id] ?? 1.25;
  const bodyRadius = GIRTH[d.id] ?? 1.85;
  const calm = useGraphics((s) => s.quality) === "low";
  const herd = (HERDS[d.id] ?? []).slice(0, calm ? 1 : undefined);

  useEffect(() => {
    const key = `dino-${d.id}`;
    return () => void movingSolids.delete(key);
  }, [d.id]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const s = st.current;
    if (s.wait > 0) {
      s.wait -= dt;
      movingRef.current += (0 - movingRef.current) * Math.min(1, dt * 6);
    } else {
      const dx = s.tx - s.x;
      const dz = s.tz - s.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.25) {
        s.rnd = (s.rnd * 16807) % 2147483647;
        const a = ((s.rnd % 10000) / 10000) * Math.PI * 2;
        s.rnd = (s.rnd * 16807) % 2147483647;
        const r = (0.25 + ((s.rnd % 10000) / 10000) * 0.75) * d.roam;
        s.tx = d.home[0] + Math.cos(a) * r;
        s.tz = d.home[1] + Math.sin(a) * r;
        s.wait = 1.8 + ((s.rnd % 1000) / 1000) * 3.2;
      } else {
        const want = Math.atan2(dx, dz);
        const diff = Math.atan2(Math.sin(want - s.yaw), Math.cos(want - s.yaw));
        s.yaw += diff * Math.min(1, dt * (speed > 2 ? 4.5 : 2.2));
        const forward = Math.max(0.25, Math.cos(diff));
        s.x += Math.sin(s.yaw) * speed * forward * dt;
        s.z += Math.cos(s.yaw) * speed * forward * dt;
        movingRef.current += (forward - movingRef.current) * Math.min(1, dt * 5);
      }
    }
    if (group.current) {
      group.current.position.set(s.x, 0, s.z);
      group.current.rotation.y = s.yaw;
    }
    movingSolids.set(`dino-${d.id}`, [[s.x, s.z, bodyRadius]]);
  });

  return (
    <group>
      <group ref={group} position={[d.home[0], 0, d.home[1]]}>
        <Dino kind={d.id} movingRef={movingRef} seed={index + 1} />
      </group>
      {herd.map((spot, i) => (
        <Companion key={i} kind={d.id} id={`dino-${d.id}-${i}`} lead={st} spot={spot} speed={speed} seed={index * 5 + i + 30} />
      ))}
      <DinoDeck d={d} />
    </group>
  );
}

function SoaringPteranodons({ d }: { d: Dinosaur }) {
  const flierA = useRef<Group>(null);
  const flierB = useRef<Group>(null);
  const cragGeo = useMemo(() => {
    const k = new Kit().frame(d.home);
    k.add(new IcosahedronGeometry(2.6, 1).scale(1.2, 1.5, 1.1), BASALT, 0, 1.6, 0);
    k.add(new IcosahedronGeometry(1.7, 1).scale(1.1, 1.2, 1.0), "#57534e", 1.8, 0.9, 0.8);
    return k.bake();
  }, [d.home]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const fly = (g: Group | null, phase: number, r: number, baseH: number) => {
      if (!g) return;
      const a = t * 0.32 + phase;
      const x = d.home[0] + Math.cos(a) * r;
      const z = d.home[1] + 10 + Math.sin(a) * (r * 0.78);
      const y = baseH + Math.sin(a * 2 + phase) * 1.4;
      const vx = -Math.sin(a) * r;
      const vz = Math.cos(a) * (r * 0.78);
      g.position.set(x, y, z);
      g.rotation.order = "YXZ";
      g.rotation.set(Math.sin(a * 2) * 0.08, Math.atan2(vx, vz), -0.22);
    };
    fly(flierA.current, 0, d.roam, 9.5);
    fly(flierB.current, Math.PI, d.roam * 1.22, 12.2);
  });

  return (
    <group>
      <mesh geometry={cragGeo} material={furnitureMat} castShadow receiveShadow raycast={() => null} />
      <group ref={flierA}>
        <Dino kind="pteranodon" seed={8} />
      </group>
      <group ref={flierB} scale={0.84}>
        <Dino kind="pteranodon" seed={15} />
      </group>
      <DinoDeck d={d} />
    </group>
  );
}

function PrehistoricScenery() {
  const zone = zoneOf("dino");
  const { trees, rocks } = useMemo(() => {
    const rnd = seeded(6600);
    const lamps = lampsOf("dino");
    const treeList: Tree[] = [];
    const k = new Kit();

    const clear = (x: number, z: number, pad = 2.6) => {
      if (!clearOfTransit(x, z, 3) || !clearOfLamps(lamps, x, z)) return false;
      if (Math.hypot(x - VOLCANO_POS[0], z - VOLCANO_POS[1]) < VOLCANO_RADIUS + 4) return false;
      if (Math.hypot(x - LAGOON_POS[0], z - LAGOON_POS[1]) < LAGOON_RADIUS + 3.2) return false;
      if (Math.hypot(x - DINO_CAMP_POS[0], z - DINO_CAMP_POS[1]) < 8.5) return false;
      if (DINO_CLEARINGS.some(([cx, cz, r]) => Math.hypot(x - cx, z - cz) < r + pad - 1)) return false;
      if (TRACK_SPOTS.some(({ at }) => Math.hypot(x - at[0], z - at[1]) < 4.6)) return false;
      if (DINO_LANES.some((line) => line.some((p, i) => i > 0 && distToSegment(x, z, line[i - 1], p) < 2.8))) return false;
      if (
        DINOSAURS.some(
          (d) =>
            Math.hypot(x - d.home[0], z - d.home[1]) < (d.id === "pteranodon" ? 4.5 : d.roam + pad) ||
            Math.hypot(x - d.view[0], z - d.view[1]) < 4.2 ||
            distToSegment(x, z, d.view, d.home) < 3.4,
        )
      ) {
        return false;
      }
      return true;
    };

    // Ancient conifers, palms and acacias around the island margins & valleys
    const kinds: Tree["kind"][] = ["palm", "pine", "acacia", "palm", "pine"];
    for (let guard = 0; treeList.length < 88 && guard < 7000; guard++) {
      const a = rnd() * Math.PI * 2;
      const maxR = coastR(zone, a) - 8.5;
      const r = 10 + Math.sqrt(rnd()) * (maxR - 10);
      const x = DINO_CENTER[0] + Math.cos(a) * r;
      const z = DINO_CENTER[1] + Math.sin(a) * r;
      if (!clear(x, z, 2.5)) continue;
      if (treeList.some((t) => Math.hypot(t.x - x, t.z - z) < 2.8)) continue;
      const kind = maxR - r < 8 ? "palm" : kinds[Math.floor(rnd() * kinds.length)];
      treeList.push({ x, z, s: 0.85 + rnd() * 0.7, kind, rot: rnd() * Math.PI * 2 });
    }

    // Giant prehistoric cycads, mossy boulders & fallen logs
    let props = 0;
    for (let guard = 0; props < 42 && guard < 4000; guard++) {
      const a = rnd() * Math.PI * 2;
      const r = 8 + Math.sqrt(rnd()) * (coastR(zone, a) - 16);
      const x = DINO_CENTER[0] + Math.cos(a) * r;
      const z = DINO_CENTER[1] + Math.sin(a) * r;
      if (!clear(x, z, 1.4)) continue;
      k.frame([x, z], rnd() * Math.PI * 2);
      if (props % 3 === 0) {
        const s = 0.8 + rnd() * 1.1;
        k.add(new IcosahedronGeometry(s, 1).scale(1.3, 0.75, 1.05), props % 2 ? "#6b665e" : "#524e48", 0, s * 0.42, 0);
      } else {
        // Prehistoric cycad trunk + crown of radiating fronds
        const h = 0.75 + rnd() * 0.65;
        k.pole(0.22, 0.3, h, "#6b4c32", 0, 0, 0, 8);
        for (let f = 0; f < 8; f++) {
          const fa = (f / 8) * Math.PI * 2;
          const frond = new ConeGeometry(0.22, 1.45, 5)
            .scale(0.38, 1, 1)
            .rotateZ(0.95)
            .rotateY(fa);
          k.add(frond, f % 2 ? FERN : "#4d7c38", Math.cos(fa) * 0.55, h + 0.18, Math.sin(fa) * 0.55);
        }
      }
      props++;
    }

    return { trees: treeList, rocks: k.bake() };
  }, [zone]);

  return (
    <>
      <Trees items={trees} />
      <mesh geometry={rocks} material={furnitureMat} castShadow receiveShadow raycast={() => null} />
    </>
  );
}

const PARASAURO = DINOSAURS.find((d) => d.id === "parasauro")!;

/** Prehistoric Dinosaur Island, mounted when the player approaches zone "dino". */
export function DinoIsland({ lampsOn }: { lampsOn: boolean }) {
  const zone = zoneOf("dino");
  return (
    <group>
      <Land zone={zone} />
      <Lanes lines={DINO_LANES} width={2.5} />
      <Hubs zone="dino" />
      <Volcano />
      <PrehistoricLagoon />
      <BaseCamp lampsOn={lampsOn} />
      <PrehistoricScenery />
      <BoneGate />
      <Geysers />
      <DinoFlowers at={PARASAURO.home} r={PARASAURO.roam + 3} />
      <Hatchery />
      <Footprints />
      {DINOSAURS.map((d, i) =>
        d.id === "pteranodon" ? (
          <SoaringPteranodons key={d.id} d={d} />
        ) : d.id === "pachy" ? (
          <group key={d.id}>
            <PachyDuel d={d} />
            <DinoDeck d={d} />
          </group>
        ) : (
          <RoamingLandDino key={d.id} d={d} index={i} />
        ),
      )}
    </group>
  );
}
