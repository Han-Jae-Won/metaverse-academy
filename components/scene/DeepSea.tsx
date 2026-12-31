"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import {
  AdditiveBlending,
  BackSide,
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  Fog,
  Matrix4,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PlaneGeometry,
  RingGeometry,
  SphereGeometry,
  type Group,
  type InstancedMesh,
  type Mesh,
  type Points,
} from "three";
import { DIVE_ANIMALS, DIVE_PLACES, DIVE_R, SNAP_REACH, WRECK, animalAt, floorAt, nearestAnimal, solidAt, stepSub, type DiveAnimal, type DiveId } from "@/lib/dive";
import { Ready } from "./warmUp";
import { useGraphics } from "@/lib/graphics";
import { reducedMotion } from "@/lib/motion";
import { DIVE_SPOT, SUB_BERTH, SUB_ENTRY } from "@/lib/sea";
import { resetSub, sub, useSea } from "@/lib/seaPlay";
import { useStore } from "@/lib/store";
import { rock } from "./Boat";
import { ceilingMat, lamp, shaftMat, underwater, waterTone, type Swim } from "./diveMaterials";
import { CABIN_R, CORALS, animalGeo, boulderGeo, grassGeo, kelpGeo, propGeo, subGeo, ventGeo, weedGeo, wreckGeo, type CoralKind } from "./diveModels";
import { NearLabel, SEA_Y } from "./Islands";
import { seeded } from "./layout";
import { valueNoise } from "./noise";
import { SpotRing } from "./Plaza";
import { puffGeo, puffMat, putPuff } from "./puffs";
import { reefGeo } from "./seaModels";
import { useTrip } from "./Trip";

/** What the pilot asks for, fed by DivePanel from keys, touch and the up and down buttons. */
export const diveHelm = { turn: 0, go: 0, rise: 0 };
/** `inside`: look out of the cabin instead of following the submarine. `aside`: an animal is right ahead, so step out from behind the boat to see it. */
export const diveView = { inside: false, aside: false };

/** World position of the submarine, for Player.tsx and its camera. */
export const subPose = () => ({ x: DIVE_SPOT[0] + sub.x, y: sub.y, z: DIVE_SPOT[1] + sub.z, yaw: sub.yaw, pitch: Math.max(-0.35, Math.min(0.35, -sub.vy * 0.045)), roll: sub.turn * 0.14 });

/** Where the camera behind the submarine may be: above the ground there, and under the surface. */
export function clearView(x: number, y: number, z: number) {
  return Math.min(-0.7, Math.max(y, solidAt(x - DIVE_SPOT[0], z - DIVE_SPOT[1]) + 1.3));
}

// ── the submarine itself ─────────────────────────────────────────────────
const hullMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.12, envMapIntensity: 1.3 });
const glassMat = new MeshStandardMaterial({ color: "#cfeef2", transparent: true, opacity: 0.13, roughness: 0.04, metalness: 0.1, envMapIntensity: 2.6, depthWrite: false });
const rimMat = new MeshBasicMaterial({ color: "#d8f6fa", transparent: true, opacity: 0.16, side: BackSide, depthWrite: false });
const bulbMat = new MeshBasicMaterial({ color: "#fff6d8", toneMapped: false });
const cabinGeo = new SphereGeometry(CABIN_R, 48, 32);
const bulbGeo = new SphereGeometry(0.16, 16, 10).scale(1, 1, 0.5);
let prop: BufferGeometry | null = null;

/** The submarine at the origin, bow along +z. Its pilot sits at the origin. */
export function Submarine({ tone, turning }: { tone: string; turning?: () => number }) {
  const geo = useMemo(() => subGeo(tone), [tone]);
  useEffect(() => () => geo.dispose(), [geo]);
  const props = useRef<(Mesh | null)[]>([]);
  useFrame((_, dt) => {
    const v = turning?.() ?? 0;
    for (const p of props.current) if (p) p.rotation.z += dt * (1.5 + Math.abs(v) * 3) * (v < 0 ? -1 : 1);
  });
  return (
    <group>
      <mesh geometry={geo} material={hullMat} castShadow raycast={() => null} />
      {[-1, 1].map((e, i) => (
        <group key={e}>
          <mesh ref={(m) => void (props.current[i] = m)} geometry={(prop ??= propGeo())} material={hullMat} position={[e * 0.95, 0.35, -1.85]} raycast={() => null} />
          <mesh geometry={bulbGeo} material={bulbMat} position={[e * 1.38, 1.12, 0.66]} raycast={() => null} />
        </group>
      ))}
      <mesh geometry={cabinGeo} material={rimMat} scale={1.012} renderOrder={5} raycast={() => null} />
      <mesh geometry={cabinGeo} material={glassMat} renderOrder={6} raycast={() => null} />
    </group>
  );
}

/** The submarine waiting beside the jetty, with the circle to step in from. */
export function SubmarineDock({ tone }: { tone: string }) {
  const near = useStore((s) => s.nearby === "submarine");
  const g = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (!g.current) return;
    const r = rock(clock.elapsedTime + 3);
    g.current.position.y = SEA_Y + 0.35 + r.y;
    g.current.rotation.set(r.pitch, Math.PI, r.roll * 0.7);
  });
  return (
    <>
      <group ref={g} position={[SUB_BERTH[0], SEA_Y + 0.35, SUB_BERTH[1]]}>
        <Submarine tone={tone} />
      </group>
      <SpotRing at={SUB_ENTRY} r={1.05} near={near} />
      <NearLabel at={SUB_BERTH} y={3.5} within={40}>
        <span>🌊</span> 잠수함
      </NearLabel>
    </>
  );
}

// ── the bottom of the sea ────────────────────────────────────────────────
const REACH = DIVE_R + 52;
const CELL = 1.55;

function floorGeo() {
  const n = Math.ceil((REACH * 2) / CELL);
  const pos = new Float32Array((n + 1) ** 2 * 3);
  const col = new Float32Array((n + 1) ** 2 * 3);
  const [sand, shell, rockTone, moss, mud] = ["#d2c39a", "#e2d6b4", "#6d695c", "#66704a", "#4d4a4c"].map((h) => new Color(h));
  const tone = new Color();
  const height = (i: number, j: number) => pos[(j * (n + 1) + i) * 3 + 1];
  for (let j = 0; j <= n; j++)
    for (let i = 0; i <= n; i++) {
      const [x, z] = [-REACH + i * CELL, -REACH + j * CELL];
      pos.set([x, floorAt(x, z), z], (j * (n + 1) + i) * 3);
    }
  for (let j = 0; j <= n; j++)
    for (let i = 0; i <= n; i++) {
      const at = (j * (n + 1) + i) * 3;
      const [x, y, z] = [pos[at], pos[at + 1], pos[at + 2]];
      const slope = Math.hypot(height(Math.min(n, i + 1), j) - height(Math.max(0, i - 1), j), height(i, Math.min(n, j + 1)) - height(i, Math.max(0, j - 1))) / (CELL * 2);
      const patch = valueNoise(x * 0.12 + 30, z * 0.12 + 30);
      tone.copy(sand).lerp(shell, patch);
      if (y < -28) tone.lerp(mud, Math.min(1, (-28 - y) / 10));
      const stone = Math.min(1, Math.max(0, (slope - 0.42) * 2.6));
      tone.lerp(rockTone, stone).lerp(moss, stone * Math.max(0, valueNoise(x * 0.5, z * 0.5) - 0.35) * (y > -24 ? 1 : 0.2));
      tone.toArray(col, at);
    }
  const idx: number[] = [];
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const a = j * (n + 1) + i;
      // round, not square
      if (Math.hypot(pos[a * 3], pos[a * 3 + 2]) < REACH) idx.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2);
    }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(pos, 3));
  g.setAttribute("color", new BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

type Plant = { kind: string; geo: (lite?: boolean) => BufferGeometry; mat: MeshStandardMaterial; spots: Matrix4[]; tones: Color[]; far: number };

const nearShip = (x: number, z: number, gap: number) => {
  const [dx, dz] = [x - WRECK.at[0], z - WRECK.at[1]];
  return Math.abs(dx * Math.sin(WRECK.yaw) + dz * Math.cos(WRECK.yaw)) < WRECK.half + gap && Math.abs(dx * Math.cos(WRECK.yaw) - dz * Math.sin(WRECK.yaw)) < WRECK.beam + gap;
};

/** Everything that grows, placed once. Only what is close is drawn (see Growth). */
function plant(): Plant[] {
  const rnd = seeded(2027);
  const o = new Object3D();
  const slopeAt = (x: number, z: number) => Math.hypot(floorAt(x + 0.6, z) - floorAt(x - 0.6, z), floorAt(x, z + 0.6) - floorAt(x, z - 0.6)) / 1.2;
  const list: Plant[] = [];
  const add = (kind: string, geo: (lite?: boolean) => BufferGeometry, mat: MeshStandardMaterial, count: number, far: number, tones: string[], size: [number, number], where: () => [number, number], ok: (x: number, z: number, y: number) => boolean, sink = 0.05) => {
    const p: Plant = { kind, geo, mat, spots: [], tones: [], far };
    for (let guard = 0; p.spots.length < count && guard < count * 14; guard++) {
      const [x, z] = where();
      const y = floorAt(x, z);
      if (Math.hypot(x, z) > DIVE_R + 14 || nearShip(x, z, 0.8) || !ok(x, z, y)) continue;
      const s = size[0] + rnd() ** 1.6 * (size[1] - size[0]);
      o.position.set(x, y - sink * s, z);
      o.rotation.set((rnd() - 0.5) * 0.24, rnd() * 6.283, (rnd() - 0.5) * 0.24);
      o.scale.setScalar(s);
      o.updateMatrix();
      p.spots.push(o.matrix.clone());
      p.tones.push(new Color(tones[Math.floor(rnd() * tones.length)]).offsetHSL((rnd() - 0.5) * 0.03, 0, (rnd() - 0.5) * 0.07));
    }
    list.push(p);
  };
  const round = (cx: number, cz: number, r: number) => (): [number, number] => {
    const [a, d] = [rnd() * 6.283, Math.sqrt(rnd()) * r];
    return [cx + Math.cos(a) * d, cz + Math.sin(a) * d];
  };
  // coral stands in gardens with lanes of sand between, thick round the start and thin elsewhere
  const garden = (x: number, z: number) => valueNoise(x * 0.17 + 60, z * 0.17 + 60);
  const coral = underwater({ roughness: 0.75 });
  const soft = underwater({ roughness: 0.6 }, { swim: "sway", pace: 1.6 });
  const leafy = underwater({ roughness: 0.55, side: DoubleSide }, { swim: "sway", pace: 1, yield: true });
  const grass = underwater({ roughness: 0.6, side: DoubleSide }, { swim: "sway", pace: 2.6 });
  const plate = underwater({ roughness: 0.75, side: DoubleSide });
  const reef = round(0, 27, 31);
  const onReef = (x: number, z: number, y: number) => garden(x, z) > 0.47 && y > -21 && slopeAt(x, z) < 1.5;
  const warm = ["#e0596b", "#ef8a3c", "#d977b8", "#b06fd0", "#f0c050", "#5cb7a5", "#e8a39b"];
  const kinds: [CoralKind, number, string[], [number, number], MeshStandardMaterial][] = [
    ["staghorn", 105, ["#e8b04a", "#7fa6e8", "#e87f9a", "#9fd08a", "#c98be0"], [0.8, 1.9], coral],
    ["brain", 62, ["#a9b45a", "#c99a62", "#7fae8d", "#c2807a"], [0.7, 1.9], coral],
    ["table", 46, ["#c79a5a", "#8fa86a", "#a97bb8", "#d28f6a"], [0.9, 2.1], plate],
    ["tube", 60, ["#f0a02c", "#a55fd0", "#e85a5a", "#e8d04a"], [0.7, 1.6], coral],
    ["fan", 58, ["#c23fa0", "#8a4fd8", "#e8503f", "#f0a83c"], [0.9, 2], soft],
    ["pillar", 46, ["#c9a56a", "#8fb07a", "#d08a78"], [0.7, 1.7], coral],
    ["cabbage", 62, ["#d9c25a", "#7fbf9a", "#e0977a", "#9a86d8"], [0.7, 1.6], plate],
    ["anemone", 44, ["#e88fb0", "#8fd0a0", "#e8d8a0", "#b79af0"], [0.7, 1.3], soft],
  ];
  for (const [kind, n, tones, size, mat] of kinds) {
    add(kind, CORALS[kind], mat, n, 46, tones, size, reef, onReef);
    // a few on every other rock, and on the ground round the ship
    add(`${kind}-far`, CORALS[kind], mat, 16, 42, warm, [0.6, 1.3], round(0, 0, DIVE_R), (x, z, y) => y > -24 && (slopeAt(x, z) > 0.45 || Math.hypot(x - WRECK.at[0], z - WRECK.at[1]) < 17) && Math.hypot(x, z - 27) > 28);
  }
  // the kelp forest leaves glades where animals can be seen
  const kelpAt = DIVE_PLACES.kelp.at;
  const glade = (x: number, z: number) => DIVE_ANIMALS.every((a) => a.place !== "kelp" || a.up === undefined || Math.hypot(x - a.home[0], z - a.home[1]) > a.roam + 0.8);
  add("kelp", kelpGeo, leafy, 175, 52, ["#ffffff", "#f3f0c8", "#e2e8b8"], [0.72, 1.12], round(kelpAt[0], kelpAt[1], 25), (x, z, y) => y > -22 && y < -10 && glade(x, z) && garden(x + 9, z) > 0.36, 0.15);
  add("kelp-far", kelpGeo, leafy, 26, 50, ["#ffffff", "#f3f0c8"], [0.45, 0.8], round(0, 0, DIVE_R + 8), (x, z, y) => y > -21 && y < -12 && Math.hypot(x, z - 27) > 26 && Math.hypot(x - WRECK.at[0], z - WRECK.at[1]) > 20, 0.15);
  // sea grass meadows
  add("grass", grassGeo, grass, 560, 34, ["#7fae3f", "#5f9a48", "#93b84c", "#4f8a55"], [0.7, 1.5], round(-4, 4, 52), (x, z, y) => y > -21 && slopeAt(x, z) < 0.6 && valueNoise(x * 0.09 + 15, z * 0.09 + 15) > 0.5 && garden(x, z) < 0.56);
  add("grass-kelp", grassGeo, grass, 200, 34, ["#8fa83f", "#6f8f3c", "#a0a848"], [0.6, 1.3], round(kelpAt[0], kelpAt[1], 26), (x, z, y) => y > -22 && slopeAt(x, z) < 0.7);
  add("weed", weedGeo, leafy, 210, 36, ["#b0384a", "#8f4a2c", "#a0552f", "#7a8a34", "#c25a6a"], [0.6, 1.4], round(0, 0, DIVE_R), (x, z, y) => y > -25 && garden(x + 40, z) > 0.5);
  add("rock", boulderGeo, coral, 190, 48, ["#ffffff", "#d8d4c4", "#c0c8b8"], [0.35, 1.9], round(0, 0, DIVE_R + 8), (x, z) => garden(x, z + 30) > 0.5, 0.2);
  return list;
}

let world: { floor: BufferGeometry; plants: Plant[]; geos: Map<string, [near: BufferGeometry, far: BufferGeometry]>; bed: MeshStandardMaterial; wood: MeshStandardMaterial; wreck: BufferGeometry; vent: BufferGeometry } | null = null;
/** Worked out on the first dive and kept, so the next one starts at once. */
function seaFloor() {
  if (world) return world;
  const plants = plant();
  const geos = new Map<string, [BufferGeometry, BufferGeometry]>();
  for (const p of plants) {
    const base = p.kind.replace(/-.*/, "");
    if (!geos.has(base)) geos.set(base, [p.geo(), p.geo(true)]);
  }
  return (world = {
    floor: floorGeo(),
    plants,
    geos,
    bed: underwater({ roughness: 0.95 }, { bed: true }),
    wood: underwater({ roughness: 0.85, side: DoubleSide }),
    wreck: wreckGeo(),
    vent: ventGeo(),
  });
}

/** Draws the plants of one kind that are in front of the camera: the full model close by, a light one further off. */
function Growth({ plant: p, lean, high }: { plant: Plant; lean: boolean; high: boolean }) {
  const refs = useRef<(InstancedMesh | null)[]>([]);
  const next = useRef(0);
  const geos = seaFloor().geos.get(p.kind.replace(/-.*/, ""))!;
  useFrame(({ clock, camera }) => {
    const [near, away] = refs.current;
    if (!near || !away || clock.elapsedTime < next.current) return;
    next.current = clock.elapsedTime + 0.22;
    const e = camera.matrixWorld.elements;
    const [cx, cz] = [camera.position.x - DIVE_SPOT[0], camera.position.z - DIVE_SPOT[1]];
    const far = p.far * (lean ? 0.7 : high ? 1 : 0.86);
    const close = lean ? 11 : high ? 18 : 13;
    const n = [0, 0];
    for (let i = 0; i < p.spots.length; i++) {
      if (lean && i % 3 === 2) continue;
      const s = p.spots[i].elements;
      const [dx, dz] = [s[12] - cx, s[14] - cz];
      const d = Math.hypot(dx, dz);
      // -z of the camera is ahead
      if (d > far || (d > 9 && -(e[8] * dx + e[10] * dz) < d * 0.4)) continue;
      const k = d < close ? 0 : 1;
      const mesh = k ? away : near;
      mesh.setMatrixAt(n[k], p.spots[i]);
      mesh.setColorAt(n[k]++, p.tones[i]);
    }
    [near, away].forEach((mesh, k) => {
      mesh.count = n[k];
      mesh.visible = n[k] > 0;
      if (!n[k]) return;
      // send only what is drawn
      for (const a of [mesh.instanceMatrix, mesh.instanceColor]) {
        if (!a) continue;
        a.clearUpdateRanges();
        a.addUpdateRange(0, n[k] * a.itemSize);
        a.needsUpdate = true;
      }
    });
  });
  return geos.map((geo, k) => <instancedMesh key={k} ref={(m) => void (refs.current[k] = m)} args={[geo, p.mat, p.spots.length]} count={0} frustumCulled={false} raycast={() => null} />);
}

// ── animals ──────────────────────────────────────────────────────────────
const SWIM: Partial<Record<DiveId, [Swim, number]>> = {
  sardine: ["fish", 13], lanternfish: ["fish", 10], bluetang: ["fish", 8], butterflyfish: ["fish", 8], garibaldi: ["fish", 7],
  moray: ["eel", 2.6], eagleray: ["ray", 2.2], tuna: ["fish", 8], hammerhead: ["fish", 3], grouper: ["fish", 2.6], barracuda: ["fish", 5],
  lionfish: ["fish", 1.8], sunfish: ["still", 1], seadragon: ["fish", 1.4], cuttlefish: ["still", 1], nautilus: ["still", 1], anglerfish: ["fish", 2], giantsquid: ["fish", 1.4],
};
const skins = new Map<string, MeshStandardMaterial>();
function skinOf(id: DiveId) {
  const [swim, pace] = SWIM[id] ?? ["fish", 5];
  const key = `${swim}-${pace}`;
  let m = skins.get(key);
  if (!m) skins.set(key, (m = underwater({ roughness: 0.38, envMapIntensity: 1 }, { swim, pace, caustics: 0.8 })));
  return m;
}

const o = new Object3D();
o.rotation.order = "YXZ";
function School({ animal: a }: { animal: DiveAnimal }) {
  const m = useRef<InstancedMesh>(null);
  const skin = useMemo(() => skinOf(a.id), [a]);
  useFrame(({ camera }) => {
    const mesh = m.current;
    if (!mesh) return;
    const [cx, cz] = [camera.position.x - DIVE_SPOT[0], camera.position.z - DIVE_SPOT[1]];
    const [hx, hz] = [a.home[0] - cx, a.home[1] - cz];
    const e = camera.matrixWorld.elements;
    // not when the water hides them, nor when all of them are behind you
    mesh.visible = Math.hypot(hx, hz) - a.roam < 50 && -(e[8] * hx + e[10] * hz) > -a.roam - a.size * 2 - 4;
    if (!mesh.visible) return;
    mesh.geometry = animalGeo(a.id, Math.hypot(hx, hz) - a.roam > 14 + a.size * 3);
    for (let k = 0; k < a.n; k++) {
      const p = animalAt(a, sub.t, k);
      const q = animalAt(a, sub.t + 0.25, k);
      const away = Math.hypot(q.x - p.x, q.z - p.z);
      o.position.set(p.x, p.y, p.z);
      // the sunfish leans over to lie in the light now and then
      o.rotation.set(-Math.atan2(q.y - p.y, Math.max(0.05, away)) * 0.7, p.yaw, a.id === "sunfish" ? Math.sin(sub.t * 0.25) * 0.5 : 0);
      o.scale.setScalar(a.size * (0.88 + ((k * 37) % 10) * 0.025));
      o.updateMatrix();
      mesh.setMatrixAt(k, o.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={m} args={[animalGeo(a.id), skin, a.n]} frustumCulled={false} raycast={() => null} />;
}

/** Old friends from the reef who only pass by: turtles, a manta, a whale shark, clownfish at home and jellyfish. */
const PASSING = [
  { id: "turtle", size: 0.95, at: [-8, 10], r: 15, y: -7, speed: 0.1, swim: ["still", 1] },
  { id: "manta", size: 2.1, at: [18, 6], r: 19, y: -6.5, speed: -0.09, swim: ["ray", 1.3] },
  { id: "whaleshark", size: 3.4, at: [-6, -16], r: 30, y: -9.5, speed: 0.045, swim: ["fish", 1.2] },
] as const;
const LOOKS = { turtle: ["#16a34a", "#bbf7d0"], manta: ["#334155", "#e2e8f0"], whaleshark: ["#1d4ed8", "#dbeafe"], clownfish: ["#f97316", "#fff7ed"], jellyfish: ["#c084fc", "#f3e8ff"] } as const;
const JELLIES = 16;

function Passing() {
  const refs = useRef<(Mesh | null)[]>([]);
  const jelly = useRef<InstancedMesh>(null);
  const clowns = useRef<InstancedMesh>(null);
  const kit = useMemo(() => {
    const geo = (id: keyof typeof LOOKS) => reefGeo(id, LOOKS[id][0], LOOKS[id][1]);
    const bell = geo("jellyfish");
    // jellyfish shine a little by themselves
    const col = bell.getAttribute("color");
    for (let i = 0; i < col.count; i++) col.setXYZ(i, col.getX(i) * 1.5, col.getY(i) * 1.35, col.getZ(i) * 1.6);
    return {
      big: PASSING.map((p) => ({ geo: geo(p.id), mat: underwater({ roughness: 0.45 }, { swim: p.swim[0], pace: p.swim[1] }) })),
      bell,
      bellMat: underwater({ roughness: 0.3, transparent: true, opacity: 0.72, depthWrite: false }, { swim: "pulse", pace: 1.8 }),
      clown: geo("clownfish"),
      clownMat: skinOf("garibaldi"),
      homes: seaFloor().plants.filter((p) => p.kind === "anemone").flatMap((p) => p.spots.slice(0, 16).map((s) => s.elements)),
    };
  }, []);
  useFrame(({ camera }) => {
    const t = sub.t;
    const [cx, cz] = [camera.position.x - DIVE_SPOT[0], camera.position.z - DIVE_SPOT[1]];
    PASSING.forEach((p, i) => {
      const m = refs.current[i];
      if (!m) return;
      const a = t * p.speed + i * 2;
      const [x, z] = [p.at[0] + Math.cos(a) * p.r, p.at[1] + Math.sin(a) * p.r];
      m.position.set(x, Math.max(p.y + Math.sin(t * 0.3 + i) * 0.8, solidAt(x, z) + 1.5), z);
      const d = Math.sign(p.speed);
      m.rotation.set(0, Math.atan2(-Math.sin(a) * d, Math.cos(a) * d), -d * 0.12);
    });
    const j = jelly.current;
    if (j) {
      for (let i = 0; i < JELLIES; i++) {
        const deep = i >= 8;
        const [x, z] = deep ? [Math.sin(i * 2.3) * 24, -46 - ((i * 7.3) % 18)] : [20 + Math.sin(i * 1.9) * 12, -14 + Math.cos(i * 2.7) * 9];
        o.position.set(x + Math.sin(t * 0.11 + i) * 2, (deep ? -30 - (i % 4) * 2.6 : -7 - (i % 4) * 1.6) + Math.sin(t * 0.35 + i * 2) * 1.2, z + Math.cos(t * 0.09 + i) * 2);
        o.rotation.set(Math.sin(t * 0.3 + i) * 0.2, i, Math.cos(t * 0.27 + i) * 0.2);
        o.scale.setScalar(1.1 + (i % 3) * 0.5);
        o.updateMatrix();
        j.setMatrixAt(i, o.matrix);
      }
      j.instanceMatrix.needsUpdate = true;
    }
    const c = clowns.current;
    if (c) {
      let n = 0;
      kit.homes.forEach((s, i) => {
        // small fish: only the ones close enough to make out
        if (Math.hypot(s[12] - cx, s[14] - cz) > 17) return;
        for (let k = 0; k < 2; k++) {
          const a = t * (0.7 + k * 0.2) + i * 1.3 + k * 3;
          o.position.set(s[12] + Math.cos(a) * 0.7, s[13] + 1 + k * 0.25 + Math.sin(t * 1.3 + i) * 0.12, s[14] + Math.sin(a) * 0.7);
          o.rotation.set(0, -a, 0);
          o.scale.setScalar(0.48 - k * 0.1);
          o.updateMatrix();
          c.setMatrixAt(n++, o.matrix);
        }
      });
      c.count = n;
      c.visible = n > 0;
      c.instanceMatrix.needsUpdate = true;
    }
  });
  return (
    <>
      {PASSING.map((p, i) => (
        <mesh key={p.id} ref={(m) => void (refs.current[i] = m)} geometry={kit.big[i].geo} material={kit.big[i].mat} scale={p.size} raycast={() => null} />
      ))}
      <instancedMesh ref={jelly} args={[kit.bell, kit.bellMat, JELLIES]} frustumCulled={false} raycast={() => null} />
      <instancedMesh ref={clowns} args={[kit.clown, kit.clownMat, kit.homes.length * 2]} frustumCulled={false} raycast={() => null} />
    </>
  );
}

// ── the water ────────────────────────────────────────────────────────────
function domeGeo() {
  const g = new SphereGeometry(200, 32, 24);
  const p = g.getAttribute("position");
  const col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const up = p.getY(i) / 200;
    // brighter toward the surface; level with you it is exactly the haze, so the far ground melts into it
    const v = up > 0 ? 1 + up * 1.5 : 1 + up * 0.6;
    col.set([v * (1 - Math.max(0, up) * 0.1), v, v], i * 3);
  }
  g.setAttribute("color", new BufferAttribute(col, 3));
  return g;
}

function shaftsGeo() {
  const rnd = seeded(6);
  const pos: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i < 16; i++) {
    const [a, r] = [i * 2.4, 5 + rnd() * 30];
    const [x, z, w, len] = [Math.cos(a) * r, Math.sin(a) * r, 0.8 + rnd() * 2.2, 15 + rnd() * 7];
    const [dx, dz] = [5.5, 3.2];
    const turn = rnd() * 3.14;
    const n = pos.length / 3;
    // three strips side by side, solid in the middle and nothing at the rims
    for (const [side, v] of [[-1, 0], [0, 1], [1, 0]])
      for (const [y, k] of [[0, 1], [-len * 0.5, 0.55], [-len, 0]]) {
        const s = side * w * (1 - (y / len) * 0.9);
        const f = -y / len;
        pos.push(x + Math.cos(turn) * s + dx * f, y - 0.2, z + Math.sin(turn) * s + dz * f);
        const c = v * k;
        col.push(c, c, c);
      }
    for (const s of [0, 3]) for (const y of [0, 1]) idx.push(n + s + y, n + s + y + 1, n + s + y + 3, n + s + y + 3, n + s + y + 1, n + s + y + 4);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  return g;
}

const MOTES = 520;
const SPAN = 26;
const tone = new Color();

/** Haze, light and drifting specks. Takes over the fog and the background for as long as you are down here. */
function Water({ lean }: { lean: boolean }) {
  const scene = useThree((s) => s.scene);
  const dome = useRef<Mesh>(null);
  const shafts = useRef<Mesh>(null);
  const top = useRef<Mesh>(null);
  const motes = useRef<Points>(null);
  const kit = useMemo(() => {
    const rnd = seeded(3);
    const specks = new BufferGeometry();
    specks.setAttribute("position", new Float32BufferAttribute(Array.from({ length: MOTES * 3 }, () => (rnd() - 0.5) * SPAN), 3));
    return {
      dome: domeGeo(),
      // leaves its depth behind, so that the sky of the world above, which is drawn later and stands further off, stays hidden
      domeMat: new MeshBasicMaterial({ vertexColors: true, side: BackSide, fog: false, toneMapped: false }),
      top: new PlaneGeometry(150, 150).rotateX(Math.PI / 2),
      topMat: ceilingMat(),
      shafts: shaftsGeo(),
      shaftMat: shaftMat(),
      specks,
    };
  }, []);
  useEffect(() => {
    const fog = scene.fog as Fog | null;
    const old = fog && { color: fog.color.clone(), near: fog.near, far: fog.far };
    const back = scene.background instanceof Color ? scene.background.clone() : null;
    return () => {
      if (fog && old) {
        fog.color.copy(old.color);
        fog.near = old.near;
        fog.far = old.far;
      }
      if (back && scene.background instanceof Color) scene.background.copy(back);
      for (const g of [kit.dome, kit.top, kit.shafts, kit.specks]) g.dispose();
      for (const m of [kit.domeMat, kit.topMat, kit.shaftMat]) m.dispose();
    };
  }, [scene, kit]);
  useFrame(({ camera, clock }) => {
    const p = camera.position;
    const depth = Math.max(0, -p.y);
    waterTone(depth, tone);
    const fog = scene.fog as Fog | null;
    if (fog) {
      fog.color.copy(tone);
      fog.near = 3;
      fog.far = 62 - Math.min(1, depth / 40) * 14;
    }
    if (scene.background instanceof Color) scene.background.copy(tone);
    kit.domeMat.color.copy(tone);
    dome.current?.position.copy(p);
    const t = clock.elapsedTime;
    top.current?.position.set(p.x, 0, p.z);
    if (shafts.current) {
      // the shafts stay with you, but slide past slowly enough not to look glued on
      const step = 34;
      shafts.current.position.set(Math.round(p.x / step) * step, 0, Math.round(p.z / step) * step);
      shafts.current.rotation.z = reducedMotion() ? 0 : Math.sin(t * 0.23) * 0.03;
      kit.shaftMat.opacity = 0.085 * Math.max(0, 1 - depth / 26) * (0.85 + 0.15 * Math.sin(t * 0.7));
      shafts.current.visible = kit.shaftMat.opacity > 0.004;
    }
    const m = motes.current;
    if (m) {
      const at = kit.specks.getAttribute("position") as BufferAttribute;
      const wrap = (v: number, c: number) => v - Math.round((v - c) / SPAN) * SPAN;
      for (let i = 0; i < at.count; i++)
        at.setXYZ(i, wrap(at.getX(i) + Math.sin(t * 0.3 + i) * 0.003, p.x), wrap(at.getY(i) - 0.004, p.y), wrap(at.getZ(i) + Math.cos(t * 0.25 + i) * 0.003, p.z));
      at.needsUpdate = true;
    }
  });
  return (
    <>
      <mesh ref={dome} geometry={kit.dome} material={kit.domeMat} renderOrder={0.6} frustumCulled={false} raycast={() => null} />
      <mesh ref={top} geometry={kit.top} material={kit.topMat} renderOrder={1} raycast={() => null} />
      <mesh ref={shafts} geometry={kit.shafts} material={kit.shaftMat} renderOrder={4} frustumCulled={false} raycast={() => null} />
      <points ref={motes} geometry={kit.specks} frustumCulled={false} raycast={() => null} visible={!lean}>
        <pointsMaterial color="#cfe9ea" size={0.05} sizeAttenuation transparent opacity={0.5} depthWrite={false} />
      </points>
    </>
  );
}

const BUBBLES = 46;
const bubbleGeo = new SphereGeometry(0.09, 8, 6);
const VENT: [number, number] = [20, -56];
const SMOKE = 26;
const smokeMat = puffMat("#2a2624", { glow: 0.05 });

/** Bubbles off the propellers and the reef, and black water out of the hot spring. */
function Bubbles() {
  const m = useRef<InstancedMesh>(null);
  const smoke = useRef<InstancedMesh>(null);
  const trail = useRef(Array.from({ length: BUBBLES }, () => ({ x: 0, y: 5, z: 0, age: 9, s: 1 })));
  const [next, wait] = [useRef(0), useRef(0)];
  const ventY = useMemo(() => floorAt(...VENT), []);
  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.1);
    if (!m.current) return;
    wait.current += dt * (2 + Math.abs(sub.v) * 1.6);
    while (wait.current > 1) {
      wait.current -= 1;
      const i = (next.current = (next.current + 1) % BUBBLES);
      const e = i % 2 ? 1 : -1;
      const [sx, cz] = [Math.sin(sub.yaw), Math.cos(sub.yaw)];
      trail.current[i] = { x: sub.x - sx * 2.1 + cz * 0.95 * e + Math.sin(i * 5) * 0.2, y: sub.y + 0.35 + Math.cos(i * 3) * 0.2, z: sub.z - cz * 2.1 - sx * 0.95 * e, age: 0, s: 0.4 + ((i * 7) % 10) * 0.1 };
    }
    trail.current.forEach((b, i) => {
      b.age += dt;
      b.y += dt * (1.1 + b.s);
      const alive = b.age < 3.2 && b.y < -0.2;
      o.position.set(b.x + Math.sin(b.age * 5 + i) * 0.09, b.y, b.z);
      o.rotation.set(0, 0, 0);
      o.scale.setScalar(alive ? b.s * Math.min(1, b.age * 6) : 0);
      o.updateMatrix();
      m.current!.setMatrixAt(i, o.matrix);
    });
    m.current.instanceMatrix.needsUpdate = true;
    if (smoke.current) {
      smoke.current.visible = Math.hypot(sub.x - VENT[0], sub.z - VENT[1]) < 55;
      if (smoke.current.visible) {
        for (let i = 0; i < SMOKE; i++) {
          const u = (sub.t * 0.16 + i / SMOKE) % 1;
          const [bx, bz, h] = [[0, 0, 3.8], [1.3, 0.5, 2.5], [-1, 0.9, 1.8]][i % 3];
          putPuff(smoke.current, i, VENT[0] + bx + Math.sin(u * 5 + i) * u * 0.9, ventY + h + u * 7, VENT[1] + bz + u * 1.4, 0.3 + u * 1.5, 0.75 * (1 - u) * Math.min(1, u * 8));
        }
        smoke.current.instanceMatrix.needsUpdate = true;
      }
    }
  });
  return (
    <>
      <instancedMesh ref={m} args={[bubbleGeo, undefined, BUBBLES]} frustumCulled={false} raycast={() => null}>
        <meshStandardMaterial color="#e6fbff" transparent opacity={0.42} roughness={0.05} envMapIntensity={2.5} depthWrite={false} />
      </instancedMesh>
      <instancedMesh ref={smoke} args={[puffGeo, smokeMat, SMOKE]} frustumCulled={false} raycast={() => null} />
      <mesh geometry={seaFloor().vent} material={seaFloor().wood} position={[VENT[0], ventY, VENT[1]]} raycast={() => null} />
    </>
  );
}

/** The beams of the two lamps, seen once it gets dark. */
function Beams() {
  const g = useRef<Group>(null);
  const { geo, mat } = useMemo(() => {
    const N = 20;
    const pos: number[] = [];
    const col: number[] = [];
    const idx: number[] = [];
    for (const [z, r, v] of [[0, 0.16, 1], [5, 1.3, 0.42], [13, 3.3, 0]])
      for (let i = 0; i < N; i++) {
        const a = (i / N) * Math.PI * 2;
        pos.push(Math.cos(a) * r, Math.sin(a) * r, z);
        col.push(v, v, v);
      }
    for (let k = 0; k < 2; k++)
      for (let i = 0; i < N; i++) {
        const [a, b] = [k * N + i, k * N + ((i + 1) % N)];
        idx.push(a, b, a + N, b, b + N, a + N);
      }
    const geo = new BufferGeometry();
    geo.setAttribute("position", new Float32BufferAttribute(pos, 3));
    geo.setAttribute("color", new Float32BufferAttribute(col, 3));
    geo.setIndex(idx);
    return { geo, mat: new MeshBasicMaterial({ color: "#dff3e6", vertexColors: true, transparent: true, opacity: 0, side: DoubleSide, depthWrite: false, blending: AdditiveBlending, fog: false }) };
  }, []);
  useEffect(() => () => (geo.dispose(), mat.dispose()), [geo, mat]);
  useFrame(() => {
    const p = subPose();
    g.current?.position.set(sub.x, sub.y, sub.z);
    g.current?.rotation.set(p.pitch + 0.1, p.yaw, p.roll);
    const dark = Math.max(0, Math.min(1, (-sub.y - 16) / 14));
    mat.opacity = diveView.inside ? dark * 0.05 : dark * 0.13;
    lamp.power.value = 0.25 + dark * 0.75;
    lamp.at.value.set(p.x, p.y + 0.9, p.z);
    lamp.dir.value.set(Math.sin(p.yaw), -0.16 - Math.sin(p.pitch), Math.cos(p.yaw)).normalize();
  });
  return (
    <group ref={g} rotation-order="YXZ">
      {[-1.38, 1.38].map((x) => (
        <mesh key={x} geometry={geo} material={mat} position={[x, 1.12, 0.7]} renderOrder={4} raycast={() => null} />
      ))}
    </group>
  );
}

const markGeo = new RingGeometry(0.955, 1, 48);

/** Rings the animal you can photograph now, and names it. */
function Target() {
  const g = useRef<Group>(null);
  const label = useRef<HTMLDivElement>(null);
  const shown = useRef("");
  useFrame(({ camera }) => {
    if (!g.current) return;
    const { animal, dist } = nearestAnimal(sub, useSea.getState().deep);
    const on = dist <= SNAP_REACH;
    g.current.visible = on;
    if (label.current) label.current.style.display = on ? "" : "none";
    if (!on) return void (diveView.aside = false);
    // the fish of the school that is nearest
    let best = animalAt(animal, sub.t);
    let bestD = Infinity;
    for (let k = 0; k < Math.min(animal.n, 6); k++) {
      const p = animalAt(animal, sub.t, k);
      const d = Math.hypot(p.x - sub.x, p.y - sub.y, p.z - sub.z);
      if (d < bestD) [best, bestD] = [p, d];
    }
    g.current.position.set(best.x, best.y, best.z);
    const off = Math.atan2(best.x - sub.x, best.z - sub.z) - sub.yaw;
    diveView.aside = Math.cos(off) > 0.75 && Math.abs(diveHelm.turn) + Math.abs(diveHelm.go) + Math.abs(diveHelm.rise) < 0.05;
    g.current.quaternion.copy(camera.quaternion);
    // never so large that it fills the window when the animal is right in front
    const eye = Math.hypot(best.x + DIVE_SPOT[0] - camera.position.x, best.y - camera.position.y, best.z + DIVE_SPOT[1] - camera.position.z);
    g.current.scale.setScalar(Math.min(0.4 + animal.size * 0.55, eye * 0.17));
    const text = `${animal.emoji} ${animal.name}${useSea.getState().deep[animal.id] ? "" : " · 새 친구"}`;
    if (label.current && shown.current !== text) label.current.textContent = shown.current = text;
  });
  return (
    <group ref={g} visible={false}>
      <mesh geometry={markGeo} renderOrder={7} raycast={() => null}>
        <meshBasicMaterial color="#ffd75e" transparent opacity={0.6} depthWrite={false} depthTest={false} fog={false} toneMapped={false} />
      </mesh>
      <Html position={[0, 1.3, 0]} center zIndexRange={[6, 0]} style={{ pointerEvents: "none" }}>
        <div ref={label} className="whitespace-nowrap rounded-full bg-amber-300/95 px-2.5 py-0.5 text-xs font-extrabold text-amber-950 shadow" />
      </Html>
    </group>
  );
}

export function DeepSea({ lampsOn }: { lampsOn: boolean }) {
  return useStore((s) => s.panel === "submarine") ? <Dive night={lampsOn} /> : null;
}

function Dive({ night }: { night: boolean }) {
  const lean = useGraphics((s) => s.lean);
  const high = useGraphics((s) => s.quality === "high");
  const sea = seaFloor();
  const wreckY = useMemo(() => floorAt(...WRECK.at), []);
  useEffect(() => {
    const fade = () => useTrip.setState((s) => ({ cut: s.cut + 1 }));
    fade();
    resetSub();
    diveView.inside = diveView.aside = false;
    return () => {
      fade();
      Object.assign(diveHelm, { turn: 0, go: 0, rise: 0 });
      resetSub();
    };
  }, []);
  // before the animals and the camera read the new position
  useFrame((_, raw) => {
    for (let left = Math.min(raw, 0.12); left > 0; left -= 1 / 30) stepSub(sub, diveHelm, Math.min(left, 1 / 30));
  });
  return (
    <group position={[DIVE_SPOT[0], 0, DIVE_SPOT[1]]}>
      <hemisphereLight args={["#c5f1f4", "#4d6a5f", night ? 2.6 : 1.5]} />
      <Ready>
        <DiveWater lean={lean} />
        {/* the ground and the water behind it come last, so what stands in front is painted once */}
        <mesh geometry={sea.floor} material={sea.bed} renderOrder={0.5} raycast={() => null} />
        {sea.plants.map((p) => (
          <Growth key={p.kind} plant={p} lean={lean} high={high} />
        ))}
        <mesh geometry={sea.wreck} material={sea.wood} position={[WRECK.at[0], wreckY - 0.35, WRECK.at[1]]} rotation={[0.05, WRECK.yaw, -0.2, "YXZ"]} raycast={() => null} />
        {DIVE_ANIMALS.map((a) => (
          <School key={a.id} animal={a} />
        ))}
        <Passing />
        <Bubbles />
        <Beams />
        <Target />
      </Ready>
    </group>
  );
}

/** The water follows the camera in world coordinates, so it steps out of the dive's own frame. */
function DiveWater({ lean }: { lean: boolean }) {
  return (
    <group position={[-DIVE_SPOT[0], 0, -DIVE_SPOT[1]]}>
      <Water lean={lean} />
    </group>
  );
}
