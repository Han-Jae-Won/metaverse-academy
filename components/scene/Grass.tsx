"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { BufferGeometry, Color, Float32BufferAttribute, Object3D, type InstancedMesh } from "three";
import { useGraphics } from "@/lib/graphics";
import { foliage } from "./foliage";
import { seeded } from "./layout";
import { windTime } from "./materials";

/** Drives the swaying of leaves and grass. */
export function Wind() {
  useFrame((_, dt) => {
    windTime.value = (windTime.value + Math.min(dt, 0.1)) % 6283;
  });
  return null;
}

const TILE = 14;
const SEEN = 30;

/** Two crossed cards of the tuft picture (bottom right of leaves.webp), standing on the ground. */
const tuftGeo = (() => {
  const g = new BufferGeometry();
  const pos: number[] = [];
  const uv: number[] = [];
  const nor: number[] = [];
  const col: number[] = [];
  for (const a of [0.3, 1.87]) {
    const [cx, cz] = [Math.cos(a) * 0.5, Math.sin(a) * 0.5];
    for (const [s, t] of [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]]) {
      pos.push(cx * s, t, cz * s);
      uv.push(0.504 + ((s + 1) / 2) * 0.492, 0.004 + t * 0.492);
      nor.push(0, 1, 0);
      const c = 0.55 + 0.45 * t;
      col.push(c, c, c);
    }
  }
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new Float32BufferAttribute(nor, 3));
  g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  g.setAttribute("color", new Float32BufferAttribute(col, 3));
  return g;
})();
const tuftMat = foliage({ sway: 0.09, fade: [17, 27] });

const ORIGIN = [0, 0] as const;
/** Tufts of longer grass on open lawn. Only the tiles round the camera are drawn, and tufts shrink away with distance. */
export function Grass({ free, tint, snowy = false, r = 58, at = ORIGIN }: { free: (x: number, z: number) => boolean; tint: string; snowy?: boolean; r?: number; at?: readonly [number, number] }) {
  const lite = useGraphics((s) => s.quality) === "low";
  const lean = useGraphics((s) => s.lean);
  const tiles = useMemo(() => {
    const rnd = seeded(523);
    const map = new Map<string, number[]>();
    const n = Math.round(Math.PI * r * r * (lite ? 0.8 : 1.7) * (snowy ? 0.35 : 1));
    for (let i = 0; i < n; i++) {
      const a = rnd() * Math.PI * 2;
      const d = Math.sqrt(rnd()) * r;
      const x = at[0] + Math.cos(a) * d;
      const z = at[1] + Math.sin(a) * d;
      // grass grows in patches
      if (Math.sin(x * 0.7) * Math.cos(z * 0.6) + Math.sin(x * 0.23 + z * 0.31) < rnd() * 1.6 - 0.9) continue;
      if (!free(x, z)) continue;
      const k = `${Math.floor(x / TILE)},${Math.floor(z / TILE)}`;
      const list = map.get(k);
      if (list) list.push(x, z);
      else map.set(k, [x, z]);
    }
    return [...map.entries()];
  }, [free, lite, snowy, r, at]);
  if (lean) return null;
  return tiles.map(([k, at], i) => <Tile key={k} at={at} seed={i} tint={tint} snowy={snowy} />);
}

function Tile({ at, seed, tint, snowy }: { at: number[]; seed: number; tint: string; snowy: boolean }) {
  const mesh = useRef<InstancedMesh>(null);
  const n = at.length / 2;
  const cx = (Math.floor(at[0] / TILE) + 0.5) * TILE;
  const cz = (Math.floor(at[1] / TILE) + 0.5) * TILE;
  useEffect(() => {
    const m = mesh.current;
    if (!m) return;
    const rnd = seeded(90 + seed);
    const o = new Object3D();
    const c = new Color();
    const base = new Color(tint);
    for (let i = 0; i < n; i++) {
      const s = 0.22 + rnd() * 0.24;
      o.position.set(at[i * 2], -0.01, at[i * 2 + 1]);
      o.rotation.set(0, rnd() * 6.28, 0);
      o.scale.set(s * 1.5, s, s * 1.5);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      c.copy(base).multiplyScalar(1.15 + rnd() * 0.5);
      // some of it has gone to straw
      c.lerp(STRAW, rnd() < (snowy ? 0.9 : 0.2) ? 0.6 : 0);
      m.setColorAt(i, c);
    }
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.computeBoundingSphere();
  }, [at, n, seed, tint, snowy]);
  useFrame(({ camera }) => {
    if (mesh.current) mesh.current.visible = Math.hypot(camera.position.x - cx, camera.position.z - cz) < SEEN + TILE * 0.7;
  });
  return <instancedMesh ref={mesh} args={[tuftGeo, tuftMat, n]} receiveShadow raycast={() => null} />;
}
const STRAW = new Color("#b9a565");
