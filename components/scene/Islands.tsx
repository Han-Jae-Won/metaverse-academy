"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { BufferAttribute, BufferGeometry, Color, CylinderGeometry, IcosahedronGeometry, MeshStandardMaterial, Object3D, RingGeometry, type Group, type InstancedMesh, type Mesh } from "three";
import { LANDMARKS, ringRoads, viewDir, viewPoint, type Region } from "@/lib/landmarks";
import { LAGOON_R } from "@/lib/reef";
import { SNORKEL_SPOT } from "@/lib/sea";
import { useStore } from "@/lib/store";
import { SHAPES } from "@/lib/world/shapes";
import { useZone } from "@/lib/zone";
import {
  HUBS,
  RAIL_LINES,
  RUNWAY_LENGTH,
  ZONES,
  clearOfTransit,
  coastR,
  distToSegment,
  trackY,
  zoneAt,
  type Hub,
  type RailLine,
  type Vec2,
  type Zone,
  type ZoneId,
} from "@/lib/world/map";
import { bake, type Part } from "./bake";
import { Kit } from "./kit";
import { clearOfLamps, lampsOf } from "./lampPlan";
import { seeded } from "./layout";
import { ground } from "./materials";
import { PlaceLabel, SpotRing, furnitureMat } from "./Plaza";
import { moveTarget } from "./Player";
import { siteOf } from "./shapeKit";
import { Trees, type Tree, type TreeKind } from "./Trees";
import { isFlight, trip } from "./Trip";
import { InSlices } from "./warmUp";
import { water } from "./water";

const flat: [number, number, number] = [-Math.PI / 2, 0, 0];
export const SEA_Y = -0.35;
/** Islands this far from the shore are lost in the haze, so they are not mounted at all. */
const SIGHT = 190;

/** Keeps useZone up to date with where the camera and the player are. */
export function ZoneTracker() {
  const last = useRef("");
  useFrame(({ camera }) => {
    // the dive is drawn far away, but you come back up at the same jetty: keep the island, so that it is there at once
    if (useStore.getState().panel === "submarine") return;
    const { x, z } = camera.position;
    const near = ZONES.filter((k) => Math.hypot(x - k.pos[0], z - k.pos[1]) - k.r < SIGHT).map((k) => k.id);
    const here = trip.current ? useZone.getState().here : zoneAt(x, z).id;
    const key = `${here}|${near.join()}`;
    if (key === last.current) return;
    last.current = key;
    // Outside the frame: unmounting an island also unmounts the React roots of its name signs,
    // which must not happen while React is busy with this frame.
    setTimeout(() => useZone.setState({ here, near }), 0);
  });
  return null;
}

/** Mounts its children only while the island is in sight. */
export function WhenNear({ zone, children }: { zone: ZoneId; children: ReactNode }) {
  // Name signs (drei Html) mounted before the canvas is wired to the page are set up twice and leak a React root
  const wired = useThree((s) => !!s.events.connected);
  const near = useZone((s) => s.near.includes(zone));
  return <InSlices on={near && wired}>{children}</InSlices>;
}

/** A place name that shows once you come close, so the sky is not full of signs. */
export function NearLabel({ at, y, within = 42, scale = 22, children }: { at: Vec2; y: number; within?: number; scale?: number; children: ReactNode }) {
  const [on, setOn] = useState(false);
  useFrame(({ camera }) => {
    const next = !trip.current && Math.hypot(camera.position.x - at[0], camera.position.z - at[1]) < within;
    if (next !== on) setOn(next);
  });
  return on ? (
    <PlaceLabel position={[at[0], y, at[1]]} scale={scale}>
      {children}
    </PlaceLabel>
  ) : null;
}

// ── sea ──────────────────────────────────────────────────────────────────
const SEA = { shallow: "#3f9c9b", deep: "#1c5a72", bed: "#a89668", shelf: [1.5, 17] as [number, number], chop: 1 };
const seaMat = water(SEA);
/** Over the reef you can look down through the surface. */
const divingMat = water({ ...SEA, clear: [SNORKEL_SPOT[0], SNORKEL_SPOT[1], LAGOON_R + 8] });

/** Drawn after everything solid, and the lawn just before it, so that no pixel hidden behind something is worked out. */
export function Sea() {
  const m = useRef<Mesh>(null);
  const diving = useStore((s) => s.panel === "snorkel");
  useFrame(({ camera }) => m.current?.position.set(camera.position.x, SEA_Y, camera.position.z));
  return (
    <mesh ref={m} rotation={flat} material={diving ? divingMat : seaMat} receiveShadow renderOrder={2} frustumCulled={false} raycast={() => null}>
      <circleGeometry args={[320, 48]} />
    </mesh>
  );
}

const landMat = ground("lawn", { vertexColors: true });
const snowyLandMat = ground("lawn", { vertexColors: true }, 1);

/** An island: lawn, a strip of beach, and a slope that dips under the water. */
export function Land({ zone, grass, snowy = false }: { zone: Zone; grass?: string; snowy?: boolean }) {
  const land = useMemo(() => {
    const N = 144;
    const g = new Color(grass ?? zone.grass);
    const sand = new Color(zone.sand);
    const wet = sand.clone().multiplyScalar(0.72);
    // [distance from the shoreline, height, colour]; 0 is where the beach meets the water
    const rows: [number, number, Color][] = [
      [-8.5, 0, g],
      [-6.8, 0, sand],
      [0, 0, sand],
      [3, -0.5, wet],
      [7, -2, wet],
    ];
    const pos = [0, 0, 0];
    const col = [g.r, g.g, g.b];
    const lawn = [1];
    for (const [off, y, c] of rows)
      for (let i = 0; i < N; i++) {
        const a = (i / N) * Math.PI * 2;
        const r = coastR(zone, a) + off;
        pos.push(Math.cos(a) * r, y, Math.sin(a) * r);
        col.push(c.r, c.g, c.b);
        lawn.push(c === g ? 1 : 0);
      }
    const idx: number[] = [];
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N;
      idx.push(0, 1 + j, 1 + i);
      for (let k = 0; k < rows.length - 1; k++) {
        const [a, b, c, d] = [1 + k * N + i, 1 + k * N + j, 1 + (k + 1) * N + i, 1 + (k + 1) * N + j];
        idx.push(a, b, c, b, d, c);
      }
    }
    const land = new BufferGeometry();
    land.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
    land.setAttribute("color", new BufferAttribute(new Float32Array(col), 3));
    land.setAttribute("aLawn", new BufferAttribute(new Float32Array(lawn), 1));
    land.setIndex(idx);
    land.computeVertexNormals();
    return land;
  }, [zone, grass]);
  const walk = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (!useStore.getState().panel) moveTarget.current = [e.point.x, e.point.z];
  };
  return (
    <group position={[zone.pos[0], 0, zone.pos[1]]}>
      <mesh geometry={land} material={snowy ? snowyLandMat : landMat} receiveShadow renderOrder={1} onClick={walk} />
    </group>
  );
}

// ── roads ────────────────────────────────────────────────────────────────
const roadMat = ground("earth", { color: "#bfae8c" });

/** Smooth footpaths along bent lines. */
export function Lanes({ lines, width = 2.4 }: { lines: Vec2[][]; width?: number }) {
  const geo = useMemo(() => {
    const parts: Part[] = [];
    for (const line of lines)
      line.forEach((p, i) => {
        parts.push({ geo: new CylinderGeometry(width / 2, width / 2, 0.001, 20), color: "#fff", at: [p[0], 0.011, p[1]] });
        const q = line[i + 1];
        if (!q) return;
        const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
        const kit = new CylinderGeometry(0.5, 0.5, 0.001, 4, 1).rotateY(Math.PI / 4).scale(width * Math.SQRT2, 1, len * Math.SQRT2);
        parts.push({ geo: kit, color: "#fff", at: [(p[0] + q[0]) / 2, 0.011, (p[1] + q[1]) / 2], rot: [0, Math.atan2(q[0] - p[0], q[1] - p[1]), 0] });
      });
    return bake(parts);
  }, [lines, width]);
  return <mesh geometry={geo} material={roadMat} receiveShadow raycast={() => null} />;
}

/** Ring road, or part of one: `from`..`to` are degrees from +x toward +z. */
export function RingRoad({ at, r, from = 0, to = 360, width = 2.6 }: { at: Vec2; r: number; from?: number; to?: number; width?: number }) {
  const geo = useMemo(() => new RingGeometry(r - width / 2, r + width / 2, 128, 1, (-to * Math.PI) / 180, ((to - from) * Math.PI) / 180), [r, from, to, width]);
  return <mesh geometry={geo} material={roadMat} rotation={flat} position={[at[0], 0.012, at[1]]} receiveShadow raycast={() => null} />;
}

// ── airport and station ──────────────────────────────────────────────────
const glassMat = new MeshStandardMaterial({ color: "#7fa3b3", roughness: 0.12, metalness: 0.55 });
const WALL = "#f8f3e9";
const METAL = "#2a333b";
const OAK = "#b07f52";
const STONE = "#b9b3a8";

function airportParts(h: Hub) {
  const k = new Kit();
  const g = new Kit();
  const along = Math.atan2(-h.out[1], h.out[0]);
  k.frame(h.runway, along);
  // runway with centre dashes, thresholds and edge lights
  k.box(8.4, 0.06, RUNWAY_LENGTH + 2, "#565d63", 0, 0.03);
  for (let z = -15; z <= 15; z += 5) k.box(0.3, 0.02, 2.6, "#f4f1e8", 0, 0.07, z);
  for (const e of [-1, 1]) {
    for (let i = 0; i < 6; i++) k.box(0.5, 0.02, 2, "#f4f1e8", -2.5 + i, 0.07, e * 18.6);
    for (let z = -20; z <= 20; z += 5) k.pole(0.09, 0.11, 0.22, "#e9b44c", e * 4.4, 0.05, z, 6);
  }
  // terminal: local +z looks inland
  const yaw = Math.atan2(-h.out[0], -h.out[1]);
  k.frame(h.building, yaw);
  g.frame(h.building, yaw);
  k.box(12.6, 0.2, 5.4, STONE, 0, 0.1);
  k.box(12, 2.9, 4.4, WALL, 0, 1.65);
  g.box(10.6, 1.9, 4.5, "#fff", 0, 1.7);
  for (let i = 0; i <= 8; i++) k.box(0.1, 1.9, 4.6, METAL, -5.3 + i * 1.325, 1.7);
  // sliding doors in the middle of the front
  k.box(2.5, 2.3, 0.1, METAL, 0, 1.35, 2.3);
  for (const e of [-1, 1]) g.box(1.05, 2.05, 0.06, "#fff", e * 0.57, 1.3, 2.37);
  // upswept roof
  k.box(13.4, 0.22, 3.4, "#3f7d92", 0, 3.45, 1.4, -0.16);
  k.box(13.4, 0.22, 3, "#3f7d92", 0, 3.42, -1.5, 0.12);
  // control tower
  k.pole(0.8, 1.05, 6.6, WALL, -7.6, 0, -0.4, 14);
  k.pole(1.75, 1.2, 0.5, METAL, -7.6, 6.4, -0.4, 14);
  g.pole(1.95, 1.65, 1.2, "#fff", -7.6, 6.9, -0.4, 14);
  k.pole(1.5, 2.1, 0.35, "#c8553d", -7.6, 8.1, -0.4, 14);
  k.pole(0.05, 0.05, 1.6, METAL, -7.6, 8.4, -0.4, 5);
  // windsock and parked trolleys
  k.pole(0.06, 0.08, 3.4, METAL, 7.6, 0, 0.6, 6);
  k.add(new CylinderGeometry(0.34, 0.16, 1.7, 10).rotateZ(Math.PI / 2 - 0.15), "#d9682f", 8.5, 3.2, 0.6);
  for (const x of [3.6, 4.7]) k.box(0.8, 0.5, 1.2, "#e9b44c", x, 0.45, -3.4);
  return [k.bake(), g.bake()] as const;
}

function stationParts(h: Hub) {
  const k = new Kit();
  const g = new Kit();
  const yaw = Math.atan2(-h.out[0], -h.out[1]);
  k.frame(h.building, yaw);
  g.frame(h.building, yaw);
  k.box(13, 0.2, 5, STONE, 0, 0.1);
  k.box(12, 2.6, 3.8, "#e6c7a4", 0, 1.5);
  g.box(10.8, 1.5, 3.9, "#fff", 0, 1.45);
  for (let i = 0; i <= 6; i++) k.box(0.22, 2.2, 4, WALL, -5.4 + i * 1.8, 1.4);
  k.gable(13, 1.5, 5.2, "#a8483a", 0, 2.8);
  // clock tower
  k.box(2.4, 5.4, 2.4, "#e6c7a4", 0, 2.9, 1);
  k.box(2.7, 0.2, 2.7, WALL, 0, 5.6, 1);
  // double door at its foot
  k.box(1.9, 2.4, 0.1, WALL, 0, 1.4, 2.22);
  for (const e of [-1, 1]) {
    k.box(0.78, 2.15, 0.08, "#2f7f79", e * 0.42, 1.28, 2.27);
    g.box(0.5, 0.8, 0.04, "#fff", e * 0.42, 1.75, 2.32);
  }
  k.add(new CylinderGeometry(0.8, 0.8, 0.12, 24).rotateX(Math.PI / 2), "#fdfaf1", 0, 4.6, 2.24);
  k.box(0.08, 0.55, 0.05, METAL, 0, 4.8, 2.32);
  k.box(0.4, 0.08, 0.05, METAL, 0.18, 4.6, 2.32);
  k.add(new CylinderGeometry(0, 2, 1.7, 4).rotateY(Math.PI / 4), "#a8483a", 0, 6.55, 1);
  // platform between the two tracks, with a canopy on slim posts
  k.box(3.4, 0.36, 12, "#cfc7b8", 0, 0.18, -12);
  for (const e of [-1, 1]) k.box(0.22, 0.02, 12, "#e9b44c", e * 1.5, 0.37, -12);
  for (const z of [-7.5, -12, -16.5]) k.pole(0.08, 0.1, 3.1, METAL, 0, 0.3, z, 8);
  return { k, g };
}

function HubModel({ h }: { h: Hub }) {
  const near = useStore((s) => s.nearby === h.kind);
  const [solid, glass, canopy] = useMemo((): [BufferGeometry, BufferGeometry, BufferGeometry | null] => {
    if (h.kind === "airport") {
      const [solid, glass] = airportParts(h);
      return [solid, glass, null];
    }
    const { k, g } = stationParts(h);
    // the canopy's ridge runs along the platform, so it is turned a quarter from the station building
    const c = new Kit().frame([h.building[0] + h.out[0] * 12, h.building[1] + h.out[1] * 12], Math.atan2(-h.out[0], -h.out[1]) + Math.PI / 2);
    c.gable(12, 0.6, 4, "#2f7f79", 0, 3.4);
    return [k.bake(), g.bake(), c.bake()];
  }, [h]);
  return (
    <group>
      <mesh geometry={solid} material={furnitureMat} castShadow receiveShadow raycast={() => null} />
      <mesh geometry={glass} material={glassMat} raycast={() => null} />
      {canopy && <mesh geometry={canopy} material={furnitureMat} castShadow raycast={() => null} />}
      <NearLabel at={h.building} y={h.kind === "station" ? 8.6 : 5.2}>
        <span>{h.kind === "station" ? "🚆" : "✈️"}</span> {h.kind === "station" ? "기차역" : "공항"}
      </NearLabel>
      <SpotRing at={h.spot} near={near} />
    </group>
  );
}

export function Hubs({ zone }: { zone: ZoneId }) {
  return HUBS.filter((h) => h.zone === zone).map((h) => <HubModel key={h.kind} h={h} />);
}

// ── railways over the sea ────────────────────────────────────────────────
const SPAN = 7;
const deckGeo = new Kit()
  .box(2.7, 0.3, 1, "#a9adae", 0, -0.2)
  .box(0.14, 0.14, 1, "#59616a", -0.75, 0.02)
  .box(0.14, 0.14, 1, "#59616a", 0.75, 0.02)
  .box(0.16, 0.34, 1, "#c9ccc9", -1.3, 0)
  .box(0.16, 0.34, 1, "#c9ccc9", 1.3, 0)
  .bake();
const pierGeo = new Kit().box(1.1, 1, 0.9, "#b8b2a6", 0, 0.5).bake();

function Railway({ line }: { line: RailLine }) {
  const deck = useRef<InstancedMesh>(null);
  const piers = useRef<InstancedMesh>(null);
  const d = Math.hypot(line.to[0] - line.from[0], line.to[1] - line.from[1]);
  const n = Math.ceil(d / SPAN);
  useEffect(() => {
    const o = new Object3D();
    o.rotation.order = "YXZ";
    const step = d / n;
    const ux = (line.to[0] - line.from[0]) / d;
    const uz = (line.to[1] - line.from[1]) / d;
    let p = 0;
    for (let i = 0; i < n; i++) {
      const s = (i + 0.5) * step;
      const y0 = trackY(i * step, d);
      const y1 = trackY((i + 1) * step, d);
      const y = (y0 + y1) / 2;
      o.position.set(line.from[0] + ux * s, y, line.from[1] + uz * s);
      o.rotation.set(-Math.atan2(y1 - y0, step), Math.atan2(ux, uz), 0);
      o.scale.set(1, 1, step * 1.01);
      o.updateMatrix();
      deck.current!.setMatrixAt(i, o.matrix);
      if (i % 3 === 1 && y > 1) {
        o.position.y = -1.5;
        o.rotation.x = 0;
        o.scale.set(1, y + 1.2, 1);
        o.updateMatrix();
        piers.current!.setMatrixAt(p++, o.matrix);
      }
    }
    piers.current!.count = p;
    for (const m of [deck.current!, piers.current!]) {
      m.instanceMatrix.needsUpdate = true;
      m.computeBoundingSphere();
    }
  }, [line, d, n]);
  return (
    <>
      <instancedMesh ref={deck} args={[deckGeo, furnitureMat, n]} castShadow receiveShadow raycast={() => null} />
      <instancedMesh ref={piers} args={[pierGeo, furnitureMat, n]} castShadow raycast={() => null} />
    </>
  );
}

export function Railways() {
  const near = useZone((s) => s.near);
  return RAIL_LINES.filter((l) => near.includes(l.a) || near.includes(l.b)).map((l) => <Railway key={`${l.a}-${l.b}`} line={l} />);
}

// ── continents ───────────────────────────────────────────────────────────
const LOOK: Record<Region, { trees: TreeKind[]; count: number; accent: string }> = {
  asia: { trees: ["broad", "pine", "blossom", "blossom"], count: 150, accent: "#b5476b" },
  europe: { trees: ["pine", "pine", "broad", "autumn"], count: 150, accent: "#4d6a9c" },
  africa: { trees: ["acacia", "acacia", "palm"], count: 60, accent: "#c2702d" },
  oceania: { trees: ["palm", "acacia", "broad"], count: 65, accent: "#2f8f8a" },
  samerica: { trees: ["palm", "broad", "broad"], count: 95, accent: "#3f8f4f" },
  namerica: { trees: ["pine", "autumn", "autumn", "pine"], count: 80, accent: "#a8483a" },
};

function islandTrees(zone: Zone, region: Region): Tree[] {
  const { trees, count } = LOOK[region];
  const sites = LANDMARKS.filter((l) => l.region === region).map((l) => {
    const v = viewPoint(l);
    const f = viewDir(l);
    // the camera's line of sight behind the viewpoint stays open too
    return { at: l.pos, v, end: [v[0] + f[0] * 30, v[1] + f[1] * 30] as Vec2 };
  });
  const roads = ringRoads(region);
  const lamps = lampsOf(region);
  const rnd = seeded(42 + Math.round(Math.abs(zone.pos[0]) + zone.r));
  const out: Tree[] = [];
  // first the trees that belong to a landmark, turned with it
  for (const l of LANDMARKS.filter((q) => q.region === region)) {
    const [fx, fz] = viewDir(l);
    for (const t of siteOf(SHAPES[l.id]).trees) out.push({ x: l.pos[0] + t.x * fz + t.z * fx, z: l.pos[1] - t.x * fx + t.z * fz, s: t.s, kind: t.kind, rot: rnd() * Math.PI * 2 });
  }
  const own = out.length;
  for (let guard = 0; out.length < count + own && guard < 9000; guard++) {
    const a = rnd() * Math.PI * 2;
    const r = 13 + Math.sqrt(rnd()) * (coastR(zone, a) - 16);
    if (roads.some((q) => Math.abs(q - r) < 2.8)) continue;
    const x = zone.pos[0] + Math.cos(a) * r;
    const z = zone.pos[1] + Math.sin(a) * r;
    if (!clearOfTransit(x, z, 2.5) || !clearOfLamps(lamps, x, z)) continue;
    if (HUBS.some((h) => h.zone === zone.id && distToSegment(x, z, zone.pos, h.spot) < 3)) continue;
    if (sites.some((s) => Math.hypot(x - s.at[0], z - s.at[1]) < 8.5 || distToSegment(x, z, s.v, s.end) < 3)) continue;
    // palms like the beach
    const kind = coastR(zone, a) - r < 9 && trees.includes("palm") ? "palm" : trees[Math.floor(rnd() * trees.length)];
    out.push({ x, z, s: 0.75 + rnd() * 0.65, kind, rot: rnd() * Math.PI * 2 });
  }
  return out;
}

const pavingMat = ground("slabs", { vertexColors: true, color: "#cbc5b9" });

/** Round paved square in the middle of a continent, with flags in its colour. */
function Square({ zone, accent }: { zone: Zone; accent: string }) {
  const geo = useMemo(() => {
    const parts: Part[] = [];
    const ring = (a: number, b: number, color: string, y: number, n = 1) => {
      for (let i = 0; i < n; i++) {
        const w = (Math.PI * 2) / n;
        parts.push({ geo: new RingGeometry(a, b, n > 1 ? 4 : 64, 1, i * w, n > 1 ? w * 0.985 : w), color: n > 1 && i % 2 ? "#cfc7b8" : color, at: [zone.pos[0], y, zone.pos[1]], rot: flat });
      }
    };
    ring(0, 9, "#8d867a", 0.018);
    ring(0, 2.6, accent, 0.022);
    ring(2.7, 6, "#ddd6c8", 0.022, 28);
    ring(6.1, 8.8, "#e0d9cc", 0.022, 40);
    const k = new Kit();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      k.frame([zone.pos[0] + Math.cos(a) * 8.2, zone.pos[1] + Math.sin(a) * 8.2], -a);
      k.pole(0.05, 0.07, 4.2, METAL, 0, 0, 0, 6);
      k.box(0.06, 2, 0.75, i % 2 ? "#f4efe4" : accent, 0, 3.1, 0.42);
    }
    // globe on a stone plinth
    k.frame(zone.pos);
    k.pole(1.1, 1.3, 0.7, STONE, 0, 0, 0, 20);
    k.pole(0.12, 0.2, 0.6, METAL, 0, 0.7, 0, 8);
    k.add(new IcosahedronGeometry(1, 3), "#4b9fb4", 0, 2.2, 0);
    for (const [x, y, z, r] of [
      [0.5, 2.6, 0.62, 0.46],
      [-0.6, 2.4, 0.5, 0.5],
      [0.2, 1.75, -0.7, 0.48],
      [-0.3, 2.85, -0.45, 0.42],
    ])
      k.add(new IcosahedronGeometry(r, 1), "#6f9549", x, y, z);
    const props = k.bake();
    return { floor: bake(parts), props };
  }, [zone, accent]);
  return (
    <>
      <mesh geometry={geo.floor} material={pavingMat} receiveShadow raycast={() => null} />
      <mesh geometry={geo.props} material={furnitureMat} castShadow raycast={() => null} />
      <NearLabel at={zone.pos} y={5.4} within={46}>
        <span>{zone.emoji}</span> {zone.name}
      </NearLabel>
    </>
  );
}

function Continent({ zone }: { zone: Zone }) {
  const region = zone.id as Region;
  const trees = useMemo(() => islandTrees(zone, region), [zone, region]);
  const lanes = useMemo<Vec2[][]>(() => {
    return HUBS.filter((h) => h.zone === zone.id).map((h) => [zone.pos, h.spot]);
  }, [zone]);
  return (
    <>
      <Land zone={zone} />
      {ringRoads(region).map((r) => (
        <RingRoad key={r} at={zone.pos} r={r} />
      ))}
      <Lanes lines={lanes} />
      <Square zone={zone} accent={LOOK[region].accent} />
      <Trees items={trees} />
      <Hubs zone={zone.id} />
    </>
  );
}

export function Continents() {
  const near = useZone((s) => s.near);
  return ZONES.filter((z) => z.id !== "village" && z.id !== "park" && z.id !== "dino").map((z) => (
    <InSlices key={z.id} on={near.includes(z.id)}>
      <Continent zone={z} />
    </InSlices>
  ));
}

// ── clouds passed while flying ───────────────────────────────────────────
const PUFFS = 150;
const CELL = 360;

/** Clouds only appear during a flight. They repeat every CELL units around the camera. */
export function FlightClouds() {
  const g = useRef<Group>(null);
  const m = useRef<InstancedMesh>(null);
  const puffs = useMemo(() => {
    const rnd = seeded(515);
    let c = [0, 0, 0];
    return Array.from({ length: PUFFS }, (_, i) => {
      if (i % 5 === 0) c = [rnd() * CELL, 14 + rnd() * 26, rnd() * CELL];
      return { x: c[0] + (rnd() - 0.5) * 15, y: c[1] + rnd() * 2, z: c[2] + (rnd() - 0.5) * 9, s: 3 + rnd() * 3.4 };
    });
  }, []);
  const o = useMemo(() => new Object3D(), []);
  useFrame(({ camera }) => {
    if (!g.current || !m.current) return;
    g.current.visible = !!trip.current && isFlight(trip.current.mode);
    if (!g.current.visible) return;
    const wrap = (v: number, c: number) => ((((v - c) % CELL) + CELL * 1.5) % CELL) - CELL / 2 + c;
    puffs.forEach((p, i) => {
      o.position.set(wrap(p.x, camera.position.x), p.y, wrap(p.z, camera.position.z));
      // keep the lens clear
      const gone = o.position.distanceTo(camera.position) < 16;
      o.scale.set(p.s, p.s * 0.55, p.s * 0.8).multiplyScalar(gone ? 0 : 1);
      o.updateMatrix();
      m.current!.setMatrixAt(i, o.matrix);
    });
    m.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <group ref={g} visible={false}>
      <instancedMesh ref={m} args={[undefined, undefined, PUFFS]} frustumCulled={false} raycast={() => null}>
        <icosahedronGeometry args={[1, 2]} />
        <meshStandardMaterial color="#ffffff" roughness={1} emissive="#dfe9ee" emissiveIntensity={0.35} />
      </instancedMesh>
    </group>
  );
}
