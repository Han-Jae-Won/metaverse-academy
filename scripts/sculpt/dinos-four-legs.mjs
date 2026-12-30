import { BufferGeometry, Float32BufferAttribute } from "three";
import { blend, dig, egg, fbm, noise, piece, rgb, smooth, tube } from "./core.mjs";
import { knobs, reptile } from "./dinos-two-legs.mjs";
import { eye, horn, leg, lump, model, skeleton } from "./kit.mjs";

const HORN = "#d8cbaa";
/** Pillar leg. at: hip height, side, along; the shoulder or hip above it melts into the trunk. */
function pillar(m, id, up, { y, x, z, r, front = false, phase = 0, bend = 0.08, nails = 4, nail = "#b8a98a", shape }) {
  const b = front ? -bend : bend;
  const at = [[x * 0.92, y * 0.95, z], [x * 1.04, y * 0.55, z + y * b], [x, y * 0.22, z - y * b * 0.4], [x, 0.04, z + y * 0.02]];
  leg(m, id, up, at, [
    [x * 0.75, y * 1.05, z, r * 1.3, r * 1.75, r * 1.75], [x * 0.98, y * 0.8, z + y * b * 0.4, r * 1.25, r * 1.5, r * 1.5], [x * 1.04, y * 0.54, z + y * b * 0.8, r * 0.95, r * 1.02, r * 1.02],
    [x * 1.01, y * 0.34, z + y * b * 0.1, r * 0.76, r * 0.8, r * 0.8], [x, y * 0.16, z - y * b * 0.15, r * 0.76, r * 0.78, r * 0.76], [x, r * 0.35, z, r * 0.95, r * 0.95, r * 0.9],
  ], { front, phase, k: r * 0.9, tube: { name: front ? "f" : "h", shape } });
  for (let i = 0; i < nails; i++) {
    const a = (i / (nails - 1) - 0.5) * 1.8;
    m.pieces.push(lump(`${id}3`, [x + Math.sin(a) * r * 0.88, r * 0.24, z + Math.cos(a) * r * 0.88], [r * 0.24, r * 0.26, r * 0.24], nail, { rot: [0, a, 0], detail: 7 }));
  }
}
const names = (t, n) => [...Array.from({ length: t }, (_, i) => `tail${t - i}`), "hips", "chest", ...Array.from({ length: n }, (_, i) => (n > 1 ? `neck${i + 1}` : "neck")), "head"];
const spine = (m, hips, chest, neck, head, tail) =>
  skeleton(m, [["hips", null, [0, ...hips]], ["chest", "hips", [0, ...chest]], ...neck.map((p, i) => [neck.length > 1 ? `neck${i + 1}` : "neck", i ? `neck${i}` : "chest", [0, ...p]]), ["head", neck.length > 1 ? `neck${neck.length}` : "neck", [0, ...head]], ...tail.map((p, i) => [`tail${i + 1}`, i ? `tail${i}` : "hips", [0, ...p]])]);

// ── long necks ───────────────────────────────────────────────────────────
export function brachio() {
  const m = model(9, { cell: 0.05, skin: "hide", grain: 1.0, rough: 0.9, mark: "#3f4741", near: 11000, fine: { y: [[5.8, 7, 0.5]], z: [[2.2, 3.6, 0.7]] }, meta: { nose: 3.3, top: 7.2, scale: 1.26, stride: 0.5, lift: 0.06 } });
  spine(m, [1.95, -0.85], [2.4, 0.4], [[2.95, 1.15], [3.9, 1.68], [4.9, 2.02], [5.8, 2.28]], [6.3, 2.46], [[1.85, -1.6], [1.55, -2.5], [1.3, -3.4], [1.15, -4.3]]);
  m.body.push(
    tube(names(4, 4), [[0, 1.08, -5.2, 0.03], [0, 1.18, -4.2, 0.12], [0, 1.38, -3.2, 0.24, 0.26, 0.26], [0, 1.68, -2.2, 0.42, 0.45, 0.43], [0, 1.95, -1.3, 0.7, 0.68, 0.7], [0, 2.1, -0.4, 0.92, 0.82, 0.95], [0, 2.35, 0.4, 0.9, 0.85, 0.98], [0, 2.75, 1.0, 0.62, 0.68, 0.75], [0, 3.35, 1.42, 0.41, 0.46, 0.48], [0, 4.1, 1.75, 0.32, 0.35, 0.35], [0, 5.0, 2.05, 0.255, 0.28, 0.27], [0, 5.8, 2.28, 0.205, 0.22, 0.21], [0, 6.25, 2.48, 0.18, 0.18, 0.18]], { k: 0.3, n: 6, shape: (x, y, z) => fbm(x * 3, y * 3, z * 3) * 0.02 }),
    egg("head", [0, 6.36, 2.64], [0.18, 0.16, 0.24], { k: 0.12 }),
    egg("head", [0, 6.27, 2.98], [0.175, 0.1, 0.24], { rot: [0.12, 0, 0], k: 0.1, name: "muzzle" }),
    egg("head", [0, 6.52, 2.76], [0.085, 0.15, 0.17], { rot: [0.35, 0, 0], k: 0.07 }),
    dig("head", [0.055, 6.52, 2.93], [0.025, 0.035, 0.03], { k: 0.02, color: "#27231f" }),
    dig("head", [0, 6.205, 3.05], [0.19, 0.007, 0.2], { rot: [0.08, 0, 0], k: 0.018, color: "#3b372f" }),
  );
  eye(m, [0.16, 6.4, 2.72], 0.04, { look: [0.94, 0.02, 0.3], iris: "#8a5a26", lid: "#4d534b", open: 0.62 });
  pillar(m, "f", "chest", { y: 2.35, x: 0.62, z: 0.65, r: 0.26, front: true, phase: 0.25, bend: 0.05, nails: 3 });
  pillar(m, "h", "hips", { y: 1.9, x: 0.56, z: -0.95, r: 0.29, bend: 0.08, nails: 4 });
  m.coat = reptile({ back: "#59635a", side: "#858b7a", belly: "#c4bda2", bars: 0.55, freq: 2.6, from: 1.6 });
  return m;
}

export function diplodocus() {
  const m = model(11, { cell: 0.046, skin: "hide", grain: 1.1, rough: 0.9, mark: "#5b3f2a", near: 11500, fine: { z: [[3.7, 5.6, 0.6]] }, meta: { nose: 5.3, top: 4.1, scale: 1.0, stride: 0.55, lift: 0.07 } });
  spine(m, [1.75, -0.8], [1.72, 0.4], [[1.85, 1.2], [2.25, 2.1], [2.7, 3.0], [3.1, 3.8]], [3.35, 4.4], [[1.75, -1.5], [1.6, -2.7], [1.35, -3.9], [1.15, -5.1]]);
  m.body.push(
    tube(names(4, 4), [[0, 1.25, -7.4, 0.012], [0, 1.12, -6.2, 0.035], [0, 1.15, -5.0, 0.08], [0, 1.32, -3.9, 0.16, 0.18, 0.18], [0, 1.56, -2.8, 0.29, 0.34, 0.32], [0, 1.74, -1.7, 0.48, 0.52, 0.5], [0, 1.76, -0.7, 0.68, 0.62, 0.72], [0, 1.68, 0.2, 0.7, 0.58, 0.76], [0, 1.72, 0.85, 0.5, 0.48, 0.55], [0, 1.95, 1.5, 0.3, 0.33, 0.35], [0, 2.3, 2.3, 0.21, 0.23, 0.23], [0, 2.7, 3.1, 0.165, 0.18, 0.18], [0, 3.1, 3.85, 0.13, 0.14, 0.14], [0, 3.34, 4.4, 0.11, 0.115, 0.11]], { k: 0.25, n: 6, shape: (x, y, z) => fbm(x * 3, y * 3, z * 3) * 0.016 }),
    egg("head", [0, 3.38, 4.56], [0.115, 0.12, 0.19], { rot: [0.25, 0, 0], k: 0.08 }),
    egg("head", [0, 3.26, 4.82], [0.095, 0.08, 0.22], { rot: [0.35, 0, 0], k: 0.08, name: "muzzle" }),
    egg("head", [0, 3.19, 4.98], [0.1, 0.06, 0.07], { rot: [0.35, 0, 0], k: 0.05, name: "muzzle" }),
    dig("head", [0.03, 3.46, 4.66], [0.014, 0.016, 0.022], { k: 0.012, color: "#27211c" }),
    dig("head", [0, 3.165, 4.93], [0.13, 0.006, 0.12], { rot: [0.32, 0, 0], k: 0.014, color: "#3b332b" }),
  );
  eye(m, [0.105, 3.4, 4.62], 0.031, { look: [0.94, 0.02, 0.3], iris: "#93602a", lid: "#594636", open: 0.62 });
  // a comb of soft spines down the back
  for (let i = 0; i < 46; i++) {
    const z = 3.6 - i * 0.18;
    const y = z > 1.2 ? 1.85 + (z - 1.2) * 0.49 + 0.33 - (z - 1.2) * 0.065 : z > 0.2 ? 2.18 + (z - 0.2) * 0.02 : z > -1.7 ? 2.3 - (0.2 - z) * 0.03 : 2.24 - (-1.7 - z) * 0.36;
    const bone = z > 3.4 ? "neck4" : z > 2.5 ? "neck3" : z > 1.65 ? "neck2" : z > 0.8 ? "neck1" : z > -0.2 ? "chest" : z > -1.5 ? "hips" : z > -2.7 ? "tail1" : z > -3.9 ? "tail2" : "tail3";
    m.pieces.push(horn(bone, [[0, y - 0.07, z, 0.055], [0, y + 0.05, z - 0.02, 0.04], [0, y + 0.15, z - 0.07, 0.003]], "#6d4c33", { seg: 5, steps: 1, flat: 0.4, mid: true, gloss: 0.1 }));
  }
  pillar(m, "f", "chest", { y: 1.45, x: 0.46, z: 0.62, r: 0.2, front: true, phase: 0.25, bend: 0.07, nails: 3 });
  pillar(m, "h", "hips", { y: 1.72, x: 0.46, z: -0.85, r: 0.24, bend: 0.09, nails: 4 });
  m.coat = reptile({ back: "#7a5a3e", side: "#ab8a62", belly: "#dcc9a0", bars: 0.85, freq: 3.4, from: 1.2 });
  return m;
}

// ── plates and armour ────────────────────────────────────────────────────
export function stego() {
  const m = model(5.6, { cell: 0.032, skin: "scales", grain: 3, rough: 0.82, mark: "#333d26", near: 11500, fine: { z: [[1.5, 2.6, 0.65]] }, meta: { nose: 2.5, top: 3.4, scale: 1.16, stride: 0.6, lift: 0.09 } });
  spine(m, [1.55, -0.55], [1.4, 0.4], [[1.12, 1.05]], [0.98, 1.72], [[1.5, -1.15], [1.35, -1.8], [1.3, -2.5]]);
  m.body.push(
    tube(names(3, 1), [[0, 1.3, -3.4, 0.05], [0, 1.28, -2.7, 0.12, 0.13, 0.13], [0, 1.34, -2.0, 0.24, 0.26, 0.26], [0, 1.5, -1.25, 0.42, 0.46, 0.46], [0, 1.62, -0.5, 0.64, 0.66, 0.74], [0, 1.55, 0.15, 0.68, 0.64, 0.74], [0, 1.3, 0.78, 0.5, 0.5, 0.54], [0, 1.08, 1.25, 0.27, 0.27, 0.27], [0, 1.0, 1.68, 0.17, 0.17, 0.16]], { k: 0.16, n: 6, shape: knobs(9, 0.01) }),
    egg("head", [0, 1.0, 1.85], [0.13, 0.125, 0.18], { k: 0.07 }), egg("head", [0, 0.95, 2.08], [0.085, 0.085, 0.19], { rot: [0.15, 0, 0], k: 0.07 }),
    dig("head", [0.04, 0.975, 2.23], [0.014, 0.014, 0.022], { k: 0.01, color: "#1d1a14" }), dig("head", [0, 0.895, 2.1], [0.12, 0.006, 0.15], { rot: [0.1, 0, 0], k: 0.014 }),
  );
  m.pieces.push(horn("head", [[0, 0.93, 2.17, 0.07], [0, 0.915, 2.27, 0.05], [0, 0.87, 2.33, 0.008]], "#3b3429", { seg: 9, mid: true, gloss: 0.4 }));
  eye(m, [0.12, 1.03, 1.93], 0.03, { look: [0.94, 0.05, 0.32], iris: "#a8762a", lid: "#3c452c", open: 0.64 });
  // two rows of plates, one a step behind the other: +x is half the pairs, the mirror image would line up, so all are middle pieces
  const plates = [[1.45, 1.27, 0.17], [1.2, 1.4, 0.25], [0.92, 1.68, 0.36], [0.58, 1.95, 0.5], [0.2, 2.13, 0.64], [-0.2, 2.24, 0.74], [-0.62, 2.22, 0.76], [-1.04, 2.05, 0.64], [-1.42, 1.86, 0.5], [-1.76, 1.68, 0.38], [-2.08, 1.56, 0.28], [-2.38, 1.47, 0.2]];
  plates.forEach(([z, y, s], i) => {
    const x = (i % 2 ? 1 : -1) * 0.13;
    const bone = z > 0.9 ? "neck" : z > 0 ? "chest" : z > -1.1 ? "hips" : z > -1.75 ? "tail1" : "tail2";
    const lean = x * 0.7;
    m.pieces.push(
      horn(bone, [[x, y - s * 0.22, z, s * 0.24], [x + lean * s * 0.3, y + s * 0.25, z - s * 0.02, s * 0.44], [x + lean * s * 0.6, y + s * 0.62, z - s * 0.07, s * 0.36], [x + lean * s, y + s * 1.12, z - s * 0.16, s * 0.02]], "#fff", {
        seg: 14, steps: 4, flat: 0.1, mid: true, gloss: 0,
        paint: (px, py, pz) => {
          const u = smooth(y - s * 0.1, y + s, py);
          const veins = Math.abs(noise(px * 3, (py - y) * 5 / s, ((pz - z) * 9) / s));
          return blend(blend(rgb("#6d6a40"), rgb("#a5522f"), u * 1.2), rgb("#d9a066"), smooth(0.75, 1, u) * 0.5 + smooth(0.12, 0.02, veins) * 0.25);
        },
      }),
    );
  });
  for (const [z, l] of [[-2.95, 0.62], [-3.25, 0.55]]) m.pieces.push(horn("tail3", [[0.04, 1.32, z, 0.06], [0.26, 1.42, z - 0.12, 0.052], [0.26 + l * 0.6, 1.58, z - 0.34, 0.004]], HORN, { seg: 8, gloss: 0.45 }));
  pillar(m, "f", "chest", { y: 1.02, x: 0.42, z: 0.72, r: 0.18, front: true, phase: 0.25, bend: 0.12 });
  pillar(m, "h", "hips", { y: 1.55, x: 0.46, z: -0.62, r: 0.24, bend: 0.1, nails: 3 });
  m.coat = reptile({ back: "#4c5738", side: "#7e8655", belly: "#cfc79a", bars: 0.8, freq: 5, from: 0.9 });
  return m;
}

export function ankylo() {
  const m = model(4.8, { cell: 0.028, skin: "scales", grain: 3, rough: 0.85, mark: "#3a342a", near: 12000, meta: { nose: 2.1, top: 1.9, scale: 1.18, stride: 0.65, lift: 0.1 } });
  spine(m, [0.88, -0.6], [0.88, 0.35], [[0.92, 0.98]], [0.92, 1.35], [[0.86, -1.1], [0.76, -1.75], [0.7, -2.35]]);
  m.body.push(
    tube(names(3, 1), [[0, 0.7, -2.7, 0.1, 0.08], [0, 0.72, -2.1, 0.12, 0.1, 0.1], [0, 0.8, -1.5, 0.26, 0.2, 0.2], [0, 0.88, -1.0, 0.55, 0.33, 0.34], [0, 0.9, -0.35, 0.86, 0.4, 0.42], [0, 0.9, 0.3, 0.82, 0.39, 0.42], [0, 0.92, 0.85, 0.52, 0.32, 0.34], [0, 0.93, 1.25, 0.3, 0.23, 0.23]], { k: 0.14, n: 6 }),
    egg("head", [0, 0.94, 1.5], [0.28, 0.19, 0.23], { k: 0.09, shape: knobs(10, 0.02) }), egg("head", [0, 0.86, 1.75], [0.18, 0.13, 0.18], { k: 0.08 }),
    egg("tail3", [0.12, 0.72, -2.78], [0.21, 0.15, 0.27], { k: 0.09, name: "club", shape: knobs(7, 0.03) }), egg("tail3", [0, 0.72, -3.0], [0.14, 0.12, 0.14], { k: 0.08, name: "club" }),
    dig("head", [0.075, 0.9, 1.91], [0.022, 0.02, 0.025], { k: 0.015, color: "#1c1813" }), dig("head", [0, 0.785, 1.76], [0.2, 0.007, 0.17], { rot: [0.08, 0, 0], k: 0.018 }),
  );
  // armour: keeled ovals in rows across the back
  for (let r = 0; r < 14; r++) {
    const z = 1.05 - r * 0.205;
    const w = r < 10 ? smooth(1.45, 0.4, z) * smooth(-1.55, -0.4, z) : 0;
    const bone = z > 0.85 ? "neck" : z > -0.1 ? "chest" : z > -1.05 ? "hips" : z > -1.7 ? "tail1" : "tail2";
    const half = 0.12 + 0.72 * w;
    const top = 0.9 + 0.2 + 0.2 * w - (z < -1.1 ? (-1.1 - z) * 0.13 : 0);
    const n = Math.max(1, Math.round(half / 0.19));
    for (let i = 0; i <= n; i++) {
      const u = ((i + (r % 2) * 0.5) / (n + 0.6)) * 1.25;
      const x = Math.sin(u) * half;
      const s = 0.07 + 0.03 * w + (i === n ? 0.02 : 0);
      m.body.push(egg(bone, [x, top - (1 - Math.cos(u)) * (0.4 * w + 0.12), z], [s * 0.85, s * 0.62, s], { rot: [0.2, 0, -u * 0.8], k: 0.02, name: "armour" }));
    }
    if (w > 0.3) m.pieces.push(horn(bone, [[half * 1.06, 0.92, z, 0.085], [half * 1.06 + 0.1, 0.94, z - 0.05, 0.06], [half * 1.06 + 0.24, 0.96, z - 0.14, 0.005]], "#b7a684", { seg: 8, steps: 2, flat: 1 }));
  }
  for (const [y, z, dy, l] of [[1.05, 1.38, 0.1, 0.2], [0.84, 1.42, -0.08, 0.18]]) m.pieces.push(horn("head", [[0.22, y, z, 0.075], [0.31, y + dy * 0.6, z - 0.08, 0.05], [0.24 + l, y + dy, z - 0.2, 0.005]], "#b7a684", { seg: 8, steps: 2 }));
  m.pieces.push(horn("head", [[0, 0.83, 1.84, 0.12], [0, 0.81, 1.94, 0.085], [0, 0.76, 1.985, 0.01]], "#4a4032", { seg: 10, mid: true }));
  eye(m, [0.23, 0.98, 1.6], 0.033, { look: [0.86, 0.05, 0.5], iris: "#b0702a", lid: "#4a4133", open: 0.58 });
  pillar(m, "f", "chest", { y: 0.78, x: 0.55, z: 0.62, r: 0.17, front: true, phase: 0.25, bend: 0.14 });
  pillar(m, "h", "hips", { y: 0.86, x: 0.55, z: -0.68, r: 0.19, bend: 0.13 });
  m.coat = reptile({ back: "#5a4f3e", side: "#7f705a", belly: "#c2b392", bars: 0, face: ({ part, x, y, z }, c) => (part === "armour" || part === "club" ? blend(rgb("#8d7d60"), rgb("#5d5140"), fbm(x * 8, y * 8, z * 8) + 0.35) : c) });
  return m;
}

// ── horned faces ─────────────────────────────────────────────────────────
function hornedFace(sty) {
  const m = model(5.2, { cell: 0.029, skin: "scales", grain: 3, rough: 0.8, mark: sty ? "#2f2a3a" : "#3b2c20", near: 11500, fine: { z: [[1.25, 2.9, 0.75]] }, meta: { nose: 2.75, top: sty ? 2.95 : 2.85, scale: sty ? 1.08 : 1.18, stride: 0.65, lift: 0.1 } });
  spine(m, [1.38, -0.6], [1.38, 0.35], [[1.35, 1.05]], [1.36, 1.45], [[1.28, -1.25], [1.08, -1.75], [0.9, -2.2]]);
  const hz = 1.5;
  m.body.push(
    tube(names(3, 1), [[0, 0.78, -2.6, 0.03], [0, 0.95, -2.05, 0.13, 0.14, 0.14], [0, 1.2, -1.5, 0.3, 0.33, 0.33], [0, 1.4, -0.85, 0.58, 0.52, 0.62], [0, 1.45, -0.1, 0.72, 0.6, 0.74], [0, 1.42, 0.5, 0.64, 0.56, 0.68], [0, 1.36, 1.05, 0.42, 0.42, 0.45], [0, 1.36, 1.4, 0.32, 0.33, 0.33]], { k: 0.16, n: 6, shape: knobs(8, 0.012) }),
    egg("head", [0, 1.36, hz + 0.18], [0.32, 0.31, 0.36], { k: 0.12 }), egg("head", [0.2, 1.2, hz + 0.22], [0.14, 0.17, 0.24], { k: 0.1 }),
    egg("head", [0, 1.24, hz + 0.6], [0.2, 0.24, 0.33], { rot: [0.3, 0, 0], k: 0.12 }), egg("head", [0, 1.1, hz + 0.88], [0.1, 0.17, 0.17], { rot: [0.3, 0, 0], k: 0.08, name: "bill" }),
    egg("head", [0.24, 1.48, hz + 0.3], [0.09, 0.08, 0.13], { k: 0.07 }),
    dig("head", [0.12, 1.2, hz + 0.84], [0.035, 0.055, 0.05], { k: 0.03, color: "#231b16" }), dig("head", [0.1, 0.985, hz + 0.72], [0.14, 0.007, 0.28], { rot: [0.16, 0, 0], k: 0.02 }),
    // the frill, a shield bent back over the neck
    egg("head", [0, 1.78, hz - 0.2], [0.78, 0.66, 0.075], { rot: [-0.62, 0, 0], k: 0.12, name: "frill" }), egg("head", [0.35, 1.7, hz - 0.1], [0.36, 0.42, 0.07], { rot: [-0.55, 0.3, 0], k: 0.1, name: "frill" }),
  );
  const rim = (a, out = 1) => {
    const [x, v] = [Math.sin(a) * 0.79 * out, Math.cos(a) * 0.67 * out];
    return [x, 1.78 + v * Math.cos(0.62), hz - 0.2 - v * Math.sin(0.62)];
  };
  if (sty) {
    for (const [a, l] of [[0.2, 0.68], [0.52, 0.72], [0.86, 0.62], [1.2, 0.46], [1.52, 0.3], [1.82, 0.2]]) {
      const [p, q] = [rim(a, 0.92), rim(a, 1 + l * 0.55)];
      const e = rim(a, 1 + l * 1.15);
      m.pieces.push(horn("head", [[...p, 0.085], [...q, 0.062], [e[0], e[1] + 0.05, e[2] - 0.08, 0.005]], HORN, { seg: 9, gloss: 0.45 }));
    }
    m.pieces.push(horn("head", [[0, 1.36, hz + 0.62, 0.13], [0, 1.68, hz + 0.72, 0.09], [0, 2.02, hz + 0.76, 0.045], [0, 2.26, hz + 0.76, 0.004]], HORN, { seg: 11, mid: true, gloss: 0.45 }));
    m.body.push(egg("head", [0.24, 1.6, hz + 0.32], [0.06, 0.08, 0.08], { k: 0.04 }));
  } else {
    for (let i = 0; i < 8; i++) m.body.push(egg("head", rim(0.13 + i * 0.27), [0.1, 0.1, 0.06], { rot: [-0.62, 0, 0], k: 0.03, color: "#a58d69", name: "frill" }));
    m.pieces.push(horn("head", [[0.23, 1.52, hz + 0.28, 0.105], [0.3, 1.82, hz + 0.44, 0.088], [0.34, 2.06, hz + 0.76, 0.06], [0.33, 2.18, hz + 1.14, 0.006]], HORN, { seg: 11, gloss: 0.45 }), horn("head", [[0, 1.34, hz + 0.68, 0.11], [0, 1.52, hz + 0.76, 0.075], [0, 1.68, hz + 0.82, 0.006]], HORN, { seg: 10, mid: true, gloss: 0.45 }));
  }
  m.pieces.push(horn("head", [[0, 1.14, hz + 0.86, 0.13], [0, 1.1, hz + 1.02, 0.095], [0, 0.97, hz + 1.12, 0.045], [0, 0.88, hz + 1.12, 0.004]], "#4b4034", { seg: 10, flat: 0.65, mid: true, gloss: 0.4 }));
  eye(m, [0.3, 1.4, hz + 0.36], 0.042, { look: [0.92, 0.03, 0.38], iris: "#b8742a", lid: "#4a3a2c", open: 0.6 });
  pillar(m, "f", "chest", { y: 1.15, x: 0.5, z: 0.72, r: 0.19, front: true, phase: 0.25, bend: 0.12 });
  pillar(m, "h", "hips", { y: 1.35, x: 0.48, z: -0.7, r: 0.22, bend: 0.12 });
  const base = reptile(sty ? { back: "#575365", side: "#8f8577", belly: "#d3c6a8", bars: 0.7, freq: 4.4, from: 0.9 } : { back: "#5b4836", side: "#8c7050", belly: "#cdb990", bars: 0.55, freq: 4, from: 0.9 });
  m.coat = (q) => {
    const [c, k] = base(q);
    if (q.part !== "frill") return [c, q.z > 1.2 ? 0 : k, 0];
    const n = fbm(q.x * 4, q.y * 4, q.z * 4);
    const eyeSpot = Math.hypot(q.x - 0.38, (q.y - 1.95) * 1.1);
    const paint = blend(blend(rgb(sty ? "#8a6f5d" : "#8c6a48"), rgb(sty ? "#a5432f" : "#a65a34"), smooth(0.34, 0.12, eyeSpot + n * 0.06)), rgb("#e2bd7c"), smooth(0.05, 0.0, Math.abs(eyeSpot - 0.24 + n * 0.04)) * 0.6);
    return [q.n[2] > -0.2 ? paint : c, 0, 0];
  };
  return m;
}
export const triceratops = () => hornedFace(false);
export const styraco = () => hornedFace(true);

export function parasauro() {
  const m = model(6, { cell: 0.033, skin: "scales", grain: 3.2, rough: 0.76, mark: "#2b4640", near: 11500, fine: { z: [[1.4, 3, 0.75]] }, meta: { nose: 2.7, top: 3.5, scale: 1.12, stride: 0.65, lift: 0.1, open: 0.3 } });
  spine(m, [1.75, -0.5], [1.7, 0.4], [[1.72, 0.98], [2.05, 1.36]], [2.42, 1.68], [[1.7, -1.15], [1.65, -2.0], [1.62, -2.85]]);
  m.body.push(
    tube(names(3, 2), [[0, 1.62, -3.9, 0.02, 0.05], [0, 1.62, -3.0, 0.08, 0.22, 0.2], [0, 1.66, -2.0, 0.17, 0.34, 0.31], [0, 1.72, -1.1, 0.33, 0.45, 0.44], [0, 1.78, -0.4, 0.52, 0.53, 0.66], [0, 1.72, 0.3, 0.52, 0.5, 0.66], [0, 1.68, 0.85, 0.34, 0.36, 0.42], [0, 1.88, 1.22, 0.22, 0.26, 0.26], [0, 2.18, 1.47, 0.17, 0.2, 0.19], [0, 2.4, 1.66, 0.15, 0.16, 0.16]], { k: 0.14, n: 6, shape: knobs(11, 0.007) }),
    egg("head", [0, 2.44, 1.82], [0.16, 0.17, 0.24], { k: 0.08 }), egg("head", [0.08, 2.36, 1.84], [0.09, 0.13, 0.17], { k: 0.06 }),
    egg("head", [0, 2.35, 2.12], [0.1, 0.11, 0.25], { rot: [0.25, 0, 0], k: 0.08 }), egg("head", [0, 2.23, 2.42], [0.15, 0.055, 0.13], { rot: [0.25, 0, 0], k: 0.07, name: "bill" }),
    tube("head", [[0, 2.45, 2.12, 0.05, 0.05], [0, 2.62, 1.85, 0.07, 0.1, 0.1], [0, 2.86, 1.42, 0.075, 0.11, 0.11], [0, 3.04, 0.95, 0.065, 0.1, 0.1], [0, 3.08, 0.6, 0.045, 0.07, 0.07]].reverse(), { k: 0.07, name: "crest" }),
    dig("head", [0.05, 2.31, 2.4], [0.022, 0.014, 0.04], { rot: [0.3, 0, 0], k: 0.014, color: "#1c1a16" }), dig("head", [0, 2.215, 2.2], [0.14, 0.006, 0.26], { rot: [0.2, 0, 0], k: 0.016 }),
  );
  eye(m, [0.14, 2.49, 1.92], 0.037, { look: [0.93, 0.04, 0.35], iris: "#c4882c", lid: "#3a4c40", open: 0.66 });
  pillar(m, "f", "chest", { y: 1.4, x: 0.36, z: 0.72, r: 0.115, front: true, phase: 0.25, bend: 0.1, nails: 3 });
  pillar(m, "h", "hips", { y: 1.72, x: 0.4, z: -0.55, r: 0.21, bend: 0.14, nails: 3 });
  m.coat = reptile({ back: "#476357", side: "#889a70", belly: "#dfd3ac", bars: 0.95, freq: 6, from: 0.9, face: ({ part, x, y, z }, c) => (part === "crest" ? blend(rgb("#b9552f"), rgb("#e0a054"), 0.35 + fbm(x * 5, y * 5, z * 5) * 0.6 + Math.sin(z * 14) * 0.25) : part === "bill" ? blend(c, rgb("#5b5140"), 0.7) : c) });
  return m;
}

// ── in the air ───────────────────────────────────────────────────────────
/** A skin stretched over a grid of points, seen from both sides. */
function sheet(bone, rows, paint) {
  const n = rows[0].length;
  const pos = rows.flat(2);
  const tri = [];
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n - 1; j++) {
    const a = i * n + j;
    tri.push(a, a + 1, a + n, a + 1, a + n + 1, a + n);
  }
  const from = pos.length / 3;
  const under = pos.map((v, i) => (i % 3 === 1 ? v - 0.012 : v));
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute([...pos, ...under], 3));
  g.setIndex([...tri, ...tri.map((_, i) => tri[i - (i % 3) + [0, 2, 1][i % 3]] + from)]);
  g.computeVertexNormals();
  return piece(bone, g, paint, { gloss: 0.05 });
}

export function pteranodon() {
  const m = model(3, { cell: 0.018, skin: "fur", grain: 4, rough: 0.8, mark: "#3b2a20", near: 9000, meta: { nose: 2.1, top: 0.9, scale: 1.15 } });
  spine(m, [0, -0.25], [0.03, 0.15], [[0.08, 0.52]], [0.22, 0.86], [[-0.01, -0.5]]);
  const [E, W, T] = [[1.0, 0.07, 0.1], [1.5, 0.08, 0.42], [3.5, 0.02, -0.55]]; // elbow, wrist, tip
  skeleton(m, [["wing1", "chest", [0.16, 0.08, 0.3]], ["wing2", "wing1", W]]);
  m.body.push(
    tube(names(1, 1), [[0, -0.02, -0.72, 0.02], [0, 0.0, -0.45, 0.09, 0.09], [0, 0.02, -0.1, 0.16, 0.14, 0.15], [0, 0.05, 0.25, 0.185, 0.17, 0.2], [0, 0.08, 0.52, 0.11, 0.12, 0.12], [0, 0.17, 0.75, 0.075, 0.08, 0.08], [0, 0.23, 0.92, 0.08, 0.08, 0.08]], { k: 0.06 }),
    egg("head", [0, 0.24, 1.0], [0.085, 0.09, 0.14], { k: 0.05 }),
    tube("wing1", [[0.1, 0.08, 0.28, 0.08], [0.5, 0.09, 0.17, 0.055], [...E, 0.045], [...W, 0.042]], { k: 0.06, name: "bone" }),
    tube("wing2", [[...W, 0.042], [2.2, 0.075, 0.22, 0.032], [2.9, 0.05, -0.12, 0.022], [...T, 0.008]], { k: 0.02, name: "bone" }),
    tube("hips", [[0.08, -0.01, -0.35, 0.05], [0.16, -0.03, -0.65, 0.034], [0.2, -0.05, -0.95, 0.022], [0.2, -0.06, -1.1, 0.014]], { k: 0.05, name: "foot" }),
  );
  m.pieces.push(
    horn("head", [[0, 0.24, 1.08, 0.075], [0, 0.22, 1.45, 0.045], [0, 0.18, 1.85, 0.024], [0, 0.15, 2.12, 0.003]], "#c08a48", { seg: 10, flat: 0.62, mid: true, gloss: 0.4 }),
    horn("jaw", [[0, 0.165, 1.02, 0.045], [0, 0.155, 1.4, 0.027], [0, 0.125, 1.95, 0.003]], "#cf9f60", { seg: 8, flat: 0.7, mid: true, gloss: 0.4 }),
    horn("head", [[0, 0.28, 1.12, 0.05], [0, 0.42, 0.86, 0.085], [0, 0.6, 0.5, 0.055], [0, 0.7, 0.2, 0.004]], "#a5482c", { seg: 10, steps: 5, flat: 0.28, mid: true, gloss: 0.1, paint: (x, y, z) => blend(rgb("#a5482c"), rgb("#e0a24e"), smooth(0.9, 0.3, z) * 0.6 + noise(x * 9, y * 9, z * 9) * 0.2) }),
  );
  skeleton(m, [["jaw", "head", [0, 0.17, 1.0]]]);
  m.meta.open = 0.25;
  for (const a of [-0.25, 0, 0.25]) m.pieces.push(horn("wing2", [[W[0] - 0.02, 0.07, W[2] + 0.03, 0.016], [W[0] + a * 0.35, 0.05, W[2] + 0.16, 0.013], [W[0] + a * 0.5, 0.0, W[2] + 0.22, 0.002]], "#2a211b", { seg: 5, steps: 2 }));
  eye(m, [0.075, 0.27, 1.08], 0.021, { look: [0.94, 0.1, 0.32], iris: "#d99a2c", lid: "#4a3426", open: 0.75 });
  // skin of the wing, from the arm back to the leg and out along the finger
  const lead = (u) => (u < 0.5 ? [0, 1, 2].map((c) => [0.12, 0.08, 0.27][c] + (E[c] - [0.12, 0.08, 0.27][c]) * u * 2) : [0, 1, 2].map((c) => E[c] + (W[c] - E[c]) * (u * 2 - 1)));
  const inner = [];
  const outer = [];
  for (let i = 0; i <= 12; i++) {
    const u = i / 12;
    const a = lead(u);
    const b = [0.17 + (W[0] - 0.17) * u, -0.03 + u * 0.03, -0.92 + 0.42 * Math.sin(u * 1.5)];
    inner.push(Array.from({ length: 9 }, (_, j) => { const v = j / 8; return [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v + 0.05 * Math.sin(v * Math.PI), a[2] + (b[2] - a[2]) * v]; }));
    const c = [W[0] + (T[0] - W[0]) * u, W[1] + (T[1] - W[1]) * u, W[2] + (T[2] - W[2]) * u + 0.08 * Math.sin(u * Math.PI)];
    const d = [W[0] + (T[0] - W[0]) * u, 0.0, -0.5 - 0.05 * u + 0.17 * Math.sin(u * Math.PI)];
    outer.push(Array.from({ length: 7 }, (_, j) => { const v = j / 6; return [c[0] + (d[0] - c[0]) * v, c[1] + (d[1] - c[1]) * v + 0.035 * Math.sin(v * Math.PI) * (1 - u), c[2] + (d[2] - c[2]) * v]; }));
  }
  const skin = (x, y, z) => blend(blend(rgb("#9c6d50"), rgb("#6d4634"), smooth(0.2, -0.8, z) * 0.6 + noise(x * 3, 1, z * 3) * 0.3), rgb("#cf9d78"), smooth(0.1, 0.02, Math.abs(noise(x * 5, 2, z * 5))) * 0.3);
  m.pieces.push(sheet("wing1", inner, skin), sheet("wing2", outer, skin));
  m.coat = ({ x, y, z, up, part }) => {
    const v = fbm(x * 8, y * 8, z * 8);
    let c = blend(rgb("#8a6248"), rgb("#5c3f2f"), smooth(0, 1, up) * 0.7 + v * 0.4);
    c = blend(c, rgb("#e2d3b8"), smooth(0, -0.7, up) * (part === "bone" ? 0.3 : 0.85));
    return part === "foot" ? blend(c, rgb("#4a372b"), 0.5) : c;
  };
  return m;
}
