"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { BufferAttribute, BufferGeometry, CylinderGeometry, DynamicDrawUsage, ExtrudeGeometry, MeshStandardMaterial, Object3D, Shape, SphereGeometry, type Group, type InstancedMesh, type Mesh } from "three";
import { SURF_SPOT } from "@/lib/sea";
import { resetSurf, stepSurf, surf, useSea } from "@/lib/seaPlay";
import { AIR_SECONDS, CATCH, SWELL, heightOf } from "@/lib/surf";
import { useStore } from "@/lib/store";
import { SEA_Y } from "./Islands";
import { Kit } from "./kit";
import { puffGeo, puffMat, putPuff } from "./puffs";
import { foamy } from "./water";
import { capGeo } from "./Waves";

/**
 * The surfing wave. It runs toward +x and its face looks south (+z), at the camera. You stay at x = 0 while the
 * water, the stars and the buoys stream past, so the ride can go on without using up the sea.
 */
const TOP = 3.7;
const DEPTH = 3.6;
const smooth = (a: number, b: number, v: number) => {
  const u = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return u * u * (3 - 2 * u);
};
/** The face: flat at its foot, upright at the lip. */
const faceY = (h: number) => TOP * Math.pow(h, 1.35);
const faceZ = (h: number) => DEPTH * Math.pow(1 - h, 1.5);
/** Lower toward the far shoulder. */
const env = (x: number) => (x > 0 ? 1 - 0.3 * smooth(4, 42, x) : 1);

/** How big the wave stands (0..1) and how far behind you it still is. */
const view = { size: 0, z: -26, y: 0, zed: 2.6, roll: 0, pitch: 0, spin: 0 };

/** A point at height h (above 1 is over the lip), x ahead of you, from the surf spot. */
function at(h: number, x: number): [number, number] {
  const k = env(x) * view.size;
  return h <= 1 ? [faceY(h) * k, faceZ(h) + view.z] : [(TOP + (h - 1) * 3.4) * k, 0.25 + view.z];
}
/** Height of the water under a floating board as the wave goes by. */
function floatY(z: number) {
  const lz = z - view.z;
  if (lz >= DEPTH) return 0;
  const h = lz >= 0 ? 1 - Math.pow(lz / DEPTH, 1 / 1.5) : Math.max(0, 1 + lz / 9);
  return faceY(h) * view.size;
}

function follow(dt: number, t: number) {
  const { phase } = useSea.getState();
  const r = surf.ride;
  if (phase === "paddle") {
    const u = surf.swell / SWELL;
    view.size = smooth(0, 0.85, u) * (0.35 + 0.65 * Math.min(1, u)) * (1 - smooth(SWELL + 0.1, SWELL + CATCH, surf.swell));
    view.z = -26 * (1 - Math.min(1, u)) + Math.max(0, u - 1) * 30;
  } else {
    const up = phase === "ride" ? 1 : 0;
    view.size += (up - view.size) * Math.min(1, dt * (up ? 7 : 1.6));
    view.z += (0 - view.z) * Math.min(1, dt * 7);
  }
  const k = Math.min(1, dt * 11);
  if (phase === "ride") {
    const h = heightOf(r);
    const [y, z] = at(h, 0);
    // under the board the face leans back by this much
    const tilt = r.air < 0 ? 0.15 + r.h * 0.42 : 0.15;
    view.y += (y - view.y) * k;
    view.zed += (z - view.zed) * k;
    view.roll += (tilt + (r.safe ? Math.sin(t * 22) * 0.2 * r.safe : 0) - view.roll) * k;
    view.pitch += ((r.air < 0 ? -r.vh * 0.55 : Math.cos((r.air / AIR_SECONDS) * Math.PI) * -0.4) - view.pitch) * k;
    view.spin = r.air < 0 ? 0 : smooth(0.08, 0.92, r.air / AIR_SECONDS) * Math.PI * 2;
  } else {
    view.zed += (2.6 - view.zed) * Math.min(1, dt * 3);
    view.y += (floatY(view.zed) + Math.sin(t * 1.6) * 0.06 - view.y) * k;
    view.roll += (Math.sin(t * 1.1) * 0.05 - view.roll) * k;
    view.pitch += (Math.sin(t * 1.4) * 0.05 - view.pitch) * k;
    view.spin = 0;
  }
}

/** Where you and your board are, for the player and the camera. */
export const surfer = () => ({ x: SURF_SPOT[0], y: SEA_Y + 0.12 + view.y, z: SURF_SPOT[1] + view.zed, roll: view.roll, pitch: view.pitch, spin: view.spin });

// ── the board ────────────────────────────────────────────────────────────
const boards = new Map<string, BufferGeometry>();
function boardGeometry(tone: string) {
  let g = boards.get(tone);
  if (!g) {
    const k = new Kit();
    k.add(new SphereGeometry(1, 20, 10).scale(0.42, 0.075, 1.6), tone);
    k.add(new SphereGeometry(1, 12, 8).scale(0.06, 0.082, 1.5), "#fdf8ec");
    k.add(new CylinderGeometry(0.02, 0.12, 0.3, 4).scale(0.3, 1, 1), "#2a333b", 0, -0.18, -1.2);
    boards.set(tone, (g = k.bake()));
  }
  return g;
}
const boardMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.3 });
export function Board({ tone }: { tone: string }) {
  return <mesh geometry={boardGeometry(tone)} material={boardMat} position={[0, 0.02, 0]} castShadow raycast={() => null} />;
}

// ── the wave ─────────────────────────────────────────────────────────────
const COLS = 112;
const X0 = -20;
const X1 = 52;
const FACE = 15;
const LIP = 4;
const BACK = 6;
const ROWS = FACE + LIP + BACK;
/** Columns sit closer together near you. */
const colX = (i: number) => {
  const u = (i / (COLS - 1)) * 2 - 1;
  const w = 0.45 * u + 0.55 * u * u * u;
  return w < 0 ? -w * X0 : w * X1;
};
const FOOT = [0.02, 0.13, 0.18];
const HIGH = [0.1, 0.46, 0.42];

function waveGeometry() {
  const g = new BufferGeometry();
  for (const name of ["position", "color"]) {
    const a = new BufferAttribute(new Float32Array(ROWS * COLS * 3), 3);
    a.setUsage(DynamicDrawUsage);
    g.setAttribute(name, a);
  }
  const idx: number[] = [];
  for (let k = 0; k < ROWS - 1; k++) {
    if (k === FACE + LIP - 1) continue; // the back starts again at the top, behind the thrown lip
    for (let i = 0; i < COLS - 1; i++) {
      const [a, b, c, d] = [k * COLS + i, k * COLS + i + 1, (k + 1) * COLS + i, (k + 1) * COLS + i + 1];
      idx.push(a, b, c, b, d, c);
    }
  }
  g.setIndex(idx);
  return g;
}
/** How far the water has streamed past, so that its foam streams too. */
const slide = { value: 0 };
const waveMat = foamy(new MeshStandardMaterial({ vertexColors: true, roughness: 0.16, envMapIntensity: 1.5, side: 2 }), slide);

const starGeo = (() => {
  const s = new Shape();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    const r = i % 2 ? 0.24 : 0.52;
    if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    else s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  return new ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 }).translate(0, 0, -0.07);
})();
const buoyGeo = new Kit()
  .pole(0.5, 0.62, 0.55, "#d6432f", 0, -0.2, 0, 16)
  .pole(0.36, 0.5, 0.3, "#fdf8ec", 0, 0.35, 0, 16)
  .pole(0.12, 0.34, 0.6, "#d6432f", 0, 0.65, 0, 16)
  .add(new SphereGeometry(0.16, 10, 8), "#ffd35c", 0, 1.35, 0)
  .bake();
const sprayMat = puffMat("#f1f8f8", { glow: 0.14, ragged: 1.1 });
const PUFFS = 120;
const SPRAY = 34;
const STREAKS = 34;
const MANY = 28;
const o = new Object3D();
const rand = (n: number) => {
  const s = Math.sin(n * 91.7) * 43758.5453;
  return s - Math.floor(s);
};

export function SurfScene() {
  return useStore((s) => s.panel === "surf") ? <Playing /> : null;
}

function Playing() {
  const wave = useRef<Mesh>(null);
  const stars = useRef<InstancedMesh>(null);
  const buoys = useRef<InstancedMesh>(null);
  const puffs = useRef<InstancedMesh>(null);
  const streaks = useRef<InstancedMesh>(null);
  const root = useRef<Group>(null);
  const flow = useRef(0);
  const geo = useMemo(waveGeometry, []);
  useEffect(() => {
    resetSurf();
    Object.assign(view, { size: 0, z: -26, y: 0, zed: 2.6 });
    return () => {
      resetSurf();
      geo.dispose();
    };
  }, [geo]);

  useFrame(({ clock }, raw) => {
    const dt = Math.min(raw, 0.1);
    const t = clock.elapsedTime;
    stepSurf(dt);
    follow(dt, t);
    const riding = useSea.getState().phase === "ride";
    flow.current += dt * (riding ? surf.ride.speed : 1.2);
    const X = flow.current;
    slide.value = X;

    const pos = geo.getAttribute("position") as BufferAttribute;
    const col = geo.getAttribute("color") as BufferAttribute;
    for (let i = 0; i < COLS; i++) {
      const x = colX(i);
      const wx = x + X;
      const k = env(x) * view.size * (1 - smooth(-13, X0, x) * 0.75);
      const curl = 1 - smooth(-9, -3.2, x);
      const froth = 1 - smooth(-12, -7, x);
      const rough = froth * (0.5 + 0.5 * Math.sin(wx * 2.1 + t * 5)) * 0.35;
      let row = 0;
      const put = (y: number, z: number, white: number, h: number) => {
        const n = row++ * COLS + i;
        pos.setXYZ(n, x, Math.max(-0.4, y), z + view.z);
        const f = Math.max(0, Math.min(1, white));
        for (let j = 0; j < 3; j++) {
          const c = FOOT[j] + (HIGH[j] - FOOT[j]) * h;
          col.array[n * 3 + j] = c + (0.97 - c) * f;
        }
      };
      for (let r = 0; r < FACE; r++) {
        const h = r / (FACE - 1);
        // water drawn up the face in long slanting lines
        const line = Math.sin(wx * 2.6 - h * 5) * 0.5 + Math.sin(wx * 1.17 + h * 3 + 1) * 0.5;
        const foam = smooth(0.4, 1, line) * 0.5 * view.size * (1 - h * 0.3) + froth * 0.95 + smooth(0.93, 1, h) * 0.75 * view.size;
        put(faceY(h) * k + rough * h + Math.sin(wx * 1.9 + h * 4) * 0.045 * k - (r ? 0 : 0.1), faceZ(h) + rough, foam, h);
      }
      for (let r = 1; r <= LIP; r++) {
        // the lip is thrown forward where the wave breaks
        const u = r / LIP;
        put(TOP * k * (1 + curl * (0.1 * Math.sin(u * Math.PI) - 0.62 * u * u)), curl * (2.9 * u) * k, (0.5 + 0.5 * u) * view.size + froth, 1);
      }
      for (let r = 0; r < BACK; r++) {
        const u = r / (BACK - 1);
        put(TOP * k * Math.pow(1 - u, 1.7) - u * 0.15, -9 * u, (1 - u) * 0.35 * view.size + froth * 0.6 * (1 - u), 1 - u * 0.8);
      }
    }
    pos.needsUpdate = col.needsUpdate = true;
    geo.computeVertexNormals();
    if (wave.current) wave.current.visible = view.size > 0.02;

    const put = (m: InstancedMesh, n: number, x: number, y: number, z: number, s: number, ry = 0, rz = 0) => {
      o.position.set(x, y, z);
      o.rotation.set(0, ry, rz);
      o.scale.setScalar(s);
      o.updateMatrix();
      m.setMatrixAt(n, o.matrix);
    };
    let ns = 0;
    let nb = 0;
    if (riding && stars.current && buoys.current)
      for (const q of surf.ride.things) {
        const [y, z] = at(q.h, q.x);
        if (q.kind === "buoy") {
          if (nb < MANY) put(buoys.current, nb++, q.x, y + (q.hit ? 0.3 : 0), z + 0.1, 1.05, 0, q.hit ? 0.9 : Math.sin(t * 3 + q.h * 9) * 0.15);
        } else if (!q.hit && ns < MANY) put(stars.current, ns++, q.x, y + 0.75, z + 0.35, q.kind === "big" ? 1.9 : 0.95, -0.9 + Math.sin(t * 3 + q.x * 0.3) * 0.5);
      }
    for (const [m, n] of [[stars.current, ns], [buoys.current, nb]] as const) {
      if (!m) continue;
      m.count = n;
      m.instanceMatrix.needsUpdate = true;
    }

    const p = puffs.current;
    if (p) {
      for (let i = 0; i < PUFFS; i++) {
        if (i < SPRAY) {
          // spray off the tail of the board, more after a landing or a bump
          const life = 0.55 + rand(i) * 0.35;
          const u = (t / life + rand(i + 40)) % 1;
          const burst = 1 + 1.6 * Math.max(0, 1 - surf.since * 1.6);
          const on = riding && surf.ride.air < 0 ? 1 : surf.since < 0.7 ? 1 : 0;
          putPuff(p, i, -0.9 - u * 3.2 * (0.6 + rand(i + 9)), view.y + (rand(i + 3) * 1.3 * burst * u - 1.5 * u * u) + 0.1, view.zed + (rand(i + 7) - 0.35) * u * 2.2 * burst, 0.3 * burst * (0.4 + u) * (0.6 + rand(i + 1)), on * (1 - u) * 0.9);
        } else {
          // tumbling white water where the wave has already broken
          const u = (t * (0.35 + rand(i) * 0.4) + rand(i + 20)) % 1;
          const x = -7.5 - rand(i + 11) * 11;
          const h = rand(i + 5);
          putPuff(p, i, x + Math.sin(t * 2 + i) * 0.4, (0.3 + h * TOP * 0.8 + Math.sin(u * Math.PI) * 0.9) * view.size, faceZ(h) * 0.9 + 0.9 + u * 1.2 + view.z, view.size * (0.9 + rand(i + 2) * 1.2), view.size * Math.sin(u * Math.PI) * 0.8);
        }
      }
      p.instanceMatrix.needsUpdate = true;
    }
    const f = streaks.current;
    if (f) {
      for (let i = 0; i < STREAKS; i++) {
        const x = ((((rand(i) * 64 - X) % 64) + 64) % 64) - 18;
        put(f, i, x, 0.05, 4.6 + rand(i + 60) * 9, 0.4 + rand(i + 30) * 0.5, 0.06);
      }
      f.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group ref={root} position={[SURF_SPOT[0], SEA_Y, SURF_SPOT[1]]}>
      <mesh ref={wave} geometry={geo} material={waveMat} frustumCulled={false} raycast={() => null} />
      <instancedMesh ref={stars} args={[starGeo, undefined, MANY]} frustumCulled={false} raycast={() => null}>
        <meshStandardMaterial color="#ffd23f" emissive="#f59e0b" emissiveIntensity={0.55} roughness={0.35} />
      </instancedMesh>
      <instancedMesh ref={buoys} args={[buoyGeo, undefined, MANY]} frustumCulled={false} castShadow raycast={() => null}>
        <meshStandardMaterial vertexColors roughness={0.45} />
      </instancedMesh>
      <instancedMesh ref={puffs} args={[puffGeo, sprayMat, PUFFS]} frustumCulled={false} raycast={() => null} />
      <instancedMesh ref={streaks} args={[capGeo, undefined, STREAKS]} frustumCulled={false} raycast={() => null}>
        <meshBasicMaterial color="#eefafa" transparent opacity={0.2} depthWrite={false} />
      </instancedMesh>
    </group>
  );
}
