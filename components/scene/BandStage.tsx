"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { BoxGeometry, CanvasTexture, CapsuleGeometry, Color, CylinderGeometry, ExtrudeGeometry, MeshStandardMaterial, Object3D, Shape, SphereGeometry, TorusGeometry, type BufferGeometry, type InstancedMesh } from "three";
import { floating } from "@/lib/band";
import { BAND_POS, KEY_COLORS, type InstrumentId } from "@/lib/bandNotes";
import { useStore } from "@/lib/store";
import { Kit } from "./kit";
import { LampLight } from "./lights";
import { PlaceLabel, SpotRing, furnitureMat } from "./Plaza";
import { BAND_ENTRY } from "./villagePlan";

const CREAM = "#f4ead6";
const CORAL = "#cf6a4c";
const WOOD = "#b98a5c";
const DARK = "#2a333b";

/** Half ring standing up, open to the front. */
function arch(r: number, thick: number, depth: number): BufferGeometry {
  const s = new Shape();
  s.absarc(0, 0, r, 0, Math.PI, false);
  s.absarc(0, 0, r - thick, Math.PI, 0, true);
  return new ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 28 });
}

/** A shell of arches getting smaller toward the back, on a wooden floor. Local front is +z, toward the plaza. */
function build() {
  const k = new Kit().frame(BAND_POS);
  const lit = new Kit().frame(BAND_POS);
  // the floor stays below the height of SpotRing, so you stand on it without a step
  k.box(7.9, 0.02, 4.9, "#8d867a", 0, 0.01, -0.35);
  for (let i = 0; i < 12; i++) k.box(7.6, 0.02, 0.36, i % 2 ? WOOD : "#ad7f52", 0, 0.022, -2.5 + i * 0.385);
  for (let i = 0; i < 5; i++) {
    const r = 3.9 - i * 0.3;
    k.add(arch(r, 0.34, 0.5), i % 2 ? CREAM : CORAL, 0, 0, -2.2 - i * 0.42);
  }
  k.add(arch(2.75, 2.74, 0.12), "#e6d6b8", 0, 0, -4.05);
  // a big note on the back wall
  k.add(new SphereGeometry(0.34, 16, 10).scale(1.25, 0.9, 0.2).rotateZ(0.35), CORAL, -0.35, 1.15, -3.9);
  k.box(0.11, 1.35, 0.08, CORAL, 0.03, 1.85, -3.9);
  k.add(new CapsuleGeometry(0.09, 0.5, 4, 8).rotateZ(0.75), CORAL, 0.24, 2.3, -3.9);
  // speakers
  for (const e of [-1, 1]) {
    k.box(0.75, 1.35, 0.6, DARK, e * 3.55, 0.7, -1.35);
    k.add(new CylinderGeometry(0.24, 0.24, 0.05, 18).rotateX(Math.PI / 2), "#59656e", e * 3.55, 0.46, -1.04);
    k.add(new CylinderGeometry(0.14, 0.14, 0.05, 16).rotateX(Math.PI / 2), "#59656e", e * 3.55, 0.98, -1.04);
  }
  // bulbs along the front arch
  for (let i = 0; i <= 12; i++) {
    const a = (Math.PI * (i + 0.5)) / 13;
    lit.add(new SphereGeometry(0.085, 8, 6), "#fff1cf", Math.cos(a) * 3.74, Math.sin(a) * 3.74, -1.66);
  }
  return [k.bake(), lit.bake()];
}

const glow = new MeshStandardMaterial({ vertexColors: true, roughness: 0.4, emissive: "#ffc67a" });

export function BandStage({ lampsOn = false }: { lampsOn?: boolean }) {
  const near = useStore((s) => s.nearby === "band");
  const playing = useStore((s) => s.panel === "band");
  const [solid, lit] = useMemo(build, []);
  glow.emissiveIntensity = lampsOn ? 1 : 0.25;
  const [x, z] = BAND_POS;
  return (
    <>
      <mesh geometry={solid} material={furnitureMat} castShadow receiveShadow raycast={() => null} />
      <mesh geometry={lit} material={glow} raycast={() => null} />
      {lampsOn && <LampLight position={[x, 3.2, z + 1.6]} color="#ffd9a0" intensity={16} distance={12} />}
      {!playing && (
        <PlaceLabel position={[x, 4.7, z - 2]} scale={20}>
          <span>🎵</span> 합주 무대
        </PlaceLabel>
      )}
      {!playing && <SpotRing at={BAND_ENTRY} near={near} />}
      <FloatingNotes />
    </>
  );
}

const POOL = 48;
const LIFE = 1900;
const o = new Object3D();
const tint = new Color();

function noteTexture() {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 64;
  const g = cv.getContext("2d")!;
  g.fillStyle = "#fff";
  g.beginPath();
  g.ellipse(24, 48, 13, 9.5, -0.35, 0, Math.PI * 2);
  g.fill();
  g.fillRect(32, 9, 5, 39);
  g.beginPath();
  g.moveTo(35, 8);
  g.quadraticCurveTo(40, 21, 54, 26);
  g.quadraticCurveTo(48, 34, 50, 40);
  g.quadraticCurveTo(58, 24, 37, 20);
  g.fill();
  return new CanvasTexture(cv);
}

/** Every note played on the stage drifts up from its player, in the colour of its key. One draw call. */
function FloatingNotes() {
  const mesh = useRef<InstancedMesh>(null);
  const map = useMemo(noteTexture, []);
  useLayoutEffect(() => {
    // creates the colour buffer before the first draw
    for (let i = 0; i < POOL; i++) mesh.current?.setColorAt(i, tint.set("#fff"));
  }, []);
  useFrame(({ camera }) => {
    const m = mesh.current;
    if (!m) return;
    const now = performance.now();
    while (floating.length && now - floating[0].at > LIFE) floating.shift();
    m.visible = floating.length > 0;
    if (!m.visible) return;
    let n = 0;
    for (const f of floating) {
      const age = (now - f.at) / LIFE;
      if (age < 0 || age > 1 || n >= POOL) continue;
      const side = ((f.at * 7.13) % 2) - 1;
      o.position.set(f.x + side * (0.5 + age * 0.5) + Math.sin(age * 7 + side * 3) * 0.12, 2.3 + age * 2.1, f.z + 0.35);
      o.quaternion.copy(camera.quaternion);
      o.scale.setScalar(0.62 * Math.min(1, age * 9) * Math.min(1, (1 - age) * 3));
      o.updateMatrix();
      m.setMatrixAt(n, o.matrix);
      m.setColorAt(n++, tint.set(f.color));
    }
    m.count = n;
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  });
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, POOL]} frustumCulled={false} raycast={() => null}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial map={map} transparent alphaTest={0.3} toneMapped={false} />
    </instancedMesh>
  );
}

// ── instruments in the players' hands ────────────────────────────────────
/** Seen from the avatar, which looks along +z. Its hands are about 1.1 high and 0.55 in front. */
const MODELS: Record<InstrumentId, (k: Kit) => void> = {
  xylophone: (k) => {
    for (const e of [-1, 1]) {
      k.box(0.06, 0.8, 0.4, WOOD, e * 0.62, 0.42, 0.85);
      k.box(1.35, 0.06, 0.06, WOOD, 0, 0.84, 0.85 + e * 0.16);
    }
    KEY_COLORS.forEach((c, i) => k.box(0.145, 0.05, 0.62 - i * 0.035, c, (3.5 - i) * 0.17, 0.9, 0.85));
  },
  piano: (k) => {
    for (const e of [-1, 1]) k.box(0.07, 0.85, 0.07, DARK, e * 0.55, 0.42, 0.85);
    k.box(1.6, 0.14, 0.46, DARK, 0, 0.9, 0.85);
    k.box(1.5, 0.03, 0.27, "#fbfaf5", 0, 0.985, 0.77);
    for (let i = 0; i < 14; i++) if (i % 7 !== 2 && i % 7 !== 6) k.box(0.05, 0.03, 0.16, "#1b2126", (6.5 - i) * 0.107 - 0.05, 1.01, 0.83);
  },
  drum: (k) => {
    const shell = (r: number, h: number, x: number, y: number, z: number, c: string) => {
      k.pole(r, r, h, c, x, y, z, 20);
      k.pole(r * 1.03, r * 1.03, 0.04, "#d9dcde", x, y + h - 0.02, z, 20);
      k.pole(r * 0.94, r * 0.94, 0.02, "#fbfaf5", x, y + h + 0.015, z, 20);
    };
    k.add(new CylinderGeometry(0.42, 0.42, 0.46, 24).rotateX(Math.PI / 2), "#c8493a", 0, 0.44, 0.98);
    k.add(new CylinderGeometry(0.37, 0.37, 0.02, 24).rotateX(Math.PI / 2), "#fbfaf5", 0, 0.44, 1.22);
    shell(0.25, 0.2, 0.5, 0.72, 0.72, "#c8493a");
    shell(0.29, 0.28, -0.56, 0.62, 0.72, "#c8493a");
    for (const [x, y] of [[0.78, 1.32], [-0.82, 1.42]]) {
      k.pole(0.018, 0.03, y, "#8b949b", x, 0, 1.02, 6);
      k.add(new CylinderGeometry(0.05, 0.33, 0.05, 20).rotateX(0.18), "#dcb04a", x, y, 1.02);
    }
  },
  guitar: (k) => {
    const lean = (g: BufferGeometry, c: string, along: number, z: number) => k.add(g.translate(along, 0, 0).rotateZ(-0.35), c, 0.1, 1.02, z);
    const disc = (r: number, d: number) => new CylinderGeometry(r, r, d, 22).rotateX(Math.PI / 2);
    lean(disc(0.33, 0.17), "#c07a3c", 0.24, 0.52);
    lean(disc(0.25, 0.17), "#c07a3c", -0.06, 0.52);
    lean(disc(0.1, 0.02), DARK, 0.06, 0.62);
    lean(new BoxGeometry(0.86, 0.08, 0.05), "#5e3f2a", -0.6, 0.59);
    lean(new BoxGeometry(0.2, 0.14, 0.05), "#5e3f2a", -1.1, 0.59);
  },
  flute: (k) => {
    k.add(new CylinderGeometry(0.035, 0.035, 1.25, 10).rotateZ(Math.PI / 2), "#cfd6da", -0.42, 1.8, 0.46);
    for (let i = 0; i < 6; i++) k.pole(0.026, 0.026, 0.02, "#8b949b", -0.4 - i * 0.1, 1.83, 0.46, 8);
  },
  trumpet: (k) => {
    const brass = "#dcb04a";
    k.add(new CylinderGeometry(0.028, 0.028, 0.95, 10).rotateX(Math.PI / 2), brass, 0, 1.8, 0.86);
    k.add(new CylinderGeometry(0.21, 0.035, 0.32, 18).rotateX(Math.PI / 2), brass, 0, 1.8, 1.46);
    k.add(new TorusGeometry(0.1, 0.024, 8, 18).scale(1, 1, 2.4).rotateY(Math.PI / 2), brass, 0, 1.7, 0.86);
    for (const z of [0.78, 0.87, 0.96]) k.pole(0.03, 0.03, 0.24, brass, 0, 1.68, z, 8);
  },
  gayageum: (k) => {
    for (const e of [-1, 1]) k.box(0.08, 0.72, 0.4, "#6b4630", e * 0.75, 0.36, 0.85);
    k.box(1.9, 0.1, 0.44, "#a8713f", 0, 0.78, 0.85);
    k.box(0.08, 0.05, 0.44, "#5e3f2a", 0.85, 0.85, 0.85);
    k.box(0.08, 0.05, 0.44, "#5e3f2a", -0.85, 0.85, 0.85);
    for (let i = 0; i < 8; i++) {
      const z = 0.68 + i * 0.048;
      k.box(1.7, 0.008, 0.008, "#f4ead6", 0, 0.9, z);
      k.cone(0.024, 0.07, "#f4ead6", 0.5 - i * 0.13, 0.83, z, 5);
    }
  },
};
const baked = new Map<InstrumentId, BufferGeometry>();

/** The instrument someone on the stage is playing. Goes inside the avatar's group. */
export function Held({ kind }: { kind: InstrumentId }) {
  let geo = baked.get(kind);
  if (!geo) {
    const k = new Kit().frame([0, 0]);
    MODELS[kind](k);
    baked.set(kind, (geo = k.bake()));
  }
  return <mesh geometry={geo} material={furnitureMat} castShadow raycast={() => null} dispose={null} />;
}
