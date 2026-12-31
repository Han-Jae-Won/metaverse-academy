"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Color, Object3D, Shape, ShapeGeometry, type InstancedMesh } from "three";
import { offshore } from "@/lib/world/map";
import { SURF_SPOT } from "@/lib/sea";
import { reducedMotion } from "@/lib/motion";
import { dolphinGeo, fishGeo } from "./seaModels";
import { SEA_Y } from "./Islands";

/**
 * Fish in the sea. The water is split into squares and each square always holds the same animals,
 * so the sea is alive along every coast and under the train without storing anything.
 * Only the squares closest to the camera are drawn.
 */
const CELL = 17;
const SIGHT = 88;
/** Closest a school comes to the shoreline, so nothing swims through the beach. */
const SHORE_GAP = 6.5;
const MAX_CELLS = 18;
const SCHOOL = 9;
const POD = 3;
const RINGS = 40;

const SCHOOL_TONES = ["#b9905a", "#a8a06a", "#aebcc0", "#a97868", "#7f9ea6"];

/** Always a school here: both sides of the footbridge south of the village, where people look down at the water. */
const BY_THE_BRIDGE: [number, number][] = [
  [-16, 83],
  [16, 83],
];
/** Under the bridge itself nothing leaps. */
const underBridge = (x: number, z: number) => Math.abs(x) < 9 && z > 62 && z < 102;

type Cell = { x: number; z: number; d: number; seed: number; school: boolean; jumper: boolean; pod: boolean };

/** 0..1, always the same for the same square. */
function rand(i: number, j: number, n: number) {
  const s = Math.sin(i * 127.1 + j * 311.7 + n * 74.7) * 43758.5453;
  return s - Math.floor(s);
}

function cellsAround(cx: number, cz: number): Cell[] {
  const out: Cell[] = [];
  for (const [x, z] of BY_THE_BRIDGE) {
    const d = Math.hypot(x - cx, z - cz);
    if (d < SIGHT && offshore(x, z) > 5) out.push({ x, z, d, seed: x < 0 ? 0.21 : 0.63, school: true, jumper: true, pod: false });
  }
  const n = Math.ceil(SIGHT / CELL);
  const ci = Math.round(cx / CELL);
  const cj = Math.round(cz / CELL);
  for (let i = ci - n; i <= ci + n; i++)
    for (let j = cj - n; j <= cj + n; j++) {
      const x = (i + (rand(i, j, 1) - 0.5) * 0.5) * CELL;
      const z = (j + (rand(i, j, 2) - 0.5) * 0.5) * CELL;
      const d = Math.hypot(x - cx, z - cz);
      if (d > SIGHT) continue;
      const off = offshore(x, z);
      if (off < SHORE_GAP || Math.hypot(x - SURF_SPOT[0], z - SURF_SPOT[1]) < 34 || underBridge(x, z) || BY_THE_BRIDGE.some((b) => Math.hypot(b[0] - x, b[1] - z) < 11)) continue;
      const pod = off > 15 && rand(i, j, 3) < 0.2;
      out.push({ x, z, d, seed: rand(i, j, 4), pod, school: !pod && rand(i, j, 5) < 0.75, jumper: !pod && rand(i, j, 6) < 0.6 });
    }
  return out.sort((a, b) => a.d - b.d).slice(0, MAX_CELLS);
}

/** Outline of a fish lying flat, nose toward +z: all you can see of one through the water. */
const shadeGeo = (() => {
  const rim = [[0, 0.56], [0.09, 0.36], [0.12, 0.08], [0.06, -0.28], [0.02, -0.42], [0.09, -0.62], [0, -0.55], [-0.09, -0.62], [-0.02, -0.42], [-0.06, -0.28], [-0.12, 0.08], [-0.09, 0.36]];
  const s = new Shape();
  rim.forEach(([x, z], i) => (i ? s.lineTo(x, -z) : s.moveTo(x, -z)));
  return new ShapeGeometry(s).rotateX(-Math.PI / 2);
})();
const o = new Object3D();
o.rotation.order = "YXZ";
const tone = new Color();

export function SeaLife() {
  const fish = useRef<InstancedMesh>(null);
  const shoals = useRef<InstancedMesh>(null);
  const dolphins = useRef<InstancedMesh>(null);
  const rings = useRef<InstancedMesh>(null);
  const cells = useRef<Cell[]>([]);
  const next = useRef(0);

  useFrame(({ clock, camera }) => {
    const f = fish.current;
    const p = dolphins.current;
    const h = shoals.current;
    const r = rings.current;
    if (!f || !p || !r || !h) return;
    const t = clock.elapsedTime;
    if (t >= next.current) {
      next.current = t + 0.4;
      cells.current = cellsAround(camera.position.x, camera.position.z);
    }
    const calm = reducedMotion();
    let nf = 0;
    let nh = 0;
    let np = 0;
    let nr = 0;
    const put = (m: InstancedMesh, i: number, color?: string) => {
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      if (color) m.setColorAt(i, tone.set(color));
    };
    const ring = (x: number, z: number, age: number, size: number) => {
      if (age < 0 || age > 1 || nr >= RINGS) return;
      o.position.set(x, SEA_Y + 0.05, z);
      o.rotation.set(-Math.PI / 2, 0, 0);
      o.scale.setScalar(size * (0.25 + age) * (age > 0.8 ? (1 - age) * 5 : 1));
      put(r, nr++);
    };
    /** One leap of `air` seconds every `every` seconds, along a heading, with a splash at both ends. Returns false while under water. */
    const leap = (x: number, z: number, yaw: number, time: number, every: number, air: number, far: number, high: number, splash: number) => {
      const s = time % every;
      const sx = Math.sin(yaw);
      const sz = Math.cos(yaw);
      ring(x - (sx * far) / 2, z - (sz * far) / 2, s / 1.1, splash);
      ring(x + (sx * far) / 2, z + (sz * far) / 2, (s - air) / 1.1, splash);
      if (s > air) return false;
      const u = s / air;
      o.position.set(x + sx * far * (u - 0.5), SEA_Y - 0.25 + 4 * high * u * (1 - u), z + sz * far * (u - 0.5));
      o.rotation.set(-Math.atan2(4 * high * (1 - 2 * u), far), yaw, 0);
      return true;
    };

    for (const c of cells.current) {
      const turn = c.seed < 0.5 ? 1 : -1;
      if (c.school) {
        // the school circles its spot, each fish a little apart and wagging
        for (let k = 0; k < SCHOOL; k++) {
          const a = turn * (t * 0.26 + k * 0.17) + c.seed * 40;
          const rad = 3.1 + ((k * 7) % 5) * 0.5 + Math.sin(t * 0.5 + k) * 0.2;
          // seen through the water, a fish is a dark shape without depth
          o.position.set(c.x + Math.cos(a) * rad, SEA_Y + 0.035, c.z + Math.sin(a) * rad);
          o.rotation.set(0, -a + (turn > 0 ? 0 : Math.PI) + Math.sin(t * 7 + k * 1.7) * 0.16, 0);
          const s = 1.25 + (k % 3) * 0.25;
          o.scale.set(s * 1.5, 0.01, s);
          put(h, nh++);
        }
      }
      if (calm) continue;
      if (c.jumper) {
        const every = 4.5 + c.seed * 4;
        const time = t + c.seed * 50;
        const yaw = Math.floor(time / every) * 2.4 + c.seed * 6;
        if (leap(c.x, c.z, yaw, time, every, 1.05, 3.4, 2, 1.3)) {
          o.scale.setScalar(1.9);
          put(f, nf++, SCHOOL_TONES[Math.floor(c.seed * 31) % SCHOOL_TONES.length]);
        }
      }
      if (c.pod) {
        // dolphins travel round a wide circle, leaping one after another
        for (let k = 0; k < POD; k++) {
          const every = 3.4;
          const time = t + c.seed * 30 - k * 0.45;
          const a = turn * Math.floor(time / every) * 0.75 + c.seed * 6;
          const rad = 6 + k * 1.5;
          const yaw = -a + (turn > 0 ? 0 : Math.PI);
          if (leap(c.x + Math.cos(a) * rad, c.z + Math.sin(a) * rad, yaw, time, every, 1.5, 5.6, 2.3, 2)) {
            o.scale.setScalar(1.25 - k * 0.12);
            put(p, np++);
          }
        }
      }
    }
    for (const [m, n] of [
      [f, nf],
      [h, nh],
      [p, np],
      [r, nr],
    ] as const) {
      m.count = n;
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  });

  return (
    <>
      <instancedMesh ref={fish} args={[fishGeo, undefined, MAX_CELLS]} frustumCulled={false} raycast={() => null}>
        <meshStandardMaterial vertexColors roughness={0.28} />
      </instancedMesh>
      <instancedMesh ref={shoals} args={[shadeGeo, undefined, MAX_CELLS * SCHOOL]} frustumCulled={false} raycast={() => null}>
        <meshBasicMaterial color="#0c2a33" transparent opacity={0.5} depthWrite={false} />
      </instancedMesh>
      <instancedMesh ref={dolphins} args={[dolphinGeo, undefined, MAX_CELLS * POD]} frustumCulled={false} raycast={() => null}>
        <meshStandardMaterial vertexColors roughness={0.3} />
      </instancedMesh>
      <instancedMesh ref={rings} args={[undefined, undefined, RINGS]} frustumCulled={false} raycast={() => null}>
        <ringGeometry args={[0.8, 1, 28]} />
        <meshBasicMaterial color="#f4fbfb" transparent opacity={0.35} depthWrite={false} />
      </instancedMesh>
    </>
  );
}
