import { BoxGeometry, CanvasTexture, CapsuleGeometry, ConeGeometry, CylinderGeometry, IcosahedronGeometry, RepeatWrapping, SRGBColorSpace, SphereGeometry, TorusGeometry, type BufferGeometry } from "three";
import { Kit } from "./kit";

/** Shapes for "내 방". Each thing stands on y = 0 around its own middle and faces south (+z); wall things face +z too. */
const OAK = "#c9986a";
const DARK = "#7f5539";
const WHITE = "#fbf6ec";
const INK = "#2a333b";
const GOLD = "#e9b44c";

type Build = (k: Kit, glow: Kit) => void;

const ball = (r: number, detail = 14) => new SphereGeometry(r, detail, Math.max(8, detail - 4));
const squash = (g: BufferGeometry, x: number, y: number, z: number) => g.scale(x, y, z);
/** A soft-looking cushion: a flattened capsule lying along x. */
const cushion = (w: number, h: number, d: number) => {
  const r = h / 2;
  return new CapsuleGeometry(r, Math.max(0.01, w - h), 6, 14).rotateZ(Math.PI / 2).scale(1, 1, d / h);
};

const BUILDS: Record<string, Build> = {
  desk: (k, glow) => {
    k.box(2.3, 0.07, 0.95, OAK, 0, 0.7, -0.2);
    for (const x of [-1.05, 1.05]) for (const z of [-0.6, 0.2]) k.box(0.07, 0.68, 0.07, DARK, x, 0.34, z);
    k.box(0.55, 0.4, 0.8, "#dcb68c", 0.72, 0.48, -0.2);
    for (const y of [0.4, 0.57]) k.box(0.2, 0.03, 0.03, INK, 0.72, y, 0.21);
    k.box(0.82, 0.5, 0.04, INK, 0, 1.12, -0.45).box(0.08, 0.16, 0.06, INK, 0, 0.8, -0.47).box(0.3, 0.02, 0.18, INK, 0, 0.745, -0.45);
    glow.box(0.75, 0.43, 0.01, "#3f86b0", 0, 1.12, -0.425);
    for (let i = 0; i < 4; i++) glow.box([0.3, 0.42, 0.24, 0.36][i], 0.03, 0.01, ["#ffd166", "#ffffff", "#8be0c0", "#ffffff"][i], -0.3 + [0.15, 0.21, 0.12, 0.18][i], 1.25 - i * 0.075, -0.418);
    // stool
    k.pole(0.25, 0.25, 0.07, "#2f7f79", 0, 0.33, 0.42, 20);
    for (const [x, z] of [[-0.15, 0.27], [0.15, 0.27], [-0.15, 0.57], [0.15, 0.57]]) k.pole(0.025, 0.03, 0.33, DARK, x, 0, z, 6);
  },
  bed: (k) => {
    k.box(1.42, 0.2, 2.35, OAK, 0, 0.22, 0);
    k.box(1.46, 0.95, 0.09, DARK, 0, 0.48, -1.17).box(1.46, 0.45, 0.08, DARK, 0, 0.23, 1.18);
    for (const x of [-0.62, 0.62]) for (const z of [-1.05, 1.05]) k.box(0.09, 0.14, 0.09, DARK, x, 0.07, z);
    k.box(1.34, 0.22, 2.22, WHITE, 0, 0.42, 0);
    k.add(cushion(1.0, 0.2, 0.42), "#ffffff", 0, 0.6, -0.82);
    k.box(1.42, 0.13, 1.35, "#7fa8c9", 0, 0.52, 0.43).box(1.43, 0.14, 0.24, "#f6e3c5", 0, 0.525, -0.18);
    for (const [x, z] of [[-0.4, 0.2], [0.1, 0.5], [0.45, 0.1], [-0.2, 0.85], [0.42, 0.9]]) k.pole(0.07, 0.07, 0.005, "#fff3c9", x, 0.585, z, 5);
  },
  sofa: (k) => {
    const C = "#d98b6a";
    k.box(1.85, 0.24, 0.85, "#c67655", 0, 0.24, 0);
    k.add(cushion(0.8, 0.2, 0.68), C, -0.4, 0.4, 0.08).add(cushion(0.8, 0.2, 0.68), C, 0.4, 0.4, 0.08);
    k.add(cushion(1.75, 0.3, 0.3).scale(1, 1.9, 1), C, 0, 0.62, -0.3);
    for (const x of [-0.85, 0.85]) k.add(cushion(0.85, 0.24, 0.24).rotateY(Math.PI / 2).scale(1, 1.4, 1), C, x, 0.48, 0);
    k.add(cushion(0.36, 0.13, 0.13).scale(1, 2.6, 1).rotateX(-0.35), "#f3d9a4", -0.5, 0.64, -0.03).add(cushion(0.36, 0.13, 0.13).scale(1, 2.6, 1).rotateX(-0.35), "#7fa8a2", 0.52, 0.64, -0.03);
    for (const x of [-0.8, 0.8]) for (const z of [-0.33, 0.33]) k.pole(0.035, 0.025, 0.13, DARK, x, 0, z, 8);
  },
  beanbag: (k) => {
    k.add(squash(ball(0.46, 20), 1, 0.62, 1), "#5b8f86", 0, 0.27, 0.02).add(squash(ball(0.34, 18), 1.05, 1, 0.6), "#5b8f86", 0, 0.5, -0.22);
    k.add(squash(ball(0.06, 8), 1, 0.7, 1), "#437068", 0, 0.85, -0.24);
  },
  table: (k) => {
    k.pole(0.45, 0.45, 0.05, OAK, 0, 0.42, 0, 28).pole(0.05, 0.05, 0.4, DARK, 0, 0.03).pole(0.24, 0.28, 0.04, DARK, 0, 0, 0, 20);
    k.pole(0.17, 0.13, 0.025, "#ffffff", -0.1, 0.47, 0.05, 20);
    for (const [x, z] of [[-0.16, 0.05], [-0.05, 0.1], [-0.08, -0.02]]) k.pole(0.055, 0.055, 0.025, "#c98a4a", x, 0.495, z, 10);
    k.pole(0.055, 0.045, 0.11, "#d6504f", 0.2, 0.47, -0.08, 14);
  },
  bookshelf: (k) => {
    k.box(1.45, 1.7, 0.03, DARK, 0, 0.85, -0.2);
    for (const x of [-0.71, 0.71]) k.box(0.05, 1.7, 0.42, OAK, x, 0.85, 0);
    for (const y of [0.05, 0.47, 0.88, 1.29, 1.68]) k.box(1.42, 0.05, 0.42, OAK, 0, y, 0);
    const spines = ["#c8553d", "#2f7f79", "#e9b44c", "#5b6fb0", "#f3e6cd", "#8d5aa0", "#7da33f"];
    for (let s = 0; s < 4; s++)
      for (let i = 0, x = -0.63; i < 13 && x < 0.55; i++) {
        const n = (s * 5 + i * 3) % 7;
        if (s === 2 && i > 6) break;
        const w = 0.06 + (n % 3) * 0.018;
        const h = 0.24 + ((i * 5 + s) % 4) * 0.028;
        k.box(w - 0.008, h, 0.26, spines[n], x + w / 2, 0.08 + s * 0.41 + h / 2, 0.02);
        x += w;
      }
    k.pole(0.1, 0.07, 0.13, "#e58f6b", 0.35, 0.91, 0.02, 12).add(new IcosahedronGeometry(0.13, 1), "#6f9549", 0.35, 1.12, 0.02);
  },
  wardrobe: (k) => {
    k.box(1.44, 1.75, 0.44, "#e8d2b4", 0, 0.93, 0).box(1.48, 0.06, 0.47, OAK, 0, 1.83, 0).box(1.4, 0.07, 0.4, DARK, 0, 0.035, 0);
    for (const x of [-0.355, 0.355]) k.box(0.67, 1.6, 0.03, "#f4e4cb", x, 0.94, 0.225).box(0.5, 1.36, 0.02, "#e3c9a4", x, 0.94, 0.24);
    for (const x of [-0.07, 0.07]) k.add(ball(0.028, 8), GOLD, x, 0.94, 0.265);
  },
  floorlamp: (k, glow) => {
    k.pole(0.15, 0.17, 0.04, INK, 0, 0, 0, 18).pole(0.018, 0.018, 1.35, INK, 0, 0.03);
    glow.pole(0.13, 0.22, 0.3, "#ffe2a3", 0, 1.3, 0, 20);
  },
  tv: (k) => {
    k.box(1.8, 0.4, 0.4, OAK, 0, 0.24, 0).box(1.7, 0.05, 0.34, DARK, 0, 0.025, 0);
    for (const x of [-0.45, 0.45]) k.box(0.84, 0.3, 0.02, "#dcb68c", x, 0.24, 0.205).box(0.18, 0.02, 0.02, INK, x, 0.33, 0.22);
    k.box(1.5, 0.86, 0.06, "#171c21", 0, 0.94, -0.05).box(0.5, 0.05, 0.2, "#171c21", 0, 0.465, -0.05);
  },
  piano: (k) => {
    const C = "#5a3527";
    k.box(1.8, 1.05, 0.34, C, 0, 0.6, -0.28).box(1.86, 0.05, 0.4, "#6d4433", 0, 1.14, -0.28);
    k.box(1.8, 0.1, 0.32, C, 0, 0.6, 0.02).box(1.62, 0.03, 0.2, "#fffdf6", 0, 0.665, 0.05);
    for (let i = 0; i < 22; i++) {
      if (i) k.box(0.005, 0.034, 0.2, "#b9b3a8", -0.81 + i * 0.0736, 0.665, 0.05);
      if (![2, 6].includes(i % 7) && i < 21) k.box(0.036, 0.03, 0.12, "#15181b", -0.81 + (i + 1) * 0.0736, 0.695, 0.01);
    }
    for (const x of [-0.84, 0.84]) k.box(0.09, 0.62, 0.1, C, x, 0.31, 0.1);
    k.box(0.5, 0.3, 0.02, "#fffdf6", 0, 0.93, -0.09, -0.2);
    k.box(0.7, 0.07, 0.28, "#b5473f", 0, 0.36, 0.34);
    for (const x of [-0.3, 0.3]) k.box(0.05, 0.33, 0.22, C, x, 0.17, 0.34);
  },
  guitar: (k) => {
    k.add(new CylinderGeometry(0.19, 0.19, 0.09, 22).rotateX(Math.PI / 2 - 0.16), "#d9893f", 0, 0.25, 0.02);
    k.add(new CylinderGeometry(0.145, 0.145, 0.09, 20).rotateX(Math.PI / 2 - 0.16), "#d9893f", 0, 0.47, -0.015);
    k.add(new CylinderGeometry(0.06, 0.06, 0.1, 16).rotateX(Math.PI / 2 - 0.16), "#3a2417", 0, 0.41, 0);
    k.box(0.05, 0.62, 0.035, "#6b4226", 0, 0.86, -0.06, -0.16).box(0.09, 0.15, 0.035, "#3a2417", 0, 1.22, -0.12, -0.16).box(0.12, 0.02, 0.03, "#3a2417", 0, 0.2, 0.08);
    k.box(0.3, 0.03, 0.03, INK, 0, 0.06, 0.09).box(0.03, 0.5, 0.03, INK, 0, 0.25, -0.15, 0.25);
  },
  arcade: (k, glow) => {
    const C = "#3b4a8c";
    k.box(0.78, 0.8, 0.7, C, 0, 0.4, -0.05).box(0.78, 0.95, 0.4, C, 0, 1.2, -0.2).box(0.8, 0.25, 0.55, "#c8453d", 0, 1.72, -0.12);
    k.box(0.78, 0.06, 0.42, INK, 0, 0.84, 0.16, 0.2);
    k.pole(0.015, 0.015, 0.12, "#e9e3d6", -0.2, 0.86, 0.18, 6).add(ball(0.045, 10), "#e0483f", -0.2, 1.0, 0.18);
    for (let i = 0; i < 3; i++) k.pole(0.035, 0.035, 0.03, ["#ffd166", "#4fc3a1", "#e58fb1"][i], 0.04 + i * 0.1, 0.86, 0.2, 10);
    k.box(0.3, 0.3, 0.02, INK, 0, 0.4, 0.31);
    glow.box(0.66, 0.16, 0.01, "#ffe08a", 0, 1.72, 0.16);
    for (const y of [0.45, 0.35]) glow.box(0.02, 0.07, 0.01, "#ff7a59", 0, y, 0.325);
  },
  telescope: (k) => {
    for (const a of [0.5, 2.6, 4.7]) {
      const leg = new CylinderGeometry(0.018, 0.022, 0.98, 7).rotateZ(0.34).rotateY(a);
      k.add(leg, OAK, -Math.cos(a) * 0.17, 0.47, Math.sin(a) * 0.17);
    }
    k.add(ball(0.06, 10), INK, 0, 0.96, 0);
    const tube = (r1: number, r2: number, h: number, along: number, color: string) => k.add(new CylinderGeometry(r1, r2, h, 18).translate(0, along, 0).rotateX(-0.95), color, 0, 1.04, 0);
    tube(0.1, 0.085, 0.72, 0.1, "#f1ead9");
    tube(0.115, 0.115, 0.1, 0.46, "#b5473f");
    tube(0.045, 0.045, 0.2, -0.32, INK);
  },
  tent: (k, glow) => {
    // a ring of canvas panels with the doorway left open toward the front
    const open = 1.1;
    const n = 9;
    for (let i = 0; i < n; i++) {
      const a = open / 2 + (i * (Math.PI * 2 - open)) / n;
      k.add(new ConeGeometry(0.72, 1.5, 3, 1, true, a, (Math.PI * 2 - open) / n), i % 2 ? "#f6ead2" : "#e39b7b", 0, 0.76, 0);
    }
    for (const a of [-open / 2, open / 2, 2.2, -2.2]) k.add(new CylinderGeometry(0.018, 0.018, 1.75, 6).translate(0, 0, 0).rotateX(-0.44).rotateY(a), DARK, Math.sin(a) * 0.34, 0.86, Math.cos(a) * 0.34);
    k.pole(0.62, 0.62, 0.05, "#7fa8a2", 0, 0, 0, 26);
    k.add(cushion(0.4, 0.14, 0.3), "#f3d9a4", -0.2, 0.12, -0.25);
    for (let i = 0; i < 7; i++) glow.add(ball(0.028, 6), ["#ffd166", "#ff9d7a", "#8be0c0"][i % 3], -0.42 + i * 0.14, 0.72 + Math.abs(i - 3) * 0.06 - 0.1, 0.47 - Math.abs(i - 3) * 0.03);
  },
  plant: (k) => {
    k.pole(0.17, 0.13, 0.26, "#d9785a", 0, 0, 0, 18).pole(0.15, 0.15, 0.02, "#4a3527", 0, 0.25, 0, 16);
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4;
      const lean = 0.25 + (i % 3) * 0.24;
      const h = 0.38 + ((i * 7) % 4) * 0.08;
      k.add(new CylinderGeometry(0.009, 0.009, h, 5).translate(0, h / 2, 0).rotateX(lean).rotateY(a), "#5d8440", 0, 0.26, 0);
      k.add(squash(ball(0.13, 10), 0.85, 0.12, 1.15).translate(0, h, 0.03).rotateX(lean).rotateY(a), ["#4f8a4a", "#639b4f", "#437a45"][i % 3], 0, 0.26, 0);
    }
  },
  starlight: (k, glow) => {
    k.pole(0.12, 0.16, 0.1, INK, 0, 0, 0, 18);
    glow.add(new IcosahedronGeometry(0.17, 1), "#c4b5fd", 0, 0.26, 0);
  },
  teddy: (k) => {
    const C = "#b98353";
    const L = "#ecd0a4";
    k.add(squash(ball(0.34, 18), 1, 1.05, 0.9), C, 0, 0.36, -0.05).add(squash(ball(0.23, 16), 1, 1.1, 0.5), L, 0, 0.36, 0.16);
    k.add(ball(0.27, 18), C, 0, 0.88, -0.02).add(squash(ball(0.12, 12), 1.1, 0.8, 0.8), L, 0, 0.82, 0.22).add(squash(ball(0.04, 8), 1.2, 0.8, 0.8), INK, 0, 0.86, 0.31);
    for (const e of [-1, 1]) {
      k.add(squash(ball(0.1, 12), 1, 1, 0.6), C, e * 0.21, 1.1, -0.04).add(squash(ball(0.06, 10), 1, 1, 0.5), L, e * 0.21, 1.1, 0.01).add(ball(0.03, 8), INK, e * 0.1, 0.94, 0.225);
      k.add(squash(ball(0.13, 12), 0.85, 1.6, 0.9).rotateZ(e * 0.6), C, e * 0.34, 0.5, 0.06).add(squash(ball(0.14, 12), 1, 1, 1.5), C, e * 0.2, 0.13, 0.24).add(squash(ball(0.09, 10), 1, 1, 0.3), L, e * 0.2, 0.14, 0.44);
      k.add(new ConeGeometry(0.075, 0.15, 10).rotateZ(e * -1.57), "#c8453d", e * 0.07, 0.65, 0.21);
    }
  },
  fishtank: (k) => {
    k.box(1.35, 0.5, 0.42, "#e8d2b4", 0, 0.25, 0).box(1.4, 0.04, 0.46, DARK, 0, 0.52, 0);
    k.box(1.22, 0.07, 0.34, "#e6cf9a", 0, 0.575, 0).box(1.28, 0.05, 0.4, INK, 0, 1.13, 0);
    for (const [x, h] of [[-0.45, 0.32], [-0.38, 0.22], [0.42, 0.36], [0.5, 0.24]]) k.cone(0.03, h, "#4f8a4a", x, 0.6, -0.06, 6);
    k.add(new IcosahedronGeometry(0.09, 0), "#8d8a84", 0.12, 0.64, -0.05).add(new IcosahedronGeometry(0.06, 0), "#a7a49c", 0.24, 0.63, 0.04);
  },
  cattower: (k) => {
    k.box(0.85, 0.06, 0.85, "#cbb591", 0, 0.03, 0);
    k.pole(0.06, 0.06, 0.62, "#dcc7a2", -0.2, 0.06, -0.15, 12).pole(0.06, 0.06, 1.15, "#dcc7a2", 0.2, 0.06, -0.15, 12);
    k.pole(0.27, 0.27, 0.06, "#7fa8a2", -0.18, 0.68, -0.08, 22).pole(0.27, 0.27, 0.06, "#7fa8a2", 0.18, 1.2, -0.1, 22);
    k.box(0.4, 0.34, 0.36, "#efe2c8", 0.18, 0.23, 0.12).add(new CylinderGeometry(0.11, 0.11, 0.02, 18).rotateX(Math.PI / 2), INK, 0.18, 0.22, 0.305);
    k.pole(0.004, 0.004, 0.2, INK, -0.36, 0.48, 0.08, 4).add(ball(0.045, 10), "#e0483f", -0.36, 0.46, 0.08);
    // the cat, sitting on top
    const F = "#f0a04b";
    k.add(squash(ball(0.13, 14), 1, 1.15, 1.1), F, 0.18, 1.39, -0.1).add(ball(0.11, 14), F, 0.18, 1.59, -0.02).add(squash(ball(0.05, 8), 1.2, 0.8, 0.8), WHITE, 0.18, 1.56, 0.07);
    for (const e of [-1, 1]) k.cone(0.04, 0.08, F, 0.18 + e * 0.065, 1.665, -0.03, 4).add(ball(0.016, 6), INK, 0.18 + e * 0.042, 1.61, 0.08).add(squash(ball(0.035, 8), 1, 0.7, 1.4), WHITE, 0.18 + e * 0.05, 1.28, 0.03);
    k.add(new TorusGeometry(0.11, 0.025, 7, 14, 3.6).rotateX(Math.PI / 2), F, 0.26, 1.3, -0.16);
  },
  xmastree: (k, glow) => {
    k.pole(0.17, 0.13, 0.2, "#b5473f", 0, 0, 0, 16).pole(0.05, 0.06, 0.25, DARK, 0, 0.18);
    const tiers: [number, number, number][] = [[0.46, 0.62, 0.34], [0.38, 0.55, 0.68], [0.28, 0.48, 1.0]];
    tiers.forEach(([r, h, y], i) => k.cone(r, h, ["#3f7a4d", "#478555", "#50905d"][i], 0, y, 0, 16));
    for (let i = 0; i < 21; i++) {
      const [r, h, y] = tiers[i % 3];
      const u = 0.12 + ((i * 5) % 7) * 0.07;
      const a = i * 2.4;
      const rr = r * (1 - u) + 0.015;
      (i % 2 ? glow : k).add(ball(i % 2 ? 0.026 : 0.042, 8), i % 2 ? ["#ffe08a", "#ff9d7a", "#a5e7ff"][i % 3] : ["#d6504f", GOLD, "#dfe7ea"][(i >> 1) % 3], Math.cos(a) * rr, y + h * u, Math.sin(a) * rr);
    }
    glow.add(new IcosahedronGeometry(0.085, 0), "#ffd84d", 0, 1.54, 0);
    for (const [x, z, s, c, r] of [[-0.32, 0.3, 0.17, "#5b6fb0", "#ffd166"], [0.3, 0.33, 0.14, "#c8453d", "#ffffff"], [0.05, 0.4, 0.1, "#4f8a4a", "#ffd166"]] as const)
      k.box(s, s, s, c, x, s / 2, z).box(s + 0.006, s + 0.006, s * 0.2, r, x, s / 2, z).box(s * 0.2, s + 0.006, s + 0.006, r, x, s / 2, z);
  },
  rocket: (k, glow) => {
    k.pole(0.3, 0.36, 0.08, INK, 0, 0, 0, 22);
    k.pole(0.21, 0.17, 1.0, WHITE, 0, 0.32, 0, 24).cone(0.21, 0.42, "#d6504f", 0, 1.32, 0, 24).pole(0.213, 0.21, 0.07, "#d6504f", 0, 1.2, 0, 24).pole(0.185, 0.183, 0.06, "#5b6fb0", 0, 0.5, 0, 24);
    k.pole(0.1, 0.15, 0.14, "#59636b", 0, 0.19, 0, 16);
    for (let i = 0; i < 4; i++) k.add(new BoxGeometry(0.2, 0.42, 0.03).translate(0.25, 0, 0).rotateY((i * Math.PI) / 2 + 0.78), "#d6504f", 0, 0.36, 0);
    k.add(new TorusGeometry(0.095, 0.022, 8, 20), GOLD, 0, 0.98, 0.195);
    glow.add(new CylinderGeometry(0.085, 0.085, 0.02, 18).rotateX(Math.PI / 2), "#8fd8f2", 0, 0.98, 0.195);
    glow.cone(0.09, 0.16, "#ffb347", 0, 0.06, 0, 12);
  },
  "rug-round": (k) => {
    [[1.2, "#f4d27a"], [0.98, "#fbeabb"], [0.76, "#f4d27a"], [0.3, "#fbeabb"]].forEach(([r, c], i) => k.pole(r as number, r as number, 0.012 + i * 0.004, c as string, 0, 0, 0, 44));
  },
  "rug-stripe": (k) => {
    for (let i = 0; i < 9; i++) k.box(0.26, 0.016, 1.8, i % 2 ? "#f6efe0" : "#6f93b8", -1.04 + i * 0.26, 0.008, 0);
    for (const e of [-1, 1]) for (let i = 0; i < 24; i++) k.box(0.03, 0.01, 0.08, "#f6efe0", -1.1 + i * 0.096, 0.005, e * 0.93);
  },
  "rug-rainbow": (k) => {
    ["#e58f8f", "#f0b57a", "#f4dc88", "#9cc78f", "#86b6d9", "#b79bd0", "#fbf6ec"].forEach((c, i) => k.pole(0.97 - i * 0.13, 0.97 - i * 0.13, 0.01 + i * 0.003, c, 0, 0, 0, 44));
  },

  clock: (k) => {
    k.add(new CylinderGeometry(0.3, 0.3, 0.05, 34).rotateX(Math.PI / 2), OAK, 0, 0, 0.03).add(new CylinderGeometry(0.26, 0.26, 0.02, 34).rotateX(Math.PI / 2), "#fffdf6", 0, 0, 0.055);
    for (let i = 0; i < 12; i++) k.add(new BoxGeometry(i % 3 ? 0.012 : 0.022, i % 3 ? 0.03 : 0.05, 0.006).translate(0, 0.22, 0).rotateZ((i * Math.PI) / 6), INK, 0, 0, 0.066);
  },
  painting: (k) => void k.box(1.4, 0.95, 0.06, "#8a5f3a", 0, 0, 0.03),
  worldmap: (k) => void k.box(1.85, 1.0, 0.04, "#6b4a33", 0, 0, 0.02),
  garland: (k, glow) => {
    for (let i = 0; i < 9; i++) {
      const x = -0.66 + i * 0.165;
      const y = 0.38 - 0.34 * (1 - (x / 0.7) ** 2);
      if (i < 8) {
        const x2 = x + 0.165;
        const y2 = 0.38 - 0.34 * (1 - (x2 / 0.7) ** 2);
        k.add(new CylinderGeometry(0.006, 0.006, Math.hypot(x2 - x, y2 - y), 4).rotateZ(Math.atan2(x2 - x, y - y2) + Math.PI), INK, (x + x2) / 2, (y + y2) / 2, 0.04);
      }
      glow.add(squash(ball(0.045, 10), 1, 1.35, 1), ["#ffd166", "#ff9d7a", "#8be0c0", "#a5c8ff"][i % 4], x, y - 0.06, 0.05);
    }
  },
  neon: (k, glow) => {
    for (let i = 0; i < 10; i++) {
      const p = (n: number) => [Math.sin((n * Math.PI) / 5) * (n % 2 ? 0.17 : 0.38), Math.cos((n * Math.PI) / 5) * (n % 2 ? 0.17 : 0.38)];
      const [ax, ay] = p(i);
      const [bx, by] = p(i + 1);
      glow.add(new CapsuleGeometry(0.018, Math.hypot(bx - ax, by - ay), 3, 6).rotateZ(Math.atan2(by - ay, bx - ax) - Math.PI / 2), "#ff8fc7", (ax + bx) / 2, (ay + by) / 2, 0.05);
    }
    k.box(0.03, 0.03, 0.05, INK, 0, 0.38, 0.02);
  },

  // things on the desk: placed for the desk's own frame, top at y = 0.735
  lamp: (k, glow) => {
    k.pole(0.08, 0.09, 0.02, INK, 0.92, 0.735, -0.45, 14).pole(0.012, 0.012, 0.3, INK, 0.92, 0.75, -0.45, 6);
    glow.pole(0.06, 0.13, 0.13, "#ffe2a3", 0.92, 1.03, -0.45, 16);
  },
  keyboard: (k, glow) => {
    k.box(0.52, 0.025, 0.19, "#1c2329", 0, 0.75, -0.05);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 12; c++) glow.box(0.034, 0.012, 0.034, `hsl(${c * 30}, 85%, 66%)`, -0.23 + c * 0.0418, 0.768, -0.12 + r * 0.045);
  },
  globe: (k) => void k.pole(0.03, 0.09, 0.05, DARK, -0.95, 0.735, -0.45, 14).add(new TorusGeometry(0.15, 0.01, 6, 24, Math.PI).rotateZ(-1.2), GOLD, -0.95, 0.93, -0.45),
  mug: (k) => void k.pole(0.055, 0.048, 0.11, "#e9862f", 0.5, 0.735, 0.05, 16).pole(0.045, 0.045, 0.004, "#5a3527", 0.5, 0.843, 0.05, 14).add(new TorusGeometry(0.032, 0.01, 6, 12), "#e9862f", 0.56, 0.79, 0.05),
  books: (k) => {
    ["#3a62a8", "#c8453d", "#4f8a4a"].forEach((c, i) => {
      const g = new BoxGeometry(0.3 - i * 0.02, 0.055, 0.22).rotateY([0.1, -0.12, 0.2][i]);
      k.add(g, c, -0.85, 0.763 + i * 0.056, 0.02);
    });
  },
  cactus: (k) => {
    k.pole(0.06, 0.045, 0.08, "#d9785a", -0.6, 0.735, -0.42, 12).add(new CapsuleGeometry(0.04, 0.1, 5, 10), "#4f8a4a", -0.6, 0.89, -0.42);
    k.add(new CapsuleGeometry(0.018, 0.04, 4, 8), "#4f8a4a", -0.545, 0.9, -0.42).add(ball(0.02, 7), "#f08db0", -0.6, 0.985, -0.42);
  },
  catfig: (k) => {
    k.add(squash(ball(0.07, 12), 1, 1.1, 1), "#fbbf24", 0.6, 0.8, -0.42).add(ball(0.06, 12), "#fbbf24", 0.6, 0.91, -0.4);
    for (const e of [-1, 1]) k.cone(0.022, 0.045, "#fbbf24", 0.6 + e * 0.034, 0.95, -0.4, 4).add(ball(0.008, 5), INK, 0.6 + e * 0.022, 0.92, -0.343);
    k.add(new CapsuleGeometry(0.018, 0.05, 4, 8), "#fbbf24", 0.66, 0.89, -0.38);
  },
  trophy: (k) => {
    k.box(0.12, 0.05, 0.12, "#451a03", 0.92, 0.76, 0.08).pole(0.015, 0.03, 0.07, GOLD, 0.92, 0.785, 0.08).pole(0.075, 0.035, 0.12, GOLD, 0.92, 0.85, 0.08, 18);
    for (const e of [-1, 1]) k.add(new TorusGeometry(0.035, 0.009, 6, 12), GOLD, 0.92 + e * 0.075, 0.915, 0.08);
  },
};

export type Model = { solid: BufferGeometry | null; glow: BufferGeometry | null };
const made = new Map<string, Model>();
/** Built on first use and kept: a thing costs at most two draw calls. */
export function roomModel(value: string): Model {
  let m = made.get(value);
  if (!m) {
    const k = new Kit();
    const g = new Kit();
    BUILDS[value]?.(k, g);
    made.set(value, (m = { solid: k.size ? k.bake() : null, glow: g.size ? g.bake() : null }));
  }
  return m;
}

/* ---------------- wallpaper, floors and pictures, painted in code ---------------- */

const W = 512;
type Paint = (g: CanvasRenderingContext2D, rnd: () => number) => void;
const fill = (g: CanvasRenderingContext2D, c: string) => {
  g.fillStyle = c;
  g.fillRect(0, 0, W, W);
};
const disc = (g: CanvasRenderingContext2D, x: number, y: number, r: number, c: string) => {
  g.fillStyle = c;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
};
const puff = (g: CanvasRenderingContext2D, x: number, y: number, s: number, c: string) => {
  for (const [dx, dy, r] of [[-1.1, 0.15, 0.6], [-0.35, -0.3, 0.8], [0.5, -0.1, 0.7], [1.15, 0.2, 0.5], [0, 0.25, 0.7]]) disc(g, x + dx * s, y + dy * s, r * s, c);
};
const planks = (g: CanvasRenderingContext2D, rnd: () => number, tones: string[]) => {
  for (let r = 0; r < 8; r++)
    for (let c = -1; c < 3; c++) {
      const x = c * 256 + (r % 2) * 128;
      g.fillStyle = tones[Math.floor(rnd() * tones.length)];
      g.fillRect(x, r * 64, 256, 64);
      g.strokeStyle = "rgba(90,55,30,.35)";
      g.lineWidth = 2;
      g.strokeRect(x, r * 64, 256, 64);
      g.strokeStyle = "rgba(120,80,45,.16)";
      for (let i = 0; i < 4; i++) {
        const y = r * 64 + 8 + rnd() * 48;
        g.beginPath();
        g.moveTo(x + 6, y);
        g.bezierCurveTo(x + 80, y - 5, x + 170, y + 5, x + 250, y);
        g.stroke();
      }
    }
};

/** Wallpapers repeat every 2.9 m sideways and once up the wall; floors every 2 m. */
const PAINTS: Record<string, Paint> = {
  "paper-cream": (g) => fill(g, "#fbf1dc"),
  "paper-stripe": (g) => {
    fill(g, "#f7efe0");
    g.fillStyle = "#b9d0c9";
    for (let i = 0; i < 8; i++) g.fillRect(i * 64, 0, 32, W);
  },
  "paper-dots": (g) => {
    fill(g, "#f9e4dd");
    for (let y = 0; y < 8; y++) for (let x = 0; x < 9; x++) disc(g, x * 64 + (y % 2) * 32, y * 64 + 32, 10, y % 2 ? "#ffffff" : "#e8a598");
  },
  "paper-brick": (g, rnd) => {
    fill(g, "#d8c6b4");
    for (let y = 0; y < 16; y++)
      for (let x = -1; x < 6; x++) {
        g.fillStyle = `hsl(${10 + rnd() * 8}, ${40 + rnd() * 10}%, ${50 + rnd() * 9}%)`;
        // the half bricks at both edges are the same brick
        const at = x * 85.33 + (y % 2) * 42.67;
        g.fillRect(at + 3, y * 32 + 3, 79, 26);
      }
  },
  "paper-sky": (g) => {
    const s = g.createLinearGradient(0, 0, 0, W);
    s.addColorStop(0, "#8ec5e8");
    s.addColorStop(1, "#e3f3fa");
    g.fillStyle = s;
    g.fillRect(0, 0, W, W);
    puff(g, 120, 130, 42, "#ffffff");
    puff(g, 370, 90, 30, "#ffffff");
    puff(g, 330, 290, 46, "#ffffff");
    puff(g, 110, 350, 28, "#ffffff");
  },
  "paper-forest": (g, rnd) => {
    fill(g, "#dfe9dc");
    for (let i = 0; i < 11; i++) {
      const x = 14 + i * 46 + rnd() * 10;
      const w = 12 + rnd() * 12;
      g.fillStyle = i % 2 ? "#fbfaf5" : "#eef0e6";
      g.fillRect(x, 0, w, W);
      g.fillStyle = "#5e6358";
      for (let n = 0; n < 9; n++) g.fillRect(x + (n % 2 ? 0 : w * 0.45), rnd() * W, w * 0.55, 3);
    }
    for (let i = 0; i < 70; i++) disc(g, 14 + rnd() * 484, rnd() * 150 + 10, 6 + rnd() * 8, ["#8fb57a", "#a9c78d", "#e9c46a"][i % 3]);
  },
  "paper-hanok": (g) => {
    fill(g, "#f8f2e2");
    g.fillStyle = "#8a5f3a";
    for (let p = 0; p < 2; p++) {
      const x = p * 256;
      g.fillRect(x, 0, 14, W);
      g.fillRect(x, 0, 256, 16);
      g.fillRect(x, W - 150, 256, 14);
      g.fillStyle = "#c9986a";
      g.fillRect(x + 14, W - 136, 242, 136);
      g.fillStyle = "#8a5f3a";
      for (let i = 1; i < 6; i++) g.fillRect(x + 14 + i * 40, 16, 5, W - 166);
      for (const y of [60, 74, 190, 204, 310, 324]) g.fillRect(x + 14, y, 242, 5);
    }
  },
  "paper-space": (g, rnd) => {
    const s = g.createLinearGradient(0, 0, 0, W);
    s.addColorStop(0, "#1d2350");
    s.addColorStop(1, "#4a3b78");
    g.fillStyle = s;
    g.fillRect(0, 0, W, W);
    for (let i = 0; i < 150; i++) disc(g, 4 + rnd() * 504, rnd() * W, 0.7 + rnd() * 1.8, i % 5 ? "#ffffff" : "#ffe08a");
    disc(g, 390, 130, 44, "#e7a977");
    g.strokeStyle = "#f6dfb4";
    g.lineWidth = 7;
    g.beginPath();
    g.ellipse(390, 130, 76, 18, -0.35, 0, Math.PI * 2);
    g.stroke();
    disc(g, 120, 250, 28, "#7fb8d6");
    disc(g, 110, 242, 8, "#a9d3e6");
    disc(g, 300, 380, 17, "#d98ba4");
  },
  "floor-oak": (g, rnd) => planks(g, rnd, ["#d3a577", "#cb9b6c", "#dbb083", "#c99867"]),
  "floor-tile": (g) => {
    fill(g, "#cfd6d6");
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) ((g.fillStyle = (x + y) % 2 ? "#f4f6f4" : "#ebefec"), g.fillRect(x * 128 + 3, y * 128 + 3, 122, 122));
  },
  "floor-carpet": (g, rnd) => {
    fill(g, "#e9b3b8");
    for (let i = 0; i < 5000; i++) ((g.fillStyle = i % 2 ? "rgba(255,255,255,.16)" : "rgba(170,80,95,.12)"), g.fillRect(rnd() * W, rnd() * W, 3, 3));
  },
  "floor-checker": (g) => {
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) ((g.fillStyle = (x + y) % 2 ? "#f5efe2" : "#48545c"), g.fillRect(x * 128, y * 128, 128, 128));
  },
  "floor-grass": (g, rnd) => {
    fill(g, "#86b063");
    g.lineWidth = 2;
    for (let i = 0; i < 2600; i++) {
      const x = rnd() * W;
      const y = rnd() * W;
      g.strokeStyle = ["#74a052", "#9cc476", "#688f4a"][i % 3];
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + rnd() * 6 - 3, y - 9);
      g.stroke();
    }
    for (let i = 0; i < 16; i++) disc(g, 10 + rnd() * 490, 10 + rnd() * 490, 4, i % 2 ? "#ffffff" : "#ffe08a");
  },
  "floor-cloud": (g) => {
    fill(g, "#bfdcee");
    for (const [x, y, s] of [[90, 80, 40], [290, 120, 48], [430, 300, 40], [180, 300, 50], [330, 430, 44], [80, 440, 36]]) puff(g, x, y, s, "#ffffff");
  },

  painting: (g, rnd) => {
    const s = g.createLinearGradient(0, 0, 0, W);
    s.addColorStop(0, "#22386e");
    s.addColorStop(1, "#5d86b5");
    g.fillStyle = s;
    g.fillRect(0, 0, W, W);
    g.lineWidth = 7;
    for (let i = 0; i < 46; i++) {
      const y = rnd() * 330;
      const x = rnd() * W;
      g.strokeStyle = ["#7fa9d6", "#b7cfe2", "#3f62a0", "#e4d48a"][i % 4];
      g.beginPath();
      g.arc(x, y, 20 + rnd() * 46, rnd() * 6, rnd() * 6 + 1.4);
      g.stroke();
    }
    for (const [x, y, r] of [[90, 80, 18], [210, 150, 13], [330, 70, 15], [430, 110, 30]]) {
      disc(g, x, y, r * 1.8, "rgba(255,230,140,.35)");
      disc(g, x, y, r, "#ffe07a");
    }
    g.fillStyle = "#27405c";
    g.beginPath();
    g.moveTo(0, 390);
    g.bezierCurveTo(140, 320, 280, 420, W, 340);
    g.lineTo(W, W);
    g.lineTo(0, W);
    g.fill();
    for (let i = 0; i < 9; i++) {
      const x = 150 + i * 38;
      g.fillStyle = "#1a2c43";
      g.fillRect(x, 420 - (i % 3) * 14, 28, 50);
      g.fillStyle = "#ffd166";
      g.fillRect(x + 9, 434 - (i % 3) * 14, 8, 10);
    }
  },
  worldmap: (g) => {
    fill(g, "#a9d0dc");
    g.strokeStyle = "rgba(255,255,255,.4)";
    for (let i = 1; i < 8; i++) (g.strokeRect(0, i * 64, W, 0), g.strokeRect(i * 64, 0, 0, W));
    // rough continents, x and y in 0..100
    const land: [string, number[]][] = [
      ["#e9b872", [5, 18, 14, 10, 27, 12, 30, 24, 24, 34, 20, 38, 23, 47, 17, 42, 11, 30]],
      ["#8fbf7f", [24, 48, 32, 52, 36, 60, 30, 74, 27, 90, 24, 78, 22, 60]],
      ["#d98ba4", [44, 16, 54, 10, 58, 20, 55, 34, 47, 38, 43, 30]],
      ["#e9a05f", [43, 42, 55, 41, 62, 54, 57, 66, 53, 80, 48, 64, 42, 54]],
      ["#b7a5d8", [58, 14, 74, 8, 93, 14, 90, 30, 84, 42, 77, 54, 72, 46, 65, 48, 58, 36]],
      ["#8fbf7f", [79, 68, 90, 66, 95, 77, 87, 84, 78, 79]],
      ["#f4f1e6", [31, 5, 40, 4, 39, 14, 34, 16]],
    ];
    for (const [c, p] of land) {
      g.fillStyle = c;
      g.beginPath();
      for (let i = 0; i < p.length; i += 2) {
        const at = (n: number) => (p[n % p.length] / 100) * W;
        const mx = (at(i) + at(i + 2)) / 2;
        const my = (at(i + 1) + at(i + 3)) / 2;
        if (!i) g.moveTo(mx, my);
        g.quadraticCurveTo(at(i + 2), at(i + 3), (at(i + 2) + at(i + 4)) / 2, (at(i + 3) + at(i + 5)) / 2);
      }
      g.fill();
    }
  },
};

const painted = new Map<string, CanvasTexture>();
export function roomTexture(name: string): CanvasTexture {
  let t = painted.get(name);
  if (!t) {
    const cv = document.createElement("canvas");
    cv.width = cv.height = W;
    let seed = 11;
    PAINTS[name](cv.getContext("2d")!, () => (seed = (seed * 16807) % 2147483647) / 2147483647);
    t = new CanvasTexture(cv);
    t.colorSpace = SRGBColorSpace;
    t.wrapS = t.wrapT = RepeatWrapping;
    t.anisotropy = 4;
    painted.set(name, t);
  }
  return t;
}
export const hasTexture = (name: string) => name in PAINTS;
