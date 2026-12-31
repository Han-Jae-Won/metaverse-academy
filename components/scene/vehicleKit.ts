import { BoxGeometry, BufferAttribute, BufferGeometry, Color, CylinderGeometry, DoubleSide, ExtrudeGeometry, FrontSide, MeshBasicMaterial, MeshStandardMaterial, Shape, TorusGeometry } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { isWebGPUActive, useGraphics } from "@/lib/graphics";
import { Kit } from "./kit";
import type { Part } from "./bake";
import { nightGlow, painted, ready } from "./materials";
import { SURFACE, surfaceOf, type Surface } from "./surface";

/**
 * What cars, trains, ships and aircraft are made with: their materials, and `Shell`, a pressed-metal skin
 * with real wheel arches and window openings. Fronts look along +z.
 */

export const GLASS = "#141d24";
export const DARK = "#22262a";
export const TYRE = "#17181a";
export const CHROME = "#d3d7da";
export const STEEL = "#8d959b";
export const WHITE = "#eeece6";
export const LAMP = "#fff1cc";
export const TAIL = "#d92a20";
export const AMBER = "#ff9d2e";
export const SEAT = "#5b4a3f";
export const CREAM = "#cfc6b4";
export const TEAK = "#a9794a";
export const OAK = "#5f3f25";
export const SPAR = "#8a6238";

/** What each stock colour is made of. Anything else is body paint. */
const MADE_OF: Record<string, Surface> = { [GLASS]: "pane", [DARK]: "rubber", [TYRE]: "rubber", [CHROME]: "chrome", [STEEL]: "metal", [LAMP]: "lamp", [TAIL]: "lamp", [AMBER]: "lamp", [SEAT]: "cabin", [CREAM]: "cabin", [TEAK]: "wood", [OAK]: "wood", [SPAR]: "wood" };

// ── materials ────────────────────────────────────────────────────────────
const detail = painted("detail");

/** Light mode leaves out the orange peel, grain and road dust, which cost the most and show the least. */
const plain = () => useGraphics.getState().quality !== "high";
const paints: MeshStandardMaterial[] = [];
useGraphics.subscribe((now, was) => {
  if (now.quality !== was.quality) for (const m of paints) m.needsUpdate = true;
});

/**
 * Lacquer, chrome, glass, rubber, cabin trim and lamps in one material, so a whole vehicle is one draw call.
 * `dusty` is how much road dirt gathers near the ground. `glass` makes the see-through one for windows, `lit` lights up solid windows at night. `open` is for bodies you can look into: drawing the inside
 * of everything nearly doubles the pixels to paint, so nothing else does.
 */
function vehicle({ dusty = 0, glass = false, lit = false, open = false } = {}) {
  const mat = new MeshStandardMaterial({ vertexColors: true, metalness: 0.1, roughness: 0.35, side: open ? DoubleSide : FrontSide, transparent: glass, depthWrite: !glass });
  if (glass) Object.assign(mat, { opacity: 0.42, roughness: 0.05 });
  if (isWebGPUActive()) return mat;
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { uDetail: { value: detail }, uReady: ready, uNight: nightGlow });
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float aSurf; varying float vSurf; varying vec3 vObj; varying vec2 vDUv;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvSurf = aSurf; vObj = position; vDUv = uv;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform sampler2D uDetail; uniform float uReady; uniform float uNight; varying float vSurf; varying vec3 vObj; varying vec2 vDUv;\nfloat shine = 1.0;")
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        int s = int(vSurf + 0.5);
        vec4 d = ${plain() ? "vec4(0.5)" : "texture2D(uDetail, vDUv * 0.8)"};
        float dirt = 0.0;
        ${dusty && !plain() ? `if (s != 17 && s != 18) {
          float cloud = texture2D(uDetail, (vObj.zy + vObj.x) * 0.45).r;
          dirt = ${dusty.toFixed(2)} * uReady * (1.0 - smoothstep(0.12, 1.0, vObj.y)) * smoothstep(0.3, 0.75, cloud);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.30, 0.25, 0.18), dirt);
        }` : ""}
        if (s == 2) diffuseColor.rgb *= 1.0 + (d.g - 0.5) * 0.9 * uReady;
        else if (s == 16 || s == 17 || s == 1) diffuseColor.rgb *= 1.0 + (d.b - 0.5) * 0.35 * uReady;`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `#include <roughnessmap_fragment>
        // enamel over colour: a faint orange peel, and a clear top coat that mirrors the sky
        if (s == 14) { roughnessFactor = 0.17 + 0.08 * d.r; shine = 2.6; }
        else if (s == 13) { roughnessFactor = 0.04; shine = 4.2; }
        else if (s == 15) { roughnessFactor = 0.20; shine = 2.6; }
        else if (s == 16) roughnessFactor = 0.80;
        else if (s == 17 || s == 2 || s == 1) roughnessFactor = 0.72;
        else if (s == 18) { roughnessFactor = 0.12; shine = 2.5; }
        else if (s == 4) { roughnessFactor = 0.42; shine = 1.6; }
        else roughnessFactor = 0.55;
        roughnessFactor = mix(roughnessFactor, 0.9, dirt); shine *= 1.0 - dirt;`,
      )
      .replace("#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\nmetalnessFactor = (s == 15 ? 0.95 : s == 4 ? 0.55 : 0.0) * (1.0 - dirt);")
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>\nif (s == 18) totalEmissiveRadiance += diffuseColor.rgb * (0.07 + 1.6 * uNight);\nelse if (s == 17) totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.82, 0.58) * (0.05 + 1.5 * uNight);${lit ? "\nelse if (s == 13) totalEmissiveRadiance += vec3(1.0, 0.72, 0.4) * 0.6 * uNight;" : ""}`)
      .replace("#include <lights_fragment_maps>", "#include <lights_fragment_maps>\n#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )\nradiance *= shine;\n#endif");
    if (glass)
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `// thicker and more mirror-like at a glancing angle
        float edge = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 3.0);
        diffuseColor.a = mix(0.46, 0.9, edge);
        #include <opaque_fragment>`,
      );
  };
  mat.customProgramCacheKey = () => `vehicle-${dusty}-${glass}-${lit}-${plain()}`;
  paints.push(mat);
  return mat;
}
/** For anything on roads and rails with an inside. */
export const vehicleMat = vehicle({ dusty: 0.32, open: true });
/** For the same with dark windows, as seen from outside. */
export const shutMat = vehicle({ dusty: 0.32 });
/** For ships and aircraft, which stay clean and have lights on behind their windows at night. */
export const cleanMat = vehicle({ lit: true });
/** Balloon cloth. It has a glow of its own, for the burner. */
export const clothMat = Object.assign(vehicle(), { emissive: new Color("#a8481c"), emissiveIntensity: 0 });
/** The same with an inside. */
export const cabinMat = vehicle({ lit: true, open: true });
/** Windows you can look through. */
export const glassMat = vehicle({ glass: true });

/** Unlit colours, for things that shine by themselves. */
export const glowMat = new MeshBasicMaterial({ vertexColors: true, toneMapped: false });

// ── parts ────────────────────────────────────────────────────────────────
export class Body extends Kit {
  add(geo: BufferGeometry, color: string, x = 0, y = 0, z = 0, surf?: Surface) {
    return super.add(geo, color, x, y, z, surf ?? MADE_OF[color] ?? "lacquer");
  }
  /** A side view, as [z, y] corners, given a width. */
  side(points: [number, number][], w: number, color: string, x = 0, surf?: Surface) {
    const s = new Shape();
    points.forEach(([z, y], i) => (i ? s.lineTo(z, y) : s.moveTo(z, y)));
    s.closePath();
    const b = Math.min(0.03, w / 4);
    const g = new ExtrudeGeometry(s, { depth: w - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2 });
    return this.add(g.translate(0, 0, b - w / 2).rotateY(-Math.PI / 2), color, x, 0, 0, surf);
  }
  soft(w: number, h: number, d: number, color: string, x = 0, y = 0, z = 0, r = 0.05, surf?: Surface) {
    if (this.coarse && Math.max(w, h, d) < 0.9) return this.add(new BoxGeometry(w, h, d), color, x, y, z, surf);
    return this.add(new RoundedBoxGeometry(w, h, d, this.coarse || Math.max(w, h, d) < 0.45 ? 1 : 2, Math.min(r, w / 2, h / 2, d / 2)), color, x, y, z, surf);
  }
  pole(rTop: number, rBottom: number, h: number, color: string, x = 0, y = 0, z = 0, seg = 10) {
    return super.pole(rTop, rBottom, h, color, x, y, z, this.sides(seg));
  }
  private sides(seg: number) {
    return this.coarse ? Math.max(6, Math.round(seg * 0.65)) : seg;
  }
  /** Round bar lying across (axis x) or along (axis z). */
  bar(axis: "x" | "z", r: number, len: number, color: string, x = 0, y = 0, z = 0, r2 = r, seg = 18) {
    const g = new CylinderGeometry(r2, r, len, this.sides(seg));
    return this.add(axis === "x" ? g.rotateZ(Math.PI / 2) : g.rotateX(Math.PI / 2), color, x, y, z);
  }
  /** Bar between two points. */
  rod(a: V3, b: V3, r: number, color: string, seg = 6, surf?: Surface) {
    const [dx, dy, dz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const len = Math.hypot(dx, dy, dz);
    // nobody sees the ends of a thin one
    const g = new CylinderGeometry(r, r, len, this.coarse ? Math.min(seg, r < 0.03 ? 3 : 5) : seg, 1, r < 0.04);
    g.rotateX(Math.atan2(Math.hypot(dx, dz), dy)).rotateY(Math.atan2(dx, dz));
    return this.add(g, color, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, surf);
  }
  /** Ring whose axis lies along x or z. */
  ring(axis: "x" | "z", R: number, r: number, color: string, x = 0, y = 0, z = 0, arc = Math.PI * 2, seg = 24) {
    const g = new TorusGeometry(R, r, this.coarse ? 4 : 6, this.sides(seg), arc);
    return this.add(axis === "x" ? g.rotateY(Math.PI / 2) : g, color, x, y, z);
  }
  /** Leave out parts smaller than this, and cut the rest from fewer faces. For a distance, and for light mode. */
  coarse = 0;
  bake() {
    const big = this.parts.filter(({ geo, surf }) => {
      if (!this.coarse || surf === "lamp") return true;
      geo.computeBoundingBox();
      const { min, max } = geo.boundingBox!;
      return Math.max(max.x - min.x, max.y - min.y, max.z - min.z) >= this.coarse;
    });
    const out = weld(big);
    for (const p of this.parts) p.geo.dispose();
    return out;
  }
  both(f: (e: 1 | -1) => void) {
    f(-1);
    f(1);
    return this;
  }
}

export type V3 = [number, number, number];

/**
 * Like `bake`, but triangles go on sharing their corners, so the graphics card works out each one once
 * instead of up to six times. A corner is split only where the texture is projected from another side.
 */
function weld(parts: Part[]): BufferGeometry {
  const pos: number[] = [];
  const normal: number[] = [];
  const uv: number[] = [];
  const color: number[] = [];
  const kind: number[] = [];
  const index: number[] = [];
  const c = new Color();
  for (const { geo, color: paint, surf } of parts) {
    const p = geo.getAttribute("position");
    const n = geo.getAttribute("normal");
    const at = (k: number) => (geo.index ? geo.index.getX(k) : k);
    c.set(paint);
    const made = surf ?? surfaceOf(c);
    geo.computeBoundingBox();
    const { min, max } = geo.boundingBox!;
    const [sx, sy, sz] = [max.x - min.x, max.y - min.y, max.z - min.z];
    const long = sx >= sy && sx >= sz ? 0 : sy >= sz ? 1 : 2;
    // parts of one colour should not all show the same knot
    const shift = (sx * 3.7 + sy * 1.9 + sz * 2.3) % 1;
    const seen = new Int32Array(p.count * 3).fill(-1);
    const corners = geo.index ? geo.index.count : p.count;
    for (let t = 0; t + 2 < corners; t += 3) {
      const [i, j, k] = [at(t), at(t + 1), at(t + 2)];
      const [ax, ay, az] = [p.getX(j) - p.getX(i), p.getY(j) - p.getY(i), p.getZ(j) - p.getZ(i)];
      const [bx, by, bz] = [p.getX(k) - p.getX(i), p.getY(k) - p.getY(i), p.getZ(k) - p.getZ(i)];
      const [nx, ny, nz] = [Math.abs(ay * bz - az * by), Math.abs(az * bx - ax * bz), Math.abs(ax * by - ay * bx)];
      const axis = nx > ny && nx > nz ? 0 : ny > nz ? 1 : 2;
      let [u, v] = axis === 0 ? [2, 1] : axis === 1 ? [0, 2] : [0, 1];
      if (made === "wood" && u === long) [u, v] = [v, u];
      for (const q of [i, j, k]) {
        const key = q * 3 + axis;
        if (seen[key] < 0) {
          seen[key] = kind.length;
          pos.push(p.getX(q), p.getY(q), p.getZ(q));
          normal.push(n.getX(q), n.getY(q), n.getZ(q));
          uv.push(p.getComponent(q, u) + shift, p.getComponent(q, v) + shift);
          color.push(c.r, c.g, c.b);
          kind.push(SURFACE[made]);
        }
        index.push(seen[key]);
      }
    }
  }
  const g = new BufferGeometry();
  const put = (name: string, list: number[], size: number) => g.setAttribute(name, new BufferAttribute(new Float32Array(list), size));
  put("position", pos, 3);
  put("normal", normal, 3);
  put("uv", uv, 2);
  put("color", color, 3);
  put("aSurf", kind, 1);
  g.setIndex(index);
  return g;
}

/** Inside out: for pipes and wells you look into. Changes `g`. */
export function turned<T extends BufferGeometry>(g: T): T {
  const index = Array.from(g.index!.array);
  g.setIndex(index.map((_, t) => index[t - (t % 3) + 2 - (t % 3)]));
  const n = g.getAttribute("normal");
  for (let t = 0; t < n.count; t++) n.setXYZ(t, -n.getX(t), -n.getY(t), -n.getZ(t));
  return g;
}

/** Quads over a grid of points, smooth across the whole grid but split by colour. `color` null leaves a hole. `seen` is the side it shows. */
export function sheet(k: Kit, nu: number, nv: number, at: (i: number, j: number) => V3, color: (i: number, j: number) => string | null, surf?: Surface, seen: "front" | "back" | "both" = "front") {
  const pos = new Float32Array(nu * nv * 3);
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) pos.set(at(i, j), (i * nv + j) * 3);
  const all: number[] = [];
  const by = new Map<string, number[]>();
  for (let i = 0; i < nu - 1; i++)
    for (let j = 0; j < nv - 1; j++) {
      const a = i * nv + j;
      const quad = [a, a + 1, a + nv, a + 1, a + nv + 1, a + nv];
      all.push(...quad);
      const c = color(i, j);
      if (c === null) continue;
      if (!by.has(c)) by.set(c, []);
      by.get(c)!.push(...quad);
    }
  const whole = new BufferGeometry();
  whole.setAttribute("position", new BufferAttribute(pos, 3));
  whole.setIndex(all);
  whole.computeVertexNormals();
  const normal = whole.getAttribute("normal");
  for (const [c, index] of by) {
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(pos.slice(), 3));
    g.setAttribute("normal", normal.clone());
    // squashed quads, where an arch cuts the skin short, would only cost time
    const keep: number[] = [];
    for (let t = 0; t < index.length; t += 3) {
      const [a, b, d] = [index[t] * 3, index[t + 1] * 3, index[t + 2] * 3];
      const same = (p: number, q: number) => Math.abs(pos[p] - pos[q]) + Math.abs(pos[p + 1] - pos[q + 1]) + Math.abs(pos[p + 2] - pos[q + 2]) < 1e-5;
      if (!same(a, b) && !same(b, d) && !same(a, d)) keep.push(index[t], index[t + 1], index[t + 2]);
    }
    if (!keep.length) continue;
    g.setIndex(keep);
    if (seen !== "front") k.add(turned(g.clone()), c, 0, 0, 0, surf);
    if (seen !== "back") k.add(g, c, 0, 0, 0, surf);
  }
}

const upTo = (list: number[]) => [...new Set(list.map((v) => Math.round(v * 1e4) / 1e4))].sort((a, b) => a - b);
const span = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);

export type ShellSpec = {
  /** Rear and front end. */
  z: [number, number];
  /** Half the width. */
  W: number | ((z: number) => number);
  sill: number;
  /** Height where the side turns over into the top, and height of the middle of the top. */
  shoulder: number | ((z: number) => number);
  crown: number | ((z: number) => number);
  /** Radius of that turn: [across, down]. */
  turn?: [number, number];
  /** Share of the width lost at the sill and at the shoulder. */
  belly?: number;
  lean?: number;
  /** Rounding of the rear and front ends seen from above: [how far along, how much narrower, how much lower, how much the sill lifts]. */
  ends?: [End, End];
  /** Bulge of the end faces. */
  bow?: [number, number];
  axles?: number[];
  /** Middle height and radius of the wheel arches. */
  arch?: [number, number];
  /** Bends every point, for sloping windscreens. */
  warp?: (p: V3) => V3;
  color: string | ((z: number, q: number, y: number) => string | null);
  /** Extra places where colours change, along z and by height. */
  zs?: number[];
  ys?: number[];
  /** How finely it is cut along its length. */
  step?: number;
  surf?: Surface;
};
type End = [along: number, narrow: number, drop: number, lift: number];
type Hole = { z0: number; z1: number; q0: number; q1: number };
type Pane = { x0: number; x1: number; y0: number; y1: number };

const val = (v: number | ((z: number) => number), z: number) => (typeof v === "number" ? v : v(z));

/**
 * A pressed-metal skin around a vehicle. A point on it is (z, q): z along the body, and q from 0 at the sill
 * up the side to 1, over the turn to 2, and on to 3 at the middle of the top. Both sides are alike.
 */
export class Shell {
  private holes: Hole[] = [];
  private panes: [Pane[], Pane[]] = [[], []];
  constructor(
    private o: ShellSpec,
    private k: Body,
    private glass: Body,
  ) {}

  private round(z: number) {
    const [a, b] = this.o.z;
    const [rear, front] = this.o.ends ?? [[0.1, 0.05, 0.03, 0.03], [0.1, 0.05, 0.03, 0.03]];
    let [narrow, drop, lift] = [0, 0, 0];
    for (const [d, e] of [[z - a, rear], [b - z, front]] as [number, End][]) {
      if (d >= e[0]) continue;
      const m = 1 - Math.sqrt(Math.max(0, 1 - (1 - Math.max(0, d) / e[0]) ** 2));
      narrow += e[1] * m;
      drop += e[2] * m;
      lift += e[3] * m;
    }
    return { narrow, drop, lift };
  }
  private base(z: number) {
    const { o } = this;
    const { narrow, drop, lift } = this.round(z);
    const turn = o.turn ?? [0.12, 0.1];
    return { w: val(o.W, z) - narrow, sill: o.sill + lift, ys: val(o.shoulder, z) - drop, yt: val(o.crown, z) - drop, turn };
  }
  /** Height as q, on the flat of the side. */
  q(y: number, z = 0) {
    const b = this.base(z);
    return (y - b.sill) / (b.ys - b.turn[1] - b.sill);
  }
  /** A point on the skin, `lift` out from it. */
  at(z: number, q: number, lift = 0, cut = false): V3 {
    const { o } = this;
    const b = this.base(z);
    const flat = b.ys - b.turn[1];
    const half = (t: number) => b.w * (1 - (o.belly ?? 0.05) * (1 - t) ** 3 - (o.lean ?? 0.05) * t * t);
    let x: number;
    let y: number;
    let [nx, ny] = [1, 0];
    if (q <= 1) {
      y = b.sill + (flat - b.sill) * q;
      if (cut) y = Math.max(y, this.archAt(z));
      x = half(Math.max(0, (y - b.sill) / (flat - b.sill)));
    } else {
      const xs = half(1);
      const f = Math.min(1, q - 1) * (Math.PI / 2);
      x = xs - b.turn[0] * (1 - Math.cos(f));
      y = flat + b.turn[1] * Math.sin(f);
      [nx, ny] = [Math.cos(f), Math.sin(f)];
      if (q > 2) {
        x *= 3 - q;
        y += (b.yt - b.ys) * (1 - (3 - q) ** 2);
        [nx, ny] = [0, 1];
      }
    }
    const p: V3 = [x + nx * lift, y + ny * lift, z];
    return o.warp ? o.warp(p) : p;
  }
  private archAt(z: number) {
    const { axles = [], arch, sill } = this.o;
    if (!arch) return sill;
    let y = -9;
    for (const a of axles) {
      const d = Math.abs(z - a);
      if (d < arch[1] - 1e-4) y = Math.max(y, arch[0] + Math.sqrt(arch[1] ** 2 - d * d));
    }
    return y;
  }

  /** An opening in both sides, with glass and a rubber seal. `bare` leaves out the glass. */
  window(z0: number, z1: number, y0: number, y1: number, bare = false) {
    const [q0, q1] = [this.q(y0, (z0 + z1) / 2), this.q(y1, (z0 + z1) / 2)];
    this.holes.push({ z0, z1, q0, q1 });
    if (!bare) this.patch(this.glass, z0, z1, q0, q1, GLASS, -0.012);
    const s = 0.022;
    const h = (s * (q1 - q0)) / (y1 - y0);
    for (const [a, b, c, d] of [[z0 - s, z1 + s, q0 - h, q0 + h], [z0 - s, z1 + s, q1 - h, q1 + h], [z0 - s, z0 + s, q0, q1], [z1 - s, z1 + s, q0, q1]]) this.patch(this.k, a, b, c, d, DARK, 0.004, 1);
    return this;
  }
  /** An opening in the front (or rear) face. */
  screen(end: "front" | "rear", x0: number, x1: number, y0: number, y1: number) {
    this.panes[end === "front" ? 1 : 0].push({ x0, x1, y0, y1 });
    return this;
  }
  /** A thin layer on both sides: lamps, stripes, door seams. Up to q 3 it meets in the middle. */
  patch(k: Body, z0: number, z1: number, q0: number, q1: number, color: string, lift = 0.006, n = 0, surf?: Surface) {
    const nz = (n || Math.max(2, Math.ceil((z1 - z0) / 0.12))) + 1;
    const nq = (n || Math.max(1, Math.ceil((q1 - q0) * 6))) + 1;
    for (const e of [1, -1])
      sheet(
        k,
        nz,
        nq,
        (i, j) => {
          const z = z0 + ((z1 - z0) * i) / (nz - 1);
          const [x, y, zz] = this.at(z, q0 + ((q1 - q0) * (e > 0 ? j : nq - 1 - j)) / (nq - 1), lift);
          return [x * e, y, zz];
        },
        () => color,
        surf,
      );
    return this;
  }
  /** Shut line of a door or a lid. */
  seam(z: number, q0: number, q1: number) {
    return this.patch(this.k, z - 0.007, z + 0.007, q0, q1, DARK, 0.002, 6);
  }

  build() {
    const { o, k } = this;
    const [a, b] = o.z;
    const [rear, front] = o.ends ?? [[0.1], [0.1]];
    const near = (z: number, e: number, s: 1 | -1) => [0, 0.06, 0.2, 0.42, 0.7, 1].map((t) => z + s * e * t);
    const zs = upTo([
      ...span(a, b, Math.ceil((b - a) / (o.step ?? 0.3))),
      ...near(a, rear[0], 1),
      ...near(b, front[0], -1),
      ...(o.zs ?? []),
      ...this.holes.flatMap((h) => [h.z0, h.z1]),
      ...(o.arch ? (o.axles ?? []).flatMap((x) => [-1, ...span(0, 14, 14).map((i) => -Math.cos((i / 14) * Math.PI)), 1].map((c, i, l) => x + c * o.arch![1] + (i === 0 ? -0.0012 : i === l.length - 1 ? 0.0012 : 0))) : []),
    ]).filter((z) => z >= a && z <= b);
    const side = upTo([...span(0, 1, 5), ...(o.ys ?? []).map((y) => this.q(y)), ...this.holes.flatMap((h) => [h.q0, h.q1]), ...this.panes.flat().flatMap((p) => [this.q(p.y0), this.q(p.y1)])]).filter((q) => q >= 0 && q <= 1);
    const qs = [...side, 1.25, 1.5, 1.75, 2, 2.25, 2.5, 2.75, 3];
    // once round, from one sill over the top to the other
    const rim = [...qs.map((q) => [1, q]), ...qs.slice(0, -1).reverse().map((q) => [-1, q])];
    const tint = typeof o.color === "string" ? () => o.color as string : o.color;
    const point = (z: number, j: number): V3 => {
      const [x, y, zz] = this.at(z, rim[j][1], 0, true);
      return [x * rim[j][0], y, zz];
    };
    sheet(
      k,
      zs.length,
      rim.length,
      (i, j) => point(zs[i], j),
      (i, j) => {
        const z = (zs[i] + zs[i + 1]) / 2;
        const q = (rim[j][1] + rim[j + 1][1]) / 2;
        if (this.holes.some((h) => z > h.z0 && z < h.z1 && q > h.q0 && q < h.q1)) return null;
        return tint(z, q, this.at(z, q)[1]);
      },
      o.surf,
    );
    for (const end of [0, 1]) this.face(end, qs, tint);
    if (o.arch) {
      const [y, r] = o.arch;
      for (const z of o.axles ?? []) {
        const w = val(o.W, z);
        // the dark well the wheel turns in
        const well = turned(new CylinderGeometry(r - 0.004, r - 0.004, 0.42, 16, 1, true, 0, Math.PI).rotateZ(Math.PI / 2));
        const p = well.getAttribute("position");
        for (let i = 0; i < p.count; i++) p.setY(i, Math.min(p.getY(i), val(o.shoulder, z) - y - 0.05));
        k.add(well.clone(), DARK, w - 0.24, y, z).add(well, DARK, 0.24 - w, y, z);
        const top = Math.min(y + r * 0.9, val(o.shoulder, z) - 0.12);
        k.box(2 * w - 0.84, top - o.sill, r * 2, DARK, 0, (top + o.sill) / 2, z);
      }
    }
  }

  private face(end: number, qs: number[], tint: (z: number, q: number, y: number) => string | null) {
    const { o, k } = this;
    const z = o.z[end];
    const s = end ? 1 : -1;
    const bow = o.bow?.[end] ?? 0.04;
    const panes = this.panes[end];
    const rows = qs.map((q) => this.at(z, q));
    const W = Math.max(...rows.map((r) => r[0]));
    const xs = upTo([...span(-1, 1, 10).map((f) => f * W), ...panes.flatMap((p) => [p.x0, p.x1])]);
    const at = (x: number, r: V3, lift = 0): V3 => [Math.max(-r[0], Math.min(r[0], x)), r[1], r[2] + s * (bow * (1 - (x / W) ** 2) * Math.min(1, r[0] / W) + lift)];
    sheet(
      k,
      rows.length,
      xs.length,
      (i, j) => at(xs[end ? j : xs.length - 1 - j], rows[i]),
      (i, j) => {
        const x = end ? (xs[j] + xs[j + 1]) / 2 : (xs[xs.length - 1 - j] + xs[xs.length - 2 - j]) / 2;
        const y = (rows[i][1] + rows[i + 1][1]) / 2;
        if (panes.some((p) => x > p.x0 && x < p.x1 && y > p.y0 - 1e-3 && y < p.y1 + 1e-3)) return null;
        return tint(z, (qs[i] + qs[i + 1]) / 2, y);
      },
      o.surf,
    );
    for (const p of panes) {
      const strip = (kit: Body, x0: number, x1: number, y0: number, y1: number, color: string, lift: number, n: number) =>
        sheet(
          kit,
          3,
          n + 1,
          (i, j) => {
            const f = j / n;
            const x = x0 + (x1 - x0) * (end ? f : 1 - f);
            const r = this.at(z, this.q(y0 + ((y1 - y0) * i) / 2, z));
            return at(x, r, lift);
          },
          () => color,
        );
      strip(this.glass, p.x0, p.x1, p.y0, p.y1, GLASS, -0.012, 8);
      const e = 0.024;
      strip(k, p.x0 - e, p.x1 + e, p.y0 - e, p.y0 + e, DARK, 0.004, 8);
      strip(k, p.x0 - e, p.x1 + e, p.y1 - e, p.y1 + e, DARK, 0.004, 8);
      strip(k, p.x0 - e, p.x0 + e, p.y0, p.y1, DARK, 0.004, 1);
      strip(k, p.x1 - e, p.x1 + e, p.y0, p.y1, DARK, 0.004, 1);
    }
  }
}

/** Remember results by their arguments: models are built the first time they are seen. */
export function once<A extends (string | number | boolean | undefined)[], R>(f: (...a: A) => R) {
  const made = new Map<string, R>();
  return (...a: A): R => {
    const key = a.join("|");
    if (!made.has(key)) made.set(key, f(...a));
    return made.get(key)!;
  };
}
