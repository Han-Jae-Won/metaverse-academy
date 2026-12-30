"use client";

import { useEffect, useMemo, useRef } from "react";
import { BufferGeometry, Color, CylinderGeometry, Float32BufferAttribute, Object3D, Quaternion, Vector3, type InstancedMesh } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { useGraphics } from "@/lib/graphics";
import { seeded } from "./layout";
import { weathered } from "./materials";
import { foliage } from "./foliage";

export type TreeKind = "pine" | "broad" | "blossom" | "autumn" | "palm" | "acacia";
export type Tree = { x: number; z: number; s: number; kind: TreeKind; rot: number };

const TILE = 44;
/** Snow on the crowns. */
const FROST = new Color("#eef5fb");
const LEAF = new Color("#6f8038");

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
  const shadows = !useGraphics((s) => s.lean);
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

function Tile({ items, seed, leaves, shadows, snowy }: { items: Tree[]; seed: number; leaves: [number, number]; shadows: boolean; snowy: boolean }) {
  const trunks = useRef<InstancedMesh>(null);
  const crowns = useRef<InstancedMesh>(null);
  const shape = SHAPE[items[0].kind];
  useEffect(() => {
    if (!trunks.current || !crowns.current) return;
    const o = new Object3D();
    const c = new Color();
    const rnd = seeded(7 + seed);
    items.forEach((t, i) => {
      o.rotation.set(0, t.rot, 0);
      o.position.set(t.x, 0, t.z);
      // no two trees quite the same height
      o.scale.set(t.s, t.s * (0.92 + ((t.rot * 7.3) % 1) * 0.24), t.s);
      o.updateMatrix();
      trunks.current!.setMatrixAt(i, o.matrix);
      crowns.current!.setMatrixAt(i, o.matrix);
      const k = rnd();
      if (t.kind === "blossom") c.setHSL(0.94 + k * 0.03, 0.75, 0.80 + rnd() * 0.07);
      else if (t.kind === "autumn") c.setHSL(0.045 + k * 0.075, 0.68, 0.42 + rnd() * 0.08);
      else if (t.kind === "palm") c.setHSL(0.26 + k * 0.05, 0.42, 0.24 + rnd() * 0.06);
      else if (t.kind === "acacia") c.setHSL(0.19 + k * 0.05, 0.45, 0.3 + rnd() * 0.06);
      else {
        c.setHSL(leaves[0] + k * 0.07 - 0.02, leaves[1] * (0.75 + rnd() * 0.3), (t.kind === "pine" ? 0.25 : 0.34) + rnd() * 0.08);
        // the hall's leaf colour is a hint; real leaves are olive green
        if (leaves[0] < 0.6) c.lerp(LEAF, 0.6);
        else if (t.kind === "pine") c.set(LEAF).multiplyScalar(0.7 + rnd() * 0.2);
      }
      if (snowy && t.kind !== "palm") c.lerp(FROST, t.kind === "pine" ? 0.5 : 0.88).multiplyScalar(1.35);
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
      <instancedMesh ref={trunks} args={[TRUNKS[shape], barkMat, items.length]} castShadow={shadows} receiveShadow raycast={() => null} />
      <instancedMesh ref={crowns} args={[CROWNS[shape], leafMat, items.length]} castShadow={shadows} receiveShadow raycast={() => null} />
    </>
  );
}

// ── shapes, for a tree of size 1 standing at the origin ──────────────────
export type Blob = [x: number, y: number, z: number, r: number, color?: Color];

/** Where the leaf masses of a crown sit. Boughs reach for the same points. */
const BLOBS: Record<"broad" | "acacia", Blob[]> = {
  broad: [
    [0, 3.0, 0, 1.0],
    [0.85, 2.45, 0.3, 0.8],
    [-0.8, 2.55, -0.25, 0.85],
    [0.15, 2.3, -0.85, 0.78],
    [-0.25, 2.25, 0.85, 0.78],
    [-0.15, 3.65, 0.1, 0.7],
  ],
  acacia: [
    [0, 2.75, 0, 1.25],
    [1.15, 2.6, 0.45, 0.95],
    [-1.05, 2.65, -0.5, 1.0],
    [0.2, 2.6, -1.1, 0.9],
  ],
};

/** A tapering limb between two points. */
function limb(from: Vector3, to: Vector3, r0: number, r1: number, seg = 6) {
  const dir = to.clone().sub(from);
  const g = new CylinderGeometry(r1, r0, dir.length(), seg, 1, true);
  g.translate(0, dir.length() / 2, 0);
  g.applyQuaternion(new Quaternion().setFromUnitVectors(UP, dir.normalize()));
  return g.translate(from.x, from.y, from.z);
}
const UP = new Vector3(0, 1, 0);

/** Trunk with a flared foot that leans a little, forking toward each leaf mass. */
function trunkFor(shape: ShapeId): BufferGeometry {
  const v = (x: number, y: number, z: number) => new Vector3(x, y, z);
  if (shape === "pine") return mergeGeometries([limb(v(0, -0.05, 0), v(0, 0.3, 0), 0.24, 0.15, 7), limb(v(0, 0.3, 0), v(0, 4.3, 0), 0.15, 0.03, 7)])!;
  if (shape === "palm") {
    const pts = [v(0, -0.05, 0), v(0.05, 0.5, 0), v(0.14, 1.5, 0), v(0.12, 2.7, 0), v(0, 3.75, 0)];
    return mergeGeometries(pts.slice(1).map((p, i) => limb(pts[i], p, 0.2 - i * 0.025, 0.17 - i * 0.02, 7)))!;
  }
  const fork = shape === "acacia" ? 1.5 : 1.25;
  const parts = [limb(v(0, -0.05, 0), v(0.02, 0.28, 0), 0.3, 0.17, 8), limb(v(0.02, 0.28, 0), v(0.06, fork, 0.02), 0.17, 0.13, 8)];
  for (const [x, y, z, r] of BLOBS[shape]) {
    const knee = v(x * 0.5 + 0.03, fork + (y - fork) * 0.5, z * 0.5);
    parts.push(limb(v(0.06, fork - 0.06, 0.02), knee, 0.1, 0.06, 5), limb(knee, v(x, y + r * 0.2, z), 0.06, 0.02, 5));
  }
  return mergeGeometries(parts)!;
}

/** Leaf cards collected into one geometry. `shade` darkens leaves deep inside the crown. */
export class Cards {
  private pos: number[] = [];
  private nor: number[] = [];
  private uv: number[] = [];
  private col: number[] = [];
  /** One card: centre, half-width axis, half-height axis, shading normal, cell of leaves.webp. */
  add(c: Vector3, u: Vector3, v: Vector3, n: Vector3, cell: number, shade: number, color = WHITE) {
    const cx = (cell % 2) / 2;
    const cy = cell < 2 ? 0.5 : 0;
    for (const [a, b] of QUAD) {
      this.pos.push(c.x + u.x * a + v.x * b, c.y + u.y * a + v.y * b, c.z + u.z * a + v.z * b);
      this.nor.push(n.x, n.y, n.z);
      this.uv.push(cx + 0.004 + ((a + 1) / 2) * 0.492, cy + 0.004 + ((b + 1) / 2) * 0.492);
      this.col.push(shade * color.r, shade * color.g, shade * color.b);
    }
  }
  build() {
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(this.pos, 3));
    g.setAttribute("normal", new Float32BufferAttribute(this.nor, 3));
    g.setAttribute("uv", new Float32BufferAttribute(this.uv, 2));
    g.setAttribute("color", new Float32BufferAttribute(this.col, 3));
    return g;
  }
}
const WHITE = new Color(1, 1, 1);
const QUAD = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, -1],
  [1, 1],
  [-1, 1],
];

/** Boughs of leaves over the outside of each mass, shaded as if the mass were round. */
export function leafy(list: Blob[], per: number, size: number, squash: number) {
  const cards = new Cards();
  const rnd = seeded(311);
  const mid = new Vector3();
  for (const [x, y, z] of list) mid.add(new Vector3(x, y, z));
  mid.divideScalar(list.length);
  const low = Math.min(...list.map((b) => b[1] - b[3]));
  const top = Math.max(...list.map((b) => b[1] + b[3] * 0.6));
  list.forEach(([x, y, z, r, color], b) => {
    for (let i = 0; i < per; i++) {
      // even spread over a sphere
      const t = (i + 0.5) / per;
      const th = i * 2.39996 + b;
      const cy = 1 - 2 * t;
      const s = Math.sqrt(1 - cy * cy);
      const out = new Vector3(Math.cos(th) * s, cy, Math.sin(th) * s);
      const deep = 0.62 + 0.38 * rnd();
      const c = new Vector3(x + out.x * r * deep, y + out.y * r * deep * squash, z + out.z * r * deep);
      // each card lies roughly along the surface, tipped at random so none line up
      const face = out.clone().add(new Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(1.5)).normalize();
      const u = new Vector3().crossVectors(Math.abs(face.y) > 0.9 ? new Vector3(1, 0, 0) : UP, face).normalize();
      const v = new Vector3().crossVectors(face, u);
      const spin = rnd() * 6.28;
      const w = size * (0.8 + rnd() * 0.45);
      const uu = u.clone().multiplyScalar(Math.cos(spin) * w).addScaledVector(v, Math.sin(spin) * w);
      const vv = v.clone().multiplyScalar(Math.cos(spin) * w).addScaledVector(u, -Math.sin(spin) * w);
      const n = c.clone().sub(mid).normalize().multiplyScalar(0.7).add(out.multiplyScalar(0.5)).add(new Vector3(0, 0.35, 0)).normalize();
      const high = Math.min(1, Math.max(0, (c.y - low) / (top - low)));
      cards.add(c, uu, vv, n, i % 2, (0.55 + 0.45 * high) * (0.6 + 0.4 * ((deep - 0.62) / 0.38)), color);
    }
  });
  return cards.build();
}

/** Whorls of drooping needle boughs. */
function conifer() {
  const cards = new Cards();
  const rnd = seeded(97);
  const rings = 11;
  for (let k = 0; k < rings; k++) {
    const t = k / (rings - 1);
    const y = 0.75 + t * 3.45;
    const len = 1.5 * Math.pow(1 - t, 0.8) + 0.24;
    const n = Math.round(9 - t * 4);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + k * 0.7 + rnd() * 0.3;
      const out = new Vector3(Math.cos(a), 0, Math.sin(a));
      const dip = -0.12 - 0.34 * (1 - t) + rnd() * 0.16;
      const along = out.clone().setY(dip).normalize();
      const side = new Vector3(-out.z, 0, out.x);
      const L = len * (0.85 + rnd() * 0.3);
      const c = along.clone().multiplyScalar(L / 2).setY(y + (along.y * L) / 2);
      const nrm = out.clone().multiplyScalar(0.75).add(new Vector3(0, 0.65, 0)).normalize();
      cards.add(c, side.clone().addScaledVector(UP, rnd() * 0.5 - 0.25).multiplyScalar(L * 0.42), along.clone().multiplyScalar(L / 2), nrm, 2, 0.6 + 0.4 * t);
      // a second, upright card gives the bough thickness
      cards.add(c, new Vector3(0, L * 0.24, 0).addScaledVector(side, 0.1), along.clone().multiplyScalar(L / 2), nrm, 2, 0.5 + 0.4 * t);
    }
  }
  cards.add(new Vector3(0, 4.35, 0), new Vector3(0.22, 0, 0), new Vector3(0, 0.45, 0), new Vector3(0, 0.8, 0.6), 2, 1);
  cards.add(new Vector3(0, 4.35, 0), new Vector3(0, 0, 0.22), new Vector3(0, 0.45, 0), new Vector3(0, 0.8, 0.6), 2, 1);
  return cards.build();
}

/** Arching palm fronds in three lengths of card. */
function fronds() {
  const cards = new Cards();
  const N = 13;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2 + (i % 2) * 0.2;
    const out = new Vector3(Math.cos(a), 0, Math.sin(a));
    const side = new Vector3(-out.z, 0, out.x);
    const lift = i % 2 ? 0.55 : 0.15;
    const at = (t: number) => out.clone().multiplyScalar(t * 1.75).setY(3.72 + lift * t * 1.6 - 1.5 * t * t);
    const [p, q] = [at(0), at(1)];
    const m = at(0.5);
    for (const e of [-1, 1]) {
      // the two halves of the leaf hang down from its rib
      const w = side.clone().multiplyScalar(e * 0.3).setY(-0.14);
      cards.add(p.clone().add(m).multiplyScalar(0.5).add(w.clone().multiplyScalar(0.5)), w, m.clone().sub(p).multiplyScalar(0.62), new Vector3(out.x * 0.3, 1, out.z * 0.3).normalize(), 2, 0.8);
      cards.add(m.clone().add(q).multiplyScalar(0.5).add(w.clone().multiplyScalar(0.4)), w.clone().multiplyScalar(0.9), q.clone().sub(m).multiplyScalar(0.62), new Vector3(out.x * 0.6, 0.8, out.z * 0.6).normalize(), 2, 1);
    }
  }
  return cards.build();
}

const TRUNKS: Record<ShapeId, BufferGeometry> = { pine: trunkFor("pine"), broad: trunkFor("broad"), palm: trunkFor("palm"), acacia: trunkFor("acacia") };
const CROWNS: Record<ShapeId, BufferGeometry> = {
  pine: conifer(),
  broad: leafy(BLOBS.broad, 24, 0.52, 0.85),
  acacia: leafy(BLOBS.acacia, 26, 0.56, 0.3),
  palm: fronds(),
};
const barkMat = weathered({ color: "#6d5a48", roughness: 1 }, { scale: 0.13, strength: 0.6, tint: "#2b211a", clear: true });
const leafMat = foliage();
