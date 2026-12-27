"use client";

import { useEffect, useMemo, useRef } from "react";
import { Color, ConeGeometry, CylinderGeometry, IcosahedronGeometry, MeshStandardMaterial, Object3D, type BufferGeometry, type InstancedMesh } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { useGraphics } from "@/lib/graphics";
import { seeded } from "./layout";
import { weather, weathered } from "./materials";

export type TreeKind = "pine" | "broad" | "blossom" | "autumn" | "palm" | "acacia";
export type Tree = { x: number; z: number; s: number; kind: TreeKind; rot: number };

const TILE = 44;
/** Snow on the crowns. */
const FROST = new Color("#eef5fb");

/** A forest drawn in map tiles, so the camera (and the sun's shadow camera) only draws the tiles it can see. */
export function Trees({ items, leaves = [0.28, 0.5], snowy = false }: { items: Tree[]; leaves?: [number, number]; snowy?: boolean }) {
  const tiles = useMemo(() => {
    const map = new Map<string, Tree[]>();
    for (const t of items) {
      // one instanced mesh per shape and tile
      const k = `${SHAPE[t.kind]},${Math.floor(t.x / TILE)},${Math.floor(t.z / TILE)}`;
      const list = map.get(k);
      if (list) list.push(t);
      else map.set(k, [t]);
    }
    return [...map.entries()];
  }, [items]);
  const shadows = useGraphics((s) => s.quality) === "high";
  return (
    <>
      {tiles.map(([k, list], i) => (
        <Tile key={k} items={list} seed={i} leaves={leaves} shadows={shadows} snowy={snowy} />
      ))}
    </>
  );
}

type ShapeId = "pine" | "broad" | "palm" | "acacia";
const SHAPE: Record<TreeKind, ShapeId> = { pine: "pine", broad: "broad", blossom: "broad", autumn: "broad", palm: "palm", acacia: "acacia" };
/** Trunk stretch per shape, relative to the 1.2 high trunk. */
const TRUNK: Record<ShapeId, [number, number]> = { pine: [1, 1], broad: [1, 1.3], palm: [0.75, 3], acacia: [0.8, 2] };

function Tile({ items, seed, leaves, shadows, snowy }: { items: Tree[]; seed: number; leaves: [number, number]; shadows: boolean; snowy: boolean }) {
  const trunks = useRef<InstancedMesh>(null);
  const crowns = useRef<InstancedMesh>(null);
  const shape = SHAPE[items[0].kind];
  useEffect(() => {
    if (!trunks.current || !crowns.current) return;
    const o = new Object3D();
    const c = new Color();
    const rnd = seeded(7 + seed);
    const [wide, tall] = TRUNK[shape];
    items.forEach((t, i) => {
      o.rotation.set(0, t.rot, 0);
      o.position.set(t.x, 0.6 * t.s * tall, t.z);
      o.scale.set(t.s * wide, t.s * tall, t.s * wide);
      o.updateMatrix();
      trunks.current!.setMatrixAt(i, o.matrix);
      o.position.y = 0;
      o.scale.setScalar(t.s);
      o.updateMatrix();
      crowns.current!.setMatrixAt(i, o.matrix);
      const k = rnd();
      if (t.kind === "blossom") c.setHSL(0.93 + k * 0.03, 0.95, 0.68 + rnd() * 0.1);
      else if (t.kind === "autumn") c.setHSL(0.04 + k * 0.08, 0.72, 0.4 + rnd() * 0.08);
      else if (t.kind === "palm") c.setHSL(0.26 + k * 0.05, 0.5, 0.3 + rnd() * 0.06);
      else if (t.kind === "acacia") c.setHSL(0.19 + k * 0.05, 0.45, 0.3 + rnd() * 0.06);
      else c.setHSL(leaves[0] + k * 0.07 - 0.02, leaves[1] * (0.75 + rnd() * 0.3), (t.kind === "pine" ? 0.2 : 0.27) + rnd() * 0.08);
      if (snowy && t.kind !== "palm") c.lerp(FROST, t.kind === "pine" ? 0.45 : 0.8);
      crowns.current!.setColorAt(i, c);
    });
    for (const m of [trunks.current, crowns.current]) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
      m.computeBoundingSphere();
    }
  }, [items, seed, leaves, shape, snowy]);
  return (
    <>
      <instancedMesh ref={trunks} args={[trunkGeo, barkMat, items.length]} castShadow={shadows} raycast={() => null} />
      <instancedMesh ref={crowns} args={[CROWNS[shape], leafMat, items.length]} castShadow={shadows} receiveShadow raycast={() => null} />
    </>
  );
}

const trunkGeo = new CylinderGeometry(0.14, 0.26, 1.2, 5, 1, true);
const blobs = (list: [number, number, number, number][], squash = 1) =>
  mergeGeometries(list.map(([x, y, z, r]) => new IcosahedronGeometry(r, 0).scale(1, squash, 1).translate(x, y, z)))!;
const CROWNS: Record<ShapeId, BufferGeometry> = {
  pine: mergeGeometries(
    [
      [1.25, 1.5, 1.55],
      [0.98, 1.35, 2.35],
      [0.7, 1.2, 3.1],
      [0.42, 1.0, 3.75],
    ].map(([r, h, y]) => new ConeGeometry(r, h, 7, 1, true).translate(0, y, 0)),
  )!,
  broad: blobs([
    [0, 2.5, 0, 1.15],
    [0.65, 2.15, 0.25, 0.85],
    [-0.6, 2.2, -0.2, 0.9],
    [0.1, 2.0, -0.7, 0.8],
    [-0.2, 3.05, 0.2, 0.75],
  ]),
  acacia: blobs(
    [
      [0, 2.6, 0, 1.5],
      [1.0, 2.45, 0.4, 1.0],
      [-0.9, 2.5, -0.5, 1.1],
    ],
    0.32,
  ),
  // eight drooping fronds, each an inner and an outer piece
  palm: mergeGeometries(
    Array.from({ length: 8 }).flatMap((_, i) => {
      const inner = new ConeGeometry(0.26, 1.2, 4).scale(1, 1, 0.22).rotateX(1.25).translate(0, 3.78, 0.55);
      const outer = new ConeGeometry(0.24, 1.3, 4).scale(1, 1, 0.22).rotateX(2.2).translate(0, 3.52, 1.42);
      return [inner, outer].map((g) => g.rotateY((i / 8) * Math.PI * 2));
    }),
  )!,
};
const barkMat = weathered({ color: "#5b3a24", roughness: 1 }, { scale: 0.15, strength: 0.35, tint: "#2b1d14" });
const leafMat = weather(new MeshStandardMaterial({ color: "#ffffff", roughness: 0.9, flatShading: true }), { scale: 0.35, strength: 0.25, tint: "#1f3a1a" });
