"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { BufferAttribute, BufferGeometry, DynamicDrawUsage, IcosahedronGeometry, MeshStandardMaterial, Object3D, PlaneGeometry, type InstancedMesh, type Mesh } from "three";
import { reducedMotion } from "@/lib/motion";
import { BRIDGE, JETTY, ZONES, coastR, distToSegment, offshore, type Zone } from "@/lib/world/map";
import { useStore } from "@/lib/store";
import { SEA_Y } from "./Islands";
import { foamy } from "./water";

/**
 * Waves rolling onto the beaches: they rise out at sea, turn white, break, and wash up the sand.
 * Only the stretch of coast around the camera is built, and its points stay at fixed angles so nothing swims.
 */
const COLS = 88;
/** Length of coast between two points, about. */
const STEP = 1.7;
const WAVES = 3;
/** Seconds from one wave to the next. */
const EVERY = 4.2;
/** Where a wave is born, measured from the shoreline. */
const FAR = 19;
/** Where the beach dips under the water (see Land). */
const EDGE = 2.1;

/** Cross-section of a wave: [distance from the crest toward the sea, height, whiteness]. */
const SHAPE: [number, number, number][] = [
  [3.4, 0, 0],
  [1.7, 0.45, 0],
  [0.5, 0.94, 0.1],
  [0, 1, 1],
  [-0.4, 0.66, 1],
  [-0.85, 0.24, 1],
  [-1.9, 0, 0.8],
];
/** The sheet of water that runs up the sand: [share of the way from the water to the tip, alpha]. */
const WASH: [number, number][] = [
  [0, 0],
  [0.45, 0.28],
  [0.82, 0.42],
  [0.94, 0.95],
  [1, 0.55],
];
const ROWS = SHAPE.length * WAVES + WASH.length;
const DEEP = [0.04, 0.2, 0.26];
const LIGHT = [0.16, 0.44, 0.45];

const smooth = (a: number, b: number, v: number) => {
  const u = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return u * u * (3 - 2 * u);
};
/** Waves come in stretches, not as one ring round the island: 0.25..1 along the coast, different for each wave. */
const swell = (a: number, n: number, r: number) => 0.62 + 0.38 * Math.sin(a * r * 0.055 + n * 2.4) * Math.cos(a * r * 0.021 - n * 1.7);

const mat = foamy(new MeshStandardMaterial({ vertexColors: true, transparent: true, roughness: 0.2, depthWrite: false, side: 2, envMapIntensity: 1.4 }));

const DROPS = 240;
const dropGeo = new IcosahedronGeometry(1, 1);
const dropMat = new MeshStandardMaterial({ color: "#f7fdfd", roughness: 1, emissive: "#cfe6ea", emissiveIntensity: 0.25 });
const o = new Object3D();
/** 0..1, always the same for the same number. */
const rand = (n: number) => {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
};

function emptyCoast() {
  const g = new BufferGeometry();
  for (const [name, size] of [["position", 3], ["color", 4]] as const) {
    const a = new BufferAttribute(new Float32Array(ROWS * COLS * size), size);
    a.setUsage(DynamicDrawUsage);
    g.setAttribute(name, a);
  }
  const idx: number[] = [];
  const strip = (from: number, rows: number) => {
    for (let k = from; k < from + rows - 1; k++)
      for (let i = 0; i < COLS - 1; i++) {
        const [a, b, c, d] = [k * COLS + i, k * COLS + i + 1, (k + 1) * COLS + i, (k + 1) * COLS + i + 1];
        idx.push(a, c, b, b, c, d);
      }
  };
  for (let w = 0; w < WAVES; w++) strip(w * SHAPE.length, SHAPE.length);
  strip(WAVES * SHAPE.length, WASH.length);
  g.setIndex(idx);
  return g;
}

function Coast({ rank }: { rank: number }) {
  const m = useRef<Mesh>(null);
  const spray = useRef<InstancedMesh>(null);
  const geo = useMemo(emptyCoast, []);
  useFrame(({ clock, camera }) => {
    if (!m.current) return;
    const { x: cx, z: cz } = camera.position;
    const zone = [...ZONES].sort((a, b) => reach(a, cx, cz) - reach(b, cx, cz))[rank];
    const on = Math.abs(reach(zone, cx, cz)) < 95;
    m.current.visible = on;
    if (spray.current) spray.current.visible = on;
    if (!on || !spray.current) return;
    let drops = 0;
    m.current.position.set(zone.pos[0], 0, zone.pos[1]);
    const t = clock.elapsedTime * (reducedMotion() ? 0.35 : 1);
    const pos = geo.getAttribute("position") as BufferAttribute;
    const col = geo.getAttribute("color") as BufferAttribute;
    const da = STEP / zone.r;
    const mid = Math.round(Math.atan2(cz - zone.pos[1], cx - zone.pos[0]) / da);
    for (let i = 0; i < COLS; i++) {
      const a = (mid + i - COLS / 2) * da;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const R = coastR(zone, a);
      // the sheet and the waves fade out at both ends of the strip and beside the jetty and bridge
      const px = zone.pos[0] + ca * R;
      const pz = zone.pos[1] + sa * R;
      const deck = Math.min(distToSegment(px, pz, [0, JETTY.from], [0, JETTY.to]), distToSegment(px, pz, [0, BRIDGE.from], [0, BRIDGE.to]));
      const calm = smooth(0, 9, Math.min(i, COLS - 1 - i)) * (0.3 + 0.7 * smooth(2, 7, deck));
      let row = 0;
      const put = (off: number, y: number, r: number, g: number, b: number, alpha: number) => {
        const k = row++ * COLS + i;
        pos.setXYZ(k, ca * (R + off), y, sa * (R + off));
        col.setXYZW(k, r, g, b, alpha);
      };
      let tip = 0;
      let wet = 0;
      for (let w = 0; w < WAVES; w++) {
        const at = t / (EVERY * WAVES) + w / WAVES + Math.sin(a * 5 + w * 2) * 0.012;
        const n = Math.floor(at) * WAVES + w;
        const u = at - Math.floor(at);
        // rolls in during the first part, washes up and drains during the rest
        const roll = Math.min(1, u / 0.72);
        const d = EDGE + 0.4 + (FAR - EDGE) * (1 - roll);
        const size = swell(a, n, zone.r) * calm;
        const h = size * 1.45 * smooth(0, 0.55, roll) * (1 - smooth(0.8, 1, roll) * 0.94);
        const white = smooth(0.42, 0.7, roll);
        // foam is lumpy, not a painted stripe
        const lump = Math.sin(a * zone.r * 1.9 + t * 2.2 + w) * 0.5 + Math.sin(a * zone.r * 0.83 - t * 1.3 + w * 4) * 0.5;
        const alive = u < 0.72 ? smooth(0, 0.25, roll) * calm : Math.max(0, 1 - (u - 0.72) * 14) * calm;
        for (const [off, y, foam] of SHAPE) {
          const f = foam * white * (0.86 + 0.14 * lump);
          const c = (j: number) => DEEP[j] + (LIGHT[j] - DEEP[j]) * y + (0.97 - DEEP[j] - (LIGHT[j] - DEEP[j]) * y) * f;
          // the crest leans over the shore as it breaks
          put(d + off * (0.7 + 0.5 * roll) - y * white * 0.7, SEA_Y + 0.05 + y * h * (1 + lump * 0.16 * white), c(0), c(1), c(2), alive * Math.min(1, y * 2.2 + f));
        }
        // spray thrown up along the breaking crest
        for (let s = 0; s < 2 && h * white > 0.3 && drops < DROPS; s++) {
          const id = (mid + i) * 7 + w * 3 + s * 131;
          const life = (t * (1.1 + rand(id) * 0.7) + rand(id + 5)) % 1;
          const off = d - h * 0.7 - life * 0.9 + (rand(id + 9) - 0.5) * 0.7;
          const along = a + (rand(id + 2) - 0.5) * da * 1.6;
          o.position.set(zone.pos[0] + Math.cos(along) * (R + off), SEA_Y + h * (0.8 + Math.sin(life * Math.PI) * (0.25 + rand(id + 3) * 0.55)), zone.pos[1] + Math.sin(along) * (R + off));
          o.rotation.set(0, id, 0);
          o.scale.setScalar(Math.sin(life * Math.PI) * (0.1 + rand(id + 4) * 0.24) * Math.min(1, h));
          o.updateMatrix();
          spray.current.setMatrixAt(drops++, o.matrix);
        }
        if (u > 0.68) {
          const s = (u - 0.68) / 0.32;
          const run = Math.sin(Math.PI * Math.pow(s, 0.62)) * size;
          if (run > tip) {
            tip = run;
            wet = (1 - s * 0.55) * calm;
          }
        }
      }
      // up to 4 steps of sand get wet
      const up = EDGE + 0.6 - tip * 5.4;
      for (const [k, alpha] of WASH) {
        const off = EDGE + 0.8 + (up - EDGE - 0.8) * k;
        const ground = off <= 0 ? 0 : -off / 6;
        put(off, Math.max(ground, SEA_Y) + 0.05, 0.94, 0.985, 0.985, tip > 0.03 ? alpha * wet : 0);
      }
    }
    spray.current.count = drops;
    spray.current.instanceMatrix.needsUpdate = true;
    pos.needsUpdate = col.needsUpdate = true;
    geo.computeVertexNormals();
  });
  return (
    <>
      <mesh ref={m} geometry={geo} material={mat} frustumCulled={false} raycast={() => null} renderOrder={1} />
      <instancedMesh ref={spray} args={[dropGeo, dropMat, DROPS]} frustumCulled={false} raycast={() => null} />
    </>
  );
}
const reach = (zone: Zone, x: number, z: number) => Math.hypot(x - zone.pos[0], z - zone.pos[1]) - zone.r;

// ── open sea ─────────────────────────────────────────────────────────────
const CAPS = 90;
const FIELD = 150;
export const capGeo = (() => {
  // a thin crescent lying on the water
  const g = new PlaneGeometry(2.8, 0.2, 10, 1).rotateX(-Math.PI / 2);
  const p = g.getAttribute("position") as BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) / 1.4;
    p.setZ(i, p.getZ(i) * (1 - u * u) + u * u * 0.16);
  }
  return g;
})();
/** Small white crests that come and go on the open water, so you can see that you are moving. */
function Whitecaps() {
  const m = useRef<InstancedMesh>(null);
  useFrame(({ clock, camera }) => {
    if (!m.current) return;
    // the surfing wave brings its own, which stream past
    m.current.visible = useStore.getState().panel !== "surf";
    if (!m.current.visible) return;
    const t = clock.elapsedTime;
    const wrap = (v: number, c: number) => ((((v - c) % FIELD) + FIELD * 1.5) % FIELD) - FIELD / 2 + c;
    for (let i = 0; i < CAPS; i++) {
      const time = t / (3.5 + rand(i) * 2.5) + rand(i + 500);
      const n = Math.floor(time);
      const u = time - n;
      const x = wrap(rand(i * 3 + n * 17) * FIELD, camera.position.x);
      const z = wrap(rand(i * 5 + n * 29) * FIELD + u * 2.4, camera.position.z);
      const s = offshore(x, z) < 21 ? 0 : Math.sin(u * Math.PI) * (0.6 + rand(i + 90) * 0.8);
      o.position.set(x, SEA_Y + 0.04, z);
      o.rotation.y = (rand(i + n) - 0.5) * 0.5;
      o.scale.set(s, 1, s);
      o.updateMatrix();
      m.current.setMatrixAt(i, o.matrix);
    }
    m.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={m} args={[capGeo, undefined, CAPS]} frustumCulled={false} raycast={() => null}>
      <meshBasicMaterial color="#eefafa" transparent opacity={0.6} depthWrite={false} />
    </instancedMesh>
  );
}

export function Waves() {
  return (
    <>
      {/* the village and the play island are neighbours, so two coasts can be in view */}
      <Coast rank={0} />
      <Coast rank={1} />
      <Whitecaps />
    </>
  );
}
