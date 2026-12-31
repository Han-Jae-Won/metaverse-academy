"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { BoxGeometry, Color, CylinderGeometry, MeshStandardMaterial, SphereGeometry, type Group } from "three";
import { BOOKS } from "@/lib/bookStories";
import { useStore } from "@/lib/store";
import { Kit } from "./kit";
import { seeded } from "./layout";
import { boughMat } from "./foliage";
import { leafy, type Blob } from "./Trees";
import { LampLight } from "./lights";
import { PlaceLabel, SpotRing, furnitureMat } from "./Plaza";
import { BOOK_ENTRY, BOOK_POS } from "./villagePlan";

const BARK = "#7d5a40";
const OAK = "#b07f52";
const PAPER = "#fbf5e6";
const COVERS = BOOKS.map((b) => b.cover);

/** An old tree with a lit door-shaped nook, bookshelves on both sides and cushions round a rug. Local front is +z. */
const OLIVE = new Color("#6f8038");
function build(leaves: [number, number]) {
  const k = new Kit().frame(BOOK_POS);
  const lit = new Kit().frame(BOOK_POS);
  const rnd = seeded(610);
  // rug, kept below the height of SpotRing
  for (const [r, h, c] of [[3.1, 0.014, "#c9785a"], [2.75, 0.02, "#f3e4c3"], [2.4, 0.026, "#4f7f86"], [1.55, 0.032, "#f3e4c3"]] as const) k.add(new CylinderGeometry(r, r, h, 40), c, 0, h / 2, 4.8);
  // trunk with roots, and boughs reaching into the crown
  k.pole(1.05, 1.55, 4.4, BARK, 0, 0, 0, 12);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.3;
    k.add(new SphereGeometry(0.5, 8, 6).scale(1.5, 0.7, 0.8).rotateY(-a), BARK, Math.cos(a) * 1.5, 0.12, Math.sin(a) * 1.5);
  }
  for (const [x, z, tilt] of [[-1.5, 0.2, 0.75], [1.5, 0.1, -0.75], [0.1, -0.9, 0.1]] as const) k.add(new CylinderGeometry(0.28, 0.5, 3, 8).rotateZ(tilt), BARK, x, 4.7, z);
  const leaf = new Color();
  const puffs: [number, number, number, number][] = [[0, 7.7, 0, 2.5], [-2.5, 6.6, 0.3, 1.9], [2.5, 6.5, 0.2, 2], [-1.2, 6.7, -1.6, 1.9], [1.4, 6.8, -1.6, 1.9], [0.2, 6.3, 1.5, 1.7], [-1.3, 8.5, 0.5, 1.5], [1.5, 8.4, 0.4, 1.6], [-3.7, 6, -0.4, 1.2], [3.8, 6, -0.4, 1.2]];
  const boughs = puffs.map(([x, y, z, r]): Blob => {
    leaf.setHSL(leaves[0] + rnd() * 0.05 - 0.02, leaves[1] * (0.75 + rnd() * 0.2), 0.32 + rnd() * 0.08);
    if (leaves[0] < 0.6) leaf.lerp(OLIVE, 0.6);
    return [x + BOOK_POS[0], y, z + BOOK_POS[1], r, leaf.clone()];
  });
  // the nook in the trunk, glowing, with one open book
  k.box(1.36, 2, 0.3, OAK, 0, 1.35, 1.28).add(new CylinderGeometry(0.68, 0.68, 0.3, 20).rotateX(Math.PI / 2), OAK, 0, 2.35, 1.28);
  lit.box(1.06, 1.85, 0.3, "#ffdc9a", 0, 1.33, 1.33).add(new CylinderGeometry(0.53, 0.53, 0.3, 20).rotateX(Math.PI / 2), "#ffdc9a", 0, 2.27, 1.33);
  k.box(1.1, 0.08, 0.36, OAK, 0, 1.2, 1.52);
  for (const e of [-1, 1]) k.add(new BoxGeometry(0.42, 0.05, 0.5).rotateX(0.75).rotateY(e * 0.14), PAPER, e * 0.2, 1.45, 1.58);
  // bookshelves
  for (const e of [-1, 1]) {
    const x = e * 3.7;
    k.box(2.2, 0.12, 0.7, OAK, x, 0.1, 1.1).box(2.2, 2.2, 0.08, "#8d6340", x, 1.15, 0.8);
    for (const s of [-1, 1]) k.box(0.1, 2.3, 0.7, OAK, x + s * 1.08, 1.15, 1.1);
    for (const y of [0.85, 1.6]) k.box(2.1, 0.08, 0.64, OAK, x, y, 1.1);
    k.gable(2.5, 0.55, 1.1, "#4f7f86", x, 2.28, 1.1);
    for (let row = 0; row < 3; row++) {
      let at = -0.95;
      while (at < 0.85) {
        const w = 0.1 + rnd() * 0.09;
        const h = 0.42 + rnd() * 0.16;
        // a gap here and there, where a book has been taken out
        if (rnd() > 0.12) k.box(w, h, 0.42, COVERS[Math.floor(rnd() * COVERS.length)], x + at + w / 2, 0.16 + row * 0.75 - (row ? 0.02 : 0) + h / 2, 1.16);
        at += w + 0.02;
      }
    }
  }
  // cushions, and piles of books to lean on
  for (const [x, z, c] of [[-2.5, 3.5, "#d9943a"], [2.5, 3.5, "#8a5f96"], [-3, 5.6, "#5b9c6b"], [3, 5.6, "#c8503c"]] as const) k.add(new SphereGeometry(0.55, 14, 8).scale(1, 0.42, 1), c, x, 0.2, z);
  for (const [x, z, n] of [[-1.9, 2.5, 4], [1.9, 2.4, 3]] as const)
    for (let i = 0; i < n; i++) {
      const g = new BoxGeometry(0.62, 0.12, 0.46).rotateY(rnd() - 0.5);
      k.add(g, COVERS[(i * 2 + n) % COVERS.length], x, 0.07 + i * 0.125, z);
    }
  // lanterns hanging from the crown
  for (const [x, y, z] of [[-2.6, 3.9, 1.7], [2.6, 3.8, 1.7], [-1, 4.1, 2.3], [1.2, 4.2, 2.3]] as const) {
    k.pole(0.015, 0.015, 1.4, "#4a4038", x, y + 0.15, z, 4);
    lit.add(new SphereGeometry(0.18, 10, 8), "#fff1cf", x, y, z);
  }
  return [k.bake(), lit.bake(), leafy(boughs, 40, 0.95, 0.9)];
}

/** An open book flapping its pages like wings. */
function wing(e: 1 | -1) {
  return new Kit()
    .box(0.62, 0.05, 0.86, e < 0 ? "#c8503c" : "#3d5688", e * 0.31, 0, 0)
    .box(0.56, 0.07, 0.78, PAPER, e * 0.29, 0.05, 0)
    .bake();
}
const glow = new MeshStandardMaterial({ vertexColors: true, roughness: 0.4, emissive: "#ffb765" });

function FlyingBook({ r, y, speed, from }: { r: number; y: number; speed: number; from: number }) {
  const body = useRef<Group>(null);
  const left = useRef<Group>(null);
  const right = useRef<Group>(null);
  const [l, rt] = useMemo(() => [wing(-1), wing(1)], []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime * speed + from;
    body.current?.position.set(BOOK_POS[0] + Math.cos(t) * r, y + Math.sin(t * 2.3) * 0.35, BOOK_POS[1] + 1 + Math.sin(t) * r * 0.55);
    if (body.current) body.current.rotation.y = -t;
    const flap = 0.35 + Math.sin(clock.elapsedTime * 6 + from) * 0.4;
    if (left.current) left.current.rotation.z = -flap;
    if (right.current) right.current.rotation.z = flap;
  });
  return (
    <group ref={body} scale={0.8}>
      <group ref={left}>
        <mesh geometry={l} material={furnitureMat} raycast={() => null} />
      </group>
      <group ref={right}>
        <mesh geometry={rt} material={furnitureMat} raycast={() => null} />
      </group>
    </group>
  );
}

export function ReadingTree({ lampsOn = false, leaves }: { lampsOn?: boolean; leaves: [number, number] }) {
  const near = useStore((s) => s.nearby === "books");
  const [solid, lit, crown] = useMemo(() => build(leaves), [leaves]);
  glow.emissiveIntensity = lampsOn ? 0.95 : 0.3;
  const [x, z] = BOOK_POS;
  return (
    <>
      <mesh geometry={solid} material={furnitureMat} castShadow receiveShadow raycast={() => null} />
      <mesh geometry={crown} material={boughMat} castShadow receiveShadow raycast={() => null} />
      <mesh geometry={lit} material={glow} raycast={() => null} />
      <FlyingBook r={4.4} y={5} speed={0.5} from={0} />
      <FlyingBook r={3.6} y={4.3} speed={0.42} from={2.6} />
      {lampsOn && <LampLight position={[x, 3, z + 3.4]} color="#ffd9a0" intensity={14} distance={12} />}
      <PlaceLabel position={[x, 10.4, z]} scale={20}>
        <span>📖</span> 그림책 나무
      </PlaceLabel>
      <SpotRing at={BOOK_ENTRY} near={near} />
    </>
  );
}
