import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  Euler,
  Matrix4,
  Quaternion,
  SphereGeometry,
  TorusGeometry,
  Vector3,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/**
 * A tiny shape script for landmark models, merged into ONE mesh with vertex colours
 * so a hundred landmarks still draw fast. One shape per line (or `;`):
 *
 *   b x y z  w h d        color   box (x,y,z is the centre)
 *   c x y z  rTop rBot h  color   cylinder        (seg=N for facets)
 *   k x y z  r h          color   cone            (seg=4 ry=45 → pyramid)
 *   s x y z  r            color   sphere          (sx= sy= sz= to stretch)
 *   d x y z  r            color   dome (upper half-sphere)
 *   t x y z  R r          color   ring lying flat (rx= to stand it up)
 *
 * Options after the colour: rx= ry= rz= (degrees), seg=, sx= sy= sz=, open (hollow cylinder),
 * py= turns the shape about its own axis before stretching (py=45 sx=1.4 → long hip roof).
 * Repeaters in front of a shape:
 *   R n radius [o=deg]  …shape   n copies around a circle (each turned to face out)
 *   L n dx dy dz        …shape   n copies in a line
 */

type Opts = Record<string, number | boolean>;

const DEG = Math.PI / 180;
const tmp = new Color();

function shape(kind: string, nums: number[], opts: Opts): BufferGeometry | null {
  const seg = (opts.seg as number) || 0;
  switch (kind) {
    case "b":
      return new BoxGeometry(nums[3], nums[4], nums[5]);
    case "c":
      return new CylinderGeometry(nums[3], nums[4], nums[5], seg || 16, 1, !!opts.open);
    case "k":
      return new ConeGeometry(nums[3], nums[4], seg || 16);
    case "s":
      return new SphereGeometry(nums[3], seg || 18, Math.max(8, Math.round((seg || 18) * 0.7)));
    case "d":
      return new SphereGeometry(nums[3], seg || 20, 10, 0, Math.PI * 2, 0, Math.PI / 2);
    case "t":
      return new TorusGeometry(nums[3], nums[4], 8, seg || 32);
  }
  return null;
}

function place(g: BufferGeometry, kind: string, x: number, y: number, z: number, opts: Opts, extraRy = 0) {
  const sx = (opts.sx as number) ?? 1,
    sy = (opts.sy as number) ?? 1,
    sz = (opts.sz as number) ?? 1;
  const rx = ((opts.rx as number) ?? (kind === "t" ? 90 : 0)) * DEG;
  const q = new Quaternion().setFromEuler(new Euler(rx, ((opts.ry as number) ?? 0) * DEG + extraRy, ((opts.rz as number) ?? 0) * DEG, "YXZ"));
  g.applyMatrix4(new Matrix4().compose(new Vector3(x, y, z), q, new Vector3(sx, sy, sz)));
}

function paint(g: BufferGeometry, color: string) {
  tmp.set(color);
  const n = g.getAttribute("position").count;
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    arr[i * 3] = tmp.r;
    arr[i * 3 + 1] = tmp.g;
    arr[i * 3 + 2] = tmp.b;
  }
  g.setAttribute("color", new BufferAttribute(arr, 3));
}

function parseLine(line: string, out: BufferGeometry[]) {
  const tok = line.trim().split(/\s+/).filter(Boolean);
  if (!tok.length) return;
  // repeaters
  if (tok[0] === "R" || tok[0] === "L") {
    const rep = tok[0];
    const n = Number(tok[1]);
    if (rep === "R") {
      const radius = Number(tok[2]);
      let rest = tok.slice(3);
      let off = 0;
      if (rest[0]?.startsWith("o=")) {
        off = Number(rest[0].slice(2)) * DEG;
        rest = rest.slice(1);
      }
      for (let i = 0; i < n; i++) {
        const a = off + (i / n) * Math.PI * 2;
        emit(rest, out, Math.cos(a) * radius, 0, Math.sin(a) * radius, -a + Math.PI / 2);
      }
    } else {
      const [dx, dy, dz] = tok.slice(2, 5).map(Number);
      for (let i = 0; i < n; i++) emit(tok.slice(5), out, dx * i, dy * i, dz * i, 0);
    }
    return;
  }
  emit(tok, out, 0, 0, 0, 0);
}

const ARITY: Record<string, number> = { b: 6, c: 6, k: 5, s: 4, d: 4, t: 5 };

function emit(tok: string[], out: BufferGeometry[], ox: number, oy: number, oz: number, ry: number) {
  if (tok[0] === "R" || tok[0] === "L") {
    // nested repeater: offset each copy
    const before = out.length;
    parseLine(tok.join(" "), out);
    const m = new Matrix4().compose(new Vector3(ox, oy, oz), new Quaternion().setFromEuler(new Euler(0, ry, 0)), new Vector3(1, 1, 1));
    for (let i = before; i < out.length; i++) out[i].applyMatrix4(m);
    return;
  }
  const kind = tok[0];
  const arity = ARITY[kind];
  if (!arity) return;
  const nums = tok.slice(1, 1 + arity).map(Number);
  const color = tok[1 + arity] ?? "#cccccc";
  const opts: Opts = {};
  for (const o of tok.slice(2 + arity)) {
    if (o === "open") opts.open = true;
    else {
      const [k, v] = o.split("=");
      if (v !== undefined) opts[k] = Number(v);
    }
  }
  const g0 = shape(kind, nums, opts);
  if (!g0) return;
  const g = g0;
  if (opts.py) g.rotateY((opts.py as number) * DEG);
  place(g, kind, nums[0] + ox, nums[1] + oy, nums[2] + oz, opts, ry);
  paint(g, color);
  // drop uv so every part has the same attributes
  g.deleteAttribute("uv");
  out.push(g);
}

const cache = new Map<string, BufferGeometry>();

/** Build (once) the merged geometry for a shape script. */
export function buildModel(script: string): BufferGeometry {
  const hit = cache.get(script);
  if (hit) return hit;
  const parts: BufferGeometry[] = [];
  for (const line of script.split(/[\n;]/)) parseLine(line, parts);
  const merged = parts.length ? mergeGeometries(parts.map((p) => (p.index ? p.toNonIndexed() : p)), false) : new BufferGeometry();
  merged.computeBoundingSphere();
  for (const p of parts) p.dispose();
  cache.set(script, merged);
  return merged;
}

/** Height of the model's top, for placing its name tag. */
export function modelTop(script: string): number {
  const g = buildModel(script);
  g.computeBoundingBox();
  return g.boundingBox?.max.y ?? 10;
}
