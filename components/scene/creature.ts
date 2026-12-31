import { Bone, BufferAttribute, BufferGeometry, Color, DataTexture, LinearMipmapLinearFilter, LinearFilter, MeshStandardMaterial, RepeatWrapping, RGBAFormat, Skeleton, SkinnedMesh, Sphere, Vector3 } from "three";

/**
 * Animals with one continuous skin over a skeleton. The meshes are sculpted ahead of time by scripts/sculpt and lie in
 * public/creatures; here they are unpacked, given fur or scales, and posed. Animals face +z and stand on y = 0.
 */
type V3 = [number, number, number];
type BoneInfo = { name: string; up: number; at: V3 };
type LegInfo = { bones: string[]; up: string; at: [V3, V3, V3, V3]; phase: number; front: boolean };
type Head = {
  bones: BoneInfo[];
  legs: LegInfo[];
  mark: string;
  skin: "fur" | "scales" | "hide" | "feather";
  grain: number;
  rough: number;
  lo: V3;
  hi: V3;
  parts: [number, number][];
  /** From the middle to the nose, height of the name tag, size in the scene. */
  nose: number;
  top: number;
  scale: number;
  /** Lowest point of the trunk, and tip of the face [y, z]. */
  belly: number;
  mouth: [number, number];
  /** How far the jaw or trunk moves when it calls. */
  open?: number;
  gait?: "walk" | "hop";
  stride?: number;
  lift?: number;
};
export type Creature = { geo: BufferGeometry; mat: MeshStandardMaterial; head: Head; bones: { name: string; up: number; at: V3 }[] };

// ── unpacking ────────────────────────────────────────────────────────────
const linear = new Float32Array(256).map((_, i) => new Color().setRGB(i / 255, 0, 0, "srgb").r);

/** Only the +x half is in the file; the other half is its mirror image. `flat`: paint the marking into the colours. */
export function unpack(buf: ArrayBuffer, flat = false): Creature {
  const size = new Uint32Array(buf.slice(0, 4))[0];
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, size))) as Head;
  // bones off the middle line come in pairs
  const bones: Creature["bones"] = [];
  const left: number[] = [];
  const right: number[] = [];
  for (const b of head.bones) {
    left.push(bones.length);
    right.push(bones.length);
    bones.push({ name: b.name, up: b.up < 0 ? -1 : left[b.up], at: b.at });
    if (b.at[0] > 1e-4) {
      right[right.length - 1] = bones.length;
      bones.push({ name: `${b.name}-`, up: right[b.up], at: [-b.at[0], b.at[1], b.at[2]] });
    }
  }

  const pos: number[] = [];
  const nor: number[] = [];
  const col: number[] = [];
  const coat: number[] = [];
  const skinI: number[] = [];
  const skinW: number[] = [];
  const index: number[] = [];
  const mark = new Color(head.mark);
  let o = 4 + size;
  head.parts.forEach(([n, t], part) => {
    const p = new Uint16Array(buf.slice(o, (o += n * 6)));
    const b = new Uint8Array(buf, o, n * 16);
    o += n * 16;
    const tri = new Uint16Array(buf.slice(o, (o += t * 2)));
    const add = (i: number, side: 1 | -1) => {
      const at = pos.length / 3;
      for (let c = 0; c < 3; c++) {
        const k = c === 0 ? side : 1;
        pos.push(k * (head.lo[c] + (p[i * 3 + c] / 65535) * (head.hi[c] - head.lo[c])));
        nor.push(k * ((b[i * 16 + c] << 24) >> 24) / 127);
      }
      const m = b[i * 16 + 6] / 255;
      const own = [linear[b[i * 16 + 3]], linear[b[i * 16 + 4]], linear[b[i * 16 + 5]]];
      if (flat && m > 0.5) mark.toArray(own);
      col.push(...own);
      coat.push(m, b[i * 16 + 7] / 255);
      for (let c = 0; c < 4; c++) {
        skinI.push((side > 0 ? left : right)[b[i * 16 + 8 + c]]);
        skinW.push(b[i * 16 + 12 + c] / 255);
      }
      return at;
    };
    const own = Array.from({ length: n }, (_, i) => add(i, 1));
    for (const i of tri) index.push(own[i]);
    if (part) return;
    const twin = own.map((a, i) => (Math.abs(pos[a * 3]) < 1e-3 * head.hi[0] ? a : add(i, -1)));
    for (let i = 0; i < tri.length; i += 3) index.push(twin[tri[i]], twin[tri[i + 2]], twin[tri[i + 1]]);
  });

  const geo = new BufferGeometry();
  const set = (name: string, a: number[], n: number) => geo.setAttribute(name, new BufferAttribute(new Float32Array(a), n));
  set("position", pos, 3);
  set("normal", nor, 3);
  set("color", col, 3);
  set("coat", coat, 2);
  geo.setAttribute("skinIndex", new BufferAttribute(new Uint8Array(skinI), 4));
  set("skinWeight", skinW, 4);
  geo.setIndex(index);
  geo.computeBoundingSphere();
  return { geo, mat: skinOf(head), head, bones };
}

// ── skin ─────────────────────────────────────────────────────────────────
/** Heights of fine hair (r), scales (g), wrinkles (b) and feathers (a), tiling. */
let grainTex: DataTexture | null = null;
function grain(): DataTexture {
  if (grainTex) return grainTex;
  const N = 128;
  const data = new Uint8Array(N * N * 4);
  let s = 7;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const wrap = (d: number) => Math.min(Math.abs(d), N - Math.abs(d));
  // hairs: short strokes, dark at the root and light at the tip
  const hair = new Float32Array(N * N).fill(0.35);
  for (let i = 0; i < 1500; i++) {
    const [x, y, len, lean] = [rnd() * N, rnd() * N, 9 + rnd() * 16, (rnd() - 0.5) * 0.5];
    for (let t = 0; t < len; t++) {
      const at = (Math.floor(x + t) % N) + N * ((Math.floor(y + t * lean) + N) % N);
      hair[at] = hair[at] * 0.35 + (0.25 + (0.75 * t) / len) * 0.65;
    }
  }
  const spots = Array.from({ length: 170 }, (_, i) => [((i % 13) + 0.5 + (rnd() - 0.5) * 0.7) * (N / 13), (Math.floor(i / 13) + 0.5 + (rnd() - 0.5) * 0.7) * (N / 13)]);
  const folds = Array.from({ length: 40 }, () => [rnd() * N, rnd() * N]);
  const near = (list: number[][], x: number, y: number, k = 1) => {
    let a = 1e9;
    let b = 1e9;
    for (let n = 0; n < list.length; n++) {
      const v = wrap(y - list[n][1]) * k;
      if (v * v >= b) continue;
      const u = wrap(x - list[n][0]);
      const d = u * u + v * v;
      if (d < a) {
        b = a;
        a = d;
      } else if (d < b) b = d;
    }
    return Math.sqrt(b) - Math.sqrt(a);
  };
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const i = (x + y * N) * 4;
      data[i] = hair[x + y * N] * 255;
      const spot = near(spots, x, y);
      data[i + 1] = Math.min(1, spot / 5) * 255;
      data[i + 2] = Math.min(1, near(folds, x, y, 1.7) / 5) * 190 + Math.min(1, spot / 4) * 65;
      // overlapping rows
      const row = Math.floor(y / 16);
      const [u, v] = [((x + (row % 2) * 8) % 16) / 8 - 1, (y % 16) / 16];
      data[i + 3] = Math.max(0, Math.min(1, 1.15 - Math.hypot(u, v * 0.9)) * (0.6 + 0.4 * Math.abs(u) ** 0.5)) * 255;
    }
  grainTex = new DataTexture(data, N, N, RGBAFormat);
  grainTex.wrapS = grainTex.wrapT = RepeatWrapping;
  grainTex.minFilter = LinearMipmapLinearFilter;
  grainTex.magFilter = LinearFilter;
  grainTex.generateMipmaps = true;
  grainTex.anisotropy = 4;
  grainTex.needsUpdate = true;
  return grainTex;
}

/** Bump height and how much it darkens the hollows, for each kind of skin. */
const SKINS = { fur: ["r", 0.0035, 0.5], scales: ["g", 0.006, 0.34], hide: ["b", 0.007, 0.28], feather: ["a", 0.005, 0.32] } as const;

function skinOf(head: Head): MeshStandardMaterial {
  const [lane, bump, shade] = SKINS[head.skin];
  const mat = new MeshStandardMaterial({ vertexColors: true, roughness: head.rough });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uGrain = { value: grain() };
    sh.uniforms.uMark = { value: new Color(head.mark) };
    sh.uniforms.uFine = { value: new Vector3(head.grain, bump / head.grain, shade) };
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec2 coat;\nvarying vec2 vCoat;\nvarying vec3 vRest;\nvarying vec3 vFace;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvCoat = coat; vRest = position; vFace = normal;");
    sh.fragmentShader = sh.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
uniform sampler2D uGrain; uniform vec3 uMark; uniform vec3 uFine;
varying vec2 vCoat; varying vec3 vRest; varying vec3 vFace;
float grainAt() {
  vec3 w = pow(abs(normalize(vFace)), vec3(4.0)); w /= w.x + w.y + w.z;
  vec3 p = vRest * uFine.x;
  return texture2D(uGrain, p.zy).${lane} * w.x + texture2D(uGrain, p.zx).${lane} * w.y + texture2D(uGrain, p.yx).${lane} * w.z;
}`,
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
float soft = 1.0 - clamp(vCoat.y * 3.0, 0.0, 1.0);
float g0 = grainAt();
float edge = fwidth(vCoat.x) + 0.05;
diffuseColor.rgb = mix(diffuseColor.rgb, uMark, smoothstep(0.5 - edge, 0.5 + edge, vCoat.x + (g0 - 0.5) * 0.12 * soft));
diffuseColor.rgb *= 1.0 + (g0 - 0.6) * uFine.z * 1.6 * soft;`,
      )
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.12, clamp(vCoat.y, 0.0, 1.0));")
      .replace(
        "#include <normal_fragment_maps>",
        `#include <normal_fragment_maps>
{
  vec3 sx = dFdx(vViewPosition), sy = dFdy(vViewPosition);
  vec3 r1 = cross(sy, normal), r2 = cross(normal, sx);
  float det = dot(sx, r1);
  vec2 dh = vec2(dFdx(g0), dFdy(g0)) * uFine.y * soft;
  // far away the steps between pixels are too coarse to mean anything
  dh *= 1.0 - smoothstep(9.0, 24.0, length(vViewPosition));
  normal = normalize(abs(det) * normal + sign(det) * (dh.x * r1 + dh.y * r2));
}`,
      );
  };
  mat.customProgramCacheKey = () => `creature-${lane}`;
  return mat;
}

// ── posing ───────────────────────────────────────────────────────────────
export type Pose = {
  /** Lift off the ground; the feet come along. */
  up: number;
  /** Body sinks this far (0..1 of the way to lying down); the feet stay put and the legs fold. */
  fold: number;
  /** Sits back on its hind end, front legs straight. */
  sit: number;
  pitch: number;
  roll: number;
  headX: number;
  headY: number;
  mouth: number;
  tail: number;
  /** Wings: at the shoulder, and past the wrist. */
  wing?: number;
  tip?: number;
  /** Where in the stride, 0..1, and how fully it is walking. */
  stride: number;
  walk: number;
};
export const still = (): Pose => ({ up: 0, fold: 0, sit: 0, pitch: 0, roll: 0, headX: 0, headY: 0, mouth: 0, tail: 0, stride: 0, walk: 0 });

const { sin, cos, atan2, acos, hypot, min, max, PI } = Math;
type P2 = [y: number, z: number];
const spin = ([y, z]: P2, a: number): P2 => [y * cos(a) - z * sin(a), y * sin(a) + z * cos(a)];
const less = (a: P2, b: P2): P2 => [a[0] - b[0], a[1] - b[1]];
const plus = (a: P2, b: P2): P2 => [a[0] + b[0], a[1] + b[1]];
const angle = (a: P2) => atan2(a[1], a[0]);
const wrap = (a: number) => atan2(sin(a), cos(a));
const yz = (v: V3): P2 => [v[1], v[2]];
const ease = (u: number) => u * u * (3 - 2 * u);

const DUTY = 0.62;

export class Rig {
  readonly mesh: SkinnedMesh;
  private bones: Bone[];
  private by: Record<string, Bone> = {};
  private rest: Record<string, V3> = {};
  private legs: { info: LegInfo; bones: Bone[]; phase: number }[] = [];
  private neck: Bone[];
  private tail: Bone[];
  private trunk: Bone[];
  /** Length of a front leg. */
  readonly reach: number;
  /** How far the head tips to touch the ground. */
  readonly graze: number;
  readonly model: Creature;

  constructor(model: Creature) {
    this.model = model;
    this.bones = model.bones.map((b) => {
      const bone = new Bone();
      const up = b.up < 0 ? ([0, 0, 0] as V3) : model.bones[b.up].at;
      bone.position.set(b.at[0] - up[0], b.at[1] - up[1], b.at[2] - up[2]);
      this.by[b.name] = bone;
      this.rest[b.name] = b.at;
      return bone;
    });
    model.bones.forEach((b, i) => b.up >= 0 && this.bones[b.up].add(this.bones[i]));
    this.mesh = new SkinnedMesh(model.geo, model.mat);
    this.mesh.add(this.bones[0]);
    this.mesh.updateMatrixWorld(true);
    this.mesh.bind(new Skeleton(this.bones));
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
    this.mesh.raycast = () => null;
    const s = model.geo.boundingSphere!;
    this.mesh.boundingSphere = new Sphere(s.center.clone(), s.radius * 1.35);
    const named = (re: RegExp) => Object.keys(this.by).filter((n) => re.test(n)).map((n) => this.by[n]);
    this.neck = named(/^neck\d?$/);
    this.tail = named(/^tail\d$/);
    this.trunk = named(/^trunk\d$/);
    for (const info of model.head.legs) {
      this.legs.push({ info, bones: info.bones.map((n) => this.by[n]), phase: info.phase });
      this.legs.push({ info, bones: info.bones.map((n) => this.by[`${n}-`]), phase: info.phase + (model.head.gait === "hop" ? 0 : 0.5) });
    }
    const l = model.head.legs[0];
    this.graze = this.howFarDown();
    this.reach = l ? l.at[0][1] : model.head.top * 0.4;
  }

  private howFarDown(): number {
    const { head } = this.model;
    const chain = [...this.neck.map((b) => this.rest[Object.keys(this.by).find((n) => this.by[n] === b)!]), this.rest.head].map(yz);
    if (!this.by.head) return 0;
    const n = this.neck.length;
    let [best, low] = [0, 1e9];
    for (let a = 0; a < 2.8; a += 0.05) {
      let [at, turn]: [P2, number] = [chain[0], 0];
      chain.forEach((p, i) => {
        turn += i < n ? (a * 0.8) / n : a * (n ? 0.2 : 1);
        at = plus(at, spin(less(chain[i + 1] ?? head.mouth, p), turn));
      });
      if (at[0] < low) [best, low] = [a, at[0]];
      if (low < 0.07) break;
    }
    return best;
  }

  /** How far one whole stride carries it. Move the stride on by distance / strideLength and the feet do not slide. */
  get strideLength() {
    return ((this.model.head.stride ?? 0.75) * this.reach) / DUTY;
  }

  dispose() {
    this.mesh.skeleton.dispose();
  }

  pose(p: Pose, t: number, headSize = 1) {
    const { by, rest } = this;
    const { head } = this.model;
    const hips = by.hips;
    const low = this.legs.length ? this.legs[this.legs.length - 1].info.at[0][1] : 0;
    const bob = p.walk * 0.02 * this.reach * cos(p.stride * PI * 4);
    // breathing, a turn of the hips against the shoulders, and the belly down on the ground when it lies
    const drop = -p.fold * max(0, head.belly - 0.03) - p.sit * low * 0.5;
    hips.position.set(0, rest.hips[1] + p.up + bob + drop, rest.hips[2]);
    const pitch = p.pitch - p.sit * 0.5;
    hips.rotation.set(pitch, 0, p.roll + p.walk * sin(p.stride * PI * 2) * 0.03);
    const chest = by.chest;
    const flex = sin(t * 1.7) * 0.008;
    if (chest) {
      chest.rotation.set(flex, p.walk * sin(p.stride * PI * 2) * 0.03, -p.walk * sin(p.stride * PI * 2) * 0.04);
      const b = 1 + sin(t * 1.7) * 0.008;
      chest.scale.set(b, b, 1);
    }

    // the neck does most of the reaching, the head the rest
    const n = this.neck.length;
    this.neck.forEach((b) => b.rotation.set((p.headX * 0.8) / n, (p.headY * 0.6) / n, 0));
    if (by.head) {
      by.head.rotation.set(p.headX * (n ? 0.2 : 1), p.headY * (n ? 0.4 : 1), 0);
      by.head.scale.setScalar(headSize);
    }
    if (by.jaw) by.jaw.rotation.x = p.mouth * (head.open ?? 0.4);
    this.trunk.forEach((b, i) => {
      b.rotation.x = p.mouth * (head.open ?? 0) * (0.5 + i * 0.25) + sin(t * 1.1 - i * 0.7) * 0.05;
      b.rotation.z = sin(t * 0.8 - i * 0.6) * 0.05;
    });
    this.tail.forEach((b, i) => b.rotation.set(sin(t * 0.9 - i * 0.5) * 0.03, (p.tail + p.walk * sin(p.stride * PI * 2) * 0.12) * (0.5 + i * 0.35) * cos(i * 0.7), 0));
    for (const side of ["", "-"]) {
      const flick = max(0, sin(t * 0.9 + (side ? 2 : 0)) - 0.93) * 6;
      by[`ear${side}`]?.rotation.set(sin(flick * 5) * 0.25 * flick, 0, 0);
      const flap = by[`flap${side}`];
      const fin = by[`fin${side}`];
      if (fin) fin.rotation.z = (side ? -1 : 1) * (0.06 + sin(t * 1.1) * 0.03 + p.mouth * 0.75);
      const k = side ? -1 : 1;
      by[`wing1${side}`]?.rotation.set(0, 0, k * (p.wing ?? 0));
      by[`wing2${side}`]?.rotation.set(0, 0, k * (p.tip ?? 0));
      by[`arm${side}`]?.rotation.set(sin(t * 1.4 + k) * 0.06, 0, 0);
      if (flap) flap.rotation.y = (side ? -1 : 1) * (sin(t * 1.3) * 0.12 + 0.05);
    }

    const root: P2 = [hips.position.y, hips.position.z];
    for (const { info, bones, phase } of this.legs) {
      const [H, K, A, T] = info.at.map(yz) as [P2, P2, P2, P2];
      const r0 = yz(rest.hips);
      const onChest = info.up === "chest" && chest;
      const parent = pitch + (onChest ? flex : 0);
      const h = onChest ? plus(plus(root, spin(less(yz(rest.chest), r0), pitch)), spin(less(H, yz(rest.chest)), parent)) : plus(root, spin(less(H, r0), pitch));

      // where the foot is in its step
      const u = (((p.stride + phase) % 1) + 1) % 1;
      const S = this.strideLength * DUTY * p.walk;
      let [dz, lift, heel] = [0, 0, 0];
      if (u < DUTY) {
        dz = S * (0.5 - u / DUTY);
        heel = max(0, u / DUTY - 0.72) * 1.7;
      } else {
        const v = (u - DUTY) / (1 - DUTY);
        dz = S * (ease(v) - 0.5);
        lift = sin(PI * v) * this.reach * (head.lift ?? 0.12);
        heel = 0.48 * (1 - v) + sin(PI * v) * (info.front ? 0.9 : 0.55);
      }
      heel *= p.walk;
      const ankle = less(A, T);
      // lying down, the lower leg goes flat along the ground
      const flat = (info.front ? p.fold : -max(p.fold, p.sit)) * 1.15;
      const foot = heel + flat;
      const toe: P2 = [T[0] + p.up + lift * p.walk, T[1] + dz + (info.front ? p.fold * 0.1 : 0)];
      const goal = plus(toe, spin(ankle, foot));
      if (p.fold + p.sit > 0) goal[0] = max(goal[0], T[0]);

      const [a, b] = [less(K, H), less(A, K)];
      const [la, lb] = [hypot(...a), hypot(...b)];
      const to = less(goal, h);
      const d = max(Math.abs(la - lb) * 1.02 + 1e-4, min(hypot(...to), (la + lb) * 0.999));
      const bend = wrap(angle(a) - angle(less(A, H))) >= 0 ? 1 : -1;
      const w1 = angle(to) + bend * acos(max(-1, min(1, (la * la + d * d - lb * lb) / (2 * la * d))));
      const first = wrap(w1 - angle(a));
      const knee = plus(h, spin(a, first));
      const second = wrap(angle(less(goal, knee)) - angle(b));
      bones[0].rotation.x = first - parent;
      bones[1].rotation.x = second - first;
      bones[2].rotation.x = foot - second;
    }
  }
}
