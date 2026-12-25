"use client";

import { useMemo, useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { CircleGeometry, CylinderGeometry, IcosahedronGeometry, MeshStandardMaterial, PlaneGeometry, SphereGeometry, TorusGeometry, type Group, type Mesh } from "three";
import { GREEN_R, HALF_FAIRWAY, HALF_HOLE, HOLES, cupOf, offLine, teeOf } from "@/lib/golf";
import {
  CLUBHOUSE,
  FOOT_R,
  GOLF_ENTRY,
  KEEPER_HALF,
  MAZE,
  MAZE_IN,
  MAZE_OUT,
  PARK,
  PITCH,
  TRAMPOLINES,
  TRAMPOLINE_R,
  inMaze,
  keepers,
  mazeWalls,
  stepFootball,
  type Football,
} from "@/lib/park";
import { tap } from "@/lib/ambient";
import { TEE_RINGS, isGolf, useLeisure } from "@/lib/leisure";
import { myPos } from "@/lib/multiplayer";
import { today, useStore } from "@/lib/store";
import { BRIDGE, coastR, distToSegment, zoneOf, type Vec2 } from "@/lib/world/map";
import { bake, type Part } from "./bake";
import { GolfBall } from "./GolfBall";
import { Lanes, Land, NearLabel } from "./Islands";
import { Kit } from "./kit";
import { seeded } from "./layout";
import { SpotRing, furnitureMat } from "./Plaza";
import { moveTarget } from "./Player";
import { Trees, type Tree, type TreeKind } from "./Trees";

const WHITE = "#f8f3e9";
const METAL = "#2a333b";
const OAK = "#b07f52";
const STONE = "#b9b3a8";
const flat: [number, number, number] = [-Math.PI / 2, 0, 0];
const noHit = () => null;
const world = ([x, z]: Vec2): Vec2 => [PARK[0] + x, PARK[1] + z];

/** Footpaths of the island. */
const LANES: Vec2[][] = (
  [
    [[0, -65], [0, -9], [7, -4]],
    [[0, -33.2], [-17, -33.2]],
    [[0, -33.2], [18.6, -33.2]],
    [[1.15 + 29, -21.8], [27, -17.5], [0, -17]],
  ] as Vec2[][]
).map((l) => l.map(world));

/** The play island: park golf in the south, football, trampolines and a maze by the bridge. */
export function Park({ lampsOn }: { lampsOn: boolean }) {
  const trees = useMemo(parkTrees, []);
  return (
    <>
      <Land zone={zoneOf("park")} />
      <Lanes lines={LANES} width={2.6} />
      <Course />
      <Clubhouse lampsOn={lampsOn} />
      <TeeRings />
      <GolfBall />
      <Pitch />
      <Maze />
      <Trampolines />
      <Trees items={trees} />
    </>
  );
}

// ── bridge ───────────────────────────────────────────────────────────────
/** Wooden footbridge between the village and the play island. */
export function Bridge() {
  const geo = useMemo(() => {
    const k = new Kit();
    const len = BRIDGE.to - BRIDGE.from;
    k.frame([0, (BRIDGE.from + BRIDGE.to) / 2]);
    const n = Math.round(len / 0.62);
    for (let i = 0; i < n; i++) k.box(BRIDGE.half * 2, 0.1, 0.56, i % 3 ? "#b98a5c" : "#c79a6b", 0, 0, -len / 2 + (i + 0.5) * (len / n));
    for (const e of [-1, 1]) {
      const x = e * (BRIDGE.half - 0.08);
      for (let i = 0; i <= 9; i++) {
        const z = -len / 2 + (i * len) / 9;
        k.pole(0.09, 0.11, 3, "#7f5539", x, -2, z, 8);
        k.add(new SphereGeometry(0.13, 8, 6), WHITE, x, 1.05, z);
      }
      k.box(0.09, 0.09, len, OAK, x, 0.86, 0);
      k.box(0.06, 0.06, len, OAK, x, 0.48, 0);
    }
    return k.bake();
  }, []);
  const walk = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (!useStore.getState().panel) moveTarget.current = [e.point.x, e.point.z];
  };
  return (
    <>
      <mesh geometry={geo} material={furnitureMat} castShadow receiveShadow onClick={walk} />
      <NearLabel at={[0, BRIDGE.from - 5]} y={3.4} within={34}>
        <span>⛳</span> 놀이섬 가는 다리
      </NearLabel>
    </>
  );
}

// ── golf course ──────────────────────────────────────────────────────────
function courseGeometry() {
  const lawn: Part[] = [];
  const disc = (x: number, z: number, r: number, color: string, y: number) => lawn.push({ geo: new CircleGeometry(r, 36), color, at: [PARK[0] + x, y, PARK[1] + z], rot: flat });
  const strip = (a: Vec2, b: Vec2, w: number, color: string, y: number, cap = true) => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    lawn.push({ geo: new PlaneGeometry(w, len).rotateX(-Math.PI / 2), color, at: [PARK[0] + (a[0] + b[0]) / 2, y, PARK[1] + (a[1] + b[1]) / 2], rot: [0, Math.atan2(b[0] - a[0], b[1] - a[1]), 0] });
    if (cap) for (const p of [a, b]) disc(p[0], p[1], w / 2, color, y);
  };
  const k = new Kit();
  HOLES.forEach((h, n) => {
    for (let i = 1; i < h.line.length; i++) {
      const [a, b] = [h.line[i - 1], h.line[i]];
      strip(a, b, HALF_HOLE * 2, "#6b9640", 0.013);
      strip(a, b, HALF_FAIRWAY * 2, "#8dbb52", 0.019);
      // mowing stripes
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const at = (d: number): Vec2 => [a[0] + ((b[0] - a[0]) * d) / len, a[1] + ((b[1] - a[1]) * d) / len];
      for (let d = 1.5; d + 1.5 < len; d += 3) strip(at(d), at(d + 1.5), HALF_FAIRWAY * 2, "#9ac75e", 0.023, false);
    }
    const [cx, cz] = cupOf(h);
    disc(cx, cz, GREEN_R + 0.25, "#79a848", 0.027);
    disc(cx, cz, GREEN_R, "#a9d672", 0.031);
    disc(cx, cz, 0.4, "#f6f2e4", 0.036);
    disc(cx, cz, 0.33, "#1c241d", 0.04);
    if (h.slope) {
      // arrows on the green point down the slope
      const yaw = Math.atan2(h.slope[0], h.slope[1]);
      for (const [r, s] of [[-2.2, -1.4], [-2.2, 1.4], [1.5, -1.4], [1.5, 1.4]])
        lawn.push({
          geo: new CircleGeometry(0.34, 3).rotateZ(-Math.PI / 2).rotateX(-Math.PI / 2),
          color: "#7fb14c",
          at: [PARK[0] + cx + Math.sin(yaw) * r + Math.cos(yaw) * s, 0.036, PARK[1] + cz + Math.cos(yaw) * r - Math.sin(yaw) * s],
          rot: [0, yaw, 0],
        });
    }
    for (const [x, z, r] of h.sand ?? []) {
      disc(x, z, r + 0.16, "#cdb98a", 0.035);
      disc(x, z, r, "#ecdcae", 0.039);
    }
    for (const [x, z, r] of h.water ?? []) {
      disc(x, z, r + 0.2, "#b9a98a", 0.035);
      disc(x, z, r, "#4b9fb4", 0.039);
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        k.frame(world([x + Math.cos(a) * (r + 0.15), z + Math.sin(a) * (r + 0.15)]), a);
        k.add(new IcosahedronGeometry(0.2 + (i % 3) * 0.05, 0), i % 2 ? "#a8a29a" : "#8f8a80", 0, 0.05, 0);
      }
    }
    // tee: mat, markers and a number post
    const [tx, tz] = teeOf(h);
    const yaw = Math.atan2(h.line[1][0] - tx, h.line[1][1] - tz);
    k.frame(world([tx, tz]), yaw);
    k.box(2.2, 0.05, 1.7, "#3f7a4b", 0, 0.03, -0.1);
    for (const e of [-1, 1]) k.add(new SphereGeometry(0.13, 10, 8), "#d6504f", e * 0.95, 0.14, 0.6);
    // flag: one colour per par
    k.frame(world([cx, cz]));
    k.pole(0.025, 0.03, 2.9, WHITE, 0, 0, 0, 6);
    k.add(new CylinderGeometry(0.42, 0.42, 0.03, 3).rotateX(Math.PI / 2).rotateZ(-Math.PI / 2).scale(1.25, 0.8, 1), FLAG[h.par], 0.5, 2.5, 0);
    // white stakes along the edge
    for (let i = 1; i < h.line.length; i++) {
      const [a, b] = [h.line[i - 1], h.line[i]];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const nx = -(b[1] - a[1]) / len;
      const nz = (b[0] - a[0]) / len;
      for (let d = 1; d < len; d += 4)
        for (const e of [-1, 1]) {
          const p: Vec2 = [a[0] + ((b[0] - a[0]) * d) / len + nx * e * HALF_HOLE, a[1] + ((b[1] - a[1]) * d) / len + nz * e * HALF_HOLE];
          if (offLine(h, p) < HALF_HOLE - 0.05) continue;
          k.frame(world(p));
          k.box(0.09, 0.42, 0.09, WHITE, 0, 0.21, 0);
        }
    }
  });
  return [bake(lawn), k.bake()] as const;
}
const FLAG: Record<number, string> = { 3: "#e9b44c", 4: "#d6504f", 5: "#3f6fb0" };
const lawnMat = new MeshStandardMaterial({ vertexColors: true, roughness: 1 });

function Course() {
  const [lawn, props] = useMemo(courseGeometry, []);
  const playing = useStore((s) => isGolf(s.panel));
  return (
    <>
      <mesh geometry={lawn} material={lawnMat} receiveShadow raycast={noHit} />
      <mesh geometry={props} material={furnitureMat} castShadow raycast={noHit} />
      {!playing && HOLES.map((h, i) => (
        <NearLabel key={i} at={world(cupOf(h))} y={3.7} within={26} scale={20}>
          {i + 1}번 홀
        </NearLabel>
      ))}
    </>
  );
}

function TeeRings() {
  const nearby = useStore((s) => s.nearby);
  const playing = useStore((s) => isGolf(s.panel));
  if (playing) return null;
  return (
    <>
      {TEE_RINGS.map((at, i) => (
        <SpotRing key={i} at={at} r={1.05} near={nearby === `golf:${i + 1}`} />
      ))}
      <SpotRing at={GOLF_ENTRY} near={nearby === "golf"} />
    </>
  );
}

function Clubhouse({ lampsOn }: { lampsOn: boolean }) {
  const [solid, glass] = useMemo(() => {
    const k = new Kit().frame(CLUBHOUSE.pos, Math.PI);
    const g = new Kit().frame(CLUBHOUSE.pos, Math.PI);
    const { w, d } = CLUBHOUSE;
    k.box(w + 0.6, 0.2, d + 1.8, STONE, 0, 0.1, 0.6);
    k.box(w, 2.7, d, WHITE, 0, 1.5);
    k.gable(w + 1.2, 1.7, d + 1.6, "#3f6b4c", 0, 2.8, 0.2);
    k.gable(w + 0.02, 1.35, d - 0.02, WHITE, 0, 2.82);
    g.box(w - 1.2, 1.7, 0.1, "#fff", 0, 1.5, d / 2 + 0.02);
    for (let i = 0; i <= 5; i++) k.box(0.1, 1.8, 0.14, METAL, -(w - 1.2) / 2 + (i * (w - 1.2)) / 5, 1.5, d / 2 + 0.04);
    for (const x of [-w / 2 + 0.2, w / 2 - 0.2]) k.pole(0.09, 0.1, 2.8, OAK, x, 0.2, d / 2 + 1, 8);
    // rack with park golf clubs
    k.box(1.8, 0.08, 0.3, OAK, -2.4, 0.95, d / 2 + 0.5);
    for (let i = 0; i < 5; i++) {
      k.pole(0.02, 0.02, 0.95, METAL, -3.1 + i * 0.35, 0.3, d / 2 + 0.55, 5);
      k.box(0.15, 0.14, 0.28, ["#b5542f", "#3f6fb0", "#e9b44c"][i % 3], -3.1 + i * 0.35, 0.28, d / 2 + 0.62);
    }
    // basket of balls
    k.pole(0.3, 0.24, 0.4, OAK, 2.6, 0.2, d / 2 + 0.6, 12);
    for (let i = 0; i < 7; i++) k.add(new SphereGeometry(0.11, 8, 6), ["#d6504f", "#ffffff", "#e9b44c", "#3f6fb0"][i % 4], 2.6 + Math.cos(i * 0.9) * 0.15, 0.62 + (i === 6 ? 0.1 : 0), d / 2 + 0.6 + Math.sin(i * 0.9) * 0.15);
    return [k.bake(), g.bake()];
  }, []);
  return (
    <>
      <mesh geometry={solid} material={furnitureMat} castShadow receiveShadow raycast={noHit} />
      <mesh geometry={glass} raycast={noHit}>
        <meshStandardMaterial color="#86a7b2" roughness={0.2} metalness={0.3} emissive="#ffcf87" emissiveIntensity={lampsOn ? 0.9 : 0.03} />
      </mesh>
      <NearLabel at={CLUBHOUSE.pos} y={6} within={60}>
        <span>⛳</span> 파크 골프장
      </NearLabel>
    </>
  );
}

// ── football ─────────────────────────────────────────────────────────────
const ballGeo = (() => {
  const parts: Part[] = [{ geo: new SphereGeometry(FOOT_R, 20, 14), color: "#fbfaf5" }];
  const spots = new IcosahedronGeometry(1, 0).getAttribute("position");
  const done = new Set<string>();
  for (let i = 0; i < spots.count; i++) {
    const [x, y, z] = [spots.getX(i), spots.getY(i), spots.getZ(i)];
    const key = `${x.toFixed(2)},${y.toFixed(2)},${z.toFixed(2)}`;
    if (done.has(key)) continue;
    done.add(key);
    parts.push({ geo: new SphereGeometry(0.13, 7, 5), color: "#2a333b", at: [x * (FOOT_R - 0.09), y * (FOOT_R - 0.09), z * (FOOT_R - 0.09)] });
  }
  return bake(parts);
})();

function Pitch() {
  const [px, pz] = PITCH.pos;
  const { halfX, halfZ, goalHalf } = PITCH;
  const [ground, props, keeper] = useMemo(() => {
    const g: Part[] = [];
    const rect = (x: number, z: number, w: number, d: number, color: string, y: number) => g.push({ geo: new PlaneGeometry(w, d).rotateX(-Math.PI / 2), color, at: [x, y, z] });
    for (let i = 0; i < 10; i++) rect(-halfX + (i + 0.5) * 2, 0, 2, halfZ * 2, i % 2 ? "#5f9a45" : "#6ca84f", 0.016);
    const line = (x: number, z: number, w: number, d: number) => rect(x, z, w, d, "#f4f7ee", 0.024);
    for (const e of [-1, 1]) {
      line(0, e * halfZ, halfX * 2, 0.14);
      line(e * halfX, 0, 0.14, halfZ * 2);
      line(e * (halfX - 2.4), 0, 0.12, 6.4);
      for (const s of [-1, 1]) line(e * (halfX - 1.2), s * 3.2, 2.4, 0.12);
    }
    line(0, 0, 0.12, halfZ * 2);
    g.push({ geo: new TorusGeometry(1.9, 0.06, 3, 40).scale(1, 1, 0.05).rotateX(-Math.PI / 2), color: "#f4f7ee", at: [0, 0.024, 0] });
    const k = new Kit();
    for (const e of [-1, 1]) {
      // goal: frame and net
      const x = e * halfX;
      for (const z of [-goalHalf, goalHalf]) {
        k.pole(0.08, 0.08, 1.9, WHITE, x, 0, z, 8);
        k.box(1.1, 0.04, 0.04, WHITE, x + e * 0.55, 0.05, z);
      }
      k.box(0.15, 0.15, goalHalf * 2 + 0.15, WHITE, x, 1.9, 0);
      for (let i = 0; i <= 8; i++) k.box(0.02, 1.9, 0.02, "#dfe6e6", x + e * 1.05, 0.95, -goalHalf + (i * goalHalf) / 4);
      for (let i = 1; i <= 4; i++) k.box(0.02, 0.02, goalHalf * 2, "#dfe6e6", x + e * 1.05, i * 0.45, 0);
      for (let i = 0; i <= 8; i++) k.box(1.05, 0.02, 0.02, "#dfe6e6", x + e * 0.53, 1.85, -goalHalf + (i * goalHalf) / 4);
      // low rail round the pitch, open for walkers
      for (let i = -4; i <= 4; i++) k.pole(0.05, 0.06, 0.5, OAK, i * (halfX / 4), 0, e * (halfZ + 0.35), 6);
      k.box(halfX * 2, 0.07, 0.07, OAK, 0, 0.45, e * (halfZ + 0.35));
    }
    const body = (tone: string) => new Kit().box(0.22, 1.25, KEEPER_HALF * 2, tone, 0, 0.72, 0).add(new SphereGeometry(0.3, 14, 10), "#ffe4c4", 0, 1.6, 0).box(0.26, 0.24, KEEPER_HALF * 2 + 0.5, WHITE, 0, 1.12, 0).box(0.5, 0.1, 0.7, METAL, 0, 0.06, 0).bake();
    return [bake(g), k.bake(), [body("#d6504f"), body("#3f6fb0")]];
  }, [halfX, halfZ, goalHalf]);

  const mesh = useRef<Mesh>(null);
  const men = useRef<Group>(null);
  const b = useRef<Football>({ x: 0, z: 0, vx: 0, vz: 0 });
  const wait = useRef(0);
  const last = useRef<Vec2>([0, 0]);
  const idle = useRef(0);
  useFrame(({ clock }, raw) => {
    const dt = Math.min(raw, 0.1);
    const f = b.current;
    const kz = keepers(clock.elapsedTime);
    men.current?.children.forEach((m, i) => (m.position.z = kz[i]));
    const mx = myPos.x - px;
    const mz = myPos.z - pz;
    const vx = (mx - last.current[0]) / Math.max(dt, 0.001);
    const vz = (mz - last.current[1]) / Math.max(dt, 0.001);
    last.current = [mx, mz];
    if (wait.current > 0) {
      wait.current -= dt;
      if (wait.current <= 0) b.current = { x: 0, z: 0, vx: 0, vz: 0 };
    } else {
      const dx = f.x - mx;
      const dz = f.z - mz;
      const d = Math.hypot(dx, dz);
      const v = Math.min(11, Math.hypot(vx, vz));
      if (d < FOOT_R + 0.5 && v > 0.5) {
        // off the foot: mostly where you run, a little away from you
        const ux = (vx / Math.hypot(vx, vz)) * 0.6 + (dx / (d || 1)) * 0.4;
        const uz = (vz / Math.hypot(vx, vz)) * 0.6 + (dz / (d || 1)) * 0.4;
        const n = Math.hypot(ux, uz) || 1;
        const speed = v * 1.55 + 1;
        if (speed > Math.hypot(f.vx, f.vz) + 2) tap(180, 0.25);
        f.vx = (ux / n) * speed;
        f.vz = (uz / n) * speed;
        idle.current = 0;
      }
      let goal: -1 | 0 | 1 = 0;
      for (let left = dt; left > 0 && !goal; left -= 1 / 120) goal = stepFootball(f, Math.min(left, 1 / 120), kz);
      if (goal) {
        wait.current = 1.6;
        tap(660, 0.25);
        tap(990, 0.25, 0.12);
        useLeisure.getState().goal();
        useStore.getState().playEmote("cheer");
      }
      // a ball left in a corner comes back to the middle
      idle.current += dt;
      if (idle.current > 9 && (f.x || f.z)) wait.current = 0.01;
    }
    const m = mesh.current;
    if (m) {
      m.position.set(f.x, FOOT_R, f.z);
      m.rotation.x += f.vz * dt * 2.4;
      m.rotation.z -= f.vx * dt * 2.4;
    }
  });
  return (
    <group position={[px, 0, pz]}>
      <mesh geometry={ground} material={lawnMat} receiveShadow raycast={noHit} />
      <mesh geometry={props} material={furnitureMat} castShadow raycast={noHit} />
      <group ref={men}>
        {[-1, 1].map((e, i) => (
          <mesh key={e} geometry={keeper[i]} material={furnitureMat} position={[e * (halfX - 0.7), 0, 0]} castShadow raycast={noHit} />
        ))}
      </group>
      <mesh ref={mesh} geometry={ballGeo} material={furnitureMat} castShadow raycast={noHit} />
      <group position={[-px, 0, -pz]}>
        <NearLabel at={[px, pz + halfZ]} y={4} within={46}>
          <span>⚽</span> 축구장 · 공에 달려가면 차요
        </NearLabel>
      </group>
    </group>
  );
}

// ── maze ─────────────────────────────────────────────────────────────────
const HEDGE = 1.35;
function Maze() {
  const day = today();
  const geo = useMemo(() => {
    const k = new Kit();
    const rnd = seeded(91);
    for (const [x0, x1, z0, z1] of mazeWalls(day)) {
      const w = x1 - x0;
      const d = z1 - z0;
      k.frame([(x0 + x1) / 2, (z0 + z1) / 2]);
      k.box(w, HEDGE, d, "#4f7d3a", 0, HEDGE / 2);
      k.box(w + 0.05, 0.14, d + 0.05, "#6a9b4a", 0, HEDGE);
      for (let i = 0; i < Math.max(w, d) * 1.3; i++) k.add(new IcosahedronGeometry(0.09, 0), ["#e58fb1", "#f7f2e6", "#7fb055"][i % 3], (rnd() - 0.5) * w, HEDGE + 0.06, (rnd() - 0.5) * d);
    }
    // sandy floor, and an arch at either end
    k.frame(MAZE).box(18.4, 0.03, 18.4, "#dccfae", 0, 0.005);
    for (const [at, yaw, tone] of [
      [MAZE_IN, Math.PI / 2, "#2f7f79"],
      [MAZE_OUT, 0, "#c8553d"],
    ] as const) {
      k.frame(at, yaw);
      for (const e of [-1, 1]) k.pole(0.1, 0.12, 2.9, WHITE, e * 1.15, 0, 0, 8);
      k.box(2.7, 0.5, 0.16, tone, 0, 2.9, 0);
      k.box(2.9, 0.1, 0.3, WHITE, 0, 3.2, 0);
    }
    return k.bake();
  }, [day]);
  const started = useRef<number | null>(null);
  const before = useRef<Vec2>([0, 0]);
  useFrame(({ clock }) => {
    const { x, z } = myPos;
    const was = inMaze(...before.current);
    const is = inMaze(x, z);
    const jumped = Math.hypot(x - before.current[0], z - before.current[1]) > 3;
    before.current = [x, z];
    if (jumped) started.current = null;
    if (was === is || jumped) return;
    if (is && Math.abs(z - MAZE_IN[1]) < 1.2 && x < MAZE[0]) {
      started.current = clock.elapsedTime;
      useStore.getState().showToast("🌿 미로 출발! 남쪽 빨간 문으로 나가요");
      return;
    }
    if (!is && started.current !== null && Math.abs(x - MAZE_OUT[0]) < 1.2 && z > MAZE[1]) {
      useLeisure.getState().mazeDone(clock.elapsedTime - started.current);
      useStore.getState().playEmote("cheer");
    }
    if (!is) started.current = null;
  });
  return (
    <>
      <mesh geometry={geo} material={furnitureMat} castShadow receiveShadow raycast={noHit} />
      <NearLabel at={MAZE_IN} y={4.3} within={44}>
        <span>🌿</span> 오늘의 미로
      </NearLabel>
    </>
  );
}

// ── trampolines ──────────────────────────────────────────────────────────
function Trampolines() {
  const geo = useMemo(() => {
    const k = new Kit();
    TRAMPOLINES.forEach((p, n) => {
      k.frame(p);
      const tone = ["#c8553d", "#2f7f79", "#e9b44c"][n % 3];
      k.pole(TRAMPOLINE_R - 0.35, TRAMPOLINE_R - 0.35, 0.05, "#2f3a44", 0, 0.47, 0, 32);
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        k.add(new CylinderGeometry(TRAMPOLINE_R, TRAMPOLINE_R, 0.14, 4, 1, false, a, Math.PI / 8), i % 2 ? WHITE : tone, 0, 0.42, 0);
      }
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        k.pole(0.06, 0.06, 0.42, METAL, Math.cos(a) * (TRAMPOLINE_R - 0.15), 0, Math.sin(a) * (TRAMPOLINE_R - 0.15), 6);
      }
    });
    return k.bake();
  }, []);
  return (
    <>
      <mesh geometry={geo} material={furnitureMat} castShadow receiveShadow raycast={noHit} />
      <NearLabel at={[TRAMPOLINES[1][0] + 4.4, TRAMPOLINES[1][1]]} y={2.2} within={40}>
        <span>🤸</span> 트램펄린
      </NearLabel>
    </>
  );
}

// ── trees ────────────────────────────────────────────────────────────────
/** The obstacles of the course, a loose ring along the shore, and a few in the gaps between holes. */
function parkTrees(): Tree[] {
  const rnd = seeded(1204);
  const zone = zoneOf("park");
  const out: Tree[] = [];
  const add = (x: number, z: number, s: number, kind: TreeKind) => out.push({ x: PARK[0] + x, z: PARK[1] + z, s, kind, rot: rnd() * 6 });
  for (const h of HOLES) for (const [x, z] of h.trees ?? []) add(x, z, 0.8, "pine");
  const free = (x: number, z: number, gap: number) =>
    HOLES.every((h) => {
      const [t, n] = h.line;
      const d = Math.hypot(n[0] - t[0], n[1] - t[1]);
      // also behind the tee, where the camera stands
      return offLine(h, [x, z]) > HALF_HOLE + gap && distToSegment(x, z, t, [t[0] - ((n[0] - t[0]) / d) * 9, t[1] - ((n[1] - t[1]) / d) * 9]) > 2.6;
    }) &&
    LANES.every((l) => l.every((p, i) => !i || distToSegment(PARK[0] + x, PARK[1] + z, l[i - 1], p) > 2.4 + gap)) &&
    !(z < -14 && z > -56 && x > -42 && x < 42) &&
    // the lawn at the bridge stays open
    !(z < -44 && Math.abs(x) < 17) &&
    !(Math.abs(x + 9) < 8 && z > -19 && z < 0);
  const kinds: TreeKind[] = ["broad", "pine", "blossom", "autumn"];
  for (let guard = 0; out.length < 85 && guard < 6000; guard++) {
    const a = rnd() * Math.PI * 2;
    const edge = coastR(zone, a) - 7.5;
    const r = rnd() < 0.55 ? edge - rnd() * 3 : Math.sqrt(rnd()) * edge;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    if (!free(x, z, 0.9) || out.some((t) => Math.hypot(t.x - PARK[0] - x, t.z - PARK[1] - z) < 2.6)) continue;
    add(x, z, 0.55 + rnd() * 0.35, kinds[Math.floor(rnd() * kinds.length)]);
  }
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2 + rnd() * 0.15;
    const r = coastR(zone, a) - 5.2;
    if (Math.abs(Math.cos(a) * r) > 6) add(Math.cos(a) * r, Math.sin(a) * r, 0.85 + rnd() * 0.3, "palm");
  }
  return out;
}
