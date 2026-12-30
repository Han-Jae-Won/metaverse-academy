import { blend, cells, dig, egg, fbm, noise, rgb, smooth, tube } from "./core.mjs";
import { eye, leg, model, skeleton, teeth, toes, whiskers, lump } from "./kit.mjs";

/** Lion, tiger and cheetah: one frame, with the build, coat and hair of each. */
function cat({ base, pale, deep, lid, iris, slim = 1, tall = 1, headSize = 1, mane, marks, tailTuft, mark, meta }) {
  const m = model(2.6, {
    cell: 0.017, near: marks ? 13000 : 9000, mark, skin: "fur", grain: 4.2, rough: 0.86,
    fine: { z: [[0.98, 1.45, 0.62]], y: [[0, 0.12, 0.7]] },
    meta: { nose: 1.45, top: 1.75, scale: 1.12, graze: 1.0, open: 0.62, ...meta },
  });
  const w = slim;
  const Y = (y) => y * tall;
  const H = headSize;
  const hy = Y(1.16) + 0.04;
  skeleton(m, [
    ["hips", null, [0, Y(0.9), -0.62]], ["chest", "hips", [0, Y(0.9), 0.12]], ["neck", "chest", [0, Y(0.98), 0.6]], ["head", "neck", [0, hy, 0.96]], ["jaw", "head", [0, hy - 0.05 * H, 1.03]], ["ear", "head", [0.09 * H, hy + 0.12 * H, 1.02]],
    ["tail1", "hips", [0, Y(0.94), -0.88]], ["tail2", "tail1", [0, Y(0.72), -1.08]], ["tail3", "tail2", [0, Y(0.44), -1.16]],
  ]);
  m.body.push(
    tube(["hips", "chest", "neck", "head"], [
      [0, Y(0.9), -0.88, 0.09 * w, 0.09, 0.1], [0, Y(0.91), -0.72, 0.18 * w, 0.16, 0.2], [0, Y(0.92), -0.4, 0.185 * w, 0.155, 0.185 * w], [0, Y(0.9), -0.05, 0.195 * w, 0.165, 0.215 * w],
      [0, Y(0.89), 0.3, 0.205 * w, 0.2, 0.27 * w], [0, Y(0.94), 0.56, 0.18 * w, 0.2, 0.25 * w], [0, Y(1.05), 0.78, 0.135 * w, 0.15, 0.18 * w], [0, hy, 0.96, 0.12 * w, 0.12, 0.13],
    ], { k: 0.1 }),
    egg("chest", [0.13 * w, Y(1.03), 0.44], [0.08 * w, 0.14, 0.17], { rot: [0.3, 0, 0.2], k: 0.12 }),
    egg("hips", [0.12 * w, Y(0.9), -0.68], [0.09, 0.19, 0.2], { rot: [-0.3, 0, 0], k: 0.12 }),
  );
  // skull, brow, cheeks and the two pads the whiskers sit in
  const hz = 1.07;
  const h = (x, y, z) => [x * H, hy + y * H, hz + z * H];
  const s = (...a) => a.map((v) => v * H);
  m.body.push(
    egg("head", h(0, 0.045, 0), s(0.132, 0.118, 0.15), { k: 0.07 }),
    egg("head", h(0.082, -0.02, 0.035), s(0.07, 0.075, 0.085), { k: 0.06 }),
    egg("head", h(0, 0.03, 0.11), s(0.054, 0.058, 0.115), { k: 0.05, rot: [0.32, 0, 0] }),
    egg("head", h(0.052, 0.088, 0.085), s(0.045, 0.02, 0.04), { k: 0.04 }),
    egg("head", h(0, -0.022, 0.145), s(0.072, 0.052, 0.075), { k: 0.04, name: "muzzle" }),
    egg("head", h(0.038, -0.034, 0.175), s(0.046, 0.043, 0.05), { k: 0.02, name: "muzzle" }),
    egg("head", h(0, 0.014, 0.216), s(0.037, 0.021, 0.018), { k: 0.012, color: mane ? "#3c2a25" : "#8a524a", name: "nose" }),
    egg("ear", h(0.112, 0.145, -0.05), s(0.05, 0.056, 0.022), { rot: [-0.25, 0.45, -0.5], k: 0.03, name: "ear" }),
    dig("ear", h(0.119, 0.148, -0.026), s(0.033, 0.04, 0.02), { rot: [-0.25, 0.45, -0.5], k: 0.02, color: "#6b5140" }),
    dig("head", h(0.024, 0.014, 0.232), s(0.008, 0.007, 0.012), { k: 0.008, color: "#1c1210" }),
  );
  m.groups.push([
    egg("jaw", h(0, -0.085, 0.115), s(0.056, 0.026, 0.085), { k: 0.03, name: "chin" }),
    egg("jaw", h(0, -0.088, 0.165), s(0.036, 0.032, 0.035), { k: 0.03, name: "chin" }),
    egg("jaw", h(0, -0.07, 0.03), s(0.085, 0.04, 0.09), { k: 0.04, name: "chin" }),
    egg("jaw", h(0, -0.066, 0.11), s(0.036, 0.02, 0.07), { k: 0.008, color: "#a8605c" }),
  ]);
  teeth(m, "head", h(0.034, -0.055, 0.19), h(0.034, -0.055, 0.19), 1, -0.045 * H, 0.0095 * H);
  teeth(m, "jaw", h(0.027, -0.062, 0.18), h(0.027, -0.062, 0.18), 1, 0.032 * H, 0.008 * H);
  eye(m, h(0.066, 0.052, 0.108), 0.0265 * H, { look: [0.5, 0.05, 0.87], iris, lid, open: 0.62, deep: 0.52 });
  whiskers(m, h(0.072, -0.03, 0.19), 0.15 * H, 5);

  leg(m, "f", "chest", [[0.15 * w, Y(0.9), 0.5], [0.175 * w, Y(0.6), 0.38], [0.165 * w, Y(0.26), 0.45], [0.165 * w, 0.045, 0.5]], [
    [0.13 * w, Y(1.0), 0.53, 0.07 * w, 0.1, 0.13], [0.165 * w, Y(0.78), 0.47, 0.075 * w, 0.115 * w, 0.115], [0.175 * w, Y(0.58), 0.4, 0.062 * w, 0.075 * w, 0.075], [0.17 * w, Y(0.42), 0.43, 0.052 * w, 0.054 * w, 0.056],
    [0.165 * w, Y(0.26), 0.455, 0.047 * w, 0.045 * w, 0.045], [0.165 * w, Y(0.13), 0.46, 0.046 * w, 0.044, 0.042], [0.165 * w, 0.06, 0.49, 0.055 * w, 0.045, 0.045],
  ], { front: true, phase: 0.25 });
  toes(m, "f3", [0.165 * w, 0.034, 0.5], 4, { r: 0.031, len: 0.115, spread: 0.05 * w, fan: 0.25, claw: "#d8cbb4", clawLen: 0.018 });
  leg(m, "h", "hips", [[0.13 * w, Y(0.86), -0.66], [0.17 * w, Y(0.56), -0.47], [0.15 * w, Y(0.29), -0.82], [0.15 * w, 0.045, -0.7]], [
    [0.11 * w, Y(0.93), -0.7, 0.08 * w, 0.14, 0.15], [0.15 * w, Y(0.74), -0.62, 0.088 * w, 0.17 * w, 0.17 * w], [0.17 * w, Y(0.57), -0.55, 0.07 * w, 0.1 * w, 0.12], [0.16 * w, Y(0.42), -0.68, 0.046 * w, 0.055 * w, 0.066],
    [0.15 * w, Y(0.29), -0.8, 0.036 * w, 0.038, 0.042], [0.15 * w, Y(0.15), -0.77, 0.038 * w, 0.038, 0.036], [0.15 * w, 0.06, -0.72, 0.05 * w, 0.045, 0.04],
  ], { phase: 0 });
  toes(m, "h3", [0.15 * w, 0.034, -0.72], 4, { r: 0.03, len: 0.12, spread: 0.044 * w, fan: 0.22, claw: "#d8cbb4", clawLen: 0.016 });
  m.body.push(tube(["tail3", "tail2", "tail1", "hips"], [[0, Y(0.3), -1.34, 0.022], [0, Y(0.34), -1.2, 0.026], [0, Y(0.5), -1.13, 0.028], [0, Y(0.74), -1.06, 0.032], [0, Y(0.9), -0.94, 0.042], [0, Y(0.92), -0.8, 0.07]], { k: 0.05, name: "tail" }));
  if (tailTuft) m.body.push(egg("tail3", [0, Y(0.3), -1.38], [0.045, 0.05, 0.1], { rot: [0.35, 0, 0], k: 0.03, color: tailTuft, shape: (x, y, z) => noise(x * 60, y * 60, z * 14) * 0.012 }));
  if (mane) {
    // locks of hair: long ridges running back and down from the face
    const locks = (x, y, z) => -Math.abs(noise(Math.atan2(x, y - hy + 0.1) * 7.5, z * 3 + y * 2, 3)) * 0.055 - noise(Math.atan2(x, y - hy + 0.1) * 17, z * 5 + y * 3, 9) * 0.02;
    for (const [bone, at, size, rot] of [
      ["head", [0, hy + 0.0, 0.98], [0.235, 0.25, 0.12], [-0.1, 0, 0]], ["neck", [0, hy - 0.08, 0.84], [0.255, 0.32, 0.2], [-0.35, 0, 0]], ["neck", [0, Y(0.88), 0.72], [0.215, 0.33, 0.2], [-0.2, 0, 0]], ["chest", [0, Y(1.0), 0.55], [0.2, 0.26, 0.24], [0, 0, 0]],
    ]) m.body.push(egg(bone, at, size, { rot, k: 0.07, shape: locks, name: "mane" }));
  }
  const [B, P, D] = [base, pale, deep].map(rgb);
  m.coat = ({ x, y, z, up, part }) => {
    const n = fbm(x * 5, y * 5, z * 5);
    let c = blend(B, D, smooth(0.35, 1, up) * 0.55 + n * 0.12);
    const under = Math.max(smooth(-0.35, -0.9, up) * smooth(0.35, 0.6, y), y < 0.85 ? smooth(0.12, 0.03, Math.abs(x)) * 0.7 : 0);
    c = blend(c, P, under * 0.9);
    const front = z > 0.98 && y > 0.8;
    const [fx, fy, fz] = [x / H, (y - hy) / H, (z - hz) / H];
    if (front) {
      c = blend(c, P, smooth(0.0, -0.05, fy) * smooth(0.03, 0.1, fz) * 0.95);
      c = blend(c, P, smooth(0.045, 0.02, Math.hypot(fx - 0.07, (fy - 0.098) * 1.3, (fz - 0.1) * 0.7)) * 0.75);
      c = blend(c, rgb("#2a1d18"), smooth(0.012, 0.004, Math.hypot(fx - 0.043, (fy - 0.04) * 0.8, (fz - 0.14) * 0.55)) * 0.7);
      if (fz > 0.15) c = blend(c, rgb("#33211c"), smooth(0.006, 0.001, Math.abs(fx)) * smooth(0.02, 0.005, fy) * 0.8);
    }
    if (part === "chin") c = blend(P, B, smooth(0.05, 0.0, fz));
    if (part === "ear" && z < 1.0) c = blend(c, rgb("#2c211c"), 0.65);
    if (part === "mane") {
      const [a, b] = [rgb(mane[0]), rgb(mane[1])];
      const rim = smooth(0.0, 0.2, Math.hypot(x, y - hy) - 0.14) * 0.7 + smooth(0.95, 0.6, z) * 0.4 + noise(Math.atan2(x, y - hy + 0.1) * 13, z * 4, 2) * 0.35;
      c = blend(a, b, rim);
    }
    return [c, marks && part !== "mane" ? marks({ x, y, z, up, part, fx, fy, fz, front }) : 0, 0];
  };
  return m;
}

export const lion = () =>
  cat({ base: "#c39a62", pale: "#ecd9b6", deep: "#a87c48", lid: "#5b4028", iris: "#b9812f", mane: ["#b98445", "#4b2a18"], tailTuft: "#3b2418", mark: "#1d130d", headSize: 1.18, slim: 1.08 });

export const tiger = () =>
  cat({
    base: "#d07a2c", pale: "#f5ead8", deep: "#b85f1e", lid: "#1d1511", iris: "#c9a13a", mark: "#17100c", slim: 1.12, headSize: 1.16,
    // long thin wedges down the flanks, rings on legs and tail, a mask on the face
    marks: ({ x, y, z, up, part, fx, fy, fz, front }) => {
      const wob = noise(x * 4, y * 4, z * 4) * 0.55 + noise(z * 9, y * 3, 4) * 0.25;
      if (front) {
        const ring = Math.hypot(fx * 1.0, fy - 0.03);
        const side = (Math.sin(ring * 170 + wob * 1.6) * 1.5 - 0.6) * smooth(0.085, 0.1, ring) * smooth(0.15, 0.04, fz);
        const brow = Math.sin((fy - 0.09) * 190 + Math.abs(fx) * 60) * smooth(0.09, 0.11, fy) * smooth(0.075, 0.03, Math.abs(fx)) * smooth(0.14, 0.02, fz);
        return 0.36 + 0.35 * Math.max(side, brow);
      }
      if (part === "tail") return 0.5 + 0.4 * Math.sin((y * 0.8 - z) * 34) - 0.05;
      const limb = part === "h" || part === "f" || part === "toe";
      if (limb) return 0.3 + 0.42 * Math.sin(y * 52 + z * 7 + wob * 2.4) * smooth(0.12, 0.26, y) * (part === "f" ? smooth(0.35, 0.75, y) * 0.75 + 0.05 : 1);
      const along = z * 40 + wob * 3.4 + Math.sin(y * 7) * 1.2;
      // widest on the back, running out to a point toward the belly
      return 0.24 + 0.46 * Math.sin(along) + 0.14 * smooth(0.6, 1.0, y) + noise(x * 7, y * 5, z * 7) * 0.12 - smooth(0.78, 0.66, y) * 0.3;
    },
  });

export const cheetah = () =>
  cat({
    base: "#d6a65c", pale: "#f6ecd8", deep: "#c18f45", lid: "#1d1511", iris: "#b5772a", mark: "#1b130e", slim: 0.8, tall: 1.06, headSize: 0.9,
    meta: { nose: 1.38, scale: 1.06 },
    marks: ({ x, y, z, up, part, fx, fy, fz, front }) => {
      if (front) {
        // the tear line from the corner of the eye to the mouth
        const t = smooth(0.06, 0.21, fz);
        const line = Math.hypot(fx - (0.045 + 0.012 * t), (fy - (0.045 - 0.075 * t)) * 0.8);
        if (fz > 0.09 && fz < 0.235 && fy < 0.05) return 0.5 + (0.0125 - line) * 40;
        if (fz > 0.12) return 0;
      }
      if (part === "tail" && y < 0.55) return 0.5 + 0.45 * Math.sin((y * 0.8 - z) * 40);
      if (up < -0.45 && part !== "tail") return 0;
      const size = y < 0.45 ? 21 : 16;
      const [a] = cells(x * size, y * size, z * size);
      return 0.5 + (0.33 - a) * 1.5;
    },
  });
