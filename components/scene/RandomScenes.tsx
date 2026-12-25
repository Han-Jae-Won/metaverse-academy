"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentType } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import {
  AdditiveBlending,
  BoxGeometry,
  BufferGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  Float32BufferAttribute,
  IcosahedronGeometry,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  OctahedronGeometry,
  PlaneGeometry,
  SphereGeometry,
  Vector3,
  type Group,
  type InstancedMesh,
  type Material,
  type PerspectiveCamera,
} from "three";
import { FIRST_GAP, GAP, SCENES, between, pickScene, seasonOf, type SceneId } from "@/lib/randomScenes";
import { LANDMARKS, LANDMARK_RADIUS } from "@/lib/landmarks";
import { myPos } from "@/lib/multiplayer";
import { useStore } from "@/lib/store";
import { useStudy } from "@/lib/study";
import { paletteFor, useTimeOfDay } from "@/lib/timeOfDay";
import { reducedMotion } from "@/lib/motion";
import { bake, type Part } from "./bake";
import { BUILDINGS, resolveCollision } from "./layout";
import { PET_MODELS } from "./Pet";
import { trip } from "./Trip";

/**
 * One running scene. Scenes are drawn in the player's screen space at the moment they start:
 * +x is screen right, -z is away from the camera, and the origin is where the player stood.
 */
type Run = {
  id: SceneId;
  key: number;
  pos: [number, number];
  yaw: number;
  /** Seconds since the scene started. */
  t: number;
  dur: number;
  /** 1 = left to right, -1 = right to left. */
  dir: number;
  /** Half of the visible width at depth z, so scenes start off screen on phones and PCs alike. */
  half: (z: number) => number;
  /** Depth of the lane for things that must not pass through buildings. */
  lane: number;
};
type SceneProps = { run: Run };

let runKey = 0;
const view = new Vector3();

function startRun(id: SceneId, camera: PerspectiveCamera): Run | null {
  camera.getWorldDirection(view);
  const yaw = Math.atan2(-view.x, -view.z);
  const back = Math.hypot(camera.position.x - myPos.x, camera.position.z - myPos.z);
  const tan = Math.tan((camera.fov * Math.PI) / 360) * camera.aspect;
  const half = (z: number) => Math.max(3, (back - z) * tan);
  const run: Run = { id, key: ++runKey, pos: [myPos.x, myPos.z], yaw, t: 0, dur: 0, dir: Math.random() < 0.5 ? 1 : -1, half, lane: 0 };
  const lanes = LANES[id];
  if (lanes) {
    const free = lanes.z.filter((z) => laneIsFree(run, z, lanes.blocked));
    if (!free.length) return null;
    run.lane = free[Math.floor(Math.random() * free.length)];
  }
  run.dur = DURATION[id](run);
  return run;
}

/** On the ground: anything a student would bump into. */
const blockedOnGround = (x: number, z: number) => {
  const [cx, cz] = resolveCollision(x, z, 0.4);
  return Math.hypot(cx - x, cz - z) > 0.01;
};
/** At balloon height: only the taller buildings and the monuments are in the way. */
const blockedInAir = (x: number, z: number) =>
  BUILDINGS.some((b) => b.size[1] > 4.6 && Math.abs(x - b.pos[0]) < b.size[0] / 2 + 2.2 && Math.abs(z - b.pos[1]) < b.size[2] / 2 + 2.2) ||
  LANDMARKS.some((l) => Math.hypot(x - l.pos[0], z - l.pos[1]) < LANDMARK_RADIUS + 2.2);

/** Whether a straight line across the screen at depth z is clear. */
function laneIsFree(run: Run, z: number, blocked: (x: number, z: number) => boolean) {
  const cos = Math.cos(run.yaw);
  const sin = Math.sin(run.yaw);
  const w = run.half(z) + 2;
  for (let x = -w; x <= w; x += 1) {
    const wx = run.pos[0] + x * cos + z * sin;
    const wz = run.pos[1] - x * sin + z * cos;
    if (blocked(wx, wz)) return false;
  }
  return true;
}

const LANES: Partial<Record<SceneId, { z: number[]; blocked: (x: number, z: number) => boolean }>> = {
  critter: { z: [-3, -4.5, -6, 3], blocked: blockedOnGround },
  hotAir: { z: [-2, -4, -6, -8, -11], blocked: blockedInAir },
};

/** Position along a screen crossing that starts and ends `pad` beyond the edges. */
const cross = (run: Run, z: number, speed: number, pad: number, t = run.t) => run.dir * (speed * t - run.half(z) - pad);
const crossTime = (run: Run, z: number, speed: number, pad: number) => (2 * (run.half(z) + pad)) / speed;

const DURATION: Record<SceneId, (r: Run) => number> = {
  birds: (r) => crossTime(r, -12, 6, 5),
  butterflies: () => 14,
  hotAir: (r) => crossTime(r, r.lane, 1.9, 3),
  paperPlane: (r) => crossTime(r, -5, 4.5, 2) + 1.4,
  critter: (r) => crossTime(r, r.lane, 3, 2) + CRITTER_REST,
  bubbles: () => 12,
  season: () => 15,
  meteors: () => 6,
  fireflies: () => 16,
  lanterns: () => 20,
  fireworks: () => 10,
};

/** Plays one small scene near the player every so often, never while they are studying or reading a panel. */
export function RandomScenes() {
  const [run, setRun] = useState<Run | null>(null);
  const wait = useRef(between(FIRST_GAP));
  const recent = useRef<SceneId[]>([]);
  const forced = useRef<SceneId | null>(null);
  const camera = useThree((s) => s.camera) as PerspectiveCamera;

  useEffect(() => {
    // Test hook, like Player's: ?debug=1 lets a check play one scene and step through it.
    if (!new URLSearchParams(window.location.search).has("debug")) return;
    Object.assign(window, { __scenes: { ids: Object.keys(SCENES), play: (id: SceneId) => (forced.current = id) } });
  }, []);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.1);
    if (forced.current) {
      const next = startRun(forced.current, camera);
      forced.current = null;
      if (next) setRun(next);
      return;
    }
    if (run) {
      run.t += dt;
      if (run.t >= run.dur) {
        wait.current = between(GAP);
        setRun(null);
      }
      return;
    }
    if (useStore.getState().panel || trip.current || useStudy.getState().mode !== "idle" || reducedMotion()) return;
    wait.current -= dt;
    if (wait.current > 0) return;
    const id = pickScene(paletteFor(useTimeOfDay.getState().mode).phase, recent.current);
    recent.current = [id, ...recent.current].slice(0, 2);
    const next = startRun(id, camera);
    if (next) setRun(next);
    else wait.current = 1; // no room for it here, try a different one
  });

  if (!run) return null;
  const Scene = VIEWS[run.id];
  return (
    // Geometries and materials are shared between runs, so they must survive unmounting.
    <group key={run.key} position={[run.pos[0], 0, run.pos[1]]} rotation={[0, run.yaw, 0]} dispose={null}>
      <Scene run={run} />
    </group>
  );
}

const o = new Object3D();
o.rotation.order = "YXZ"; // heading, then pitch, then roll

/** Many copies of one shape in a single draw call; `place` positions the shared object `o` for copy i. */
function Swarm({ n, geo, mat, colors, place }: { n: number; geo: BufferGeometry; mat: Material; colors?: string[]; place: (i: number) => void }) {
  const ref = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current!;
    if (colors) {
      const c = new Color();
      for (let i = 0; i < n; i++) m.setColorAt(i, c.set(colors[i % colors.length]));
    }
    return () => void m.dispose();
  }, [n, colors]);
  useFrame(() => {
    const m = ref.current;
    if (!m) return;
    for (let i = 0; i < n; i++) {
      o.position.set(0, 0, 0);
      o.rotation.set(0, 0, 0);
      o.scale.setScalar(1);
      place(i);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={ref} args={[geo, mat, n]} frustumCulled={false} raycast={() => null} />;
}

/** Random numbers fixed for the life of one scene: rand[i][k] is in 0..1. */
function useRand(n: number, k: number) {
  return useMemo(() => Array.from({ length: n }, () => Array.from({ length: k }, () => Math.random())), [n, k]);
}

/** 0 → 1 → 0 over the scene, with soft ends. */
const envelope = (run: Run, edge: number) => Math.min(1, run.t / edge, Math.max(0, (run.dur - run.t) / edge));

const solid = (color = "#ffffff") => new MeshStandardMaterial({ color, roughness: 0.75, side: DoubleSide });
const whiteMat = solid();
/** Butterflies keep their colours whichever way the wings tilt. */
const brightMat = new MeshBasicMaterial({ color: "#ffffff", side: DoubleSide });
const bakedMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.7 });
const glowMat = new MeshBasicMaterial({ color: "#ffffff", toneMapped: false });
const streakMat = new MeshBasicMaterial({ color: "#e6f1ff", toneMapped: false, transparent: true, opacity: 0.9, blending: AdditiveBlending, depthWrite: false, fog: false });
const bubbleMat = new MeshStandardMaterial({ roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.6, depthWrite: false });
const dotGeo = new OctahedronGeometry(1, 0);

/** Flat triangles in the ground plane; wings hinge along z at x = 0. */
function flat(points: number[]) {
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(points, 3));
  g.computeVertexNormals();
  return g;
}

type Flight = { x: number; y: number; z: number; yaw: number; pitch?: number; flap: number };

/** Winged things: one draw call for the bodies, one for all wings. */
function Flyers({ n, size, wing, wingMat = whiteMat, body, bodyMat, colors, path }: { n: number; size: number; wing: BufferGeometry; wingMat?: Material; body: BufferGeometry; bodyMat: Material; colors: string[]; path: (i: number) => Flight }) {
  const wingColors = useMemo(() => Array.from({ length: n * 2 }, (_, i) => colors[(i >> 1) % colors.length]), [n, colors]);
  const at = (i: number) => {
    const f = path(i);
    o.position.set(f.x, f.y, f.z);
    o.rotation.set(f.pitch ?? 0, f.yaw, 0);
    o.scale.setScalar(size);
    return f;
  };
  return (
    <>
      <Swarm n={n} geo={body} mat={bodyMat} place={at} />
      <Swarm
        n={n * 2}
        geo={wing}
        mat={wingMat}
        colors={wingColors}
        place={(i) => {
          const side = i % 2 ? 1 : -1;
          const f = at(i >> 1);
          o.rotation.z = side * f.flap;
          o.scale.x = side * size;
        }}
      />
    </>
  );
}

const birdWing = flat([0, 0, 0.28, 0, 0, -0.22, 0.62, 0, 0.16, 0.62, 0, 0.16, 0, 0, -0.22, 0.62, 0, -0.16, 0.62, 0, 0.16, 0.62, 0, -0.16, 1.35, 0, -0.28]);
const birdBody = bake([
  { geo: new ConeGeometry(0.15, 0.75, 7), color: "#f4f1ea", rot: [-Math.PI / 2, 0, 0], at: [0, 0, -0.2] },
  { geo: new SphereGeometry(0.16, 8, 6), color: "#f4f1ea", at: [0, 0.02, 0.22] },
  { geo: new ConeGeometry(0.05, 0.2, 5), color: "#e79a3c", rot: [Math.PI / 2, 0, 0], at: [0, 0.02, 0.45] },
]);
const BIRD_COLORS = ["#ffffff"];

function Birds({ run }: SceneProps) {
  const n = 9;
  const rnd = useRand(n, 3);
  return (
    <Flyers
      n={n}
      size={1.3}
      wing={birdWing}
      body={birdBody}
      bodyMat={bakedMat}
      colors={BIRD_COLORS}
      path={(i) => {
        // V formation behind the leader
        const row = Math.ceil(i / 2);
        const side = i % 2 ? 1 : -1;
        const t = run.t;
        const glide = Math.sin(t * 0.9 + rnd[i][0]) > 0.55 ? 0.15 : 1;
        return {
          x: cross(run, -12, 6, 5) - run.dir * row * 1.7 + Math.sin(t * 1.3 + i) * 0.15,
          y: 6.6 + Math.sin(t * 0.8 + rnd[i][1]) * 0.3 + Math.sin(t * 1.7 + i) * 0.12,
          z: -10 + side * row * 1.5 + rnd[i][2] * 0.4,
          yaw: (run.dir * Math.PI) / 2,
          flap: Math.sin(t * 9 + rnd[i][0] * 6) * 0.65 * glide + 0.12,
        };
      }}
    />
  );
}

const butterflyWing = flat([0, 0, 0.1, 0.75, 0, 0.75, 0.9, 0, 0.2, 0, 0, 0.1, 0.9, 0, 0.2, 0, 0, -0.1, 0, 0, -0.1, 0.65, 0, -0.1, 0.5, 0, -0.65]);
const butterflyBody = bake([{ geo: new CylinderGeometry(0.05, 0.03, 0.8, 5), color: "#3b2f2a", rot: [Math.PI / 2, 0, 0] }]);
const BUTTERFLY_COLORS = ["#f6a93b", "#7cc4f0", "#f7e27a", "#f08bb0", "#fdfaf2"];

function Butterflies({ run }: SceneProps) {
  const n = 6;
  const rnd = useRand(n, 4);
  return (
    <Flyers
      n={n}
      size={0.55}
      wing={butterflyWing}
      wingMat={brightMat}
      body={butterflyBody}
      bodyMat={bakedMat}
      colors={BUTTERFLY_COLORS}
      path={(i) => {
        const [a, b, c, d] = rnd[i];
        const at = (t: number) => {
          const out = 1 - envelope(run, 2.5); // arrive from the sides, leave the same way
          const r = 1.6 + a * 1.8 + out * run.half(0) * 1.3;
          const w = t * (0.55 + b * 0.35) + c * 6.28;
          return [Math.cos(w) * r, Math.sin(w * 1.3) * r * 0.55 - 0.6] as const;
        };
        const [x, z] = at(run.t);
        const [x2, z2] = at(run.t + 0.05);
        return {
          x,
          z,
          y: 1.7 + d * 1.6 + Math.sin(run.t * 2.3 + a * 6) * 0.35 + Math.sin(run.t * 7 + c * 6) * 0.08,
          yaw: Math.atan2(x2 - x, z2 - z),
          pitch: -0.35,
          flap: 0.35 + Math.sin(run.t * 17 + b * 6) * 0.95,
        };
      }}
    />
  );
}

const hotAirGeo = (() => {
  const parts: Part[] = [];
  const tones = ["#e2574c", "#f6efe0", "#efb44a", "#f6efe0"];
  for (let i = 0; i < 12; i++) {
    const g = new SphereGeometry(1.7, 3, 14, (i * Math.PI) / 6, Math.PI / 6);
    const p = g.getAttribute("position");
    // pinch the lower half toward the mouth
    for (let v = 0; v < p.count; v++) {
      const y = p.getY(v);
      if (y < 0) p.setXYZ(v, p.getX(v) * (1 + y * 0.13), y * 1.3, p.getZ(v) * (1 + y * 0.13));
    }
    g.computeVertexNormals();
    parts.push({ geo: g, color: tones[i % 4] });
  }
  parts.push({ geo: new BoxGeometry(0.75, 0.5, 0.75), color: "#a8743f", at: [0, -3.3, 0] });
  parts.push({ geo: new BoxGeometry(0.83, 0.09, 0.83), color: "#7a4f28", at: [0, -3.05, 0] });
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) parts.push({ geo: new CylinderGeometry(0.018, 0.018, 1.2, 4), color: "#5b4632", at: [x * 0.36, -2.5, z * 0.36] });
  parts.push({ geo: new SphereGeometry(0.17, 8, 6), color: "#ffe4c4", at: [0.1, -2.82, 0.1] });
  return bake(parts);
})();

function HotAirBalloon({ run }: SceneProps) {
  const g = useRef<Group>(null);
  useFrame(() => {
    g.current?.position.set(cross(run, run.lane, 1.9, 3), 8.6 + Math.sin(run.t * 0.6) * 0.35, run.lane);
    g.current?.rotation.set(Math.sin(run.t * 0.7) * 0.03, run.t * 0.12, Math.sin(run.t * 0.9) * 0.04);
  });
  return (
    <group ref={g} position={[0, -50, 0]}>
      <mesh geometry={hotAirGeo} material={bakedMat} castShadow raycast={() => null} />
    </group>
  );
}

const paperGeo = flat([0, 0, 0.9, -0.6, 0.08, -0.6, -0.08, 0, -0.6, 0, 0, 0.9, 0.08, 0, -0.6, 0.6, 0.08, -0.6, 0, 0, 0.9, 0, -0.28, -0.6, -0.08, 0, -0.6, 0, 0, 0.9, 0.08, 0, -0.6, 0, -0.28, -0.6]);
const paperMat = new MeshStandardMaterial({ color: "#ffffff", roughness: 0.9, side: DoubleSide, flatShading: true, emissive: "#ffffff", emissiveIntensity: 0.12 });

/** Glides across, with one loop in the middle. */
function PaperPlane({ run }: SceneProps) {
  const loop = 1.4;
  const place = () => {
    const mid = crossTime(run, -5, 4.5, 2) / 2;
    const inLoop = Math.min(1, Math.max(0, (run.t - mid) / loop));
    const a = inLoop * Math.PI * 2;
    const fly = run.t - inLoop * loop;
    o.position.set(cross(run, -5, 4.5, 2, fly) + run.dir * Math.sin(a) * 1.5, 3.9 + Math.sin(fly * 1.4) * 0.45 + (1 - Math.cos(a)) * 1.5, -5 + a * 0.12);
    o.rotation.set(-a - Math.cos(fly * 1.4) * 0.14, (run.dir * Math.PI) / 2, Math.sin(fly * 1.9) * 0.3);
    o.scale.setScalar(1.5);
  };
  return <Swarm n={1} geo={paperGeo} mat={paperMat} place={place} />;
}

const CRITTER_REST = 2.4;

/** A small animal trots by, stops to look at you, then goes on. */
function Critter({ run }: SceneProps) {
  const g = useRef<Group>(null);
  const kind = useMemo(() => ["bunny", "cat", "dog", "penguin", "chick"][Math.floor(Math.random() * 5)], []);
  useFrame(() => {
    if (!g.current) return;
    const stop = crossTime(run, run.lane, 3, 2) * 0.55;
    const resting = run.t > stop && run.t < stop + CRITTER_REST;
    const walk = run.t < stop ? run.t : Math.max(stop, run.t - CRITTER_REST);
    const hop = kind === "bunny" ? 0.45 : 0.16;
    const y = resting ? Math.max(0, Math.sin((run.t - stop) * 9)) * (run.t - stop > 1.4 ? 0.25 : 0) : Math.abs(Math.sin(run.t * (kind === "bunny" ? 7 : 11))) * hop;
    g.current.position.set(cross(run, run.lane, 3, 2, walk), y, run.lane);
    const turn = resting ? Math.min(1, (run.t - stop) * 5, (stop + CRITTER_REST - run.t) * 5) : 0;
    g.current.rotation.y = ((run.dir * Math.PI) / 2) * (1 - turn);
  });
  return (
    <group ref={g} position={[0, -50, 0]} scale={1.5}>
      {PET_MODELS[kind]()}
    </group>
  );
}

const bubbleGeo = new IcosahedronGeometry(1, 2);
const BUBBLE_COLORS = ["#cfeaff", "#ffd9ee", "#e3dcff", "#d8fff0"];

function Bubbles({ run }: SceneProps) {
  const n = 28;
  const rnd = useRand(n, 5);
  return (
    <Swarm
      n={n}
      geo={bubbleGeo}
      mat={bubbleMat}
      colors={BUBBLE_COLORS}
      place={(i) => {
        const [a, b, c, d, e] = rnd[i];
        const life = 4.5 + d * 2;
        const k = (run.t - a * (run.dur - life)) / life;
        const alive = k > 0 && k < 1;
        o.position.set((b - 0.5) * run.half(0) * 1.3 + Math.sin(run.t * 1.4 + a * 9) * 0.4, 0.3 + k * 6.5, 1.5 - c * 8);
        // grow in, then pop at the end
        o.scale.setScalar(alive ? (0.16 + e * 0.28) * Math.min(1, k * 8) * (k > 0.97 ? 1.35 : 1) : 0);
      }}
    />
  );
}

const petalGeo = new PlaneGeometry(0.2, 0.28);
const SEASON_COLORS = {
  spring: ["#ffc9dc", "#ffe3ec", "#ffb3cd"],
  summer: ["#8fbf5a", "#b5d56f", "#6fa347"],
  autumn: ["#e08a2e", "#c9512b", "#ebb542"],
  winter: ["#ffffff", "#eaf4ff"],
};

/** Petals in spring, leaves in summer and autumn, snow in winter. */
function SeasonGust({ run }: SceneProps) {
  const season = useMemo(() => seasonOf(new Date().getMonth() + 1), []);
  const snow = season === "winter";
  const n = snow ? 150 : 64;
  const rnd = useRand(n, 5);
  return (
    <Swarm
      n={n}
      geo={snow ? dotGeo : petalGeo}
      mat={whiteMat}
      colors={SEASON_COLORS[season]}
      place={(i) => {
        const [a, b, c, d, e] = rnd[i];
        const z = 4 - b * 18;
        const w = run.half(z) + 1;
        const wind = run.dir * (snow ? 0.5 : 2.6) * run.t;
        const x = (((a * 2 * w + wind) % (2 * w)) + 2 * w) % (2 * w);
        const fall = snow ? 1.3 + c * 0.7 : 0.7 + c * 0.5;
        const y = 9 - ((d * 9 + run.t * fall) % 9);
        o.position.set(x - w + Math.sin(run.t * 1.5 + e * 6) * 0.35, y, z);
        if (!snow) o.rotation.set(run.t * (1 + e * 2), a * 6 + run.t, run.t * (0.6 + d));
        o.scale.setScalar((snow ? 0.075 + e * 0.07 : 1.3 + e * 0.8) * envelope(run, 2) * Math.min(1, (9 - y) * 2, y * 4));
      }}
    />
  );
}

const streakGeo = new ConeGeometry(0.07, 7, 5).rotateX(-Math.PI / 2); // tail along -z

function Meteors({ run }: SceneProps) {
  const n = 4;
  const rnd = useRand(n, 3);
  return (
    <Swarm
      n={n}
      geo={streakGeo}
      mat={streakMat}
      place={(i) => {
        const [a, b, c] = rnd[i];
        const k = (run.t - 0.3 - i * 1.25 - a * 0.3) / 1;
        const z = -26 - b * 14;
        const w = run.half(z);
        o.position.set(run.dir * (-w * 0.8 + c * w * 0.5 + k * 20), 13 - k * 5.5, z);
        o.rotation.set(0.27, (run.dir * Math.PI) / 2, 0);
        o.scale.setScalar(k > 0 && k < 1 ? Math.sin(k * Math.PI) : 0);
      }}
    />
  );
}

const FIREFLY_COLORS = ["#f4ff8a", "#d8ff70", "#fff0a0"];

function Fireflies({ run }: SceneProps) {
  const n = 34;
  const rnd = useRand(n, 5);
  return (
    <Swarm
      n={n}
      geo={dotGeo}
      mat={glowMat}
      colors={FIREFLY_COLORS}
      place={(i) => {
        const [a, b, c, d, e] = rnd[i];
        const t = run.t;
        o.position.set((a - 0.5) * run.half(0) * 1.7 + Math.sin(t * (0.4 + d * 0.4) + e * 6) * 1.3, 0.5 + c * 2.6 + Math.sin(t * 0.9 + a * 6) * 0.4, 4 - b * 12 + Math.cos(t * 0.5 + d * 6) * 1.1);
        const blink = Math.max(0.12, Math.sin(t * (1.6 + e) + d * 6));
        o.scale.setScalar(0.13 * blink * envelope(run, 2));
      }}
    />
  );
}

const lanternGeo = bake([
  { geo: new CylinderGeometry(0.42, 0.3, 0.85, 10), color: "#ffb45c" },
  { geo: new CylinderGeometry(0.3, 0.42, 0.14, 10), color: "#ffd08a", at: [0, 0.49, 0] },
  { geo: new CylinderGeometry(0.31, 0.31, 0.05, 10), color: "#8a4a1c", at: [0, -0.44, 0] },
]);
const lanternMat = new MeshBasicMaterial({ vertexColors: true, toneMapped: false });

function Lanterns({ run }: SceneProps) {
  const n = 11;
  const rnd = useRand(n, 5);
  return (
    <Swarm
      n={n}
      geo={lanternGeo}
      mat={lanternMat}
      place={(i) => {
        const [a, b, c, d, e] = rnd[i];
        const k = run.t - a * 7;
        const z = -2 - b * 13;
        o.position.set(((i + 0.5) / n - 0.5 + (c - 0.5) * 0.06) * run.half(z) * 1.6 + Math.sin(k * 0.6 + d * 6) * 0.4, 0.4 + Math.max(0, k) * (0.95 + e * 0.25), z);
        o.rotation.set(Math.sin(k * 0.8 + d * 6) * 0.08, 0, Math.cos(k * 0.7 + e * 6) * 0.08);
        o.scale.setScalar((0.75 + e * 0.4) * Math.min(1, Math.max(0, k)) * Math.min(1, (run.dur - run.t) / 1.5));
      }}
    />
  );
}

const SHELLS = 6;
const SPARKS = 46;
const SHELL_TONES = ["#ffd35c", "#ff7a8a", "#7fd4ff", "#c79bff", "#8ff0a8", "#ffffff"];

function Fireworks({ run }: SceneProps) {
  const shells = useRand(SHELLS, 3);
  const { colors, dirs } = useMemo(() => {
    const first = Math.floor(Math.random() * SHELL_TONES.length);
    return {
      colors: Array.from({ length: SHELLS * SPARKS }, (_, i) => SHELL_TONES[(first + Math.floor(i / SPARKS)) % SHELL_TONES.length]),
      // evenly spread over a sphere
      dirs: Array.from({ length: SPARKS }, (_, i) => {
        const y = 1 - (2 * (i + 0.5)) / SPARKS;
        const r = Math.sqrt(1 - y * y);
        return [Math.cos(i * 2.4) * r, y, Math.sin(i * 2.4) * r];
      }),
    };
  }, []);
  return (
    <Swarm
      n={SHELLS * SPARKS}
      geo={dotGeo}
      mat={glowMat}
      colors={colors}
      place={(i) => {
        const s = Math.floor(i / SPARKS);
        const j = i % SPARKS;
        const [a, b, c] = shells[s];
        const z = -6 - b * 8;
        const x = (a - 0.5) * run.half(z) * 1.2;
        const top = 7 + c * 1.6;
        const t = run.t - s * 1.25;
        if (t < 0 || t > 2.7) return o.scale.setScalar(0);
        if (t < 0.8) {
          // rising: a short tail of sparks
          const k = Math.max(0, t - (j % 6) * 0.03) / 0.8;
          o.position.set(x, top * (1 - (1 - k) * (1 - k)), z);
          o.scale.setScalar(j < 6 ? 0.14 - j * 0.018 : 0);
          return;
        }
        const k = (t - 0.8) / 1.9;
        const r = 3.4 * (1 - Math.pow(1 - k, 3));
        const [dx, dy, dz] = dirs[j];
        o.position.set(x + dx * r, top + dy * r - k * k * 1.6, z + dz * r);
        o.scale.setScalar(0.19 * (1 - k * k) * (k > 0.55 ? 0.6 + 0.4 * Math.sin(t * 40 + j) : 1));
      }}
    />
  );
}

const VIEWS: Record<SceneId, ComponentType<SceneProps>> = {
  birds: Birds,
  butterflies: Butterflies,
  hotAir: HotAirBalloon,
  paperPlane: PaperPlane,
  critter: Critter,
  bubbles: Bubbles,
  season: SeasonGust,
  meteors: Meteors,
  fireflies: Fireflies,
  lanterns: Lanterns,
  fireworks: Fireworks,
};
