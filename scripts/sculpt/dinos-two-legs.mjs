import { blend, cells, dig, egg, fbm, mix, noise, rgb, smooth, tube } from "./core.mjs";
import { eye, horn, leg, model, skeleton, teeth, toes } from "./kit.mjs";

/** Skin with a dark back, a pale belly, blotches, and bars whose edges break up. `bars` 0..1 is how much of them shows. */
export const reptile = ({ back, side, belly, bars = 0, freq = 5, lean = 0.6, from = 0, face }) => {
  const [B, S, P] = [back, side, belly].map(rgb);
  return (q) => {
    const { x, y, z, up, part } = q;
    const n = fbm(x * 2.3, y * 2.3, z * 2.3);
    let c = blend(S, B, smooth(-0.05, 0.85, up + n * 0.5));
    c = blend(c, P, smooth(-0.15, -0.75, up + n * 0.25) * (part === "leg" || part === "h" || part === "f" ? 0.35 : 0.95));
    c = blend(c, B, smooth(0.25, 0.75, n) * 0.35);
    if (part === "chin") c = blend(c, P, 0.55);
    if (face) c = face(q, c);
    const s = Math.sin(z * freq + (y - 1) * lean * freq + noise(x * 2, y * 2, z * 2) * 1.6);
    return [c, bars && !["dome", "crest", "bill"].includes(part) ? bars * (0.5 + 0.55 * s) * smooth(-0.45, 0.35, up) * (y > from ? 1 : 0) + n * 0.08 : 0, 0];
  };
};

/** Rough knobs all over, bigger along the back. */
export const knobs = (size, amp) => (x, y, z) => {
  const [a, b] = cells(x * size, y * size, z * size);
  return -Math.min(b - a, 0.45) * amp;
};

/** Three toes forward, bird-like legs. `s`: hip height. */
export function birdLegs(m, { s, x, z, fat = 1, slim = 1, claw = "#2a241e", sickle, k = 0.12, shape }) {
  const at = [[x * 0.8, s * 0.98, z], [x * 1.05, s * 0.6, z + s * 0.24], [x, s * 0.27, z - s * 0.13], [x, s * 0.03, z + s * 0.08]];
  const w = s * 0.135 * fat;
  leg(m, "h", "hips", at, [
    [x * 0.6, s * 1.03, z - s * 0.02, w * 0.9, w * 1.5, w * 1.7], [x * 1.0, s * 0.82, z + s * 0.08, w * 1.05, w * 1.35, w * 1.45], [x * 1.05, s * 0.6, z + s * 0.17, w * 0.72, w * 0.8, w * 0.95],
    [x * 1.02, s * 0.43, z + s * 0.02, w * 0.44 * slim, w * 0.48 * slim, w * 0.66 * slim], [x, s * 0.27, z - s * 0.115, w * 0.31 * slim, w * 0.32 * slim, w * 0.36 * slim], [x, s * 0.14, z - s * 0.02, w * 0.29 * slim, w * 0.27 * slim, w * 0.27 * slim], [x, s * 0.05, z + s * 0.06, w * 0.36 * slim, w * 0.28 * slim, w * 0.28 * slim],
  ], { k: s * k, phase: 0, tube: { name: "leg", shape } });
  const r = w * 0.2 * slim;
  for (const [a, len] of [[-0.42, 0.25], [0, 0.32], [0.42, 0.26]]) {
    const inner = sickle && a < 0;
    const [dx, dz] = [Math.sin(a), Math.cos(a)];
    const L = s * len * (0.55 + 0.45 * slim) * (inner ? 0.55 : 1);
    const o = [x, z + s * 0.07];
    const p = (u, h, rr) => [o[0] + dx * L * u, h, o[1] + dz * L * u, rr];
    m.body.push(tube("h3", [p(0, r * 1.5, r * 1.1), p(0.45, r * (inner ? 3 : 1.3), r), p(0.8, r * (inner ? 4 : 0.95), r * 0.95), p(1, r * (inner ? 4 : 0.85), r * 0.7)], { k: r * 1.2, name: "leg" }));
    m.pieces.push(inner ? horn("h3", [p(0.95, r * 4, r * 0.8), p(1.35, r * 6.5, r * 0.65), p(1.9, r * 6, r * 0.4), p(2.15, r * 3, r * 0.05)], claw, { seg: 7, flat: 0.55 }) : horn("h3", [p(0.93, r * 1.0, r * 0.72), p(1.15, r * 0.95, r * 0.5), p(1.32, r * 0.2, r * 0.06)], claw, { seg: 7, steps: 2 }));
  }
}

/**
 * A meat-eater's head: L long, from the back of the skull at `at`, w wide and h high at the back.
 * Built level, nose along +z.
 */
export function skull(m, [y, z], { L, w, h, snout = 0.55, deep = 0.75, brow = 1, n = 9, tooth = 0.1, eyeAt = 0.24, eyeR = 0.05, iris = "#d08a1e", lid = "#2f2a22", pupil = "slit", jawDrop = 0 }) {
  const p = (u, v) => [y + v * h, z + u * L];
  const at = (x, u, v) => [x * w, ...p(u, v)];
  m.body.push(
    tube("head", [[...at(0, 0, 0.05), w * 0.72, h * 0.55, h * 0.4], [...at(0, 0.22, 0.12), w, h * 0.55, h * 0.42], [...at(0, 0.45, 0.06), w * mix(1, snout, 0.6), h * 0.5 * deep, h * 0.38], [...at(0, 0.75, 0.0), w * snout, h * 0.46 * deep, h * 0.32], [...at(0, 0.95, -0.04), w * snout * 0.86, h * 0.36 * deep, h * 0.26]], { k: h * 0.25, name: "skull" }),
    // brow, cheek muscle, and the lip that covers the roots of the teeth
    egg("head", at(0.62, eyeAt + 0.02, 0.48), [w * 0.3, h * 0.13 * brow, L * 0.12], { rot: [0.25, 0, -0.25], k: h * 0.12 }),
    egg("head", at(0.66, 0.08, -0.05), [w * 0.36, h * 0.42, L * 0.13], { k: h * 0.2 }),
    tube("head", [[...at(0.72, 0.2, -0.22), w * 0.2, h * 0.12], [...at(0.8 * mix(1, snout, 0.6), 0.5, -0.24), w * 0.17, h * 0.11], [...at(snout * 0.82, 0.76, -0.24), w * 0.15, h * 0.11], [...at(snout * 0.45, 0.95, -0.24), w * 0.15, h * 0.1]], { k: h * 0.08, name: "lip" }),
    dig("head", at(snout * 0.55, 0.965, 0.13), [w * 0.09, h * 0.06, L * 0.022], { k: h * 0.05, color: "#15110f" }),
    dig("head", at(snout * 0.95, 0.52, 0.1), [w * 0.1, h * 0.14, L * 0.09], { k: h * 0.14 }),
  );
  const d = jawDrop * h;
  m.bones.jaw = { up: "head", at: [0, y - 0.25 * h, z + 0.05 * L] };
  m.groups.push([
    tube("jaw", [[...at(0, 0.02, -0.38), w * 0.7, h * 0.2, h * 0.24], [...at(0, 0.3, -0.45), w * 0.82, h * 0.12, h * 0.2], [...at(0, 0.65, -0.44), w * snout * 0.92, h * 0.09, h * 0.15], [...at(0, 0.92, -0.42), w * snout * 0.72, h * 0.08, h * 0.12]].map(([a, b, ...r]) => [a, b - d, ...r]), { k: h * 0.1, name: "chin" }),
    egg("jaw", [0, y - 0.35 * h - d, z + 0.52 * L], [w * 0.46, h * 0.045, L * 0.34], { k: h * 0.03, color: "#a4605a" }),
  ]);
  if (n) {
    teeth(m, "head", at(0.84 * mix(1, snout, 0.5), 0.42, -0.3), at(snout * 0.74, 0.9, -0.3), n, -tooth, tooth * 0.2);
    teeth(m, "jaw", [at(0.7 * mix(1, snout, 0.5), 0.45, -0.36)[0], p(0, -0.36)[0] - d, z + 0.45 * L], [snout * 0.6 * w, p(0, -0.36)[0] - d, z + 0.88 * L], n - 1, tooth * 0.75, tooth * 0.17);
  }
  eye(m, at(0.8, eyeAt, 0.3), eyeR, { look: [0.88, 0.08, 0.45], iris, lid, pupil, open: 0.62, white: "#33291a", deep: 0.3 });
}

/** Little arm with claws, hanging from the chest. */
const arm = (m, from, elbow, wrist, r, claws, len, { spread = 0.4, color = "#2a241e", fingers = 1 } = {}) => {
  m.bones.arm = { up: "chest", at: from };
  m.body.push(tube("arm", [[from[0] * 0.8, from[1] + r, from[2] - r, r * 1.5, r * 1.7], [...elbow, r], [...wrist, r * 0.72]], { k: r * 1.6, name: "arm" }));
  for (let i = 0; i < claws; i++) {
    const a = (i - (claws - 1) / 2) * spread;
    const f = [wrist[0] + a * r * 2, wrist[1] - len * 0.35 * fingers, wrist[2] + len * 0.5 * fingers];
    m.body.push(tube("arm", [[...wrist, r * 0.5], [...f, r * 0.36]], { k: r * 0.4, name: "arm" }));
    m.pieces.push(horn("arm", [[...f, r * 0.36], [f[0] + a * r * 0.5, f[1] - len * 0.25, f[2] + len * 0.32, r * 0.26], [f[0] + a * r, f[1] - len * 0.62, f[2] + len * 0.36, r * 0.03]], color, { seg: 6, steps: 3 }));
  }
};
const spine = (m, { hips, chest, neck, head, tail }) =>
  skeleton(m, [["hips", null, hips], ["chest", "hips", chest], ...neck.map((n, i) => [neck.length > 1 ? `neck${i + 1}` : "neck", i ? `neck${i}` : "chest", n]), ["head", neck.length > 1 ? `neck${neck.length}` : "neck", head], ...tail.map((t, i) => [`tail${i + 1}`, i ? `tail${i}` : "hips", t])]);
const allSpine = (n, neck) => [...Array.from({ length: n }, (_, i) => `tail${n - i}`), "hips", "chest", ...(neck > 1 ? Array.from({ length: neck }, (_, i) => `neck${i + 1}`) : ["neck"]), "head"];

// ── the big hunters ──────────────────────────────────────────────────────
function hunter({ size, cell, body, tail, neckAt, headAt, hip, legs, head, skin, mark, meta, more, near }) {
  const m = model(size, { cell, near, skin: "scales", grain: 3, rough: 0.78, mark, meta: { stride: 0.8, lift: 0.12, open: 0.42, scale: 1.25, ...meta } });
  spine(m, { hips: [0, hip[0], hip[1]], chest: [0, body.chest[0], body.chest[1]], neck: [[0, ...neckAt]], head: [0, ...headAt], tail });
  const rough = knobs(9, 0.012);
  m.body.push(tube(allSpine(tail.length, 1), body.pts, { k: 0.16, n: 6, shape: rough }));
  birdLegs(m, legs);
  skull(m, headAt, head);
  more?.(m);
  m.coat = reptile(skin);
  return m;
}

export const trex = () =>
  hunter({
    size: 7, cell: 0.038, mark: "#2b271e", near: 11000, hip: [1.9, -0.3],
    body: { chest: [1.92, 0.5], pts: [[0, 2.02, -4.6, 0.03], [0, 1.98, -3.6, 0.13, 0.14, 0.14], [0, 1.93, -2.5, 0.25, 0.27, 0.27], [0, 1.9, -1.5, 0.37, 0.4, 0.4], [0, 1.9, -0.7, 0.5, 0.5, 0.52], [0, 1.94, 0.0, 0.6, 0.55, 0.66], [0, 1.96, 0.65, 0.6, 0.54, 0.68], [0, 2.02, 1.15, 0.46, 0.5, 0.54], [0, 2.28, 1.55, 0.35, 0.42, 0.42], [0, 2.5, 1.9, 0.31, 0.34, 0.36]] },
    tail: [[0, 1.9, -1.0], [0, 1.92, -2.0], [0, 1.95, -3.0], [0, 1.99, -3.8]], neckAt: [2.12, 1.32], headAt: [2.56, 1.92],
    legs: { s: 1.85, x: 0.42, z: -0.3, fat: 1.25, shape: knobs(9, 0.01) },
    head: { L: 1.42, w: 0.36, h: 0.62, snout: 0.62, deep: 0.95, brow: 1.4, n: 10, tooth: 0.13, eyeR: 0.062, eyeAt: 0.25, iris: "#d99a2b" },
    skin: { back: "#4b4434", side: "#7c6a4c", belly: "#c4b08a", bars: 0.85, freq: 4.6, from: 1.0 },
    meta: { nose: 3.3, top: 3.4 },
    more: (m) => arm(m, [0.38, 1.7, 1.12], [0.47, 1.48, 1.12], [0.47, 1.36, 1.32], 0.075, 2, 0.16, { spread: 0.8 }),
  });

export const allosaurus = () =>
  hunter({
    size: 7, cell: 0.036, mark: "#37231a", near: 11000, hip: [1.72, -0.3],
    body: { chest: [1.76, 0.5], pts: [[0, 1.9, -4.5, 0.025], [0, 1.86, -3.5, 0.1, 0.12, 0.12], [0, 1.78, -2.4, 0.2, 0.23, 0.23], [0, 1.74, -1.4, 0.29, 0.34, 0.34], [0, 1.72, -0.6, 0.38, 0.42, 0.44], [0, 1.76, 0.1, 0.45, 0.46, 0.56], [0, 1.8, 0.7, 0.43, 0.46, 0.56], [0, 1.94, 1.15, 0.31, 0.38, 0.4], [0, 2.22, 1.5, 0.23, 0.28, 0.28], [0, 2.44, 1.82, 0.2, 0.22, 0.24]] },
    tail: [[0, 1.74, -1.0], [0, 1.78, -2.0], [0, 1.83, -3.0], [0, 1.88, -3.8]], neckAt: [2.05, 1.3], headAt: [2.46, 1.84],
    legs: { s: 1.7, x: 0.34, z: -0.3, fat: 1.05, shape: knobs(9, 0.009) },
    head: { L: 1.22, w: 0.23, h: 0.48, snout: 0.6, deep: 0.95, n: 10, tooth: 0.08, eyeR: 0.05, iris: "#c9b23a" },
    skin: { back: "#5b4030", side: "#a27650", belly: "#dbc6a0", bars: 0.95, freq: 6.2, from: 0.9, face: ({ y, z }, c) => blend(c, rgb("#8d3a26"), z > 1.95 && z < 2.5 ? smooth(2.6, 2.75, y) * 0.8 : 0) },
    meta: { nose: 3.1, top: 3.2, scale: 1.15 },
    more: (m) => {
      // horns in front of the eyes
      m.body.push(egg("head", [0.13, 2.72, 2.2], [0.05, 0.11, 0.12], { rot: [-0.2, 0, -0.2], k: 0.05 }));
      arm(m, [0.3, 1.6, 1.05], [0.42, 1.3, 1.02], [0.42, 1.12, 1.34], 0.085, 3, 0.26, { spread: 0.6 });
    },
  });

export const carnotaurus = () =>
  hunter({
    size: 6.4, cell: 0.034, mark: "#2c1712", near: 11000, hip: [1.72, -0.25],
    body: { chest: [1.74, 0.5], pts: [[0, 1.86, -4.2, 0.025], [0, 1.82, -3.3, 0.12, 0.12, 0.12], [0, 1.76, -2.2, 0.26, 0.25, 0.25], [0, 1.72, -1.3, 0.35, 0.34, 0.34], [0, 1.72, -0.5, 0.4, 0.4, 0.44], [0, 1.74, 0.15, 0.43, 0.42, 0.52], [0, 1.78, 0.7, 0.4, 0.42, 0.5], [0, 1.96, 1.1, 0.3, 0.37, 0.38], [0, 2.24, 1.4, 0.25, 0.31, 0.3], [0, 2.46, 1.68, 0.22, 0.26, 0.26]] },
    tail: [[0, 1.73, -0.95], [0, 1.77, -1.9], [0, 1.81, -2.8], [0, 1.84, -3.5]], neckAt: [2.05, 1.2], headAt: [2.48, 1.7],
    legs: { s: 1.7, x: 0.33, z: -0.25, fat: 1.0, slim: 0.95, shape: knobs(9, 0.009) },
    head: { L: 0.88, w: 0.24, h: 0.52, snout: 0.68, deep: 1.05, n: 9, tooth: 0.07, eyeR: 0.048, eyeAt: 0.3, iris: "#e0a93a" },
    skin: { back: "#5a2c22", side: "#93503a", belly: "#d3b48e", bars: 0.8, freq: 5.4, from: 0.9 },
    meta: { nose: 2.6, top: 3.2, scale: 1.2 },
    more: (m) => {
      m.pieces.push(horn("head", [[0.12, 2.68, 1.92, 0.085], [0.23, 2.8, 1.92, 0.065], [0.36, 2.9, 1.95, 0.035], [0.44, 2.98, 1.99, 0.005]], "#4a3b30", { seg: 10, gloss: 0.25 }));
      // rows of blunt studs along the flanks
      for (let r = 0; r < 3; r++) for (let i = 0; i < 17; i++) {
        const z = 1.0 - i * 0.24 - (r % 2) * 0.12;
        const a = 0.35 + r * 0.42;
        const [w, h] = [0.44 * smooth(-4, 0, z) + 0.02, 0.43 * smooth(-4, 0, z) + 0.02];
        m.body.push(egg(z > 0.1 ? "chest" : z > -0.95 ? "hips" : z > -1.9 ? "tail1" : "tail2", [Math.sin(a) * w, 1.74 + Math.cos(a) * h + smooth(-1.5, -4, z) * 0.08, z], [0.04, 0.04, 0.045], { k: 0.025 }));
      }
      arm(m, [0.26, 1.62, 0.95], [0.4, 1.5, 0.86], [0.44, 1.42, 0.9], 0.055, 3, 0.06, { spread: 0.7 }); // tiny arms
    },
  });

export function dilophosaurus() {
  return hunter({
    size: 5.2, cell: 0.027, mark: "#1f2a22", near: 11000, hip: [1.36, -0.2],
    body: { chest: [1.4, 0.4], pts: [[0, 1.55, -3.5, 0.02], [0, 1.5, -2.7, 0.07, 0.08, 0.08], [0, 1.43, -1.8, 0.14, 0.16, 0.16], [0, 1.38, -1.0, 0.2, 0.23, 0.23], [0, 1.36, -0.4, 0.26, 0.28, 0.3], [0, 1.4, 0.15, 0.29, 0.3, 0.36], [0, 1.46, 0.6, 0.25, 0.28, 0.34], [0, 1.64, 0.92, 0.16, 0.2, 0.21], [0, 1.9, 1.12, 0.125, 0.15, 0.15], [0, 2.1, 1.34, 0.11, 0.125, 0.13]] },
    tail: [[0, 1.38, -0.75], [0, 1.43, -1.5], [0, 1.48, -2.3], [0, 1.52, -2.95]], neckAt: [1.66, 0.94], headAt: [2.12, 1.36],
    legs: { s: 1.34, x: 0.22, z: -0.2, fat: 0.95, slim: 0.92 },
    head: { L: 0.82, w: 0.125, h: 0.27, snout: 0.55, deep: 0.9, n: 9, tooth: 0.05, eyeR: 0.032, iris: "#e2b33a" },
    skin: { back: "#39483a", side: "#71805a", belly: "#d8d0a8", bars: 1, freq: 9, from: 0.5 },
    meta: { nose: 2.2, top: 2.75, scale: 1.12 },
    more: (m) => {
      // two thin crests side by side along the top of the skull
      const crest = (x, y, z) => blend(rgb("#c25a2e"), rgb("#7d2f1c"), smooth(2.32, 2.22, y) * 0.8 + fbm(x * 9, y * 14, z * 14) * 0.35);
      m.pieces.push(horn("head", [[0.045, 2.17, 1.62, 0.25], [0.06, 2.26, 1.63, 0.265], [0.076, 2.36, 1.615, 0.235], [0.09, 2.44, 1.59, 0.16], [0.096, 2.485, 1.56, 0.03]], "#b5532c", { seg: 18, steps: 3, flat: 0.075, gloss: 0.12, paint: crest }));
      arm(m, [0.2, 1.24, 0.82], [0.28, 1.02, 0.78], [0.28, 0.88, 1.02], 0.05, 3, 0.16, { spread: 0.6 });
    },
  });
}

export function spino() {
  const m = hunter({
    size: 7.6, cell: 0.036, mark: "#2f3d38", near: 13000, hip: [1.6, -0.45],
    body: { chest: [1.72, 0.55], pts: [[0, 1.72, -4.9, 0.02, 0.05], [0, 1.72, -3.9, 0.06, 0.4, 0.26], [0, 1.7, -2.8, 0.13, 0.5, 0.34], [0, 1.67, -1.8, 0.24, 0.42, 0.36], [0, 1.66, -0.9, 0.4, 0.42, 0.46], [0, 1.72, 0.0, 0.5, 0.46, 0.58], [0, 1.76, 0.8, 0.46, 0.44, 0.56], [0, 1.9, 1.4, 0.32, 0.36, 0.4], [0, 2.18, 1.85, 0.23, 0.27, 0.28], [0, 2.38, 2.22, 0.19, 0.21, 0.22]] },
    tail: [[0, 1.67, -1.3], [0, 1.69, -2.3], [0, 1.71, -3.2], [0, 1.72, -4.1]], neckAt: [2.0, 1.6], headAt: [2.42, 2.24],
    legs: { s: 1.55, x: 0.38, z: -0.45, fat: 1.05, shape: knobs(9, 0.009) },
    head: { L: 1.62, w: 0.19, h: 0.36, snout: 0.5, deep: 0.62, n: 13, tooth: 0.09, eyeR: 0.044, eyeAt: 0.2, iris: "#c8902a" },
    skin: { back: "#465a52", side: "#7c8d74", belly: "#d9d0b2", bars: 0.7, freq: 5, from: 0.9 },
    meta: { nose: 3.9, top: 3.9, scale: 1.15 },
    more: (m) => {
      m.fine = { x: [[0, 0.12, 0.42]] };
      // the sail: tall spines under skin
      m.body.push(tube(["hips", "chest"], [[0, 1.9, -1.25, 0.05, 0.25], [0, 2.0, -0.85, 0.07, 0.95], [0, 2.02, -0.35, 0.08, 1.38], [0, 2.05, 0.1, 0.08, 1.42], [0, 2.05, 0.6, 0.08, 1.3], [0, 2.02, 1.0, 0.07, 0.85], [0, 2.0, 1.32, 0.05, 0.2]], { k: 0.12, n: 6, name: "sail", cap: 0.3, shape: (x, y, z) => -0.01 * Math.max(0, Math.sin(z * 34)) }));
      m.body.push(egg("head", [0, 2.63, 2.68], [0.035, 0.09, 0.17], { rot: [0.25, 0, 0], k: 0.05 }));
      arm(m, [0.36, 1.55, 1.2], [0.5, 1.14, 1.12], [0.5, 0.88, 1.5], 0.105, 3, 0.32, { spread: 0.6 });
    },
  });
  const plain = m.coat;
  m.coat = (q) => {
    if (q.part !== "sail" || q.y < 2.15) return plain(q);
    const n = fbm(q.x * 3, q.y * 3, q.z * 3);
    const up = smooth(2.2, 3.4, q.y);
    let c = blend(rgb("#6a6f58"), rgb("#a4512c"), smooth(0.05, 0.6, up) + n * 0.2);
    c = blend(c, rgb("#e0a65a"), smooth(0.75, 1, up) * 0.35);
    return [blend(c, rgb("#4d2a1c"), Math.max(0, Math.sin(q.z * 34)) * 0.35), 0.5 + 0.35 * Math.sin(q.z * 8 + n) - up * 0.3, 0];
  };
  return m;
}

// ── feathered and light ones ─────────────────────────────────────────────
const down = (amp, f = 16) => (x, y, z) => noise(x * f, y * f, z * f * 0.4) * amp + noise(x * f * 2.2, y * f * 2.2, z * f) * amp * 0.5;
/** Long feathers in a row from a to b, each reaching along `dir`. */
const quills = (m, bone, a, b, dir, n, len, wide, colors) => {
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    const p = [0, 1, 2].map((c) => mix(a[c], b[c], u));
    const L = len * (0.7 + 0.3 * Math.sin(u * 2.6 + 0.4));
    const q = (t, sag) => [p[0] + dir[0] * L * t + 0.02 * i * 0.1, p[1] + dir[1] * L * t - sag * L, p[2] + dir[2] * L * t];
    m.pieces.push(horn(bone, [[...p, wide * 0.4], [...q(0.45, 0.02), wide], [...q(0.8, 0.07), wide * 0.85], [...q(1, 0.13), wide * 0.1]], colors[i % colors.length], { seg: 6, steps: 2, flat: 0.14, gloss: 0, paint: (x, y, z) => blend(rgb(colors[i % colors.length]), rgb(colors.at(-1)), smooth(0.55, 0.75, Math.hypot(x - p[0], y - p[1], z - p[2]) / L)) }));
  }
};

export function raptor() {
  const m = model(3.4, { cell: 0.019, skin: "feather", grain: 7, rough: 0.86, mark: "#2b1c13", near: 11000, meta: { nose: 1.75, top: 1.95, scale: 1.12, stride: 0.85, lift: 0.18, open: 0.45 } });
  spine(m, { hips: [0, 0.96, -0.15], chest: [0, 1.0, 0.25], neck: [[0, 1.14, 0.56]], head: [0, 1.52, 0.86], tail: [[0, 0.97, -0.5], [0, 1.0, -1.0], [0, 1.03, -1.6], [0, 1.05, -2.1]] });
  m.body.push(tube(allSpine(4, 1), [[0, 1.06, -2.45, 0.015], [0, 1.05, -1.9, 0.035], [0, 1.01, -1.2, 0.06], [0, 0.98, -0.65, 0.105, 0.11], [0, 0.97, -0.3, 0.17, 0.17, 0.19], [0, 0.99, 0.05, 0.205, 0.19, 0.24], [0, 1.03, 0.36, 0.185, 0.18, 0.22], [0, 1.16, 0.58, 0.125, 0.14, 0.15], [0, 1.34, 0.7, 0.092, 0.105, 0.11], [0, 1.5, 0.84, 0.078, 0.085, 0.09]], { k: 0.07, n: 6, shape: down(0.011) }));
  birdLegs(m, { s: 0.95, x: 0.17, z: -0.15, fat: 1.0, slim: 0.85, sickle: true, shape: (x, y, z) => (y > 0.45 ? down(0.008)(x, y, z) : 0) });
  skull(m, [1.55, 0.86], { L: 0.6, w: 0.09, h: 0.18, snout: 0.5, deep: 0.8, n: 10, tooth: 0.028, eyeR: 0.028, eyeAt: 0.26, iris: "#e8b72e", lid: "#1f1712", pupil: "round" });
  arm(m, [0.16, 0.98, 0.42], [0.24, 0.84, 0.28], [0.27, 0.78, 0.56], 0.045, 3, 0.13, { spread: 0.7 });
  quills(m, "arm", [0.25, 0.85, 0.24], [0.285, 0.79, 0.54], [0.12, -0.28, -0.95], 9, 0.42, 0.045, ["#7a4f30", "#8d6040", "#e2d3b4"]);
  quills(m, "tail4", [0.005, 1.055, -2.0], [0.02, 1.06, -2.42], [0.42, -0.02, -0.9], 7, 0.36, 0.05, ["#6b4329", "#855836", "#2b1c13"]);
  // a short crest
  for (let i = 0; i < 5; i++) m.pieces.push(horn("head", [[0, 1.665 - i * 0.028, 0.92 - i * 0.03, 0.018], [0, 1.72 - i * 0.03, 0.84 - i * 0.035, 0.02], [0, 1.72 - i * 0.035, 0.75 - i * 0.03, 0.002]], "#5d3a24", { seg: 5, steps: 2, flat: 0.3, gloss: 0, mid: true }));
  const base = reptile({ back: "#6a4529", side: "#a8784c", belly: "#eadbbd", bars: 0.95, freq: 13, from: 0.55, lean: 0.4 });
  m.coat = (q) => {
    if (q.part === "leg" && q.y < 0.42) return blend(rgb("#7d6a4c"), rgb("#5c4a35"), fbm(q.x * 9, q.y * 9, q.z * 9) + 0.3);
    if (["skull", "lip", "chin"].includes(q.part) && q.z > 1.1) return blend(rgb("#8a6a48"), rgb("#4c3525"), smooth(1.15, 1.45, q.z) * 0.6 + fbm(q.x * 9, q.y * 9, q.z * 9) * 0.3);
    return base(q);
  };
  return m;
}

export function gallimimus() {
  const m = model(4.2, { cell: 0.022, skin: "feather", grain: 6, rough: 0.86, mark: "#4b3222", near: 9500, fine: { y: [[2.5, 3.2, 0.7]] }, meta: { nose: 1.7, top: 3.15, scale: 1.1, stride: 0.95, lift: 0.18 } });
  spine(m, { hips: [0, 1.5, -0.12], chest: [0, 1.55, 0.3], neck: [[0, 1.7, 0.6], [0, 2.1, 0.85], [0, 2.5, 0.96]], head: [0, 2.78, 1.05], tail: [[0, 1.5, -0.55], [0, 1.56, -1.2], [0, 1.6, -1.9]] });
  m.body.push(tube(allSpine(3, 3), [[0, 1.66, -2.7, 0.015], [0, 1.62, -1.9, 0.06], [0, 1.56, -1.15, 0.115], [0, 1.5, -0.55, 0.19, 0.2, 0.2], [0, 1.52, -0.1, 0.275, 0.26, 0.32], [0, 1.56, 0.28, 0.25, 0.24, 0.31], [0, 1.68, 0.58, 0.155, 0.17, 0.2], [0, 1.95, 0.79, 0.095, 0.11, 0.11], [0, 2.3, 0.91, 0.074, 0.082, 0.08], [0, 2.62, 0.98, 0.065, 0.07, 0.07], [0, 2.8, 1.06, 0.06, 0.06, 0.06]], { k: 0.08, n: 6, shape: (x, y, z) => (y < 2 ? down(0.012, 14)(x, y, z) : 0) }));
  birdLegs(m, { s: 1.48, x: 0.18, z: -0.12, fat: 0.95, slim: 0.78, shape: (x, y, z) => (y > 0.8 ? down(0.008)(x, y, z) : 0) });
  m.body.push(egg("head", [0, 2.82, 1.12], [0.075, 0.08, 0.12], { k: 0.04 }), egg("head", [0, 2.79, 1.27], [0.05, 0.045, 0.12], { rot: [0.15, 0, 0], k: 0.05, name: "bill" }));
  m.pieces.push(horn("head", [[0, 2.8, 1.29, 0.046], [0, 2.785, 1.4, 0.038], [0, 2.755, 1.5, 0.022], [0, 2.735, 1.54, 0.003]], "#4b3c2e", { seg: 10, mid: true, gloss: 0.4 }), horn("head", [[0, 2.755, 1.26, 0.034], [0, 2.745, 1.38, 0.028], [0, 2.73, 1.49, 0.006]], "#7b664c", { seg: 9, mid: true, gloss: 0.35 }));
  eye(m, [0.07, 2.84, 1.16], 0.03, { look: [0.95, 0.08, 0.3], iris: "#b5702a", lid: "#4b3626", open: 0.85 });
  arm(m, [0.2, 1.5, 0.48], [0.27, 1.24, 0.36], [0.27, 1.06, 0.62], 0.05, 3, 0.18, { spread: 0.6 });
  quills(m, "arm", [0.28, 1.27, 0.33], [0.29, 1.09, 0.6], [0.1, -0.5, -0.85], 8, 0.4, 0.05, ["#8f6440", "#a87c52", "#eadabc"]);
  const base = reptile({ back: "#84593a", side: "#c0966a", belly: "#efe2c6", bars: 0.6, freq: 10, from: 1.2 });
  m.coat = (q) => {
    const v = fbm(q.x * 9, q.y * 9, q.z * 9);
    if (q.part === "leg" && q.y < 0.72) return blend(rgb("#94805e"), rgb("#6b593f"), v + 0.3);
    if (q.y > 2.35) return blend(rgb("#c99a86"), rgb("#8b5f56"), v * 0.7 + smooth(0, 1, q.up) * 0.4); // bare neck and face
    return base(q);
  };
  return m;
}

export function therizino() {
  const m = model(6, { cell: 0.036, skin: "fur", grain: 1.9, rough: 0.92, mark: "#2c2219", near: 12000, fine: { y: [[4.2, 5, 0.65]] }, meta: { nose: 2.0, top: 4.95, scale: 1.12, stride: 0.6, lift: 0.1 } });
  spine(m, { hips: [0, 1.65, -0.35], chest: [0, 2.05, 0.2], neck: [[0, 2.62, 0.66], [0, 3.3, 0.96], [0, 3.95, 1.14]], head: [0, 4.45, 1.3], tail: [[0, 1.58, -0.95], [0, 1.52, -1.5], [0, 1.5, -2.0]] });
  m.body.push(
    tube(allSpine(3, 3), [[0, 1.55, -2.45, 0.04], [0, 1.52, -1.8, 0.16, 0.18, 0.16], [0, 1.58, -1.2, 0.32, 0.33, 0.3], [0, 1.7, -0.6, 0.54, 0.5, 0.55], [0, 1.92, -0.05, 0.68, 0.6, 0.8], [0, 2.25, 0.38, 0.58, 0.55, 0.7], [0, 2.68, 0.7, 0.34, 0.38, 0.42], [0, 3.2, 0.94, 0.2, 0.23, 0.22], [0, 3.8, 1.1, 0.15, 0.17, 0.16], [0, 4.3, 1.24, 0.125, 0.135, 0.13], [0, 4.5, 1.34, 0.12, 0.12, 0.12]], { k: 0.16, n: 6, shape: (x, y, z) => down(0.042, 7)(x, y, z) * smooth(3.4, 2.4, y) + down(0.012, 14)(x, y, z) }),
    egg("head", [0, 4.55, 1.42], [0.125, 0.125, 0.19], { k: 0.08 }), egg("head", [0, 4.5, 1.64], [0.08, 0.075, 0.17], { rot: [0.12, 0, 0], k: 0.07, name: "bill" }),
    dig("head", [0.035, 4.53, 1.78], [0.014, 0.012, 0.025], { k: 0.01, color: "#1c1511" }),
  );
  m.pieces.push(horn("head", [[0, 4.5, 1.7, 0.068], [0, 4.485, 1.8, 0.05], [0, 4.44, 1.86, 0.008]], "#4a3a2b", { seg: 10, mid: true, gloss: 0.4 }));
  eye(m, [0.12, 4.58, 1.5], 0.032, { look: [0.92, 0.05, 0.4], iris: "#a7652a", lid: "#3b2d20", open: 0.7 });
  birdLegs(m, { s: 1.62, x: 0.46, z: -0.35, fat: 1.35, slim: 1.1, k: 0.18, shape: (x, y, z) => (y > 0.7 ? down(0.03, 8)(x, y, z) : 0) });
  arm(m, [0.5, 2.32, 0.55], [0.72, 1.86, 0.62], [0.68, 1.72, 1.12], 0.13, 0, 0.3);
  quills(m, "arm", [0.74, 1.9, 0.5], [0.72, 1.74, 1.05], [0.12, -0.72, -0.62], 12, 0.62, 0.085, ["#6b5236", "#8a6e4a", "#c5ab78"]);
  // the longest claws of any known animal
  for (const i of [-1, 0, 1]) m.pieces.push(horn("arm", [[0.68 + i * 0.075, 1.72, 1.12, 0.05], [0.68 + i * 0.09, 1.66, 1.42, 0.052], [0.67 + i * 0.1, 1.48, 1.78, 0.038], [0.64 + i * 0.1, 1.18, 2.02 - Math.abs(i) * 0.08, 0.004]], "#3a3028", { seg: 8, flat: 0.55, gloss: 0.4 }));
  const base = reptile({ back: "#4d3d2b", side: "#8c7350", belly: "#cdb98c", bars: 0.35, freq: 4, from: 1.2 });
  m.coat = (q) => {
    const v = fbm(q.x * 7, q.y * 7, q.z * 7);
    if (q.part === "leg" && q.y < 0.6) return blend(rgb("#80694b"), rgb("#574632"), v + 0.3);
    if (q.y > 4.42 && q.z > 1.35) return blend(rgb("#9a7a5a"), rgb("#6a4b38"), v + smooth(1.5, 1.8, q.z) * 0.5);
    const [c, k] = base(q);
    return [blend(c, rgb("#b79a64"), smooth(0.25, 0.7, v) * 0.4), k, 0];
  };
  return m;
}

export function pachy() {
  const m = model(3.6, { cell: 0.021, skin: "scales", grain: 4.2, rough: 0.8, mark: "#38303a", near: 9500, meta: { nose: 1.55, top: 2.2, scale: 1.18, stride: 0.8, lift: 0.14, open: 0.25 } });
  spine(m, { hips: [0, 1.12, -0.18], chest: [0, 1.17, 0.3], neck: [[0, 1.32, 0.64]], head: [0, 1.6, 0.9], tail: [[0, 1.12, -0.6], [0, 1.13, -1.15], [0, 1.16, -1.75]] });
  m.body.push(
    tube(allSpine(3, 1), [[0, 1.2, -2.55, 0.02], [0, 1.16, -1.8, 0.095], [0, 1.13, -1.15, 0.17, 0.18, 0.18], [0, 1.11, -0.6, 0.27, 0.28, 0.28], [0, 1.13, -0.1, 0.38, 0.33, 0.42], [0, 1.18, 0.32, 0.33, 0.3, 0.38], [0, 1.32, 0.64, 0.2, 0.22, 0.24], [0, 1.52, 0.83, 0.155, 0.16, 0.17]], { k: 0.1, n: 6, shape: knobs(15, 0.006) }),
    egg("head", [0, 1.64, 1.0], [0.16, 0.16, 0.2], { k: 0.06 }),
    egg("head", [0, 1.56, 1.2], [0.105, 0.105, 0.17], { rot: [0.3, 0, 0], k: 0.07 }),
    egg("head", [0, 1.505, 1.34], [0.07, 0.062, 0.07], { k: 0.04, name: "bill" }),
    egg("head", [0, 1.77, 0.98], [0.15, 0.17, 0.19], { rot: [-0.2, 0, 0], k: 0.03, name: "dome" }),
    dig("head", [0.045, 1.57, 1.37], [0.012, 0.014, 0.02], { k: 0.008, color: "#1a1412" }),
    dig("head", [0, 1.468, 1.28], [0.12, 0.005, 0.12], { rot: [0.12, 0, 0], k: 0.012 }),
  );
  // knobs round the dome and spikes on the snout
  for (let i = 0; i < 6; i++) {
    const a = 0.75 + i * 0.44;
    m.body.push(egg("head", [Math.sin(a) * 0.165, 1.68 - i * 0.006, 0.99 + Math.cos(a) * 0.19], [0.03, 0.03, 0.03], { k: 0.015, color: "#c5b08c" }));
    if (i > 2) m.pieces.push(horn("head", [[Math.sin(a) * 0.17, 1.66, 0.97 + Math.cos(a) * 0.18, 0.026], [Math.sin(a) * 0.25, 1.675, 0.95 + Math.cos(a) * 0.27, 0.004]], "#c5b08c", { seg: 6, steps: 2 }));
  }
  for (const [x, y, z] of [[0.05, 1.65, 1.25], [0.035, 1.61, 1.32], [0.075, 1.59, 1.2]]) m.body.push(egg("head", [x, y, z], [0.02, 0.024, 0.022], { k: 0.012, color: "#c5b08c" }));
  eye(m, [0.14, 1.65, 1.12], 0.031, { look: [0.88, 0.03, 0.48], iris: "#c98a2a", lid: "#3b2f35", open: 0.66 });
  birdLegs(m, { s: 1.1, x: 0.25, z: -0.18, fat: 1.05, slim: 1 });
  arm(m, [0.24, 1.06, 0.5], [0.31, 0.88, 0.5], [0.3, 0.78, 0.64], 0.05, 4, 0.07, { spread: 0.5 });
  m.coat = reptile({ back: "#5b4f5c", side: "#97836f", belly: "#dccbad", bars: 0.9, freq: 10, from: 0.6, face: ({ part, x, y, z }, c) => (part === "dome" ? blend(rgb("#b98048"), rgb("#7d4b2a"), fbm(x * 9, y * 9, z * 9) + 0.25) : part === "bill" ? blend(c, rgb("#3d342c"), 0.6) : c) });
  return m;
}
