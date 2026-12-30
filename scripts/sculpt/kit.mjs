// Pieces every animal is put together from: skeleton, legs, eyes, horns, teeth.
import { BufferGeometry, Float32BufferAttribute, Matrix4, Quaternion, SphereGeometry, Vector3 } from "three";
import { blend, egg, field, mix, piece, rgb, tube } from "./core.mjs";

export const model = (size, o) => ({ size, bones: {}, body: [], groups: [], pieces: [], legs: [], meta: {}, ...o });

/** bones: [name, parent, at] */
export const skeleton = (m, list) => list.forEach(([name, up, at]) => (m.bones[name] = { up, at }));

/**
 * One leg on the +x side. `at`: hip, knee, ankle, toe as [x, y, z]; the skin runs through `pts` (see tube).
 * phase: when in the stride it steps, 0..1 for this side; the other side is half a stride later.
 */
export function leg(m, id, up, at, pts, o = {}) {
  const [h, k, a, t] = at;
  const names = [1, 2, 3].map((i) => `${id}${i}`);
  skeleton(m, [[names[0], up, h], [names[1], names[0], k], [names[2], names[1], a]]);
  m.body.push(tube([up, ...names], pts, { k: o.k ?? m.size * 0.05, name: id, cap: 0.7, ...o.tube }));
  m.legs.push({ bones: names, up, at: [h, k, a, t], phase: o.phase ?? 0, front: !!o.front });
}

/** Toes in a row: soft pads that melt together, and a claw or nail on each. */
export function toes(m, bone, [x, y, z], n, { r, len, spread = 0.5, fan = 0.35, claw, clawLen = r, color, k = r * 0.8, h = 0.8 } = {}) {
  for (let i = 0; i < n; i++) {
    const u = n === 1 ? 0 : (i / (n - 1)) * 2 - 1;
    const a = u * fan;
    const reach = len * (1 - 0.18 * u * u);
    const c = [x + u * spread + Math.sin(a) * reach * 0.5, y, z + Math.cos(a) * reach * 0.5];
    m.body.push(egg(bone, c, [r, r * h, reach * 0.62], { rot: [0.12, a, 0], k, color, name: "toe" }));
    if (claw) {
      const tip = [x + u * spread + Math.sin(a) * reach, y - r * 0.1, z + Math.cos(a) * reach];
      m.pieces.push(horn(bone, [[...tip, r * 0.42], [tip[0] + Math.sin(a) * clawLen * 0.6, y - r * 0.05, tip[2] + Math.cos(a) * clawLen * 0.6, r * 0.3], [tip[0] + Math.sin(a) * clawLen, y - r * 0.6, tip[2] + Math.cos(a) * clawLen, r * 0.05]], claw, { seg: 6, steps: 2 }));
    }
  }
}

const V = (a) => new Vector3(...a);
/** A tapering curved piece through points [x, y, z, radius]: horn, claw, tusk, beak, whisker. flat: thinner sideways. */
export function horn(bone, pts, color, { seg = 9, steps = 4, flat = 1, gloss = 0.4, mid = false, paint } = {}) {
  const at = (j) => pts[Math.min(pts.length - 1, Math.max(0, j))];
  const cat = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  const path = [];
  for (let i = 0; i < pts.length - 1; i++) for (let s = 0; s < steps; s++) path.push([0, 1, 2, 3].map((c) => cat(at(i - 1)[c], at(i)[c], at(i + 1)[c], at(i + 2)[c], s / steps)));
  path.push(pts.at(-1));
  const pos = [];
  const tri = [];
  let side = null;
  path.forEach((p, i) => {
    const d = V(path[Math.min(path.length - 1, i + 1)]).sub(V(path[Math.max(0, i - 1)])).normalize();
    side ??= Math.abs(d.x) > 0.9 ? new Vector3(0, 0, 1) : new Vector3(1, 0, 0);
    side = side.clone().addScaledVector(d, -side.dot(d)).normalize();
    const up = new Vector3().crossVectors(d, side);
    for (let j = 0; j < seg; j++) {
      const a = (j / seg) * Math.PI * 2;
      const q = V(p).addScaledVector(side, Math.cos(a) * p[3] * flat).addScaledVector(up, Math.sin(a) * p[3]);
      pos.push(q.x, q.y, q.z);
    }
    if (i) for (let j = 0; j < seg; j++) {
      const [b, c] = [(i - 1) * seg + j, (i - 1) * seg + ((j + 1) % seg)];
      tri.push(b, c, c + seg, b, c + seg, b + seg);
    }
  });
  const n = pos.length / 3;
  pos.push(...path.at(-1).slice(0, 3));
  for (let j = 0; j < seg; j++) tri.push(n - seg + j, n - seg + ((j + 1) % seg), n);
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setIndex(tri);
  g.computeVertexNormals();
  return piece(bone, g, paint ?? color, { gloss, mid });
}

/** A ball or egg that stays hard-edged: nose, knob, armour. */
export function lump(bone, at, size, color, { rot = [0, 0, 0], detail = 10, gloss = 0.3, mid = false } = {}) {
  const g = new SphereGeometry(1, detail, Math.ceil(detail * 0.7)).scale(...size).rotateX(rot[0]).rotateY(rot[1]).rotateZ(rot[2]).translate(...at);
  return piece(bone, g, color, { gloss, mid });
}

/** Eyeball looking along `look`, with iris, pupil and an upper and lower lid. It is set into the skin nearest to `at`. */
export function eye(m, at, r, o = {}) {
  (m.later ??= []).push(() => {
    const f = field(m.body);
    const d = V(o.look ?? [0.9, 0.1, 0.45]).normalize();
    const p = V(at);
    for (let i = 0; i < 14; i++) p.addScaledVector(d, Math.max(-r, Math.min(r, (-(o.deep ?? 0.38) * r - f(p.x, p.y, p.z)) * 0.8)));
    setEye(m, p.toArray(), r, o);
  });
}
function setEye(m, at, r, { look = [0.9, 0.1, 0.45], iris = "#8a5a22", pupil = "round", lid = "#3a2c20", white = "#2a211b", open = 0.62, bone = "head", rim = 1.13 } = {}) {
  const d = V(look).normalize();
  const turn = (from) => new Matrix4().compose(V(at), new Quaternion().setFromUnitVectors(from, d), new Vector3(1, 1, 1));
  const ball = new SphereGeometry(r, 16, 14).rotateX(Math.PI / 2).applyMatrix4(turn(new Vector3(0, 0, 1)));
  const side = new Vector3().crossVectors(new Vector3(0, 1, 0), d).normalize();
  const up = new Vector3().crossVectors(d, side);
  m.pieces.push(
    piece(bone, ball, (x, y, z) => {
      const v = V([x, y, z]).sub(V(at)).divideScalar(r);
      const [a, b, c] = [v.dot(side), v.dot(up), v.dot(d)];
      if (c < 0) return [...rgb(white), 1];
      const p = pupil === "slit" ? Math.hypot(a / 0.13, b / 0.6) : pupil === "bar" ? Math.hypot(a / 0.5, b / 0.24) : Math.hypot(a, b) / 0.36;
      const ring = Math.hypot(a, b);
      if (p < 1) return [0.015, 0.015, 0.02, 1];
      if (ring < 0.7) return [...blend(rgb(iris), [0.05, 0.03, 0.02], Math.max(0, (ring - 0.52) / 0.2) * 0.7), 1];
      return [...rgb(white), 1];
    }),
  );
  // lids: two shells, tilted so that they leave an almond of the eye open
  for (const [s, how] of [[1, open], [-1, open * 1.15]]) {
    const g = new SphereGeometry(r * rim, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2 - how * 0.62);
    if (s < 0) g.rotateX(Math.PI);
    const pole = up.clone().multiplyScalar(s).addScaledVector(d, -0.32).normalize();
    g.applyMatrix4(new Matrix4().compose(V(at), new Quaternion().setFromUnitVectors(new Vector3(0, s, 0), pole), new Vector3(1, 1, 1)));
    m.pieces.push(piece(bone, g, lid, { gloss: 0.25 }));
  }
}

/** A row of teeth between two points, each hanging `len` along y (negative: down). */
export function teeth(m, bone, a, b, n, len, r, { color = "#efe6cf", vary = 0.3, lean = 0 } = {}) {
  for (let i = 0; i < n; i++) {
    const u = n === 1 ? 0 : i / (n - 1);
    const l = len * (1 - vary * Math.abs(Math.sin(i * 2.4)));
    const p = [0, 1, 2].map((c) => mix(a[c], b[c], u));
    m.pieces.push(horn(bone, [[p[0], p[1] - len * 0.2, p[2], r], [p[0], p[1] + l * 0.5, p[2], r * 0.75], [p[0], p[1] + l, p[2] - lean, r * 0.08]], color, { seg: 5, steps: 1, gloss: 0.6 }));
  }
}

/** Both sides of the middle line at once: only the +x half is made, so this just checks the side. */
export const whiskers = (m, at, len, n = 4, color = "#f4efe6") => {
  for (let i = 0; i < n; i++) {
    const a = (i / (n - 1) - 0.5) * 0.7;
    m.pieces.push(horn("head", [[...at.map((v, c) => v + [0, 0.008 * (i - n / 2), -0.012 * i][c]), 0.0022], [at[0] + len * 0.6, at[1] + a * len * 0.5, at[2] - len * 0.1, 0.0016], [at[0] + len, at[1] + a * len * 0.6 - len * 0.12, at[2] - len * 0.3, 0.0004]], color, { seg: 3, steps: 2 }));
  }
};
