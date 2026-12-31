import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  Euler,
  ExtrudeGeometry,
  Float32BufferAttribute,
  LatheGeometry,
  Matrix4,
  Path,
  PlaneGeometry,
  Quaternion,
  Shape,
  ShapeGeometry,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  Vector3,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { layDetail } from "./bake";
import { FIGURES, lumpy } from "./shapeFigures";
import { ridged } from "./noise";
import { surfaceOf, type Surface } from "./surface";
import type { TreeKind } from "./Trees";

/**
 * A tiny shape script for landmark models, merged into ONE mesh with vertex colours, so a hundred landmarks
 * still draw fast. One shape per line (or `;`). x is right, z comes toward the visitor, and y is where the
 * shape STARTS (its foot), except for spheres and rings, which are placed by their centre.
 *
 *   B x y z  w h d        paint   box               (cor=0.1 → ledge at the top and a plinth at the foot)
 *   C x y z  rTop rBot h  paint   cylinder          (seg=8, open)
 *   K x y z  r h          paint   cone              (seg=4 py=45 → pyramid)
 *   P x y z  w h d        paint   hipped roof       (r= length of the ridge, t= flat top as a share of the foot)
 *   G x y z  w h d        paint   gabled roof, ridge along x
 *   H x y z  w h d        paint   East Asian roof with rising corners (up=, r= ridge length, under= paint of the beams)
 *   s x y z  r            paint   sphere            (sx= sy= sz= to stretch)
 *   D x y z  r            paint   dome              (sy=)
 *   t x y z  R r          paint   ring lying flat   (rx=0 to stand it up)
 *   V x y z  r h          paint   column with foot and capital
 *   A x y z  w h d        paint   wall with n= openings, each o= wide and oh= high (round top; point=1 pointed, sq=1 square)
 *   N x y z  w h          paint   dark doorway in a surround of that paint, facing +z (sq=1, point=1)
 *   Q x y z  w h d nx ny nz paint windows on all four sides of a box; paint is their surround (arch=1)
 *   W x y z  w h nx ny    paint   windows on one face looking +z
 *   O x y z  paint r:y r:y …      turned on a lathe, from the foot up
 *   M x y z  r h          paint   mountain          (snow= cap= flat= foot= rough= seed= sharp= crop=)
 *   I x y z  x y z  r     paint   round beam between two points
 *   J x y z  x y z  sag r paint   hanging cable     (hang= hangers, to= height of the deck)
 *   Z x y z  a b h n r    paint   lattice tower, a wide at the foot and b at the top, in n storeys
 *   E x y z  h            paint   robed figure      (arms=1 stretched out)
 *   shells, arch, moai, camel, baobab …      whole figures, see shapeFigures.ts
 *   T x z  size  kind             a real tree beside the model
 *   ground slabs|earth|sand|none  what the site stands on
 *
 * A paint is a name from PAINTS or a hex colour. Options: rx= ry= rz= (degrees), seg=, sx= sy= sz=, surf=,
 * py= (turns the shape about its own axis before stretching).
 * In front of a shape: `X` adds its mirror image at -x, `Y` puts it at all four corners,
 *   `R n radius [o=deg]` n copies round a circle about its x and z (a beam or a line: about the middle), each turned to face out, `L n dx dy dz` n copies in a line.
 */
export const PAINTS: Record<string, [string, Surface]> = {
  ashlar: ["#cdbb98", "block"],
  pale: ["#ddd2bd", "block"],
  grey: ["#a29d93", "block"],
  darkstone: ["#6b675f", "block"],
  sandstone: ["#cfa768", "block"],
  redstone: ["#b06b49", "block"],
  brick: ["#96543c", "block"],
  marble: ["#ebe7dd", "plaster"],
  white: ["#efece4", "plaster"],
  cream: ["#e3d3ae", "plaster"],
  ochre: ["#cf9f5c", "plaster"],
  mud: ["#b98956", "plaster"],
  concrete: ["#b9b7b0", "stone"],
  granite: ["#8b8781", "stone"],
  statue: ["#cfc9bb", "stone"],
  glass: ["#7f9dad", "glass"],
  glassdark: ["#53687a", "glass"],
  glassgold: ["#a8936a", "glass"],
  steel: ["#9aa2a6", "metal"],
  iron: ["#6f5440", "metal"],
  black: ["#2c2e31", "metal"],
  orange: ["#b8432a", "metal"],
  signal: ["#c5402b", "metal"],
  gold: ["#d8a436", "gold"],
  bronze: ["#7a5c38", "gold"],
  copper: ["#6fa793", "stone"],
  wood: ["#7b5637", "wood"],
  darkwood: ["#4a3324", "wood"],
  lacquer: ["#9b3425", "wood"],
  vermilion: ["#c8472a", "wood"],
  tile: ["#50555a", "roof"],
  redtile: ["#a65a3e", "roof"],
  goldtile: ["#c08a30", "roof"],
  greentile: ["#4f7a63", "roof"],
  bluetile: ["#3d5170", "roof"],
  slate: ["#56606a", "roof"],
  thatch: ["#a08556", "leaf"],
  lawn: ["#74863f", "leaf"],
  jungle: ["#4f6b31", "leaf"],
  rock: ["#867d6f", "rock"],
  redrock: ["#b0623c", "rock"],
  basalt: ["#4d4a47", "rock"],
  limestone: ["#b9ad94", "rock"],
  sand: ["#d9bd86", "rock"],
  snow: ["#eef2f6", "plaster"],
  ice: ["#b9d9e6", "rock"],
  water: ["#3b7f92", "water"],
  lagoon: ["#4fb3b5", "water"],
  falls: ["#dfecee", "falls"],
  dark: ["#231f1b", "paint"],
  pane: ["#36434d", "pane"],
};

type Opts = Record<string, number | string | boolean>;
type Built = { geo: BufferGeometry; paint: string; surf?: Surface; /** left out from afar */ fine?: boolean; /** keeps its own colours */ own?: boolean };
type V3 = [number, number, number];

const DEG = Math.PI / 180;
const UP = new Vector3(0, 1, 0);
const tmp = new Color();
const num = (o: Opts, k: string, d: number) => (typeof o[k] === "number" ? (o[k] as number) : d);
const str = (o: Opts, k: string, d: string) => (typeof o[k] === "string" ? (o[k] as string) : d);

function rod(a: V3, b: V3, r: number, seg = 5): BufferGeometry {
  const from = new Vector3(...a);
  const dir = new Vector3(...b).sub(from);
  const len = dir.length() || 0.001;
  const g = new CylinderGeometry(r, r, len, seg, 1, true).translate(0, len / 2, 0);
  g.applyQuaternion(new Quaternion().setFromUnitVectors(UP, dir.normalize()));
  return g.translate(...a);
}

/** Outline of an opening standing on y=0. */
function opening<T extends Path>(p: T, x: number, w: number, h: number, o: Opts): T {
  const [l, r] = [x - w / 2, x + w / 2];
  p.moveTo(l, 0);
  p.lineTo(r, 0);
  if (o.sq) {
    p.lineTo(r, h);
    p.lineTo(l, h);
  } else if (o.point) {
    const s = h - w * 0.8;
    p.lineTo(r, s);
    p.quadraticCurveTo(r, s + w * 0.5, x, h);
    p.quadraticCurveTo(l, s + w * 0.5, l, s);
  } else {
    const s = Math.max(0.01, h - w / 2);
    p.lineTo(r, s);
    p.absarc(x, s, w / 2, 0, Math.PI, false);
  }
  p.lineTo(l, 0);
  return p;
}

/** Triangles from flat corner lists; normals from the faces. */
function faces(tris: V3[]): BufferGeometry {
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(tris.flat(), 3));
  g.computeVertexNormals();
  return g;
}

function hip(w: number, h: number, d: number, ridge: number, top = 0): BufferGeometry {
  const [a, b] = [w / 2, d / 2];
  const [c, e] = top ? [a * top, b * top] : [ridge / 2, 0];
  const lo: V3[] = [[-a, 0, b], [a, 0, b], [a, 0, -b], [-a, 0, -b]];
  const hi: V3[] = [[-c, h, e], [c, h, e], [c, h, -e], [-c, h, -e]];
  const t: V3[] = [];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    t.push(lo[i], lo[j], hi[j], lo[i], hi[j], hi[i]);
  }
  if (top) t.push(hi[0], hi[1], hi[2], hi[0], hi[2], hi[3]);
  // a pointed end leaves triangles with no area, which have no normal
  return faces(t.filter((_, i, all) => {
    const k = i - (i % 3);
    const [p, q, r] = [all[k], all[k + 1], all[k + 2]].map((v) => new Vector3(...v));
    return q.sub(p).cross(r.sub(p)).length() > 1e-6;
  }));
}

/** Tiled roof whose slope sags and whose corners sweep up, as in Korea, Japan and China. */
function sweptRoof(w: number, h: number, d: number, ridge: number, up: number): BufferGeometry {
  const N = 10;
  const M = 6;
  const t: V3[] = [];
  const at = (side: number, u: number, v: number): V3 => {
    // v runs from the eaves (0) to the ridge (1), u along the side from -1 to 1
    const long = side % 2 === 0;
    const half = long ? w / 2 : d / 2;
    const top = long ? ridge / 2 : 0;
    const along = u * (half + (top - half) * v);
    const out = (long ? d / 2 : w / 2) + ((long ? 0 : ridge / 2) - (long ? d / 2 : w / 2)) * v;
    const y = h * (0.62 * v + 0.38 * v * v) + up * Math.pow(Math.abs(u), 4) * (1 - v) * (1 - v);
    const s = side < 2 ? 1 : -1;
    return long ? [along * s, y, out * s] : [out * s, y, -along * s];
  };
  for (let side = 0; side < 4; side++)
    for (let i = 0; i < N; i++)
      for (let j = 0; j < M; j++) {
        const [u0, u1, v0, v1] = [(i / N) * 2 - 1, ((i + 1) / N) * 2 - 1, j / M, (j + 1) / M];
        const [a, b, c, e] = [at(side, u0, v0), at(side, u1, v0), at(side, u1, v1), at(side, u0, v1)];
        t.push(a, b, c);
        if (j < M - 1 || (side % 2 === 0 && ridge > 0)) t.push(a, c, e);
      }
  return faces(t);
}

/** A mountain in rings, with gullies between its ridges. Colour follows steepness and height. */
function mountain(r: number, h: number, paint: string, o: Opts, far: boolean): BufferGeometry {
  const fineness = far ? 1 : num(o, "fine", 1);
  const rings = (far ? 9 : 18) * fineness;
  const n = (far ? 26 : 60) * fineness;
  const rough = num(o, "rough", 0.5);
  const seed = num(o, "seed", 1);
  const flat = num(o, "flat", 0);
  const sharp = num(o, "sharp", 1.25);
  const snow = num(o, "snow", 0);
  const rock = new Color(PAINTS[paint]?.[0] ?? paint);
  const foot = o.foot ? new Color(PAINTS[String(o.foot)]?.[0] ?? String(o.foot)) : null;
  const white = new Color(PAINTS[str(o, "cap", "snow")]?.[0] ?? str(o, "cap", "snow"));
  const crop = num(o, "crop", 1);
  // the summit takes part in the erosion too, or it would stand out as a needle
  const summit = 1 - rough * 0.28 * (1 - ridged(seed * 7.1, seed * 3.3));
  const heights: number[][] = [];
  const pts: V3[][] = [];
  for (let k = 0; k <= rings; k++) {
    const q = k / rings;
    pts.push([]);
    heights.push([]);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const wob = 1 + 0.12 * rough * Math.sin(a * 3 + seed * 5) + 0.08 * rough * Math.sin(a * 5 + seed);
      const [x, z] = [Math.cos(a) * q * r * wob, Math.sin(a) * q * r * wob];
      const s = 2.4 / r;
      const ridge = ridged(x * s + seed * 7.1, z * s + seed * 3.3);
      const fine = ridged(x * s * 3.1 + seed, z * s * 3.1 - seed);
      let y = Math.pow(Math.max(0, 1 - q), sharp) * ((1 - rough * (0.28 + 0.22 * Math.min(1, q * 4)) * (1 - ridge)) / summit) + rough * 0.12 * (fine - 0.5) * Math.min(1, (1 - q) * 5);
      if (flat) {
        // a table: the edge is bitten into by gullies, so cliffs stand in buttresses
        const e = q * (0.88 + rough * 0.3 * (1 - ridge) + rough * 0.16 * (1 - fine));
        const table = Math.pow(Math.max(0, 1 - Math.pow(e, 6)), 0.6) * (1 - rough * 0.12 * (1 - fine)) * (1 - 0.14 * rough * (1 - ridge));
        y = table * flat + Math.max(0, y) * (1 - flat);
      }
      y = k === rings ? 0 : Math.max(0, Math.min(crop, y));
      heights[k].push(y);
      pts[k].push([x, y * h, z]);
    }
  }
  const t: V3[] = [];
  const col: number[] = [];
  const c = new Color();
  const shade = (k: number, i: number) => {
    const y = heights[k][i % n];
    const [px, , pz] = pts[k][i % n];
    const next = heights[Math.min(rings, k + 1)][i % n];
    const steep = Math.min(1, Math.abs(y - next) * rings * (h / r) * 0.5);
    const wild = ridged(px * 0.9 + seed, pz * 0.9);
    c.copy(rock).multiplyScalar(0.78 + 0.4 * wild);
    if (foot) c.lerp(foot, Math.max(0, Math.min(1, (0.62 - y) * 2.6 + (0.6 - steep) * 0.9 + (wild - 0.5) * 0.7)));
    if (snow) c.lerp(white, Math.max(0, Math.min(1, (y - (1 - snow)) * 9 + (wild - 0.5) * 1.6 - (steep - 0.7) * 0.6)));
    return [c.r, c.g, c.b];
  };
  for (let k = 0; k < rings; k++)
    for (let i = 0; i < n; i++) {
      const [a, b, e, f] = [pts[k][i], pts[k][(i + 1) % n], pts[k + 1][i], pts[k + 1][(i + 1) % n]];
      const [ca, cb, ce, cf] = [shade(k, i), shade(k, i + 1), shade(k + 1, i), shade(k + 1, i + 1)];
      if (k) {
        t.push(a, b, f);
        col.push(...ca, ...cb, ...cf);
      }
      t.push(a, f, e);
      col.push(...ca, ...cf, ...ce);
    }
  const g = faces(t);
  // half faceted, half smooth: crags without a crystal look
  smooth(g, 0.6);
  g.setAttribute("color", new Float32BufferAttribute(col, 3));
  return g;
}

/** Blend face normals with the average normal at each point. */
export function smooth(g: BufferGeometry, k: number) {
  const p = g.getAttribute("position");
  const nor = g.getAttribute("normal");
  const sum = new Map<string, Vector3>();
  const keys: string[] = [];
  const v = new Vector3();
  for (let i = 0; i < p.count; i++) {
    const key = `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;
    keys.push(key);
    v.fromBufferAttribute(nor, i);
    const s = sum.get(key);
    if (s) s.add(v);
    else sum.set(key, v.clone());
  }
  for (const s of sum.values()) s.normalize();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(nor, i).lerp(sum.get(keys[i])!, k).normalize();
    nor.setXYZ(i, v.x, v.y, v.z);
  }
}

/** Windows on a face looking +z, from its foot in the middle. */
function windows(w: number, h: number, nx: number, ny: number, paint: string, o: Opts, far: boolean): Built[] {
  const out: Built[] = [];
  const [cw, ch] = [w / nx, h / ny];
  const ww = cw * num(o, "fill", 0.52);
  const wh = ch * num(o, "tall", 0.62);
  const panes: BufferGeometry[] = [];
  const frames: BufferGeometry[] = [];
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < ny; j++) {
      const x = -w / 2 + cw * (i + 0.5);
      const y = ch * (j + 0.5) - wh / 2;
      if (o.arch || o.point) panes.push(new ShapeGeometry(opening(new Shape(), 0, ww, wh, o), far ? 2 : 5).translate(x, y, 0.02));
      else panes.push(new PlaneGeometry(ww, wh).translate(x, y + wh / 2, 0.02));
      if (far) continue;
      const e = Math.min(0.09, cw * 0.09);
      frames.push(new BoxGeometry(ww + e * 2.4, e, 0.14).translate(x, y - e / 2, 0.04));
      if (!o.arch && !o.point) frames.push(new BoxGeometry(ww + e * 2.4, e, 0.12).translate(x, y + wh + e / 2, 0.03));
      for (const s of [-1, 1]) frames.push(new BoxGeometry(e, wh * (o.arch || o.point ? 0.75 : 1), 0.09).translate(x + s * (ww / 2 + e / 2), y + (wh * (o.arch || o.point ? 0.75 : 1)) / 2, 0.02));
      if (ww > 0.25) frames.push(new BoxGeometry(0.035, wh, 0.05).translate(x, y + wh / 2, 0.02));
    }
  out.push({ geo: join(panes), paint: str(o, "pane", "pane") });
  if (frames.length) out.push({ geo: join(frames), paint, fine: true });
  return out;
}

function join(list: BufferGeometry[]): BufferGeometry {
  const flatList = list.map((g) => {
    const f = g.index ? g.toNonIndexed() : g;
    f.deleteAttribute("uv");
    return f;
  });
  return flatList.length === 1 ? flatList[0] : mergeGeometries(flatList)!;
}

/** Every command: how many numbers come before the paint, and what it builds round the origin. */
const COMMANDS: Record<string, [arity: number, build: (n: number[], paint: string, o: Opts, far: boolean) => Built[]]> = {
  B: [6, ([, , , w, h, d], paint, o) => {
    const list: Built[] = [{ geo: new BoxGeometry(w, h, d).translate(0, h / 2, 0), paint }];
    const c = num(o, "cor", 0);
    if (c) {
      const trim = str(o, "trim", paint);
      list.push({ geo: new BoxGeometry(w + c * 2, c * 0.9, d + c * 2).translate(0, h - c * 0.45, 0), paint: trim });
      list.push({ geo: new BoxGeometry(w + c, c * 0.6, d + c).translate(0, h - c * 1.3, 0), paint: trim, fine: true });
      list.push({ geo: new BoxGeometry(w + c * 1.4, c * 1.4, d + c * 1.4).translate(0, c * 0.7, 0), paint: trim, fine: true });
    }
    return list;
  }],
  C: [6, ([, , , a, b, h], paint, o, far) => [{ geo: new CylinderGeometry(a, b, h, num(o, "seg", far ? 12 : 22), 1, !!o.open).translate(0, h / 2, 0), paint }]],
  K: [5, ([, , , r, h], paint, o, far) => [{ geo: new ConeGeometry(r, h, num(o, "seg", far ? 12 : 22), 1, true).translate(0, h / 2, 0), paint }]],
  P: [6, ([, , , w, h, d], paint, o) => [{ geo: hip(w, h, d, num(o, "r", Math.max(0, w - d)), num(o, "t", 0)), paint }]],
  G: [6, ([, , , w, h, d], paint) => {
    const s = new Shape([new Vector2(-d / 2, 0), new Vector2(d / 2, 0), new Vector2(0, h)]);
    return [{ geo: new ExtrudeGeometry(s, { depth: w, bevelEnabled: false }).translate(0, 0, -w / 2).rotateY(Math.PI / 2), paint }];
  }],
  H: [6, ([, , , w, h, d], paint, o) => {
    const up = num(o, "up", 0.35);
    const ridge = num(o, "r", Math.max(0, w - d * 0.75));
    const under = str(o, "under", "lacquer");
    const list: Built[] = [
      { geo: sweptRoof(w, h, d, ridge, up).translate(0, 0.12, 0), paint },
      // the shadowy underside, following the eaves a little lower
      { geo: flipped(sweptRoof(w * 0.985, h * 0.2, d * 0.985, w * 0.6, up)), paint: under, surf: "wood" },
      { geo: new BoxGeometry(w * 0.8, 0.2, d * 0.78).translate(0, -0.12, 0), paint: under, fine: true },
    ];
    if (ridge > 0.3) {
      list.push({ geo: new BoxGeometry(ridge + 0.25, 0.22, 0.2).translate(0, h + 0.17, 0), paint, surf: "stone" });
      for (const e of [-1, 1]) list.push({ geo: new BoxGeometry(0.16, 0.34, 0.24).translate((e * (ridge + 0.3)) / 2, h + 0.26, 0), paint, surf: "stone", fine: true });
    }
    for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const [p, q]: V3[] = [[(a * w) / 2, 0.17 + up, (b * d) / 2], [(a * (w / 2) + a * (ridge / 2)) / 2, 0.17 + h * 0.4 + up * 0.02, (b * d) / 4]];
      list.push({ geo: rod(p, q, 0.075), paint, surf: "stone", fine: true });
      list.push({ geo: rod(q, [(a * ridge) / 2, h + 0.17, 0], 0.075), paint, surf: "stone", fine: true });
    }
    return list;
  }],
  s: [4, ([x, , z, r], paint, o, far) => {
    const geo = new SphereGeometry(r, num(o, "seg", far ? 10 : 20), far ? 7 : 13);
    // bushes, boulders and spray are lumpy, not balls
    const rugged = { leaf: 0.5, rock: 0.42, snow: 0.45 }[paint === "snow" ? "snow" : (str(o, "surf", PAINTS[paint]?.[1] ?? "") as string)];
    if (rugged && r > 0.12) lumpy(geo, r, rugged, x * 3.1 + z * 1.7);
    return [{ geo, paint }];
  }],
  D: [4, ([, , , r], paint, o, far) => [{ geo: new SphereGeometry(r, num(o, "seg", far ? 12 : 24), far ? 5 : 9, 0, Math.PI * 2, 0, Math.PI / 2), paint }]],
  t: [5, ([, , , R, r], paint, o, far) => [{ geo: new TorusGeometry(R, r, far ? 4 : 7, num(o, "seg", far ? 20 : 36), num(o, "arc", 360) * DEG), paint }]],
  V: [5, ([, , , r, h], paint, o, far) => [
    { geo: new CylinderGeometry(r * 0.84, r, h, far ? 6 : num(o, "seg", 12), 1, true).translate(0, h / 2, 0), paint, surf: "stone" },
    { geo: join([new BoxGeometry(r * 2.7, r * 0.5, r * 2.7).translate(0, r * 0.25, 0), new BoxGeometry(r * 2.6, r * 0.45, r * 2.6).translate(0, h - r * 0.22, 0), new CylinderGeometry(r * 1.2, r * 0.85, r * 0.5, 10, 1, true).translate(0, h - r * 0.7, 0)]), paint, surf: "stone", fine: true },
  ]],
  A: [6, ([, , , w, h, d], paint, o, far) => {
    const n = num(o, "n", 1);
    const s = new Shape([new Vector2(-w / 2, 0), new Vector2(w / 2, 0), new Vector2(w / 2, h), new Vector2(-w / 2, h)]);
    const ow = num(o, "o", (w / n) * 0.6);
    const oh = num(o, "oh", h * 0.7);
    const y = num(o, "oy", 0.001);
    for (let i = 0; i < n; i++) s.holes.push(new Path(opening(new Path(), -w / 2 + (w / n) * (i + 0.5), ow, oh, o).getPoints(far ? 3 : 8).map((p) => new Vector2(p.x, p.y + y)).reverse()));
    return [{ geo: new ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: far ? 3 : 8 }).translate(0, 0, -d / 2), paint }];
  }],
  N: [5, ([, , , w, h], paint, o, far) => {
    const e = Math.min(0.22, w * 0.16);
    const frame = opening(new Shape(), 0, w + e * 2, h + e, o);
    return [
      { geo: new ShapeGeometry(opening(new Shape(), 0, w, h, o), far ? 3 : 8).translate(0, 0, 0.09), paint: str(o, "in", "dark") },
      { geo: new ExtrudeGeometry(frame, { depth: 0.07, bevelEnabled: false, curveSegments: far ? 3 : 8 }), paint, surf: "stone" },
    ];
  }],
  Q: [9, ([, , , w, h, d, nx, ny, nz], paint, o, far) =>
    [0, 1, 2, 3].flatMap((side) => {
      const [len, out, n] = side % 2 ? [d, w / 2, nz] : [w, d / 2, nx];
      if (!n) return [];
      return windows(len, h, n, ny, paint, o, far).map((b) => ({ ...b, geo: b.geo.translate(0, 0, out).rotateY((side * Math.PI) / 2) }));
    })],
  W: [7, ([, , , w, h, nx, ny], paint, o, far) => windows(w, h, nx, ny, paint, o, far)],
  M: [5, ([, , , r, h], paint, o, far) => [{ geo: mountain(r, h, paint, o, far), paint, surf: str(o, "surf", "rock") as Surface, own: true }]],
  I: [7, ([x, y, z, a, b, c, r], paint, o) => [{ geo: rod([0, 0, 0], [a - x, b - y, c - z], r, num(o, "seg", 6)), paint }]],
  J: [8, ([x, y, z, a, b, c, sag, r], paint, o, far) => {
    const n = far ? 5 : 12;
    const at = (u: number): V3 => [(a - x) * u, (b - y) * u - sag * 4 * u * (1 - u), (c - z) * u];
    const list: Built[] = [{ geo: join(Array.from({ length: n }, (_, i) => rod(at(i / n), at((i + 1) / n), r, 5))), paint }];
    const hang = num(o, "hang", 0);
    if (hang) {
      const to = num(o, "to", 0) - y;
      list.push({ geo: join(Array.from({ length: hang }, (_, i) => at((i + 0.5) / hang)).map((p) => rod(p, [p[0], to, p[2]], r * 0.45, 4))), paint, fine: true });
    }
    return list;
  }],
  Z: [8, ([, , , a, b, h, n, r], paint, o, far) => {
    const bars: BufferGeometry[] = [];
    const thin: BufferGeometry[] = [];
    // the legs curve in, steeper toward the top
    const half = (u: number) => b + (a - b) * Math.pow(1 - u, num(o, "curve", 1.7));
    for (let k = 0; k < n; k++) {
      const [u, v] = [k / n, (k + 1) / n];
      const [p, q] = [half(u), half(v)];
      const [y0, y1] = [u * h, v * h];
      const thick = r * (1 - u * 0.55);
      for (let s = 0; s < 4; s++) {
        const turn = (x: number, y: number, z: number): V3 => (s === 0 ? [x, y, z] : s === 1 ? [z, y, -x] : s === 2 ? [-x, y, -z] : [-z, y, x]);
        bars.push(rod(turn(p, y0, p), turn(q, y1, q), thick, 4));
        bars.push(rod(turn(-q, y1, q), turn(q, y1, q), thick * 0.6, 4));
        if (k || !o.legs) {
          bars.push(rod(turn(-p, y0, p), turn(q, y1, q), thick * 0.42, 4), rod(turn(p, y0, p), turn(-q, y1, q), thick * 0.42, 4));
          if (!far) {
            const [m, my] = [(p + q) / 2, (y0 + y1) / 2];
            thin.push(rod(turn(-m, my, m), turn(m, my, m), thick * 0.3, 4));
            for (const e of [-1, 1]) thin.push(rod(turn(e * m, my, m), turn(0, y1, q), thick * 0.28, 4), rod(turn(e * m, my, m), turn(0, y0, p), thick * 0.28, 4));
          }
        }
      }
    }
    return [{ geo: join(bars), paint }, ...(thin.length ? [{ geo: join(thin), paint, fine: true }] : [])];
  }],
  E: [4, ([, , , h], paint, o, far) => {
    const seg = far ? 8 : 16;
    const robe = new LatheGeometry([[0.2, 0], [0.19, 0.06], [0.15, 0.3], [0.125, 0.52], [0.14, 0.66], [0.155, 0.76], [0.1, 0.82], [0.045, 0.845], [0.045, 0.87]].map(([r, y]) => new Vector2(r * h, y * h)), seg);
    // folds of the robe
    const p = robe.getAttribute("position");
    for (let i = 0; i < p.count; i++) {
      const a = Math.atan2(p.getZ(i), p.getX(i));
      const k = 1 + 0.07 * Math.sin(a * 8) * Math.max(0, 1 - p.getY(i) / (h * 0.7));
      p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k * 0.74);
    }
    robe.computeVertexNormals();
    const list: BufferGeometry[] = [robe, new SphereGeometry(0.066 * h, far ? 8 : 14, far ? 6 : 10).scale(0.86, 1.15, 0.95).translate(0, 0.925 * h, 0.008 * h)];
    if (o.arms)
      for (const e of [-1, 1]) {
        list.push(new CylinderGeometry(0.05 * h, 0.075 * h, 0.4 * h, 8).scale(1, 1, 0.7).rotateZ((e * -Math.PI) / 2).translate(e * 0.3 * h, 0.735 * h, 0));
        list.push(new BoxGeometry(0.1 * h, 0.05 * h, 0.025 * h).translate(e * 0.53 * h, 0.735 * h, 0));
      }
    else for (const e of [-1, 1]) list.push(rod([e * 0.13 * h, 0.76 * h, 0], [e * 0.15 * h, 0.55 * h, 0.05 * h], 0.036 * h, 6), rod([e * 0.15 * h, 0.55 * h, 0.05 * h], [e * 0.04 * h, 0.52 * h, 0.13 * h], 0.032 * h, 6));
    return [{ geo: join(list), paint, surf: "stone" }];
  }],
};

function flipped(g: BufferGeometry): BufferGeometry {
  const p = g.getAttribute("position");
  for (let i = 0; i < p.count; i += 3) {
    const [x, y, z] = [p.getX(i + 1), p.getY(i + 1), p.getZ(i + 1)];
    p.setXYZ(i + 1, p.getX(i + 2), p.getY(i + 2), p.getZ(i + 2));
    p.setXYZ(i + 2, x, y, z);
  }
  g.computeVertexNormals();
  return g;
}

function options(tok: string[]): Opts {
  const o: Opts = {};
  for (const t of tok) {
    const [k, v] = t.split("=");
    o[k] = v === undefined ? true : Number.isNaN(Number(v)) ? v : Number(v);
  }
  return o;
}

type Out = { list: BufferGeometry[]; far: boolean };

function emit(tok: string[], out: Out, m: Matrix4) {
  const head = tok[0];
  if (head === "R") {
    const [n, radius] = [Number(tok[1]), Number(tok[2])];
    const off = tok[3]?.startsWith("o=") ? Number(tok[3].slice(2)) * DEG : 0;
    const rest = tok.slice(tok[3]?.startsWith("o=") ? 4 : 3);
    // the shape's own x and z are the middle of the circle
    let [cx, cz] = [0, 0];
    if (!["X", "Y", "R", "L", "I", "J"].includes(rest[0])) {
      [cx, cz] = [Number(rest[1]), Number(rest[3])];
      rest[1] = rest[3] = "0";
    }
    for (let i = 0; i < n; i++) {
      const a = off + (i / n) * Math.PI * 2;
      emit(rest, out, m.clone().multiply(new Matrix4().makeTranslation(cx + Math.cos(a) * radius, 0, cz + Math.sin(a) * radius)).multiply(new Matrix4().makeRotationY(-a + Math.PI / 2)));
    }
    return;
  }
  if (head === "L") {
    const [n, dx, dy, dz] = tok.slice(1, 5).map(Number);
    for (let i = 0; i < n; i++) emit(tok.slice(5), out, m.clone().multiply(new Matrix4().makeTranslation(dx * i, dy * i, dz * i)));
    return;
  }
  if (head === "X" || head === "Y") {
    const rest = tok.slice(1);
    const mirror = (t: string[], axis: "x" | "z"): string[] => {
      const minus = (v: string) => String(-Number(v));
      if (t[0] === "L") return ["L", t[1], axis === "x" ? minus(t[2]) : t[2], t[3], axis === "z" ? minus(t[4]) : t[4], ...mirror(t.slice(5), axis)];
      if (t[0] === "R") {
        const off = t[3].startsWith("o=") ? Number(t[3].slice(2)) : 0;
        return ["R", t[1], t[2], `o=${axis === "x" ? 180 - off : -off}`, ...mirror(t.slice(t[3].startsWith("o=") ? 4 : 3), axis)];
      }
      const at = axis === "x" ? 1 : 3;
      return t.map((v, i) => {
        if (i === at || ((t[0] === "I" || t[0] === "J") && i === at + 3)) return String(-Number(v));
        if (v.startsWith("ry=")) return `ry=${axis === "x" ? -Number(v.slice(3)) : 180 - Number(v.slice(3))}`;
        if (v.startsWith(axis === "x" ? "rz=" : "rx=") && t[0] !== "t") return `${v.slice(0, 3)}${-Number(v.slice(3))}`;
        return v;
      });
    };
    const both = [rest, mirror(rest, "x")];
    for (const t of head === "X" ? both : [...both, ...both.map((b) => mirror(b, "z"))]) emit(t, out, m);
    return;
  }
  let nums: number[];
  let paint: string;
  let o: Opts;
  let built: Built[];
  if (head === "O") {
    nums = tok.slice(1, 4).map(Number);
    paint = tok[4];
    const pts = tok.slice(5).filter((t) => /^[\d.]+:/.test(t)).map((t) => new Vector2(...(t.split(":").map(Number) as [number, number])));
    o = options(tok.slice(5).filter((t) => !/^[\d.]+:/.test(t)));
    built = [{ geo: new LatheGeometry(pts, num(o, "seg", out.far ? 12 : 24)), paint }];
  } else {
    const figure = FIGURES[head];
    const cmd = COMMANDS[head];
    if (!cmd && !figure) throw new Error(`Unknown shape "${tok.join(" ")}"`);
    const [arity, build] = figure ? [figure.arity, figure.build] : cmd;
    // a figure knows its own colours
    if (figure && (!tok[1 + arity] || tok[1 + arity].includes("="))) tok = [...tok.slice(0, 1 + arity), figure.paint ?? "dark", ...tok.slice(1 + arity)];
    nums = tok.slice(1, 1 + arity).map(Number);
    paint = tok[1 + arity];
    if (nums.length < arity || nums.some(Number.isNaN) || !(paint in PAINTS || paint?.startsWith("#"))) throw new Error(`Bad shape "${tok.join(" ")}"`);
    o = options(tok.slice(2 + arity));
    built = build(nums, paint, o, out.far);
  }
  const turn = new Matrix4().compose(
    new Vector3(nums[0], nums[1], nums[2]),
    new Quaternion().setFromEuler(new Euler(num(o, "rx", head === "t" ? 90 : 0) * DEG, num(o, "ry", 0) * DEG, num(o, "rz", 0) * DEG, "YXZ")),
    new Vector3(1, 1, 1),
  );
  const world = m.clone().multiply(turn);
  for (const b of built) {
    if (b.fine && out.far) continue;
    const g = b.geo.index ? b.geo.toNonIndexed() : b.geo;
    if (o.py) g.rotateY(num(o, "py", 0) * DEG);
    g.scale(num(o, "sx", 1), num(o, "sy", 1), num(o, "sz", 1));
    const [hex, surf] = PAINTS[b.paint] ?? [b.paint, undefined];
    tmp.set(hex);
    layDetail(g, (typeof o.surf === "string" && !b.surf && !b.fine ? (o.surf as Surface) : b.surf) ?? surf ?? guess(tmp), true, ROUND.has(head) && num(o, "seg", 20) > 8 ? radiusOf(g) : 0);
    if (!b.own) {
      const n = g.getAttribute("position").count;
      const arr = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) tmp.toArray(arr, i * 3);
      g.setAttribute("color", new BufferAttribute(arr, 3));
    }
    g.applyMatrix4(world);
    out.list.push(g);
  }
}

/** A bare hex colour here is painted wall sooner than timber, which has a name of its own. */
const guess = (c: Color): Surface => (surfaceOf(c) === "wood" ? "plaster" : surfaceOf(c));

/** Shapes turned round the y axis. */
const ROUND = new Set(["C", "D", "O", "V", "s"]);
const radiusOf = (g: BufferGeometry) => {
  g.computeBoundingBox();
  return Math.max(0.2, (g.boundingBox!.max.x - g.boundingBox!.min.x) * 0.45);
};

const linesOf = (script: string) => script.split(/[\n;]/).map((l) => l.trim().split(/\s+/).filter(Boolean)).filter((t) => t.length);
const isShape = (t: string[]) => t[0] !== "T" && t[0] !== "ground";

const cache = new Map<string, BufferGeometry>();
const keyOf = (script: string, far: boolean) => `${far}${script}`;

/** Build (once) the merged geometry for a shape script. `far` is a lighter one without the small parts. */
export function buildModel(script: string, far = false, keep = true): BufferGeometry {
  const key = keyOf(script, far);
  const hit = cache.get(key);
  if (hit) return hit;
  const out: Out = { list: [], far };
  for (const tok of linesOf(script)) if (isShape(tok)) emit(tok, out, new Matrix4());
  const merged = out.list.length ? mergeGeometries(out.list, false)! : new BufferGeometry();
  merged.computeBoundingSphere();
  merged.computeBoundingBox();
  for (const p of out.list) p.dispose();
  if (keep) cache.set(key, merged);
  return merged;
}

/** The model if it has been built already. */
export const builtModel = (script: string, far: boolean) => cache.get(keyOf(script, far)) ?? null;
/** Take in a model that was built elsewhere (modelLater.ts). */
export function keepModel(script: string, far: boolean, geo: BufferGeometry) {
  const key = keyOf(script, far);
  if (!cache.has(key)) cache.set(key, geo);
}

/** Height of the model's top, for placing its name tag. */
export const modelTop = (script: string): number => buildModel(script, true).boundingBox?.max.y ?? 10;

export type SiteGround = "slabs" | "earth" | "sand" | "none";
/** What a model asks of its surroundings: the ground it stands on, and trees beside it. */
export function siteOf(script: string): { ground: SiteGround; trees: { x: number; z: number; s: number; kind: TreeKind }[] } {
  const lines = linesOf(script);
  return {
    ground: (lines.find((t) => t[0] === "ground")?.[1] as SiteGround) ?? "slabs",
    trees: lines.filter((t) => t[0] === "T").map(([, x, z, s, kind]) => ({ x: Number(x), z: Number(z), s: Number(s), kind: kind as TreeKind })),
  };
}

