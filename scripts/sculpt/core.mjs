// Turns a description of an animal (soft shapes on a skeleton) into one continuous, skinned mesh.
//
// Shapes are signed distance fields melted into each other, so shoulders, necks and cheeks have no seams. Only the
// +x half is made; the page mirrors it. Run by build.mjs, never in the browser.
import { Color } from "three";
import { MeshoptSimplifier } from "three/examples/jsm/libs/meshopt_simplifier.module.js";

const { min, max, sqrt, abs, hypot, exp, floor, ceil, PI } = Math;
export const clamp = (v, a = 0, b = 1) => min(b, max(a, v));
export const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const mix = (a, b, t) => a + (b - a) * t;

// ── noise ────────────────────────────────────────────────────────────────
const hash = (x, y, z) => {
  const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return n - floor(n);
};
export function noise(x, y, z) {
  const [i, j, k] = [floor(x), floor(y), floor(z)];
  const f = (t) => t * t * (3 - 2 * t);
  const [u, v, w] = [f(x - i), f(y - j), f(z - k)];
  const at = (a, b, c) => hash(i + a, j + b, k + c);
  return mix(mix(mix(at(0, 0, 0), at(1, 0, 0), u), mix(at(0, 1, 0), at(1, 1, 0), u), v), mix(mix(at(0, 0, 1), at(1, 0, 1), u), mix(at(0, 1, 1), at(1, 1, 1), u), v), w) * 2 - 1;
}
export const fbm = (x, y, z) => noise(x, y, z) * 0.6 + noise(x * 2.1 + 5, y * 2.1, z * 2.1) * 0.3 + noise(x * 4.3, y * 4.3 + 9, z * 4.3) * 0.15;
/** Distance to the nearest and second nearest of scattered points, for spots and scales. */
export function cells(x, y, z) {
  const [i, j, k] = [floor(x), floor(y), floor(z)];
  let [a, b, id] = [9, 9, 0];
  for (let dx = -1; dx < 2; dx++)
    for (let dy = -1; dy < 2; dy++)
      for (let dz = -1; dz < 2; dz++) {
        const [cx, cy, cz] = [i + dx, j + dy, k + dz];
        const h = hash(cx, cy, cz);
        const d = hypot(cx + 0.15 + 0.7 * h - x, cy + 0.15 + 0.7 * hash(cy, cz, cx) - y, cz + 0.15 + 0.7 * hash(cz, cx, cy) - z);
        if (d < a) [a, b, id] = [d, a, h];
        else if (d < b) b = d;
      }
  return [a, b, id];
}

// ── shapes ───────────────────────────────────────────────────────────────
const cat = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a) => {
  const l = hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/**
 * A soft tube through points [x, y, z, side, front, back]. For a tube that runs forward (tail to head) `front` is the
 * back line and `back` the belly; for one that runs down a leg they are its front and its rear.
 * `bones` in the order the tube passes them; the skin bends where each one has its pivot.
 */
export function tube(bones, pts, o = {}) {
  const n = o.n ?? 5;
  const full = pts.map(([x, y, z, a, f = a, b = f]) => [x, y, z, a, f, b]);
  const path = [];
  for (let i = 0; i < full.length - 1; i++) {
    const at = (j) => full[clamp(j, 0, full.length - 1)];
    for (let s = 0; s < n; s++) path.push(full[0].map((_, c) => (c > 2 ? max(0.002, cat(at(i - 1)[c], at(i)[c], at(i + 1)[c], at(i + 2)[c], s / n)) : cat(at(i - 1)[c], at(i)[c], at(i + 1)[c], at(i + 2)[c], s / n))));
  }
  path.push(full.at(-1));
  const segs = [];
  let len = 0;
  for (let i = 0; i < path.length - 1; i++) {
    const [p, q] = [path[i], path[i + 1]];
    const d = sub(q, p);
    const l = hypot(...d);
    const t = unit(d);
    // sideways stays sideways: up is square to the path and to x
    let up = cross(t, [1, 0, 0]);
    up = hypot(...up) < 0.05 ? [0, 1, 0] : unit(up);
    const side = unit(cross(up, t));
    segs.push({ p, q, t, up, side, l, from: len });
    len += l;
  }
  const r = max(...path.map((p) => max(p[3], p[4], p[5])));
  return { kind: "tube", bones: [bones].flat(), segs, len, r, box: boxOf(path, r), k: o.k ?? 0.08, ...o };
}
const boxOf = (list, r) => [0, 1, 2].map((c) => [min(...list.map((p) => p[c])) - r, max(...list.map((p) => p[c])) + r]);

/** An egg: middle, half sizes, turned by [x, y, z] radians. */
export function egg(bone, at, size, o = {}) {
  const [rx, ry, rz] = o.rot ?? [0, 0, 0];
  const m = turnMatrix(rx, ry, rz);
  return { kind: "egg", bones: [bone].flat(), at, size, m, box: boxOf([at], max(...size)), k: o.k ?? 0.08, ...o };
}
/** Carves an egg out of what comes before it. */
export const dig = (bone, at, size, o = {}) => ({ ...egg(bone, at, size, o), cut: true, k: o.k ?? 0.03 });

function turnMatrix(x, y, z) {
  const [cx, sx, cy, sy, cz, sz] = [Math.cos(x), Math.sin(x), Math.cos(y), Math.sin(y), Math.cos(z), Math.sin(z)];
  // columns are the egg's own axes: Rz * Ry * Rx
  return [
    [cz * cy, sz * cy, -sy],
    [cz * sy * sx - sz * cx, sz * sy * sx + cz * cx, cy * sx],
    [cz * sy * cx + sz * sx, sz * sy * cx - cz * sx, cy * cx],
  ];
}

const round = (a, b, c, ra, rb, rc) => {
  const [u, v, w] = [a / ra, b / rb, c / rc];
  const k0 = sqrt(u * u + v * v + w * w);
  if (k0 < 1e-4) return -min(ra, rb, rc);
  const k1 = sqrt((u / ra) ** 2 + (v / rb) ** 2 + (w / rc) ** 2);
  return (k0 * (k0 - 1)) / k1;
};
/** Distance to a shape. The place along a tube is left in `along`. */
let along = 0;
function distance(s, x, y, z) {
  let d;
  if (s.kind === "egg") {
    const [px, py, pz] = [x - s.at[0], y - s.at[1], z - s.at[2]];
    const [X, Y, Z] = s.m;
    d = round(px * X[0] + py * X[1] + pz * X[2], px * Y[0] + py * Y[1] + pz * Y[2], px * Z[0] + py * Z[1] + pz * Z[2], ...s.size);
  } else {
    d = 1e9;
    for (const g of s.segs) {
      const [px, py, pz] = [x - g.p[0], y - g.p[1], z - g.p[2]];
      const h = clamp((px * g.t[0] + py * g.t[1] + pz * g.t[2]) / g.l);
      const [qx, qy, qz] = [px - g.t[0] * h * g.l, py - g.t[1] * h * g.l, pz - g.t[2] * h * g.l];
      const up = qx * g.up[0] + qy * g.up[1] + qz * g.up[2];
      const rs = mix(g.p[3], g.q[3], h);
      const ru = up > 0 ? mix(g.p[4], g.q[4], h) : mix(g.p[5], g.q[5], h);
      const e = round(qx * g.side[0] + qy * g.side[1] + qz * g.side[2], up, qx * g.t[0] + qy * g.t[1] + qz * g.t[2], rs, ru, min(rs, ru) * (s.cap ?? 0.9));
      if (e < d) {
        d = e;
        along = g.from + h * g.l;
      }
    }
  }
  return s.shape ? d + s.shape(x, y, z) : d;
}
const smin = (a, b, k) => {
  const h = max(k - abs(a - b), 0) / k;
  return min(a, b) - h * h * k * 0.25;
};

export function field(shapes) {
  return (x, y, z) => {
    let d = 1e9;
    for (const s of shapes) {
      const e = distance(s, x, y, z);
      d = s.cut ? -smin(-d, e, s.k) : smin(d, e, s.k);
    }
    return d;
  };
}

// ── surface ──────────────────────────────────────────────────────────────
/** Grid lines from a to b, closer together inside the `fine` ranges [from, to, factor]. */
function lines(a, b, h, fine) {
  const out = [a];
  while (out.at(-1) < b) {
    const v = out.at(-1);
    let f = 1;
    for (const [lo, hi, k] of fine) f = min(f, mix(k, 1, smooth(0, h * 8, max(lo - v, v - hi))));
    out.push(v + h * f);
  }
  return out;
}

function surface(shapes, h, fine) {
  const sdf = field(shapes);
  const solid = shapes.filter((s) => !s.cut);
  const pad = h * 3;
  const box = [0, 1, 2].map((c) => [min(...solid.map((s) => s.box[c][0])) - pad, max(...solid.map((s) => s.box[c][1])) + pad]);
  // one cell straddles x = 0, and the points in it are laid on the middle line
  const thin = min(1, ...(fine.x ?? []).filter((r) => r[0] <= 0).map((r) => r[2]));
  const xs = lines((-h * thin) / 2, box[0][1], h, fine.x ?? []);
  const ys = lines(box[1][0], box[1][1], h, fine.y ?? []);
  const zs = lines(box[2][0], box[2][1], h, fine.z ?? []);
  const [nx, ny, nz] = [xs.length, ys.length, zs.length];
  const val = new Float32Array(nx * ny * nz).fill(1);
  const at = (i, j, k) => i + nx * (j + ny * k);
  // look at blocks first, and only fill in those near the skin
  const B = 6;
  for (let k0 = 0; k0 < nz; k0 += B)
    for (let j0 = 0; j0 < ny; j0 += B)
      for (let i0 = 0; i0 < nx; i0 += B) {
        const [i1, j1, k1] = [min(nx - 1, i0 + B), min(ny - 1, j0 + B), min(nz - 1, k0 + B)];
        const c = [(xs[i0] + xs[i1]) / 2, (ys[j0] + ys[j1]) / 2, (zs[k0] + zs[k1]) / 2];
        const reach = hypot(xs[i1] - c[0], ys[j1] - c[1], zs[k1] - c[2]);
        // the distance of a long egg is only a guess, so take the shapes that may reach in one by one
        const near = shapes.filter((s) => s.box.every(([lo, hi], a) => c[a] + reach + s.k > lo && c[a] - reach - s.k < hi));
        if (!near.some((s) => !s.cut)) continue;
        const local = near.length === shapes.length ? sdf : field(near);
        const mid = local(...c);
        const far = abs(mid) > reach * 2.5 + 0.05;
        for (let k = k0; k < min(nz, k0 + B); k++) for (let j = j0; j < min(ny, j0 + B); j++) for (let i = i0; i < min(nx, i0 + B); i++) val[at(i, j, k)] = far ? mid : local(abs(xs[i]), ys[j], zs[k]);
      }

  const pos = [];
  const index = new Int32Array(nx * ny * nz).fill(-1);
  for (let k = 0; k < nz - 1; k++)
    for (let j = 0; j < ny - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        let mask = 0;
        for (let c = 0; c < 8; c++) if (val[at(i + (c & 1), j + ((c >> 1) & 1), k + (c >> 2))] < 0) mask |= 1 << c;
        if (mask === 0 || mask === 255) continue;
        let [x, y, z, n] = [0, 0, 0, 0];
        for (let a = 0; a < 8; a++)
          for (const bit of [1, 2, 4]) {
            const b = a | bit;
            if (b === a || !!(mask & (1 << a)) === !!(mask & (1 << b))) continue;
            const g = (c) => [i + (c & 1), j + ((c >> 1) & 1), k + (c >> 2)];
            const [p, q] = [g(a), g(b)];
            const [u, v] = [val[at(...p)], val[at(...q)]];
            const t = u / (u - v);
            x += mix(xs[p[0]], xs[q[0]], t);
            y += mix(ys[p[1]], ys[q[1]], t);
            z += mix(zs[p[2]], zs[q[2]], t);
            n++;
          }
        index[at(i, j, k)] = pos.length / 3;
        pos.push(i === 0 ? 0 : x / n, y / n, z / n);
      }
  const tri = [];
  const quad = (a, b, c, d, flip) => {
    if (min(a, b, c, d) < 0) return;
    if (flip) tri.push(a, c, b, a, d, c);
    else tri.push(a, b, c, a, c, d);
  };
  for (let k = 1; k < nz - 1; k++)
    for (let j = 1; j < ny - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        const s = val[at(i, j, k)] < 0;
        if (i >= 0 && s !== val[at(i + 1, j, k)] < 0) quad(index[at(i, j - 1, k - 1)], index[at(i, j, k - 1)], index[at(i, j, k)], index[at(i, j - 1, k)], !s);
        if (i > 0 && s !== val[at(i, j + 1, k)] < 0) quad(index[at(i - 1, j, k - 1)], index[at(i - 1, j, k)], index[at(i, j, k)], index[at(i, j, k - 1)], !s);
        if (i > 0 && s !== val[at(i, j, k + 1)] < 0) quad(index[at(i - 1, j - 1, k)], index[at(i, j - 1, k)], index[at(i, j, k)], index[at(i - 1, j, k)], !s);
      }

  // lay every point exactly on the skin, and read the way it faces off the field
  const nor = new Array(pos.length);
  const e = h * 0.35;
  const f = (x, y, z) => sdf(abs(x), y, z);
  for (let v = 0; v < pos.length; v += 3) {
    let g;
    for (let r = 0; r < 3; r++) {
      const [x, y, z] = [pos[v], pos[v + 1], pos[v + 2]];
      g = [x === 0 ? 0 : f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)];
      const l = hypot(...g) / (2 * e) || 1;
      g = unit(g);
      if (r === 2) break;
      const d = clamp(sdf(abs(x), y, z) / max(l, 0.4), -h * 0.6, h * 0.6);
      pos[v] = x === 0 ? 0 : max(0, x - g[0] * d);
      pos[v + 1] -= g[1] * d;
      pos[v + 2] -= g[2] * d;
    }
    [nor[v], nor[v + 1], nor[v + 2]] = g;
  }
  return { pos, nor, tri };
}

// ── bones and colour ─────────────────────────────────────────────────────
/** How much each bone of a tube holds the skin at a place along it: they hand over around each pivot. */
function prepareBones(s, bones) {
  if (s.kind !== "tube" || s.bones.length < 2) return;
  s.turns = s.bones.slice(1).map((name) => {
    const b = bones[name];
    if (!b) throw new Error(`no bone ${name}`);
    let best = [1e9, 0];
    for (const g of s.segs) {
      const h = clamp(dot(sub(b.at, g.p), g.t) / g.l);
      const d = hypot(...sub(b.at, [0, 1, 2].map((c) => g.p[c] + g.t[c] * h * g.l)));
      if (d < best[0]) best = [d, g.from + h * g.l];
    }
    return best[1];
  });
  s.soft = s.turns.map((t, i) => max(0.02, 0.42 * min(t - (s.turns[i - 1] ?? 0), (s.turns[i + 1] ?? s.len) - t)));
}
function boneShares(s, t, w, out) {
  if (s.bones.length < 2) return void (out[s.bones[0]] = (out[s.bones[0]] ?? 0) + w);
  let left = 1;
  s.bones.forEach((name, i) => {
    const next = i < s.turns.length ? smooth(s.turns[i] - s.soft[i], s.turns[i] + s.soft[i], t) : 0;
    const share = left * (1 - next);
    left *= next;
    if (share > 1e-3) out[name] = (out[name] ?? 0) + share * w;
  });
}

const srgb = new Map();
export const rgb = (hex) => {
  if (!srgb.has(hex)) {
    const n = parseInt(hex.slice(1), 16);
    srgb.set(hex, [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]);
  }
  return srgb.get(hex);
};
export const blend = (a, b, t) => a.map((v, i) => mix(v, b[i], clamp(t)));

/** Everything a vertex carries: place, facing, colour, how much of the marking it has, shine, bones. */
const LANES = 3 + 3 + 3 + 1 + 1;

function sculptGroup(m, shapes, h, fine) {
  for (const s of shapes) prepareBones(s, m.bones);
  const { pos, nor, tri } = surface(shapes, h, fine);
  const n = pos.length / 3;
  const names = Object.keys(m.bones);
  const slot = Object.fromEntries(names.map((b, i) => [b, i]));
  let weights = new Float32Array(n * names.length);
  const verts = [];
  const solid = shapes.filter((s) => !s.cut);
  for (let v = 0; v < n; v++) {
    const [x, y, z] = [pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]];
    const ds = solid.map((s) => [distance(s, x, y, z), along, s]);
    const low = min(...ds.map((d) => d[0]));
    const shares = {};
    let [sum, col, main, at] = [0, [0, 0, 0], null, 0];
    let tint = 0;
    for (const [d, t, s] of ds) {
      boneShares(s, t, exp(-(d - low) / (m.size * 0.018)), shares);
      if (d === low) [main, at] = [s, t];
      const w = exp(-(d - low) / (s.edge ?? m.size * 0.006));
      sum += w;
      if (s.color) {
        const c = rgb(s.color);
        tint += w;
        for (let i = 0; i < 3; i++) col[i] += c[i] * w;
      }
    }
    for (const s of shapes) if (s.cut && s.color && abs(distance(s, x, y, z)) < h * 0.8) [col, tint, sum] = [rgb(s.color), 1, 1];
    const total = Object.values(shares).reduce((a, b) => a + b, 0);
    for (const b in shares) weights[v * names.length + slot[b]] = shares[b] / total;
    const nn = [nor[v * 3], nor[v * 3 + 1], nor[v * 3 + 2]];
    const skin = m.coat({ x, y, z, n: nn, up: nn[1], part: main.name ?? "", t: main.len ? at / main.len : 0, bone: (b) => shares[b] / total || 0 });
    const [base, mark = 0, gloss = 0] = Array.isArray(skin[0]) ? skin : [skin];
    const own = tint / sum;
    const c = own ? blend(base, col.map((q) => q / tint), own) : base;
    verts.push([x, y, z, ...nn, ...c, mark * (1 - own), gloss]);
  }
  // let the skin stretch over a wider stretch than one shape's edge
  const ring = Array.from({ length: n }, () => new Set());
  for (let i = 0; i < tri.length; i += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) ring[tri[i + a]].add(tri[i + b]), ring[tri[i + b]].add(tri[i + a]);
  for (let r = 0; r < (m.relax ?? 10); r++) {
    const next = new Float32Array(weights.length);
    for (let v = 0; v < n; v++)
      for (let b = 0; b < names.length; b++) {
        let a = 0;
        for (const o of ring[v]) a += weights[o * names.length + b];
        next[v * names.length + b] = 0.5 * weights[v * names.length + b] + (0.5 * a) / (ring[v].size || 1);
      }
    weights = next;
  }
  const bones = verts.map((_, v) =>
    names
      .map((_, b) => [b, weights[v * names.length + b]])
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4),
  );
  return { verts, bones, tri };
}

/** A hard piece (horn, tooth, eye): three.js geometry fixed to one bone, painted by `paint(x, y, z, nx, ny, nz)`. */
export function piece(bone, geo, paint, o = {}) {
  return { bone, geo, paint: typeof paint === "string" ? () => rgb(paint) : paint, gloss: o.gloss ?? 0.35, mid: o.mid ?? false };
}
function pieceMesh(p, slot) {
  const g = p.geo;
  if (!g.attributes.normal) g.computeVertexNormals();
  const [a, n] = [g.attributes.position, g.attributes.normal];
  const verts = [];
  for (let i = 0; i < a.count; i++) {
    const v = [a.getX(i), a.getY(i), a.getZ(i)];
    const nn = [n.getX(i), n.getY(i), n.getZ(i)];
    const c = p.paint(...v, ...nn);
    verts.push([...v, ...nn, c[0], c[1], c[2], 0, c[3] ?? p.gloss]);
  }
  const tri = g.index ? [...g.index.array] : Array.from({ length: a.count }, (_, i) => i);
  if (slot[p.bone] === undefined) throw new Error(`no bone ${p.bone}`);
  return { verts, bones: verts.map(() => [[slot[p.bone], 1]]), tri };
}
function joined(list) {
  const out = { verts: [], bones: [], tri: [] };
  for (const g of list) {
    const from = out.verts.length;
    for (const v of g.verts) out.verts.push(v);
    for (const b of g.bones) out.bones.push(b);
    for (const t of g.tri) out.tri.push(t + from);
  }
  return out;
}

/** Keeps the triangles that matter to the outline, the colours and the shading. */
function simplified(mesh, triangles, size) {
  if (mesh.tri.length / 3 <= triangles) return mesh;
  const n = mesh.verts.length;
  const pos = new Float32Array(n * 3);
  const attr = new Float32Array(n * 7);
  mesh.verts.forEach((v, i) => {
    pos.set(v.slice(0, 3), i * 3);
    attr.set([...v.slice(3, 6), ...v.slice(6, 10)], i * 7);
  });
  const [idx] = MeshoptSimplifier.simplifyWithAttributes(new Uint32Array(mesh.tri), pos, 3, attr, 7, [0.25, 0.25, 0.25, 0.5, 0.5, 0.5, 0.9], null, Math.floor(triangles) * 3, size, []);
  const map = new Map();
  const out = { verts: [], bones: [], tri: [] };
  for (const i of idx) {
    if (!map.has(i)) {
      map.set(i, out.verts.length);
      out.verts.push(mesh.verts[i]);
      out.bones.push(mesh.bones[i]);
    }
    out.tri.push(map.get(i));
  }
  return out;
}

// ── file ─────────────────────────────────────────────────────────────────
/**
 * Header (JSON, its length in the first four bytes), then for each of the two halves: position u16x3, normal i8x3,
 * colour u8x3, marking u8, shine u8, bones u8x4, weights u8x4, and u16 triangles.
 */
function encode(head, half, mid) {
  const all = [...half.verts, ...mid.verts];
  const lo = [0, 1, 2].map((c) => (c === 0 && !mid.verts.length ? 0 : min(...all.map((v) => v[c]))));
  const hi = [0, 1, 2].map((c) => max(...all.map((v) => v[c])));
  lo[0] = min(lo[0], 0);
  const list = [half, mid];
  const meta = { ...head, lo, hi, parts: list.map((g) => [g.verts.length, g.tri.length]) };
  const json = Buffer.from(JSON.stringify(meta));
  const chunks = [Buffer.from(new Uint32Array([json.length]).buffer), json];
  const u8 = (v) => clamp(Math.round(v * 255), 0, 255);
  for (const g of list) {
    const n = g.verts.length;
    const p = new Uint16Array(n * 3);
    const b = new Uint8Array(n * 16);
    g.verts.forEach((v, i) => {
      for (let c = 0; c < 3; c++) p[i * 3 + c] = Math.round(((v[c] - lo[c]) / (hi[c] - lo[c])) * 65535);
      const w = g.bones[i];
      const sum = w.reduce((a, q) => a + q[1], 0);
      const ws = [0, 1, 2, 3].map((c) => u8((w[c]?.[1] ?? 0) / sum));
      ws[0] += 255 - ws.reduce((a, q) => a + q, 0);
      b.set([...[3, 4, 5].map((c) => Math.round(clamp(v[c], -1, 1) * 127) & 255), u8(v[6]), u8(v[7]), u8(v[8]), u8(v[9]), u8(v[10]), ...[0, 1, 2, 3].map((c) => w[c]?.[0] ?? 0), ...ws], i * 16);
    });
    chunks.push(Buffer.from(p.buffer), Buffer.from(b.buffer), Buffer.from(new Uint16Array(g.tri).buffer));
  }
  return Buffer.concat(chunks);
}

/**
 * m: { size, bones: {name: {at, up}}, body: shapes, groups: [shapes], pieces, coat, cell, fine, legs, mark, ... }
 * Gives the two files of an animal: near and far.
 */
export async function sculpt(m, { near = 9000, far = 2200 } = {}) {
  await MeshoptSimplifier.ready;
  const names = Object.keys(m.bones);
  const slot = Object.fromEntries(names.map((b, i) => [b, i]));
  for (const f of m.later ?? []) f();
  const h = m.cell ?? m.size / 110;
  const soft = [m.body, ...(m.groups ?? [])].map((g) => sculptGroup(m, g, h, m.fine ?? {}));
  const half = m.pieces.filter((p) => !p.mid).map((p) => pieceMesh(p, slot));
  const mid = joined(m.pieces.filter((p) => p.mid).map((p) => pieceMesh(p, slot)));
  const whole = joined(soft);
  const hard = joined(half);
  // the lowest point of the trunk, and the tip of the face
  const trunk = whole.verts.filter((v, i) => v[0] < m.size * 0.02 && ["hips", "chest"].includes(names[whole.bones[i][0][0]]));
  const face = whole.verts.filter((v, i) => names[whole.bones[i][0][0]] === "head");
  const tip = face.reduce((a, v) => (v[2] > a[2] ? v : a), face[0]);
  const head = {
    belly: +min(...trunk.map((v) => v[1])).toFixed(3),
    mouth: [tip[1], tip[2]].map((v) => +v.toFixed(3)),
    bones: names.map((b) => ({ name: b, up: m.bones[b].up ? slot[m.bones[b].up] : -1, at: m.bones[b].at.map((v) => +v.toFixed(4)) })),
    legs: m.legs,
    mark: m.mark ?? "#000000",
    skin: m.skin ?? "fur",
    grain: m.grain ?? 1,
    rough: m.rough ?? 0.85,
    ...m.meta,
  };
  const cut = (total) => {
    const spare = total - mid.tri.length / 3;
    const pieces = simplified(hard, max(60, min(hard.tri.length / 3, spare * 0.18)), 0.05);
    const skin = simplified(whole, max(300, spare / 2 - pieces.tri.length / 3), 0.05);
    return encode(head, joined([skin, pieces]), mid);
  };
  return { near: cut(m.near ?? near), far: cut(far), raw: whole.tri.length / 3 };
}
