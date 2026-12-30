"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { BufferGeometry, Color, CylinderGeometry, Float32BufferAttribute, IcosahedronGeometry, Object3D, Vector3, type InstancedMesh } from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { useGraphics } from "@/lib/graphics";
import { foliage } from "./foliage";
import { seeded } from "./layout";
import { builtMat } from "./materials";
import { lumpy } from "./shapeFigures";
import { Cards } from "./Trees";

/** For things made with Kit out of rock, water, masonry: parts tagged with those surfaces show them. */
export const natureMat = builtMat();

/** A weathered boulder of about this radius, flat enough underneath to sit in the ground. */
export function boulder(r: number, seed: number, fine = 2) {
  const round = new IcosahedronGeometry(r, fine);
  round.deleteAttribute("uv");
  round.deleteAttribute("normal");
  const g = mergeVertices(round);
  lumpy(g, r, 0.75, seed);
  return g;
}

/** Clipped hedges: leaves standing out all over walls given as [x0, x1, z0, z1]. Put a dark box a little inside each. */
export function hedge(walls: readonly (readonly number[])[], h: number, tone = "#5f7f38") {
  const cards = new Cards();
  const rnd = seeded(617);
  const base = new Color(tone);
  const c = new Color();
  const v = (x: number, y: number, z: number) => new Vector3(x, y, z);
  for (const [x0, x1, z0, z1] of walls) {
    const [w, d] = [x1 - x0, z1 - z0];
    // four sides and the top, each covered evenly
    const faces: [Vector3, number, (a: number, b: number) => Vector3][] = [
      [v(0, 0, 1), w * h, (a, b) => v(x0 + a * w, b * h, z1)],
      [v(0, 0, -1), w * h, (a, b) => v(x0 + a * w, b * h, z0)],
      [v(1, 0, 0), d * h, (a, b) => v(x1, b * h, z0 + a * d)],
      [v(-1, 0, 0), d * h, (a, b) => v(x0, b * h, z0 + a * d)],
      [v(0, 1, 0), w * d * 1.5, (a, b) => v(x0 + a * w, h, z0 + b * d)],
    ];
    for (const [n, area, at] of faces) {
      const count = Math.max(1, Math.round(area * 7.5));
      for (let i = 0; i < count; i++) {
        const p = at((i + rnd()) / count, (i * 0.618034 + rnd() * 0.2) % 1);
        const face = n.clone().add(v(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(1.3)).normalize();
        const u = v(0, 1, 0).cross(face);
        if (u.lengthSq() < 0.01) u.set(1, 0, 0);
        u.normalize();
        const up = face.clone().cross(u);
        const [spin, size] = [rnd() * 6.28, 0.24 + rnd() * 0.12];
        const [cs, sn] = [Math.cos(spin) * size, Math.sin(spin) * size];
        const lit = n.clone().multiplyScalar(0.75).add(v(0, 0.55, 0)).normalize();
        c.copy(base).multiplyScalar(0.85 + rnd() * 0.35);
        cards.add(p, u.clone().multiplyScalar(cs).addScaledVector(up, sn), up.clone().multiplyScalar(cs).addScaledVector(u, -sn), lit, i % 2, 0.5 + 0.5 * Math.min(1, p.y / h), c);
      }
    }
  }
  return cards.build();
}

// ── undergrowth ──────────────────────────────────────────────────────────
export type PlantKind = "fern" | "cycad" | "reed" | "bush";
export type Plant = { x: number; z: number; s: number; kind: PlantKind; y?: number };

/** Bent strips of one picture of leaves.webp, each growing out from the middle. */
class Fronds {
  private pos: number[] = [];
  private nor: number[] = [];
  private uv: number[] = [];
  private col: number[] = [];
  /** From `y0`, along heading `a`, starting at slope `rise` and drooping by `droop` over its length. */
  add(a: number, y0: number, len: number, wide: number, rise: number, droop: number, cell: number, shade: number, color: Color, steps = 3) {
    const out = new Vector3(Math.cos(a), 0, Math.sin(a));
    const side = new Vector3(-out.z, 0, out.x).multiplyScalar(wide / 2);
    const at = new Vector3(0, y0, 0);
    const [u0, v0] = [(cell % 2) / 2 + 0.004, (cell < 2 ? 0.5 : 0) + 0.004];
    for (let i = 0; i < steps; i++) {
      const lean = rise - (droop * (i + 0.5)) / steps;
      const next = at.clone().addScaledVector(out, (Math.cos(lean) * len) / steps);
      next.y += (Math.sin(lean) * len) / steps;
      const n = new Vector3(0, 0.9, 0).addScaledVector(out, 0.55).normalize();
      for (const [e, k] of [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]]) {
        const p = k ? next : at;
        this.pos.push(p.x + side.x * e, p.y, p.z + side.z * e);
        this.nor.push(n.x, n.y, n.z);
        this.uv.push(u0 + ((e + 1) / 2) * 0.492, v0 + ((i + k) / steps) * 0.492);
        const c = shade * (0.5 + 0.5 * ((i + k) / steps));
        this.col.push(color.r * c, color.g * c, color.b * c);
      }
      at.copy(next);
    }
  }
  /** A bark-less stem, painted from the middle of a twig. */
  stem(h: number, r: number, color: Color) {
    const g = new CylinderGeometry(r * 0.75, r, h, 7, 1, true).toNonIndexed().translate(0, h / 2, 0);
    const [p, n] = [g.getAttribute("position"), g.getAttribute("normal")];
    for (let i = 0; i < p.count; i++) {
      this.pos.push(p.getX(i), p.getY(i), p.getZ(i));
      this.nor.push(n.getX(i), n.getY(i), n.getZ(i));
      this.uv.push(0.25, 0.75);
      this.col.push(color.r, color.g, color.b);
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

const PLANTS: Record<PlantKind, BufferGeometry> = (() => {
  const rnd = seeded(404);
  const make = (fill: (f: Fronds) => void) => {
    const f = new Fronds();
    fill(f);
    return f.build();
  };
  const c = (hex: string) => new Color(hex);
  return {
    fern: make((f) => {
      for (let i = 0; i < 11; i++) f.add((i / 11) * Math.PI * 2 + rnd() * 0.4, 0.02, 0.85 + rnd() * 0.4, 0.5, 1.15 - rnd() * 0.3, 1.5, 2, 0.8 + rnd() * 0.3, c("#6f8a34"));
    }),
    cycad: make((f) => {
      f.stem(1.05, 0.24, c("#6b5136"));
      for (let k = 0; k < 2; k++)
        for (let i = 0; i < 10; i++) f.add((i / 10) * Math.PI * 2 + k * 0.3 + rnd() * 0.2, 1.0 + k * 0.06, 1.5 + rnd() * 0.3, 0.46, 0.55 + k * 0.5, 1.5, 2, 0.75 + k * 0.25, c("#5f7a34"), 4);
    }),
    reed: make((f) => {
      for (let i = 0; i < 5; i++) f.add(i * 1.3, 0, 1.3 + rnd() * 0.5, 0.8, 1.52, 0.18, 3, 0.9 + rnd() * 0.2, c("#8a9a4a"), 2);
    }),
    bush: make((f) => {
      for (let i = 0; i < 12; i++) f.add(i * 2.4, 0.02 + rnd() * 0.25, 0.75 + rnd() * 0.35, 0.95, 1.3 - rnd() * 0.9, 0.9, i % 2, 0.75 + rnd() * 0.3, c("#5c7434"), 2);
    }),
  };
})();
const plantMat = foliage({ sway: 0.05, fade: [48, 68] });

const TILE = 26;
/** Low plants, drawn in map tiles near the camera only. They shrink away with distance, so nothing pops. */
export function Undergrowth({ items }: { items: Plant[] }) {
  const high = useGraphics((s) => s.quality) === "high";
  const lean = useGraphics((s) => s.lean);
  const tiles = useMemo(() => {
    const map = new Map<string, Plant[]>();
    for (const [i, p] of items.entries()) {
      // half as many on phones
      if (!high && i % 2) continue;
      const k = `${p.kind},${Math.floor(p.x / TILE)},${Math.floor(p.z / TILE)}`;
      const list = map.get(k);
      if (list) list.push(p);
      else map.set(k, [p]);
    }
    return [...map.entries()];
  }, [items, high]);
  return tiles.map(([k, list], i) => <PlantTile key={k} items={list} seed={i} shadows={high && !lean} />);
}

function PlantTile({ items, seed, shadows }: { items: Plant[]; seed: number; shadows: boolean }) {
  const mesh = useRef<InstancedMesh>(null);
  const cx = (Math.floor(items[0].x / TILE) + 0.5) * TILE;
  const cz = (Math.floor(items[0].z / TILE) + 0.5) * TILE;
  useEffect(() => {
    const m = mesh.current;
    if (!m) return;
    const rnd = seeded(31 + seed);
    const o = new Object3D();
    const c = new Color();
    items.forEach((p, i) => {
      o.position.set(p.x, p.y ?? 0, p.z);
      o.rotation.set(0, rnd() * 6.28, 0);
      o.scale.set(p.s, p.s * (0.85 + rnd() * 0.3), p.s);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      m.setColorAt(i, c.setRGB(0.85 + rnd() * 0.4, 0.85 + rnd() * 0.3, 0.8 + rnd() * 0.25));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.computeBoundingSphere();
  }, [items, seed]);
  useFrame(({ camera }) => {
    if (mesh.current) mesh.current.visible = Math.hypot(camera.position.x - cx, camera.position.z - cz) < 68 + TILE * 0.7;
  });
  return <instancedMesh ref={mesh} args={[PLANTS[items[0].kind], plantMat, items.length]} castShadow={shadows} receiveShadow raycast={() => null} />;
}
