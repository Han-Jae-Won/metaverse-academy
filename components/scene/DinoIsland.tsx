"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { BufferGeometry, CircleGeometry, CylinderGeometry, DoubleSide, Float32BufferAttribute, MeshStandardMaterial, type Group, type InstancedMesh } from "three";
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
import { isWebGPUActive, useGraphics } from "@/lib/graphics";
import { useStore } from "@/lib/store";
import { movingSolids } from "@/lib/traffic";
import { clearOfTransit, coastR, distToSegment, zoneOf } from "@/lib/world/map";
import { BoneGate, DinoFlowers, Footprints, Geysers, Hatchery, PachyDuel } from "./DinoExtras";
import { Dino } from "./Dino";
import { Grass } from "./Grass";
import { Hubs, Land, Lanes, NearLabel } from "./Islands";
import { Kit } from "./kit";
import { clearOfLamps, lampsOf } from "./lampPlan";
import { seeded } from "./layout";
import { ground, painted, windTime } from "./materials";
import { Undergrowth, boulder, natureMat, type Plant } from "./nature";
import { LampLight } from "./lights";
import { SpotRing, furnitureMat } from "./Plaza";
import { puffGeo, puffMat, putPuff } from "./puffs";
import { modelLater } from "./modelLater";
import { Ready } from "./warmUp";
import { Trees, type Tree } from "./Trees";
import { glowMat } from "./vehicleModels";
import { water } from "./water";

const SANDSTONE = "#c29b6b";
const BONE = "#efe8d4";
const WOOD = "#8a5d36";
const CANVAS = "#e8dec8";
const ROCK = "#6f6a60";
const none = () => null;

/** A broken cone of old lava: steep basalt above, ferns and grass creeping up its foot. */
const VOLCANO = "M 0 0 0 13.4 21 #57504a surf=rock rough=0.85 fine=2 seed=5 sharp=1.2 crop=0.56 foot=#4f5434; M 7.4 0 4.6 5.4 4.6 #4d4742 surf=rock rough=0.6 seed=9 foot=#4f5434; M -8.2 0 3.2 4.6 3.4 #4d4742 surf=rock rough=0.6 seed=3 foot=#4f5434";
const RIM_Y = 11.2;
const lavaMat = (() => {
  const m = new MeshStandardMaterial({ color: "#1c1412", roughness: 0.9, side: DoubleSide, emissive: "#ff5a14", emissiveIntensity: 1 });
  return m;
})();
if (!isWebGPUActive())
  lavaMat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { uWater: { value: painted("water") }, uFlow: windTime });
    shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vRun;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvRun = uv;");
    // a dark skin that keeps cracking open over the melt
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform sampler2D uWater; uniform float uFlow; varying vec2 vRun;")
      .replace(
        "#include <emissivemap_fragment>",
        `float crack = texture2D(uWater, vRun * 0.27 + vec2(0.0, uFlow * 0.010)).b;
        float heat = texture2D(uWater, vRun * 0.05 - vec2(uFlow * 0.006, 0.0)).r;
        float open = smoothstep(0.30, 0.85, crack + (heat - 0.5) * 1.1);
        totalEmissiveRadiance = mix(vec3(0.05, 0.006, 0.002), mix(vec3(0.9, 0.09, 0.01), vec3(1.7, 0.6, 0.10), open * open), open);`,
      );
  };
const smokeMat = puffMat("#8b8580", { glow: 0.05 });
const SMOKE = 26;

/** The mountain is the heaviest model on the island, so a worker builds it. */
function Volcano() {
  const [body, setBody] = useState<BufferGeometry | null>(null);
  useFrame(() => {
    if (!body) setBody(modelLater(VOLCANO, false));
  });
  return (
    body && (
      <Ready>
        <Mountain body={body} />
      </Ready>
    )
  );
}

function Mountain({ body }: { body: BufferGeometry }) {
  const lava = useMemo(() => {
    const k = new Kit().frame(VOLCANO_POS);
    // melt in the crater, and a stream that has found a way down the side
    k.add(new CircleGeometry(4.6, 28).rotateX(-Math.PI / 2), "#fff", 0, RIM_Y + 0.35, 0);
    const p = body.getAttribute("position");
    const top = (x: number, z: number) => {
      let [best, y] = [1e9, 0];
      for (let i = 0; i < p.count; i++) {
        const d = (p.getX(i) - x) ** 2 + (p.getZ(i) - z) ** 2;
        if (d < best) [best, y] = [d, p.getY(i)];
      }
      return y;
    };
    const run: [number, number, number][] = Array.from({ length: 15 }, (_, i) => {
      const u = i / 14;
      const a = 2.0 + Math.sin(u * 5) * 0.12;
      const r = 4 + u * 7;
      const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
      return [x, top(x, z) + 0.42, z];
    });
    const pos: number[] = [];
    const uv: number[] = [];
    for (let i = 0; i + 1 < run.length; i++) {
      const w = (n: number) => 0.8 - 0.68 * (n / 14) + Math.sin(n * 1.9) * 0.1;
      const [a, b] = [run[i], run[i + 1]];
      const q = (at: [number, number, number], n: number, e: number) => {
        pos.push(at[0] + e * w(n) * 0.9, at[1], at[2] + e * w(n) * 0.42);
        uv.push(e * w(n), n * 0.8);
      };
      for (const [at, n, e] of [[a, i, -1], [b, i + 1, 1], [b, i + 1, -1], [a, i, -1], [a, i, 1], [b, i + 1, 1]] as const) q(at, n, e);
    }
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
    g.computeVertexNormals();
    k.add(g, "#fff");
    return k.bake();
  }, [body]);

  const plenty = useGraphics((s) => s.quality) === "high";
  const smoke = useRef<InstancedMesh>(null);
  useFrame(() => {
    const m = smoke.current;
    if (!m) return;
    for (let i = 0; i < m.count; i++) {
      // rises, spreads and leans away with the wind
      const u = (windTime.value * 0.035 + i / m.count) % 1;
      const a = i * 2.4;
      putPuff(m, i, Math.cos(a) * (1.6 + u * 2.6) + u * u * 9, RIM_Y + 0.4 + u * 17, Math.sin(a) * (1.6 + u * 2.4), 1.7 + u * 5.2, Math.min(1, u * 9) * (1 - u) ** 1.3 * 0.75);
    }
    m.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      <mesh geometry={body} material={natureMat} position={[VOLCANO_POS[0], 0, VOLCANO_POS[1]]} castShadow receiveShadow raycast={none} />
      <mesh geometry={lava} material={lavaMat} raycast={none} />
      <LampLight position={[VOLCANO_POS[0], RIM_Y + 2.5, VOLCANO_POS[1]]} color="#ff7a2e" intensity={60} distance={20} />
      <instancedMesh ref={smoke} key={String(plenty)} args={[puffGeo, smokeMat, plenty ? SMOKE : SMOKE / 2]} position={[VOLCANO_POS[0], 0, VOLCANO_POS[1]]} frustumCulled={false} raycast={none} />
      <NearLabel at={VOLCANO_POS} y={14.4} within={56}>
        🌋 백악기 화산 분화구
      </NearLabel>
    </group>
  );
}

const lagoonMat = water({ shallow: "#5d7a4c", deep: "#2b4a3c", bed: "#8a7650", shelf: [0.6, 6], chop: 0.45, size: 0.6, pool: [LAGOON_POS[0], LAGOON_POS[1], LAGOON_RADIUS] });
const mudMat = ground("earth", { color: "#8d7350" });

function PrehistoricLagoon() {
  const { bank, plants } = useMemo(() => {
    const k = new Kit().frame(LAGOON_POS);
    const rnd = seeded(909);
    const plants: Plant[] = [];
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * Math.PI * 2 + rnd() * 0.12;
      const r = LAGOON_RADIUS - 0.35 + rnd() * 1.9;
      const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
      // stones gather in groups, with green between them
      if (Math.sin(a * 5 + 1) > 0.35) {
        const s = 0.28 + rnd() * rnd() * 1.1;
        k.add(boulder(s, i, s > 0.6 ? 2 : 1).scale(1.25, 0.72, 1), i % 3 ? ROCK : "#857d6e", x, s * 0.18, z, "rock");
      } else plants.push({ x: LAGOON_POS[0] + x, z: LAGOON_POS[1] + z, s: 0.7 + rnd() * 0.7, kind: rnd() < 0.6 ? "reed" : "fern" });
    }
    return { bank: k.bake(), plants };
  }, []);

  return (
    <group>
      <mesh geometry={bank} material={natureMat} castShadow receiveShadow raycast={none} />
      <mesh material={mudMat} position={[LAGOON_POS[0], 0.016, LAGOON_POS[1]]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow raycast={none}>
        <circleGeometry args={[LAGOON_RADIUS + 1.9, 48]} />
      </mesh>
      <mesh material={lagoonMat} position={[LAGOON_POS[0], 0.035, LAGOON_POS[1]]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow raycast={none}>
        <circleGeometry args={[LAGOON_RADIUS, 48]} />
      </mesh>
      <Undergrowth items={plants} />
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
    k.gable(5.2, 1.05, 4.2, CANVAS, 0, 2.75, 0, "plaster");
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
    k.add(new CylinderGeometry(1.75, 2.0, 0.3, 20).scale(1, 1, 0.78), SANDSTONE, 0, 0.13, -1.55, "rock");
    for (let i = 0; i < 13; i++) {
      const a = (i / 13) * Math.PI * 2;
      if (Math.sin(a) < 0.75) k.add(boulder(0.2 + (i % 4) * 0.09, i, 1), i % 2 ? SANDSTONE : "#a8825a", Math.cos(a) * 1.95, 0.12, -1.55 + Math.sin(a) * 1.5, "rock");
    }
    // Partially exposed fossilized vertebrae & ribs in the sandstone bed
    for (let i = -2; i <= 2; i++) {
      k.box(0.16, 0.1, 0.22, BONE, i * 0.38, 0.37, -1.55);
      k.add(new CylinderGeometry(0.045, 0.035, 0.85, 7).rotateX(Math.PI / 2), BONE, i * 0.38, 0.36, -1.55);
    }
    return { solid: k.bake(), glow: g.bake() };
  }, []);

  return (
    <group>
      <mesh geometry={solid} material={natureMat} castShadow receiveShadow raycast={() => null} />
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
    for (const [x, z, r, tall, seed] of [[0, 0, 2.3, 1.9, 3], [1.8, 0.9, 1.5, 1.5, 8], [-1.7, 0.6, 1.3, 1.1, 5], [0.5, -1.6, 1.4, 1.3, 12], [2.6, -0.6, 0.7, 1, 2], [-2.5, 1.7, 0.6, 0.9, 6]])
      k.add(boulder(r, seed, 3).scale(1.05, tall, 1), seed % 2 ? "#5d5852" : "#6b645a", x, r * tall * 0.42, z, "rock");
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
      <mesh geometry={cragGeo} material={natureMat} castShadow receiveShadow raycast={() => null} />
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
  const { trees, rocks, plants, open } = useMemo(() => {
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
    for (let guard = 0; treeList.length < 110 && guard < 7000; guard++) {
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

    // boulders in groups, big one first
    for (let guard = 0, n = 0; n < 17 && guard < 2000; guard++) {
      const a = rnd() * Math.PI * 2;
      const r = 8 + Math.sqrt(rnd()) * (coastR(zone, a) - 16);
      const x = DINO_CENTER[0] + Math.cos(a) * r;
      const z = DINO_CENTER[1] + Math.sin(a) * r;
      if (!clear(x, z, 2.4)) continue;
      k.frame([x, z], rnd() * 6.28);
      const s = 0.5 + rnd() * 0.7;
      k.add(boulder(s, n, 2).scale(1.3, 0.85, 1.05), n % 2 ? ROCK : "#7d7466", 0, s * 0.3, 0, "rock");
      for (let i = 0; i < 3; i++) k.add(boulder(s * 0.3, n * 4 + i, 1).scale(1.2, 0.8, 1), ROCK, Math.cos(i * 2 + n) * s * 1.5, s * 0.06, Math.sin(i * 2 + n) * s * 1.4, "rock");
      n++;
    }
    // the forest floor: ferns under the trees, cycads in the open, bushes between
    const plants: Plant[] = [];
    const want = 620;
    for (let guard = 0; plants.length < want && guard < 9000; guard++) {
      const a = rnd() * Math.PI * 2;
      const r = 6 + Math.sqrt(rnd()) * (coastR(zone, a) - 15);
      const x = DINO_CENTER[0] + Math.cos(a) * r;
      const z = DINO_CENTER[1] + Math.sin(a) * r;
      const patch = Math.sin(x * 0.21) * Math.cos(z * 0.19) + Math.sin(x * 0.07 + z * 0.11);
      if (patch < rnd() * 1.6 - 1 || !clear(x, z, 0.6)) continue;
      const q = rnd();
      plants.push({ x, z, s: 0.65 + rnd() * 0.75, kind: q < 0.13 ? "cycad" : q < 0.72 ? "fern" : "bush" });
    }
    // and round the foot of the volcano
    for (let i = 0; i < 70; i++) {
      const a = (i / 70) * Math.PI * 2 + rnd() * 0.2;
      const r = VOLCANO_RADIUS + 0.2 + rnd() * 2.6;
      plants.push({ x: VOLCANO_POS[0] + Math.cos(a) * r, z: VOLCANO_POS[1] + Math.sin(a) * r, s: 0.7 + rnd() * 0.8, kind: i % 5 ? "fern" : "bush" });
    }
    const onShore = (x: number, z: number) => Math.hypot(x - DINO_CENTER[0], z - DINO_CENTER[1]) > coastR(zone, Math.atan2(z - DINO_CENTER[1], x - DINO_CENTER[0])) - 9;
    const open = (x: number, z: number) =>
      !onShore(x, z) &&
      clearOfTransit(x, z, 2) &&
      Math.hypot(x - VOLCANO_POS[0], z - VOLCANO_POS[1]) > VOLCANO_RADIUS + 1 &&
      Math.hypot(x - LAGOON_POS[0], z - LAGOON_POS[1]) > LAGOON_RADIUS + 2.2 &&
      Math.hypot(x - DINO_CAMP_POS[0], z - DINO_CAMP_POS[1]) > 4 &&
      DINO_CLEARINGS.every(([cx, cz, r]) => Math.hypot(x - cx, z - cz) > r) &&
      DINO_LANES.every((line) => line.every((p, i) => !i || distToSegment(x, z, line[i - 1], p) > 1.6));

    return { trees: treeList, rocks: k.bake(), plants, open };
  }, [zone]);

  return (
    <>
      <Trees items={trees} />
      <Undergrowth items={plants} />
      <Grass at={DINO_CENTER} r={78} free={open} tint="#69713a" />
      <mesh geometry={rocks} material={natureMat} castShadow receiveShadow raycast={none} />
    </>
  );
}

const PARASAURO = DINOSAURS.find((d) => d.id === "parasauro")!;

/** Prehistoric Dinosaur Island, mounted when the player approaches zone "dino". */
export function DinoIsland({ lampsOn }: { lampsOn: boolean }) {
  const zone = zoneOf("dino");
  return (
    <group>
      <Land zone={zone} grass="#69713a" />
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
