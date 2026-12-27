"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  BufferGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  ExtrudeGeometry,
  Float32BufferAttribute,
  MeshStandardMaterial,
  Shape,
  SphereGeometry,
  type Group,
} from "three";
import type { DinoId } from "@/lib/dinosaurs";
import { bake, type Part } from "./bake";

/**
 * Anatomically sculpted, articulated 3D dinosaurs.
 * Bodies, necks, tails and limbs are continuous spline-lofted organic skins with
 * countershading, dermal scale mottling, lateral striping and articulated joints.
 */
export const dinoSkinMat = new MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.74,
  metalness: 0.04,
  side: DoubleSide,
});

export const dinoEyeMat = new MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.18,
  metalness: 0.15,
});

const IVORY = "#efe8d5";
const KERATIN = "#2b2520";
const GUM = "#7a3b3b";
const AMBER_EYE = "#eab308";
const PUPIL = "#111317";

type Station = [z: number, y: number, rx: number, ryTop: number, ryBot: number];

type Palette = {
  dorsal: string;
  flank: string;
  belly: string;
  stripe?: string;
  stripeFreq?: number;
  stripeAmt?: number;
  ridge?: number;
};

function hash3(x: number, y: number, z: number) {
  const n = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453;
  return n - Math.floor(n);
}

function skinNoise(x: number, y: number, z: number) {
  const coarse = Math.sin(x * 3.1 + z * 2.4) * Math.cos(y * 3.3 - z * 1.9);
  const med = Math.sin(x * 8.7 - y * 7.1 + z * 6.3);
  const fine = hash3(Math.round(x * 22), Math.round(y * 22), Math.round(z * 22)) - 0.5;
  return coarse * 0.5 + med * 0.3 + fine * 0.35;
}

function catmull(p0: number, p1: number, p2: number, p3: number, t: number) {
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    0.5 *
    (2 * p1 +
      (-p0 + p2) * t +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
      (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
  );
}

function sampleStations(stations: Station[], rings: number): Station[] {
  const n = stations.length;
  const out: Station[] = [];
  for (let i = 0; i < rings; i++) {
    const u = (i / (rings - 1)) * (n - 1);
    const seg = Math.min(n - 2, Math.floor(u));
    const t = u - seg;
    const s0 = stations[Math.max(0, seg - 1)];
    const s1 = stations[seg];
    const s2 = stations[seg + 1];
    const s3 = stations[Math.min(n - 1, seg + 2)];
    out.push([
      catmull(s0[0], s1[0], s2[0], s3[0], t),
      catmull(s0[1], s1[1], s2[1], s3[1], t),
      Math.max(0.012, catmull(s0[2], s1[2], s2[2], s3[2], t)),
      Math.max(0.012, catmull(s0[3], s1[3], s2[3], s3[3], t)),
      Math.max(0.012, catmull(s0[4], s1[4], s2[4], s3[4], t)),
    ]);
  }
  return out;
}

/** Smooth continuous organic lofted tube with countershading, scale mottling and dorsal striping. */
function loftOrganic(stations: Station[], pal: Palette, rings = 30, radial = 18): BufferGeometry {
  const sampled = sampleStations(stations, rings);
  const dorsal = new Color(pal.dorsal);
  const flank = new Color(pal.flank);
  const belly = new Color(pal.belly);
  const stripe = new Color(pal.stripe ?? pal.dorsal);
  const freq = pal.stripeFreq ?? 5.5;
  const stripeAmt = pal.stripeAmt ?? 0.28;
  const ridge = pal.ridge ?? 0.06;
  const tmp = new Color();

  const ringPts: [number, number, number][][] = [];
  const ringCols: [number, number, number][][] = [];

  for (let i = 0; i < rings; i++) {
    const [z, cy, rx, ryTop, ryBot] = sampled[i];
    const pts: [number, number, number][] = [];
    const cols: [number, number, number][] = [];
    for (let j = 0; j < radial; j++) {
      const a = (j / radial) * Math.PI * 2;
      // a = 0 is dorsal top, a = PI is ventral belly
      const cosA = Math.cos(a);
      const sinA = Math.sin(a);
      const spineBump = cosA > 0.72 ? Math.pow((cosA - 0.72) / 0.28, 2) * ridge * ryTop : 0;
      const bellyFlat = cosA < -0.5 ? 1 - Math.pow((-cosA - 0.5) / 0.5, 2) * 0.14 : 1;
      const ry = (cosA >= 0 ? ryTop : ryBot) * bellyFlat;
      // subtle rib/muscle undulation
      const muscle = 1 + 0.03 * Math.sin(z * 7.5 + Math.abs(sinA) * 2.2);
      const px = sinA * rx * muscle;
      const py = cy + cosA * ry + spineBump;
      const pz = z;
      pts.push([px, py, pz]);

      // Realistic countershading + scale noise + transverse dorsal bands
      const upness = cosA * 0.5 + 0.5; // 1 top .. 0 belly
      if (upness > 0.52) tmp.copy(flank).lerp(dorsal, (upness - 0.52) / 0.48);
      else if (upness > 0.22) tmp.copy(belly).lerp(flank, (upness - 0.22) / 0.3);
      else tmp.copy(belly);

      const band = Math.max(0, Math.sin(z * freq + cosA * 1.4));
      if (upness > 0.38 && stripeAmt > 0) {
        tmp.lerp(stripe, Math.pow(band, 2.2) * stripeAmt * ((upness - 0.38) / 0.62));
      }
      const mottle = skinNoise(px, py, pz) * 0.085;
      cols.push([
        Math.max(0, Math.min(1, tmp.r + mottle)),
        Math.max(0, Math.min(1, tmp.g + mottle * 0.95)),
        Math.max(0, Math.min(1, tmp.b + mottle * 0.85)),
      ]);
    }
    ringPts.push(pts);
    ringCols.push(cols);
  }

  const pos: number[] = [];
  const col: number[] = [];
  const push = (p: [number, number, number], c: [number, number, number]) => {
    pos.push(p[0], p[1], p[2]);
    col.push(c[0], c[1], c[2]);
  };

  for (let i = 0; i < rings - 1; i++) {
    for (let j = 0; j < radial; j++) {
      const nj = (j + 1) % radial;
      const p00 = ringPts[i][j];
      const p01 = ringPts[i][nj];
      const p10 = ringPts[i + 1][j];
      const p11 = ringPts[i + 1][nj];
      const c00 = ringCols[i][j];
      const c01 = ringCols[i][nj];
      const c10 = ringCols[i + 1][j];
      const c11 = ringCols[i + 1][nj];
      push(p00, c00);
      push(p10, c10);
      push(p11, c11);
      push(p00, c00);
      push(p11, c11);
      push(p01, c01);
    }
  }
  // End caps
  for (const end of [0, rings - 1]) {
    const [z, cy] = sampled[end];
    const center: [number, number, number] = [0, cy, z];
    const cc = ringCols[end][0];
    for (let j = 0; j < radial; j++) {
      const nj = (j + 1) % radial;
      if (end === 0) {
        push(center, cc);
        push(ringPts[end][nj], ringCols[end][nj]);
        push(ringPts[end][j], ringCols[end][j]);
      } else {
        push(center, cc);
        push(ringPts[end][j], ringCols[end][j]);
        push(ringPts[end][nj], ringCols[end][nj]);
      }
    }
  }

  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

function mergeGeos(geos: BufferGeometry[]): BufferGeometry {
  const pos: number[] = [];
  const col: number[] = [];
  for (const g of geos) {
    const nonIdx = g.index ? g.toNonIndexed() : g;
    const p = nonIdx.getAttribute("position");
    const c = nonIdx.getAttribute("color");
    for (let i = 0; i < p.count; i++) {
      pos.push(p.getX(i), p.getY(i), p.getZ(i));
      if (c) col.push(c.getX(i), c.getY(i), c.getZ(i));
      else col.push(0.5, 0.5, 0.5);
    }
  }
  const out = new BufferGeometry();
  out.setAttribute("position", new Float32BufferAttribute(pos, 3));
  out.setAttribute("color", new Float32BufferAttribute(col, 3));
  out.computeVertexNormals();
  return out;
}

function tinted(geo: BufferGeometry, hex: string): BufferGeometry {
  const g = geo.index ? geo.toNonIndexed() : geo;
  const p = g.getAttribute("position");
  const c = new Color(hex);
  const arr = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const n = (hash3(i, p.getY(i) * 10, p.getZ(i) * 10) - 0.5) * 0.05;
    arr[i * 3] = Math.max(0, Math.min(1, c.r + n));
    arr[i * 3 + 1] = Math.max(0, Math.min(1, c.g + n));
    arr[i * 3 + 2] = Math.max(0, Math.min(1, c.b + n));
  }
  g.setAttribute("color", new Float32BufferAttribute(arr, 3));
  g.computeVertexNormals();
  return g;
}

/** Curved horn or claw built along an arc in local YZ, rotated and placed at [x, y, z]. */
function curvedHorn(len: number, rBase: number, curve: number, color: string, pitch = 0, yaw = 0, roll = 0, at: [number, number, number] = [0, 0, 0]): BufferGeometry {
  const stations: Station[] = Array.from({ length: 8 }, (_, i) => {
    const u = i / 7;
    const r = Math.max(0.008, rBase * (1 - Math.pow(u, 1.25) * 0.94));
    return [u * len, Math.pow(u, 1.8) * curve, r, r, r];
  });
  const g = loftOrganic(stations, { dorsal: color, flank: color, belly: color, stripeAmt: 0, ridge: 0 }, 12, 10);
  if (roll) g.rotateZ(roll);
  if (pitch) g.rotateX(pitch);
  if (yaw) g.rotateY(yaw);
  g.translate(at[0], at[1], at[2]);
  return g;
}

function addEyes(x: number, y: number, z: number, r = 0.065): BufferGeometry {
  const parts: Part[] = [];
  for (const e of [-1, 1]) {
    parts.push({ geo: new SphereGeometry(r, 12, 10), color: AMBER_EYE, at: [e * x, y, z] });
    parts.push({ geo: new SphereGeometry(r * 0.58, 10, 8).scale(0.55, 1.15, 0.85), color: PUPIL, at: [e * (x + r * 0.36), y, z + r * 0.16] });
  }
  return bake(parts);
}

/** Realistic bipedal digitigrade theropod leg (hip at [0,0,0]) with muscular thigh, angled crus and 3 clawed toes. */
function buildTheropodLeg(scale: number, pal: Palette, sickle = false): BufferGeometry {
  const geos: BufferGeometry[] = [];
  // Muscular femur + tibia + tarsometatarsus
  geos.push(
    loftOrganic(
      [
        [-0.08 * scale, 0.12 * scale, 0.24 * scale, 0.26 * scale, 0.22 * scale],
        [0.06 * scale, -0.34 * scale, 0.21 * scale, 0.22 * scale, 0.2 * scale],
        [-0.14 * scale, -0.78 * scale, 0.13 * scale, 0.14 * scale, 0.13 * scale],
        [0.04 * scale, -1.16 * scale, 0.085 * scale, 0.09 * scale, 0.085 * scale],
        [0.12 * scale, -1.28 * scale, 0.12 * scale, 0.07 * scale, 0.05 * scale],
      ],
      { ...pal, stripeAmt: 0.16, ridge: 0.02 },
      18,
      14,
    ),
  );
  // Three spread weight-bearing toes + curved keratin claws
  for (const [ang, toeLen] of [[-0.36, 0.34], [0, 0.44], [0.36, 0.34]] as const) {
    if (sickle && ang < -0.2) continue;
    const tx = Math.sin(ang) * 0.07 * scale;
    geos.push(curvedHorn(toeLen * scale, 0.055 * scale, -0.03 * scale, pal.flank, 0.08, ang, 0, [tx, -1.28 * scale, 0.12 * scale]));
    geos.push(
      curvedHorn(
        0.16 * scale,
        0.038 * scale,
        -0.06 * scale,
        KERATIN,
        0.22,
        ang,
        0,
        [tx + Math.sin(ang) * toeLen * 0.88 * scale, -1.29 * scale, (0.12 + Math.cos(ang) * toeLen * 0.88) * scale],
      ),
    );
  }
  // Velociraptor's raised digit-II sickle claw
  if (sickle) {
    geos.push(curvedHorn(0.34 * scale, 0.048 * scale, 0.24 * scale, KERATIN, -0.95, -0.18, 0, [-0.09 * scale, -1.18 * scale, 0.16 * scale]));
  }
  return mergeGeos(geos);
}

/** Realistic columnar quadrupedal dinosaur limb (hip/shoulder at [0,0,0]) with broad cushioned toes. */
function buildQuadLeg(len: number, thick: number, pal: Palette): BufferGeometry {
  const geos: BufferGeometry[] = [
    loftOrganic(
      [
        [0, 0.08 * len, thick * 1.15, thick * 1.15, thick],
        [0.03 * len, -0.42 * len, thick * 0.86, thick * 0.86, thick * 0.82],
        [-0.02 * len, -0.82 * len, thick * 0.68, thick * 0.68, thick * 0.68],
        [0.03 * len, -0.98 * len, thick * 0.88, thick * 0.55, thick * 0.45],
      ],
      { ...pal, stripeAmt: 0.1, ridge: 0 },
      14,
      14,
    ),
  ];
  for (const a of [-0.45, -0.15, 0.15, 0.45]) {
    geos.push(
      tinted(
        new ConeGeometry(thick * 0.22, thick * 0.42, 8)
          .rotateX(Math.PI * 0.42)
          .rotateY(a)
          .translate(Math.sin(a) * thick * 0.72, -0.97 * len, 0.03 * len + Math.cos(a) * thick * 0.76),
        IVORY,
      ),
    );
  }
  return mergeGeos(geos);
}

type BuiltDino = {
  torso: BufferGeometry;
  tail: BufferGeometry;
  tailPivot: [number, number, number];
  headUpper: BufferGeometry;
  eyes: BufferGeometry;
  jaw?: BufferGeometry;
  jawPivot?: [number, number, number];
  headPivot: [number, number, number];
  biped?: { leg: BufferGeometry; hipX: number; hipY: number; hipZ: number };
  quad?: {
    frontLeg: BufferGeometry;
    hindLeg: BufferGeometry;
    frontHip: [number, number, number];
    hindHip: [number, number, number];
  };
  wings?: { inner: BufferGeometry; outer: BufferGeometry; shoulderX: number; elbowX: number; y: number; z: number };
  scale: number;
};

function buildDino(kind: DinoId): BuiltDino {
  switch (kind) {
    case "trex": {
      const pal: Palette = {
        dorsal: "#3d3a2f",
        flank: "#6d5c43",
        belly: "#cbbba0",
        stripe: "#25231c",
        stripeFreq: 4.8,
        stripeAmt: 0.34,
        ridge: 0.08,
      };
      const torsoGeos: BufferGeometry[] = [
        // Pelvis -> deep ribcage -> muscular S-curved neck
        loftOrganic(
          [
            [-1.15, 1.85, 0.46, 0.54, 0.48],
            [-0.45, 1.96, 0.68, 0.74, 0.68],
            [0.35, 1.95, 0.72, 0.78, 0.76],
            [1.05, 1.98, 0.56, 0.64, 0.58],
            [1.58, 2.24, 0.42, 0.48, 0.42],
            [1.96, 2.46, 0.36, 0.42, 0.34],
          ],
          pal,
          28,
          20,
        ),
      ];
      // Short muscular two-fingered forelimbs
      for (const e of [-1, 1]) {
        torsoGeos.push(curvedHorn(0.52, 0.1, -0.14, pal.flank, 0.68, e * 0.14, 0, [e * 0.48, 1.62, 1.24]));
        for (const f of [-0.03, 0.03]) {
          torsoGeos.push(curvedHorn(0.14, 0.025, -0.05, KERATIN, 0.3, 0, 0, [e * 0.52 + f, 1.28, 1.62]));
        }
      }
      const tail = loftOrganic(
        [
          [0, 0, 0.48, 0.52, 0.46],
          [-0.85, 0.02, 0.38, 0.42, 0.36],
          [-1.85, 0.04, 0.26, 0.29, 0.24],
          [-2.95, 0.07, 0.15, 0.17, 0.14],
          [-3.95, 0.1, 0.05, 0.06, 0.05],
        ],
        pal,
        24,
        16,
      );
      // Deep rectangular tyrannosaurid cranium + brow ridges + maxillary teeth
      const skullGeos: BufferGeometry[] = [
        loftOrganic(
          [
            [-0.25, 0.06, 0.42, 0.4, 0.22],
            [0.18, 0.1, 0.38, 0.38, 0.2],
            [0.65, 0.07, 0.29, 0.33, 0.17],
            [1.08, 0.03, 0.23, 0.27, 0.14],
            [1.26, -0.02, 0.16, 0.18, 0.1],
          ],
          { ...pal, stripeAmt: 0.18, ridge: 0.04 },
          18,
          16,
        ),
        tinted(new SphereGeometry(0.13, 10, 8).scale(1.1, 0.7, 1.5).translate(-0.22, 0.36, 0.34), pal.dorsal),
        tinted(new SphereGeometry(0.13, 10, 8).scale(1.1, 0.7, 1.5).translate(0.22, 0.36, 0.34), pal.dorsal),
      ];
      for (let i = 0; i < 7; i++) {
        const z = 0.28 + i * 0.13;
        const x = 0.23 - i * 0.012;
        const h = i === 2 || i === 3 ? 0.15 : 0.11;
        for (const e of [-1, 1]) {
          skullGeos.push(tinted(new ConeGeometry(0.024, h, 7).rotateX(Math.PI).translate(e * x, -0.13, z), IVORY));
        }
      }
      const jawGeos: BufferGeometry[] = [
        loftOrganic(
          [
            [-0.12, 0, 0.34, 0.12, 0.18],
            [0.45, -0.03, 0.25, 0.09, 0.15],
            [1.02, -0.04, 0.18, 0.07, 0.12],
            [1.18, -0.03, 0.12, 0.05, 0.08],
          ],
          { dorsal: GUM, flank: pal.flank, belly: pal.belly, stripeAmt: 0 },
          14,
          14,
        ),
      ];
      for (let i = 0; i < 6; i++) {
        const z = 0.26 + i * 0.13;
        const x = 0.19 - i * 0.01;
        for (const e of [-1, 1]) {
          jawGeos.push(tinted(new ConeGeometry(0.02, 0.095, 7).translate(e * x, 0.08, z), IVORY));
        }
      }
      return {
        torso: mergeGeos(torsoGeos),
        tail,
        tailPivot: [0, 1.86, -1.1],
        headUpper: mergeGeos(skullGeos),
        eyes: addEyes(0.32, 0.22, 0.36, 0.068),
        jaw: mergeGeos(jawGeos),
        jawPivot: [0, -0.08, -0.02],
        headPivot: [0, 2.48, 1.95],
        biped: { leg: buildTheropodLeg(1.42, pal), hipX: 0.48, hipY: 1.82, hipZ: -0.35 },
        scale: 1.25,
      };
    }

    case "spino": {
      const pal: Palette = {
        dorsal: "#354b45",
        flank: "#6d7f69",
        belly: "#d6ceb8",
        stripe: "#8c4a27",
        stripeFreq: 5.5,
        stripeAmt: 0.36,
        ridge: 0.05,
      };
      // Dorsal neural-spine sail extruded with M-notched realistic profile
      const sailShape = new Shape();
      sailShape.moveTo(-1.25, 1.85);
      sailShape.lineTo(-0.9, 3.05);
      sailShape.lineTo(-0.35, 3.45);
      sailShape.lineTo(0.05, 3.18);
      sailShape.lineTo(0.48, 3.52);
      sailShape.lineTo(0.95, 2.95);
      sailShape.lineTo(1.25, 1.92);
      sailShape.closePath();
      const sailGeo = new ExtrudeGeometry(sailShape, { depth: 0.1, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2 });
      sailGeo.translate(0, 0, -0.05);
      sailGeo.rotateY(-Math.PI / 2);
      const coloredSail = tinted(sailGeo, "#9a4b2a");

      const torsoGeos: BufferGeometry[] = [
        loftOrganic(
          [
            [-1.3, 1.72, 0.44, 0.52, 0.46],
            [-0.4, 1.82, 0.62, 0.68, 0.64],
            [0.5, 1.84, 0.64, 0.7, 0.66],
            [1.25, 1.9, 0.48, 0.54, 0.48],
            [1.88, 2.18, 0.34, 0.38, 0.34],
            [2.32, 2.34, 0.27, 0.31, 0.27],
          ],
          pal,
          28,
          18,
        ),
        coloredSail,
      ];
      for (const e of [-1, 1]) {
        torsoGeos.push(curvedHorn(0.76, 0.13, -0.18, pal.flank, 0.65, e * 0.16, 0, [e * 0.48, 1.55, 1.32]));
        torsoGeos.push(curvedHorn(0.24, 0.04, -0.09, KERATIN, 0.35, 0, 0, [e * 0.54, 1.08, 1.86]));
      }
      // Tall finned aquatic paddle tail
      const tail = loftOrganic(
        [
          [0, 0, 0.42, 0.55, 0.44],
          [-0.95, 0, 0.26, 0.72, 0.42],
          [-2.05, 0.02, 0.16, 0.78, 0.38],
          [-3.15, 0.03, 0.1, 0.62, 0.28],
          [-4.05, 0.02, 0.04, 0.22, 0.1],
        ],
        pal,
        24,
        16,
      );
      // Narrow crocodile-like snout + median cranial crest + conical fish teeth
      const skullGeos: BufferGeometry[] = [
        loftOrganic(
          [
            [-0.2, 0.05, 0.3, 0.28, 0.16],
            [0.25, 0.07, 0.23, 0.25, 0.14],
            [0.85, 0.03, 0.14, 0.17, 0.11],
            [1.42, 0.01, 0.11, 0.14, 0.09],
            [1.66, -0.02, 0.13, 0.15, 0.1],
          ],
          pal,
          18,
          14,
        ),
        tinted(new ConeGeometry(0.08, 0.28, 6).rotateX(-0.4).scale(0.45, 1, 1.8).translate(0, 0.28, 0.42), "#9a4b2a"),
      ];
      for (let i = 0; i < 8; i++) {
        const z = 0.35 + i * 0.15;
        for (const e of [-1, 1]) {
          skullGeos.push(tinted(new ConeGeometry(0.018, 0.1, 6).rotateX(Math.PI).translate(e * 0.11, -0.09, z), IVORY));
        }
      }
      const jaw = loftOrganic(
        [
          [-0.1, 0, 0.23, 0.08, 0.12],
          [0.7, -0.03, 0.12, 0.06, 0.1],
          [1.56, -0.04, 0.09, 0.05, 0.08],
        ],
        { dorsal: GUM, flank: pal.flank, belly: pal.belly, stripeAmt: 0 },
        14,
        12,
      );
      return {
        torso: mergeGeos(torsoGeos),
        tail,
        tailPivot: [0, 1.72, -1.25],
        headUpper: mergeGeos(skullGeos),
        eyes: addEyes(0.22, 0.17, 0.25, 0.058),
        jaw,
        jawPivot: [0, -0.05, 0],
        headPivot: [0, 2.34, 2.3],
        biped: { leg: buildTheropodLeg(1.26, pal), hipX: 0.44, hipY: 1.62, hipZ: -0.45 },
        scale: 1.2,
      };
    }

    case "raptor": {
      const pal: Palette = {
        dorsal: "#6e472b",
        flank: "#a9784d",
        belly: "#e7d8be",
        stripe: "#2f1e14",
        stripeFreq: 9,
        stripeAmt: 0.42,
        ridge: 0.05,
      };
      const torsoGeos: BufferGeometry[] = [
        loftOrganic(
          [
            [-0.55, 0.96, 0.22, 0.25, 0.22],
            [0, 1.02, 0.3, 0.33, 0.3],
            [0.48, 1.06, 0.24, 0.27, 0.24],
            [0.82, 1.32, 0.15, 0.18, 0.15],
            [1.02, 1.54, 0.13, 0.15, 0.13],
          ],
          pal,
          22,
          16,
        ),
      ];
      // Pennaceous feathered wings along forearms
      for (const e of [-1, 1]) {
        torsoGeos.push(curvedHorn(0.46, 0.06, -0.08, pal.flank, 0.55, e * 0.25, 0, [e * 0.25, 0.98, 0.48]));
        for (let f = 0; f < 6; f++) {
          const feather = new ConeGeometry(0.045, 0.38 - f * 0.03, 5)
            .scale(0.28, 1, 1)
            .rotateX(-Math.PI * 0.62)
            .rotateZ(e * (0.28 + f * 0.05))
            .translate(e * (0.31 + f * 0.015), 0.78 - f * 0.025, 0.58 - f * 0.055);
          torsoGeos.push(tinted(feather, f % 2 === 0 ? "#dfd3bc" : "#5b3720"));
        }
      }
      // Stiffened balance tail + terminal feather fan
      const tailGeos: BufferGeometry[] = [
        loftOrganic(
          [
            [0, 0, 0.2, 0.21, 0.19],
            [-0.7, 0.02, 0.12, 0.13, 0.12],
            [-1.5, 0.04, 0.07, 0.08, 0.07],
            [-2.25, 0.05, 0.03, 0.04, 0.03],
          ],
          pal,
          18,
          12,
        ),
        tinted(new CylinderGeometry(0.22, 0.05, 0.72, 10).scale(1, 1, 0.12).rotateX(Math.PI / 2).translate(0, 0.05, -2.05), "#5b3720"),
      ];
      const skull = loftOrganic(
        [
          [-0.12, 0.02, 0.16, 0.16, 0.1],
          [0.18, 0.03, 0.12, 0.13, 0.08],
          [0.54, 0, 0.065, 0.08, 0.055],
          [0.68, -0.02, 0.045, 0.055, 0.04],
        ],
        pal,
        14,
        14,
      );
      const jaw = loftOrganic(
        [
          [-0.06, 0, 0.12, 0.05, 0.06],
          [0.58, -0.03, 0.04, 0.03, 0.04],
        ],
        { dorsal: GUM, flank: pal.flank, belly: pal.belly, stripeAmt: 0 },
        10,
        10,
      );
      return {
        torso: mergeGeos(torsoGeos),
        tail: mergeGeos(tailGeos),
        tailPivot: [0, 0.96, -0.52],
        headUpper: skull,
        eyes: addEyes(0.13, 0.08, 0.14, 0.042),
        jaw,
        jawPivot: [0, -0.04, 0],
        headPivot: [0, 1.54, 1.02],
        biped: { leg: buildTheropodLeg(0.75, pal, true), hipX: 0.23, hipY: 0.96, hipZ: -0.14 },
        scale: 1.12,
      };
    }

    case "triceratops": {
      const pal: Palette = {
        dorsal: "#5d4938",
        flank: "#8a6d52",
        belly: "#d4c3a8",
        stripe: "#3f3023",
        stripeFreq: 4.5,
        stripeAmt: 0.24,
        ridge: 0.07,
      };
      const torso = loftOrganic(
        [
          [-1.35, 1.38, 0.56, 0.62, 0.52],
          [-0.45, 1.52, 0.88, 0.92, 0.82],
          [0.45, 1.48, 0.86, 0.88, 0.8],
          [1.15, 1.38, 0.62, 0.66, 0.58],
          [1.52, 1.34, 0.48, 0.52, 0.46],
        ],
        pal,
        24,
        20,
      );
      const tail = loftOrganic(
        [
          [0, 0, 0.5, 0.52, 0.46],
          [-0.75, -0.06, 0.34, 0.36, 0.32],
          [-1.55, -0.12, 0.18, 0.2, 0.17],
          [-2.2, -0.14, 0.05, 0.06, 0.05],
        ],
        pal,
        18,
        14,
      );
      // Scalloped bony parietal frill + 3 horns + parrot-like rostral beak
      const frillShape = new Shape();
      frillShape.absarc(0, 0.42, 0.98, -0.15, Math.PI + 0.15, false);
      frillShape.lineTo(-0.48, -0.18);
      frillShape.lineTo(0.48, -0.18);
      frillShape.closePath();
      const frillGeo = new ExtrudeGeometry(frillShape, { depth: 0.09, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2 });
      frillGeo.rotateX(-0.48);
      frillGeo.translate(0, 0.12, -0.12);

      const skullGeos: BufferGeometry[] = [
        tinted(frillGeo, "#7c5a3f"),
        loftOrganic(
          [
            [-0.1, 0.05, 0.46, 0.44, 0.34],
            [0.42, -0.02, 0.34, 0.36, 0.28],
            [0.88, -0.1, 0.21, 0.26, 0.2],
            [1.14, -0.2, 0.12, 0.18, 0.15],
          ],
          pal,
          16,
          16,
        ),
        // Two long forward-curving brow horns + nasal horn + hooked beak
        curvedHorn(1.12, 0.095, 0.22, IVORY, -0.32, -0.16, 0, [-0.28, 0.34, 0.22]),
        curvedHorn(1.12, 0.095, 0.22, IVORY, -0.32, 0.16, 0, [0.28, 0.34, 0.22]),
        curvedHorn(0.34, 0.075, 0.08, IVORY, -1.05, 0, 0, [0, 0.1, 0.88]),
        curvedHorn(0.28, 0.12, -0.1, KERATIN, 0.45, 0, 0, [0, -0.18, 1.06]),
      ];
      // Epoccipital osteoderms edging the frill rim
      for (let i = 0; i <= 10; i++) {
        const a = -0.05 + (i / 10) * (Math.PI + 0.1);
        const rx = Math.cos(a) * 1.02;
        const ry = 0.42 + Math.sin(a) * 1.02;
        skullGeos.push(
          tinted(
            new ConeGeometry(0.075, 0.16, 6)
              .rotateZ(a - Math.PI / 2)
              .rotateX(-0.48)
              .translate(rx, 0.12 + ry * Math.cos(0.48), -0.12 - ry * Math.sin(0.48)),
            IVORY,
          ),
        );
      }
      return {
        torso,
        tail,
        tailPivot: [0, 1.38, -1.32],
        headUpper: mergeGeos(skullGeos),
        eyes: addEyes(0.34, 0.14, 0.32, 0.06),
        headPivot: [0, 1.34, 1.52],
        quad: {
          frontLeg: buildQuadLeg(1.22, 0.24, pal),
          hindLeg: buildQuadLeg(1.34, 0.28, pal),
          frontHip: [0.54, 1.2, 0.88],
          hindHip: [0.56, 1.32, -0.85],
        },
        scale: 1.18,
      };
    }

    case "brachio": {
      const pal: Palette = {
        dorsal: "#56615a",
        flank: "#7f897e",
        belly: "#cfcbb8",
        stripe: "#3f4842",
        stripeFreq: 3.4,
        stripeAmt: 0.22,
        ridge: 0.06,
      };
      // High-shouldered macronarian torso + towering sweeping S-neck baked onto torso, articulated skull at top!
      const torso = loftOrganic(
        [
          [-1.45, 1.78, 0.62, 0.68, 0.58],
          [-0.55, 2.02, 0.92, 0.98, 0.88],
          [0.45, 2.32, 0.98, 1.08, 0.96],
          [1.18, 2.66, 0.62, 0.68, 0.62],
          [1.62, 3.45, 0.42, 0.46, 0.42],
          [1.98, 4.45, 0.33, 0.36, 0.33],
          [2.24, 5.45, 0.26, 0.29, 0.26],
          [2.44, 6.22, 0.22, 0.24, 0.22],
        ],
        pal,
        36,
        20,
      );
      const tail = loftOrganic(
        [
          [0, 0, 0.54, 0.56, 0.5],
          [-0.95, -0.22, 0.38, 0.4, 0.36],
          [-2.05, -0.44, 0.22, 0.24, 0.21],
          [-3.15, -0.58, 0.1, 0.11, 0.1],
          [-3.95, -0.64, 0.04, 0.04, 0.04],
        ],
        pal,
        22,
        14,
      );
      // Macronarian skull with characteristic arched nasal dome crest
      const skullGeos: BufferGeometry[] = [
        loftOrganic(
          [
            [-0.12, 0, 0.22, 0.22, 0.16],
            [0.22, 0.02, 0.2, 0.22, 0.15],
            [0.56, -0.05, 0.17, 0.15, 0.12],
            [0.74, -0.08, 0.13, 0.11, 0.09],
          ],
          pal,
          14,
          14,
        ),
        tinted(new SphereGeometry(0.16, 12, 10).scale(0.68, 1.05, 1.25).translate(0, 0.22, 0.18), pal.dorsal),
      ];
      return {
        torso,
        tail,
        tailPivot: [0, 1.78, -1.42],
        headUpper: mergeGeos(skullGeos),
        eyes: addEyes(0.18, 0.08, 0.22, 0.045),
        headPivot: [0, 6.22, 2.44],
        quad: {
          // Forelimbs noticeably longer than hindlimbs, as in real Brachiosaurus
          frontLeg: buildQuadLeg(2.26, 0.3, pal),
          hindLeg: buildQuadLeg(1.78, 0.31, pal),
          frontHip: [0.64, 2.24, 0.85],
          hindHip: [0.58, 1.76, -0.98],
        },
        scale: 1.26,
      };
    }

    case "stego": {
      const pal: Palette = {
        dorsal: "#4b5d3b",
        flank: "#788856",
        belly: "#d2cca8",
        stripe: "#354229",
        stripeFreq: 5,
        stripeAmt: 0.26,
        ridge: 0.06,
      };
      const torsoGeos: BufferGeometry[] = [
        loftOrganic(
          [
            [-1.3, 1.48, 0.56, 0.68, 0.54],
            [-0.35, 1.76, 0.86, 1.02, 0.82],
            [0.55, 1.54, 0.76, 0.86, 0.72],
            [1.22, 1.18, 0.42, 0.46, 0.4],
            [1.76, 1.02, 0.22, 0.24, 0.2],
          ],
          pal,
          26,
          18,
        ),
      ];
      // Two alternating rows of pentagonal vascularized dorsal plates
      const plateShape = new Shape();
      plateShape.moveTo(-0.24, 0);
      plateShape.lineTo(0.24, 0);
      plateShape.lineTo(0.32, 0.36);
      plateShape.lineTo(0, 0.76);
      plateShape.lineTo(-0.3, 0.4);
      plateShape.closePath();
      const basePlate = new ExtrudeGeometry(plateShape, { depth: 0.05, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.018, bevelSegments: 1 });
      basePlate.translate(0, 0, -0.025);
      basePlate.rotateY(-Math.PI / 2);

      const plateSpots: [z: number, y: number, s: number][] = [
        [1.52, 1.18, 0.42],
        [1.22, 1.44, 0.62],
        [0.88, 1.92, 0.86],
        [0.5, 2.26, 1.05],
        [0.1, 2.52, 1.22],
        [-0.3, 2.66, 1.26],
        [-0.7, 2.54, 1.12],
        [-1.08, 2.2, 0.88],
      ];
      plateSpots.forEach(([z, y, s], idx) => {
        const side = idx % 2 === 0 ? 1 : -1;
        const p = basePlate
          .clone()
          .scale(1, s, s * 0.92)
          .rotateZ(side * -0.14)
          .translate(side * 0.13, y, z);
        torsoGeos.push(tinted(p, idx % 2 === 0 ? "#a94e32" : "#bc623c"));
      });

      // Tail with smaller distal plates + 4 sharp ivory thagomizer spikes
      const tailGeos: BufferGeometry[] = [
        loftOrganic(
          [
            [0, 0, 0.46, 0.5, 0.44],
            [-0.85, -0.12, 0.32, 0.34, 0.3],
            [-1.75, -0.2, 0.18, 0.2, 0.18],
            [-2.55, -0.22, 0.07, 0.08, 0.07],
          ],
          pal,
          18,
          14,
        ),
      ];
      for (const [z, s, side] of [[-0.45, 0.66, 1], [-0.95, 0.5, -1], [-1.42, 0.36, 1]] as const) {
        tailGeos.push(tinted(basePlate.clone().scale(1, s, s).rotateZ(side * -0.14).translate(side * 0.09, 0.24 + z * 0.08, z), "#a94e32"));
      }
      for (const z of [-2.08, -2.38]) {
        for (const e of [-1, 1]) {
          tailGeos.push(curvedHorn(0.56, 0.055, 0.05, IVORY, 0.15, e * 1.12, e * -0.35, [e * 0.08, -0.18, z]));
        }
      }

      const skull = loftOrganic(
        [
          [-0.1, 0, 0.18, 0.17, 0.14],
          [0.24, -0.02, 0.13, 0.13, 0.11],
          [0.54, -0.06, 0.075, 0.085, 0.07],
        ],
        pal,
        12,
        12,
      );
      return {
        torso: mergeGeos(torsoGeos),
        tail: mergeGeos(tailGeos),
        tailPivot: [0, 1.48, -1.28],
        headUpper: skull,
        eyes: addEyes(0.13, 0.05, 0.18, 0.038),
        headPivot: [0, 1.02, 1.76],
        quad: {
          frontLeg: buildQuadLeg(1.02, 0.22, pal),
          hindLeg: buildQuadLeg(1.52, 0.28, pal),
          frontHip: [0.48, 1.0, 0.86],
          hindHip: [0.54, 1.5, -0.78],
        },
        scale: 1.18,
      };
    }

    case "ankylo": {
      const pal: Palette = {
        dorsal: "#4f463a",
        flank: "#7c6f5c",
        belly: "#c9bfa9",
        stripe: "#342e26",
        stripeFreq: 6,
        stripeAmt: 0.22,
        ridge: 0.03,
      };
      const torsoGeos: BufferGeometry[] = [
        // Wide low tank-like armored body
        loftOrganic(
          [
            [-1.25, 0.96, 0.72, 0.44, 0.36],
            [-0.35, 1.04, 1.08, 0.56, 0.42],
            [0.45, 1.02, 1.04, 0.54, 0.4],
            [1.12, 0.96, 0.66, 0.42, 0.34],
            [1.45, 0.94, 0.42, 0.32, 0.26],
          ],
          pal,
          22,
          20,
        ),
      ];
      // Transverse rows of keeled osteoderm armor scutes & lateral spikes
      for (let row = 0; row < 6; row++) {
        const z = -0.95 + row * 0.42;
        const w = 1 - Math.pow((row - 2.5) / 3.4, 2) * 0.42;
        for (const k of [-0.68, -0.34, 0, 0.34, 0.68]) {
          torsoGeos.push(
            tinted(
              new ConeGeometry(0.13, 0.16, 5)
                .scale(1, 1, 1.35)
                .translate(k * 1.02 * w, 1.46 - k * k * 0.28, z),
              "#6a5d4b",
            ),
          );
        }
        for (const e of [-1, 1]) {
          torsoGeos.push(curvedHorn(0.32, 0.075, 0.02, IVORY, 0, e * 1.38, 0, [e * 0.98 * w, 1.05, z]));
        }
      }
      // Stiffened armored tail ending in a massive bilobed bony tail club
      const tailGeos: BufferGeometry[] = [
        loftOrganic(
          [
            [0, 0, 0.42, 0.3, 0.26],
            [-0.85, -0.06, 0.24, 0.2, 0.18],
            [-1.75, -0.1, 0.13, 0.12, 0.11],
            [-2.35, -0.11, 0.11, 0.1, 0.1],
          ],
          pal,
          16,
          12,
        ),
        tinted(new SphereGeometry(0.28, 14, 10).scale(1.15, 0.68, 1.35).translate(-0.14, -0.1, -2.42), "#5d5141"),
        tinted(new SphereGeometry(0.28, 14, 10).scale(1.15, 0.68, 1.35).translate(0.14, -0.1, -2.42), "#5d5141"),
      ];
      const skullGeos: BufferGeometry[] = [
        loftOrganic(
          [
            [-0.1, 0, 0.34, 0.24, 0.2],
            [0.26, -0.03, 0.28, 0.21, 0.17],
            [0.54, -0.09, 0.17, 0.15, 0.13],
          ],
          pal,
          12,
          14,
        ),
      ];
      for (const e of [-1, 1]) {
        skullGeos.push(curvedHorn(0.24, 0.075, 0.03, IVORY, -0.35, e * 2.35, 0, [e * 0.28, 0.16, -0.02]));
        skullGeos.push(curvedHorn(0.22, 0.07, 0.02, IVORY, 0.25, e * 2.15, 0, [e * 0.31, -0.06, 0.04]));
      }
      return {
        torso: mergeGeos(torsoGeos),
        tail: mergeGeos(tailGeos),
        tailPivot: [0, 0.96, -1.22],
        headUpper: mergeGeos(skullGeos),
        eyes: addEyes(0.26, 0.04, 0.22, 0.045),
        headPivot: [0, 0.94, 1.45],
        quad: {
          frontLeg: buildQuadLeg(0.84, 0.22, pal),
          hindLeg: buildQuadLeg(0.92, 0.24, pal),
          frontHip: [0.64, 0.82, 0.78],
          hindHip: [0.68, 0.9, -0.78],
        },
        scale: 1.18,
      };
    }

    case "pteranodon": {
      const pal: Palette = {
        dorsal: "#634635",
        flank: "#996b4d",
        belly: "#e5d5bc",
        stripe: "#3b291f",
        stripeFreq: 5,
        stripeAmt: 0.2,
        ridge: 0.03,
      };
      const torsoGeos: BufferGeometry[] = [
        loftOrganic(
          [
            [-0.55, 0, 0.14, 0.14, 0.12],
            [0, 0.04, 0.28, 0.26, 0.24],
            [0.52, 0.06, 0.22, 0.21, 0.19],
            [0.92, 0.16, 0.13, 0.14, 0.13],
          ],
          pal,
          16,
          14,
        ),
      ];
      // Trailing hind feet stretched backward in flight
      for (const e of [-1, 1]) {
        torsoGeos.push(curvedHorn(0.55, 0.048, -0.04, pal.flank, 1.48, e * 0.12, 0, [e * 0.14, -0.06, -0.45]));
      }
      const tail = loftOrganic(
        [
          [0, 0, 0.1, 0.09, 0.08],
          [-0.38, -0.02, 0.03, 0.03, 0.03],
        ],
        pal,
        8,
        8,
      );
      // Long toothless spear beak + sweeping backward cranial crest
      const skullGeos: BufferGeometry[] = [
        loftOrganic(
          [
            [-0.12, 0.04, 0.15, 0.16, 0.12],
            [0.24, 0.02, 0.11, 0.13, 0.09],
            [0.85, -0.02, 0.05, 0.07, 0.05],
            [1.36, -0.04, 0.018, 0.025, 0.02],
          ],
          { dorsal: "#c58b43", flank: "#d9a55b", belly: "#e5d5bc", stripeAmt: 0 },
          14,
          12,
        ),
        curvedHorn(0.95, 0.09, 0.08, "#8c4a2d", -0.35, Math.PI, 0, [0, 0.15, -0.04]),
      ];

      // Inner wing membrane (+x side; mirrored in JSX for -x)
      const innerShape = new Shape();
      innerShape.moveTo(0, 0.22);
      innerShape.lineTo(1.45, 0.14);
      innerShape.lineTo(1.45, -0.36);
      innerShape.quadraticCurveTo(0.7, -0.42, 0, -0.52);
      innerShape.closePath();
      const innerMem = new ExtrudeGeometry(innerShape, { depth: 0.026, bevelEnabled: false }).rotateX(Math.PI / 2);
      const innerBone = curvedHorn(1.46, 0.055, 0, pal.dorsal, 0, Math.PI / 2, 0, [0, 0.02, 0.18]);

      const outerShape = new Shape();
      outerShape.moveTo(0, 0.14);
      outerShape.lineTo(1.95, -0.18);
      outerShape.quadraticCurveTo(1.05, -0.38, 0, -0.36);
      outerShape.closePath();
      const outerMem = new ExtrudeGeometry(outerShape, { depth: 0.02, bevelEnabled: false }).rotateX(Math.PI / 2);
      const outerBone = curvedHorn(1.92, 0.042, 0, pal.dorsal, 0, Math.PI / 2 - 0.16, 0, [0, 0.02, 0.12]);

      return {
        torso: mergeGeos(torsoGeos),
        tail,
        tailPivot: [0, 0, -0.54],
        headUpper: mergeGeos(skullGeos),
        eyes: addEyes(0.11, 0.08, 0.12, 0.036),
        headPivot: [0, 0.18, 0.92],
        wings: {
          inner: mergeGeos([tinted(innerMem, "#8b5d43"), innerBone]),
          outer: mergeGeos([tinted(outerMem, "#7a4e37"), outerBone]),
          shoulderX: 0.22,
          elbowX: 1.44,
          y: 0.08,
          z: 0.2,
        },
        scale: 1.15,
      };
    }

    case "parasauro": {
      const pal: Palette = {
        dorsal: "#3f6156",
        flank: "#7f9a6c",
        belly: "#e3d9b4",
        stripe: "#24413f",
        stripeFreq: 6.5,
        stripeAmt: 0.42,
        ridge: 0.09,
      };
      // High hips, deep belly, and an S-curved neck carried forward
      const torso = loftOrganic(
        [
          [-1.2, 1.72, 0.46, 0.54, 0.5],
          [-0.4, 1.86, 0.7, 0.78, 0.78],
          [0.45, 1.72, 0.64, 0.7, 0.7],
          [1.02, 1.62, 0.4, 0.46, 0.44],
          [1.42, 1.94, 0.26, 0.31, 0.28],
          [1.7, 2.34, 0.21, 0.25, 0.21],
        ],
        pal,
        28,
        18,
      );
      const tail = loftOrganic(
        [
          [0, 0, 0.44, 0.52, 0.46],
          [-0.95, -0.04, 0.26, 0.42, 0.34],
          [-2.05, -0.06, 0.14, 0.32, 0.24],
          [-3.2, -0.04, 0.05, 0.1, 0.08],
        ],
        pal,
        22,
        14,
      );
      const skull = mergeGeos([
        // Long face widening into a duck bill
        loftOrganic(
          [
            [-0.22, 0.02, 0.21, 0.22, 0.17],
            [0.2, 0, 0.18, 0.2, 0.13],
            [0.62, -0.09, 0.12, 0.12, 0.08],
            [0.88, -0.14, 0.19, 0.07, 0.05],
            [1.02, -0.17, 0.15, 0.045, 0.04],
          ],
          pal,
          18,
          14,
        ),
        // Hollow tube crest sweeping up and back
        loftOrganic(
          [
            [0.34, 0.16, 0.06, 0.07, 0.07],
            [-0.05, 0.3, 0.085, 0.13, 0.12],
            [-0.6, 0.56, 0.08, 0.13, 0.12],
            [-1.15, 0.72, 0.07, 0.11, 0.1],
            [-1.38, 0.74, 0.045, 0.06, 0.06],
          ],
          { dorsal: "#c2512f", flank: "#e08a45", belly: "#e8b36a", stripe: "#7c2d18", stripeFreq: 9, stripeAmt: 0.4, ridge: 0 },
          20,
          12,
        ),
      ]);
      const jaw = loftOrganic(
        [
          [-0.1, 0, 0.16, 0.05, 0.08],
          [0.55, -0.05, 0.1, 0.04, 0.06],
          [0.9, -0.09, 0.15, 0.03, 0.04],
        ],
        { dorsal: GUM, flank: pal.flank, belly: pal.belly, stripeAmt: 0 },
        12,
        10,
      );
      return {
        torso,
        tail,
        tailPivot: [0, 1.72, -1.15],
        headUpper: skull,
        eyes: addEyes(0.17, 0.1, 0.12, 0.05),
        jaw,
        jawPivot: [0, -0.13, 0.02],
        headPivot: [0, 2.42, 1.72],
        quad: {
          frontLeg: buildQuadLeg(1.42, 0.14, pal),
          hindLeg: buildQuadLeg(1.72, 0.27, pal),
          frontHip: [0.42, 1.4, 0.82],
          hindHip: [0.46, 1.7, -0.66],
        },
        scale: 1.14,
      };
    }

    case "pachy": {
      const pal: Palette = {
        dorsal: "#5b4a5e",
        flank: "#a08a78",
        belly: "#e4d6bf",
        stripe: "#3a2c40",
        stripeFreq: 8,
        stripeAmt: 0.4,
        ridge: 0.05,
      };
      const torsoGeos: BufferGeometry[] = [
        loftOrganic(
          [
            [-0.75, 1.1, 0.28, 0.33, 0.29],
            [-0.15, 1.18, 0.44, 0.46, 0.46],
            [0.42, 1.2, 0.35, 0.39, 0.37],
            [0.76, 1.38, 0.22, 0.25, 0.22],
            [0.98, 1.6, 0.18, 0.2, 0.18],
          ],
          pal,
          24,
          16,
        ),
      ];
      for (const e of [-1, 1]) torsoGeos.push(curvedHorn(0.42, 0.06, -0.1, pal.flank, 0.75, e * 0.12, 0, [e * 0.28, 1.05, 0.55]));
      const tail = loftOrganic(
        [
          [0, 0, 0.3, 0.32, 0.28],
          [-0.8, -0.02, 0.2, 0.21, 0.19],
          [-1.65, 0, 0.11, 0.12, 0.1],
          [-2.35, 0.03, 0.035, 0.04, 0.035],
        ],
        pal,
        18,
        12,
      );
      const skullGeos: BufferGeometry[] = [
        loftOrganic(
          [
            [-0.18, 0.02, 0.21, 0.18, 0.15],
            [0.16, 0, 0.19, 0.17, 0.14],
            [0.44, -0.07, 0.12, 0.11, 0.09],
            [0.6, -0.11, 0.07, 0.07, 0.06],
          ],
          pal,
          14,
          14,
        ),
        // The thick bony dome
        tinted(new SphereGeometry(0.23, 18, 14).scale(0.95, 1.1, 1.18).translate(0, 0.2, 0.05), "#c8873f"),
      ];
      // Knobs around the back of the dome, small bumps on the snout
      for (let i = 0; i <= 8; i++) {
        const a = Math.PI + (i / 8) * Math.PI;
        skullGeos.push(tinted(new ConeGeometry(0.04, 0.12, 6).rotateX(-1.1).rotateY(Math.PI / 2 - a + Math.PI).translate(Math.cos(a) * 0.22, 0.1, Math.sin(a) * 0.22), IVORY));
      }
      for (const z of [0.34, 0.44, 0.53]) skullGeos.push(tinted(new ConeGeometry(0.03, 0.07, 6).translate(0, 0.27 - z * 0.42, z), IVORY));
      return {
        torso: mergeGeos(torsoGeos),
        tail,
        tailPivot: [0, 1.1, -0.7],
        headUpper: mergeGeos(skullGeos),
        eyes: addEyes(0.18, 0.05, 0.22, 0.045),
        headPivot: [0, 1.66, 0.98],
        biped: { leg: buildTheropodLeg(0.88, pal), hipX: 0.3, hipY: 1.12, hipZ: -0.16 },
        scale: 1.2,
      };
    }

    case "gallimimus": {
      const pal: Palette = {
        dorsal: "#8a5a34",
        flank: "#c79a63",
        belly: "#f1e4c8",
        stripe: "#4d3120",
        stripeFreq: 7.5,
        stripeAmt: 0.34,
        ridge: 0.04,
      };
      const torsoGeos: BufferGeometry[] = [
        loftOrganic(
          [
            [-0.62, 1.48, 0.23, 0.27, 0.24],
            [0, 1.56, 0.34, 0.36, 0.37],
            [0.48, 1.6, 0.25, 0.28, 0.28],
            [0.74, 1.86, 0.14, 0.17, 0.14],
            [0.92, 2.28, 0.1, 0.11, 0.1],
            [1.08, 2.72, 0.09, 0.1, 0.09],
          ],
          pal,
          28,
          16,
        ),
      ];
      // Slim arms with a fringe of feathers
      for (const e of [-1, 1]) {
        torsoGeos.push(curvedHorn(0.62, 0.055, -0.1, pal.flank, 0.8, e * 0.12, 0, [e * 0.22, 1.46, 0.46]));
        for (let f = 0; f < 6; f++) {
          torsoGeos.push(
            tinted(
              new ConeGeometry(0.05, 0.42 - f * 0.03, 5)
                .scale(0.3, 1, 1)
                .rotateX(-Math.PI * 0.68)
                .translate(e * (0.25 + f * 0.012), 1.3 - f * 0.05, 0.42 + f * 0.05),
              f % 2 ? "#6b4226" : "#efe0c2",
            ),
          );
        }
      }
      const tail = loftOrganic(
        [
          [0, 0, 0.21, 0.24, 0.21],
          [-0.8, 0.04, 0.12, 0.14, 0.12],
          [-1.7, 0.08, 0.07, 0.08, 0.07],
          [-2.6, 0.1, 0.025, 0.03, 0.025],
        ],
        pal,
        20,
        12,
      );
      const skull = mergeGeos([
        loftOrganic(
          [
            [-0.14, 0.02, 0.1, 0.11, 0.08],
            [0.1, 0.02, 0.1, 0.11, 0.07],
            [0.34, -0.03, 0.055, 0.055, 0.04],
          ],
          pal,
          12,
          12,
        ),
        loftOrganic(
          [
            [0.28, -0.02, 0.06, 0.055, 0.045],
            [0.5, -0.05, 0.04, 0.035, 0.03],
            [0.64, -0.075, 0.016, 0.014, 0.014],
          ],
          { dorsal: "#5b4a3a", flank: "#8b7355", belly: "#a08a68", stripeAmt: 0, ridge: 0 },
          10,
          10,
        ),
      ]);
      return {
        torso: mergeGeos(torsoGeos),
        tail,
        tailPivot: [0, 1.48, -0.58],
        headUpper: skull,
        eyes: addEyes(0.085, 0.06, 0.1, 0.045),
        headPivot: [0, 2.78, 1.08],
        biped: { leg: buildTheropodLeg(1.13, { ...pal, dorsal: pal.flank }), hipX: 0.24, hipY: 1.45, hipZ: -0.12 },
        scale: 1.1,
      };
    }

    case "therizino": {
      const pal: Palette = {
        dorsal: "#4a3b2c",
        flank: "#8d7450",
        belly: "#d9c79c",
        stripe: "#2a2119",
        stripeFreq: 5,
        stripeAmt: 0.3,
        ridge: 0.04,
      };
      // Upright, pot-bellied body under a tall slender neck
      const torsoGeos: BufferGeometry[] = [
        loftOrganic(
          [
            [-0.85, 1.66, 0.42, 0.48, 0.46],
            [-0.25, 1.88, 0.72, 0.74, 0.88],
            [0.32, 2.2, 0.66, 0.68, 0.84],
            [0.72, 2.72, 0.38, 0.42, 0.44],
            [0.96, 3.3, 0.22, 0.25, 0.22],
            [1.16, 3.95, 0.16, 0.18, 0.16],
            [1.34, 4.45, 0.14, 0.16, 0.14],
          ],
          pal,
          34,
          20,
        ),
      ];
      // Shaggy plumage along the back and flanks
      for (let i = 0; i < 46; i++) {
        const u = hash3(i, 3, 1);
        const side = (hash3(i, 7, 2) - 0.5) * 2;
        const a = side * 1.25;
        const z = -0.85 + u * 1.45;
        const cy = 1.66 + (z + 0.85) * 0.42;
        const r = 0.5 + Math.sin(u * Math.PI) * 0.22;
        torsoGeos.push(
          tinted(
            new ConeGeometry(0.075, 0.42, 5)
              .scale(1, 1, 0.4)
              .rotateX(-2.1)
              .rotateZ(-a * 0.7)
              .translate(Math.sin(a) * r, cy + Math.cos(a) * r * 0.98, z),
            i % 3 ? pal.dorsal : "#6d5638",
          ),
        );
      }
      for (const e of [-1, 1]) {
        torsoGeos.push(curvedHorn(0.98, 0.15, -0.1, pal.flank, 0.62, e * 0.2, 0, [e * 0.5, 2.44, 0.62]));
        for (let f = 0; f < 7; f++) {
          torsoGeos.push(
            tinted(
              new ConeGeometry(0.075, 0.6 - f * 0.04, 5)
                .scale(0.32, 1, 1)
                .rotateX(-Math.PI * 0.78)
                .translate(e * (0.6 + f * 0.018), 2.12 - f * 0.07, 0.6 + f * 0.1),
              f % 2 ? pal.dorsal : "#b69a68",
            ),
          );
        }
        // Three enormous, gently curved claws on each hand
        for (const f of [-1, 0, 1]) {
          torsoGeos.push(curvedHorn(0.95 - Math.abs(f) * 0.1, 0.055, -0.2, "#3a332b", 0.5, e * 0.1 + f * 0.16, 0, [e * 0.68 + f * 0.08, 1.8, 1.36]));
        }
      }
      const tail = loftOrganic(
        [
          [0, 0, 0.38, 0.42, 0.4],
          [-0.65, -0.08, 0.24, 0.26, 0.24],
          [-1.3, -0.12, 0.12, 0.13, 0.12],
          [-1.85, -0.12, 0.04, 0.04, 0.04],
        ],
        pal,
        16,
        12,
      );
      const skull = loftOrganic(
        [
          [-0.16, 0.02, 0.15, 0.15, 0.11],
          [0.12, 0.02, 0.13, 0.13, 0.1],
          [0.42, -0.04, 0.075, 0.075, 0.06],
          [0.58, -0.07, 0.045, 0.04, 0.04],
        ],
        { ...pal, dorsal: "#6d5638", stripeAmt: 0.15 },
        14,
        12,
      );
      return {
        torso: mergeGeos(torsoGeos),
        tail,
        tailPivot: [0, 1.64, -0.8],
        headUpper: skull,
        eyes: addEyes(0.115, 0.05, 0.12, 0.036),
        headPivot: [0, 4.5, 1.34],
        biped: { leg: buildTheropodLeg(1.22, pal), hipX: 0.46, hipY: 1.57, hipZ: -0.3 },
        scale: 1.2,
      };
    }
  }
}

/** Steps a second, for those that do not amble at the usual pace. */
const PACE: Partial<Record<DinoId, number>> = { raptor: 7.2, gallimimus: 8.4, pachy: 6, brachio: 2.6, therizino: 3 };

const modelCache = new Map<DinoId, BuiltDino>();
export function getDinoModel(kind: DinoId): BuiltDino {
  let hit = modelCache.get(kind);
  if (!hit) {
    hit = buildDino(kind);
    modelCache.set(kind, hit);
  }
  return hit;
}

/**
 * Animated, articulated 3D dinosaur.
 * `moving` (0..1) drives realistic bipedal or quadrupedal leg stride and counter-balancing tail sway;
 * when paused, the dinosaur breathes, scans its surroundings, and periodically opens its jaws or wings.
 */
export function RealisticDino({
  kind,
  movingRef,
  seed = 1,
}: {
  kind: DinoId;
  movingRef?: { current: number };
  seed?: number;
}) {
  const m = useMemo(() => getDinoModel(kind), [kind]);
  const root = useRef<Group>(null);
  const tail = useRef<Group>(null);
  const head = useRef<Group>(null);
  const jaw = useRef<Group>(null);
  const legL = useRef<Group>(null);
  const legR = useRef<Group>(null);
  const fL = useRef<Group>(null);
  const fR = useRef<Group>(null);
  const hL = useRef<Group>(null);
  const hR = useRef<Group>(null);
  const wingL = useRef<Group>(null);
  const wingR = useRef<Group>(null);
  const tipL = useRef<Group>(null);
  const tipR = useRef<Group>(null);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime + seed * 3.7;
    const mv = movingRef ? movingRef.current : 0.6;
    const rate = PACE[kind] ?? 4.1;
    const phase = t * rate;

    // Subtle ribcage breathing + stride hip bob
    if (root.current && !m.wings) {
      const bob = mv * Math.abs(Math.sin(phase)) * (kind === "brachio" ? 0.05 : 0.075);
      const breath = Math.sin(t * 1.6) * 0.018;
      root.current.position.y = bob + breath;
      root.current.rotation.z = mv * Math.sin(phase) * 0.025;
    }

    // Counter-balancing muscular tail sway
    if (tail.current) {
      tail.current.rotation.y = Math.sin(mv > 0.1 ? phase : t * 1.2) * (0.11 + mv * 0.09);
      tail.current.rotation.x = Math.sin(t * 0.9) * 0.03;
    }

    // Natural head & neck scanning + periodic call / browse
    if (head.current) {
      const scan = Math.sin(t * 0.85) * (kind === "brachio" ? 0.22 : 0.16);
      const nod = Math.sin(t * 1.3 + 1) * (kind === "brachio" ? 0.12 : 0.08);
      head.current.rotation.y = scan * (1 - mv * 0.45);
      head.current.rotation.x = nod;
    }
    if (jaw.current) {
      const callWave = Math.max(0, Math.sin(t * 0.75) - 0.58) / 0.42;
      jaw.current.rotation.x = callWave * 0.42;
    }

    // Bipedal digitigrade stride
    if (m.biped && legL.current && legR.current) {
      const amp = 0.42 * mv;
      legL.current.rotation.x = Math.sin(phase) * amp;
      legR.current.rotation.x = Math.sin(phase + Math.PI) * amp;
    }

    // Quadrupedal 4-beat lateral walk gait
    if (m.quad && fL.current && fR.current && hL.current && hR.current) {
      const amp = (kind === "brachio" ? 0.24 : 0.32) * mv;
      hL.current.rotation.x = Math.sin(phase) * amp;
      fL.current.rotation.x = Math.sin(phase - Math.PI * 0.5) * amp;
      hR.current.rotation.x = Math.sin(phase + Math.PI) * amp;
      fR.current.rotation.x = Math.sin(phase + Math.PI * 0.5) * amp;
    }

    // Pteranodon two-segment articulated wingbeat + thermal glide cycle
    if (m.wings && wingL.current && wingR.current && tipL.current && tipR.current) {
      const glide = Math.sin(t * 0.45) > 0.25 ? 0.18 : 1;
      const flap = Math.sin(t * 3.4) * 0.46 * glide + (1 - glide) * 0.08;
      const lag = Math.sin(t * 3.4 - 0.65) * 0.36 * glide;
      wingL.current.rotation.z = flap;
      wingR.current.rotation.z = -flap;
      tipL.current.rotation.z = lag;
      tipR.current.rotation.z = -lag;
    }
  });

  return (
    <group ref={root} scale={m.scale}>
      <mesh geometry={m.torso} material={dinoSkinMat} castShadow receiveShadow raycast={() => null} />

      <group ref={tail} position={m.tailPivot}>
        <mesh geometry={m.tail} material={dinoSkinMat} castShadow raycast={() => null} />
      </group>

      <group ref={head} position={m.headPivot}>
        <mesh geometry={m.headUpper} material={dinoSkinMat} castShadow raycast={() => null} />
        <mesh geometry={m.eyes} material={dinoEyeMat} raycast={() => null} />
        {m.jaw && (
          <group ref={jaw} position={m.jawPivot ?? [0, 0, 0]}>
            <mesh geometry={m.jaw} material={dinoSkinMat} castShadow raycast={() => null} />
          </group>
        )}
      </group>

      {m.biped && (
        <>
          <group ref={legL} position={[-m.biped.hipX, m.biped.hipY, m.biped.hipZ]}>
            <mesh geometry={m.biped.leg} material={dinoSkinMat} castShadow raycast={() => null} />
          </group>
          <group ref={legR} position={[m.biped.hipX, m.biped.hipY, m.biped.hipZ]} scale={[-1, 1, 1]}>
            <mesh geometry={m.biped.leg} material={dinoSkinMat} castShadow raycast={() => null} />
          </group>
        </>
      )}

      {m.quad && (
        <>
          <group ref={fL} position={[-m.quad.frontHip[0], m.quad.frontHip[1], m.quad.frontHip[2]]}>
            <mesh geometry={m.quad.frontLeg} material={dinoSkinMat} castShadow raycast={() => null} />
          </group>
          <group ref={fR} position={[m.quad.frontHip[0], m.quad.frontHip[1], m.quad.frontHip[2]]}>
            <mesh geometry={m.quad.frontLeg} material={dinoSkinMat} castShadow raycast={() => null} />
          </group>
          <group ref={hL} position={[-m.quad.hindHip[0], m.quad.hindHip[1], m.quad.hindHip[2]]}>
            <mesh geometry={m.quad.hindLeg} material={dinoSkinMat} castShadow raycast={() => null} />
          </group>
          <group ref={hR} position={[m.quad.hindHip[0], m.quad.hindHip[1], m.quad.hindHip[2]]}>
            <mesh geometry={m.quad.hindLeg} material={dinoSkinMat} castShadow raycast={() => null} />
          </group>
        </>
      )}

      {m.wings && (
        <>
          <group ref={wingR} position={[m.wings.shoulderX, m.wings.y, m.wings.z]}>
            <mesh geometry={m.wings.inner} material={dinoSkinMat} castShadow raycast={() => null} />
            <group ref={tipR} position={[m.wings.elbowX, 0, 0]}>
              <mesh geometry={m.wings.outer} material={dinoSkinMat} castShadow raycast={() => null} />
            </group>
          </group>
          <group ref={wingL} position={[-m.wings.shoulderX, m.wings.y, m.wings.z]}>
            <group scale={[-1, 1, 1]}>
              <mesh geometry={m.wings.inner} material={dinoSkinMat} castShadow raycast={() => null} />
            </group>
            <group ref={tipL} position={[-m.wings.elbowX, 0, 0]}>
              <group scale={[-1, 1, 1]}>
                <mesh geometry={m.wings.outer} material={dinoSkinMat} castShadow raycast={() => null} />
              </group>
            </group>
          </group>
        </>
      )}
    </group>
  );
}
