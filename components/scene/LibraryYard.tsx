"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { BoxGeometry, CylinderGeometry, SphereGeometry, type Group } from "three";
import { useStore } from "@/lib/store";
import { STORIES } from "@/lib/libraryStories";
import { Kit } from "./kit";
import { LOTS, SHARE_ENTRY, SHARE_SHELF, seeded } from "./layout";
import { PlaceLabel, SpotRing, furnitureMat } from "./Plaza";

const PAPER = "#fbf5e6";
const INK = "#8f8778";
const OAK = "#a9774a";
const OAK_DARK = "#7c5433";
const GOLD = "#e2b84f";
const COVERS = STORIES.map((s) => s.cover);

/** Where each roof ends, so what stands on it touches it (heights from Architecture.tsx). */
const BOOK: [number, number, number] = [LOTS.west.pos[0] + 2.4, 6.75, LOTS.west.pos[1]];
const PILE: [number, number, number] = [LOTS.east.pos[0], 5.95, LOTS.east.pos[1] + 0.3];
const OWL: [number, number, number] = [LOTS.north.pos[0], 8.6, LOTS.north.pos[1] - 0.7];
/** Name plates move up over what stands on the roof. */
export const LIBRARY_LABEL_LIFT: Record<string, number> = { stories: 3.3, librarian: 3.2 };

/** An open book on a stand, leaning back so its pages face the plaza. */
function openBook() {
  const k = new Kit().frame([BOOK[0], BOOK[2]], 0, BOOK[1]);
  k.box(2.6, 0.24, 1.7, OAK_DARK, 0, 0.12, 0);
  const lean = -0.42;
  /** A slab of one page side, hinged at the spine. `u` runs away from the spine, `v` up the page. */
  const leaf = (e: number, w: number, h: number, d: number, color: string, u: number, v: number, out: number) => {
    const g = new BoxGeometry(w, h, d).translate(e * u, v, out);
    g.rotateY(-e * 0.24);
    g.rotateX(lean);
    k.add(g, color, 0, 0.3, 0.35);
  };
  for (const e of [-1, 1]) {
    leaf(e, 2.3, 2.9, 0.12, "#8f3a2a", 1.15, 1.45, 0);
    leaf(e, 2.12, 2.7, 0.2, PAPER, 1.08, 1.45, 0.14);
    for (let i = 0; i < 6; i++) if (e < 0 || i > 2) leaf(e, i === 5 ? 0.95 : 1.55, 0.09, 0.03, INK, i === 5 ? 0.8 : 1.1, 2.35 - i * 0.36, 0.25);
  }
  // a picture on the right-hand page
  leaf(1, 1.55, 0.95, 0.03, "#8fbfd0", 1.1, 2.05, 0.25);
  leaf(1, 1.55, 0.3, 0.03, "#7fa65c", 1.1, 1.7, 0.262);
  leaf(1, 0.34, 0.34, 0.03, GOLD, 1.5, 2.25, 0.262);
  return k.bake();
}

/** Closed books lying on each other, a ribbon hanging out of one. */
function pile() {
  const k = new Kit().frame([PILE[0], PILE[2]], 0, PILE[1]);
  const sizes: [number, number, number, string, number][] = [
    [3.7, 0.72, 2.5, "#2d5591", 0.05],
    [3.3, 0.6, 2.3, "#a8431f", -0.12],
    [3.45, 0.66, 2.2, "#3c6b45", 0.16],
    [2.7, 0.5, 1.9, "#6a3f86", -0.2],
  ];
  let y = 0;
  for (const [w, h, d, color, turn] of sizes) {
    const add = (g: BoxGeometry, c: string, x: number, dy: number, z: number) => k.add(g.translate(x, 0, z).rotateY(turn), c, 0, y + dy, 0);
    add(new BoxGeometry(w - 0.16, h - 0.2, d - 0.1), PAPER, 0.04, h / 2, 0.02);
    for (const at of [0.05, h - 0.05]) add(new BoxGeometry(w, 0.1, d), color, 0, at, 0);
    // the spine faces the plaza, with a gold band at each end
    add(new BoxGeometry(w, h, 0.12), color, 0, h / 2, d / 2);
    for (const e of [-1, 1]) add(new BoxGeometry(0.1, h + 0.01, 0.04), GOLD, e * (w / 2 - 0.4), h / 2, d / 2 + 0.06);
    add(new BoxGeometry(w * 0.4, 0.1, 0.03), PAPER, 0, h / 2, d / 2 + 0.07);
    y += h;
  }
  k.box(0.26, 0.95, 0.05, "#d8452f", 0.95, y - 0.72, 1.14);
  return k.bake();
}

/** The owl of the study, sitting on a book. Its head is a mesh of its own so it can look around. */
function owl() {
  const body = new Kit().frame([OWL[0], OWL[2]], 0, OWL[1]);
  body.box(2.5, 0.42, 1.9, "#4f4483", 0, 0.1, 0);
  body.box(2.4, 0.26, 1.94, PAPER, 0.04, 0.1, 0.02);
  body.add(new SphereGeometry(1, 24, 18).scale(1, 1.16, 0.92), "#8a6242", 0, 1.35, 0);
  body.add(new SphereGeometry(0.78, 20, 16).scale(1, 1.18, 0.6), "#e9d3ac", 0, 1.25, 0.5);
  for (const row of [0, 1, 2]) for (let i = 0; i < 4 - row; i++) body.add(new SphereGeometry(0.1, 8, 6).scale(1.2, 0.8, 0.4), "#b98d5f", (i - (3 - row) / 2) * 0.32, 1.55 - row * 0.3, 0.96 - row * 0.02);
  for (const e of [-1, 1]) {
    body.add(new SphereGeometry(0.62, 16, 12).scale(0.42, 1.3, 0.95).rotateZ(e * 0.16), "#6b4a30", e * 0.96, 1.3, 0);
    for (const t of [-0.12, 0.05, 0.22]) body.add(new SphereGeometry(0.11, 8, 6).scale(0.8, 0.7, 1.5), "#dd9a35", e * 0.36 + t - 0.05, 0.36, 0.72);
  }
  const head = new Kit();
  head.add(new SphereGeometry(0.86, 24, 18).scale(1.12, 0.92, 0.95), "#8a6242", 0, 0.35, 0);
  for (const e of [-1, 1]) {
    head.cone(0.24, 0.55, "#6b4a30", e * 0.62, 0.86, 0, 8);
    head.add(new CylinderGeometry(0.42, 0.42, 0.12, 24).rotateX(Math.PI / 2), "#f4e6c8", e * 0.38, 0.42, 0.74);
    head.add(new CylinderGeometry(0.24, 0.24, 0.1, 20).rotateX(Math.PI / 2), "#f0b429", e * 0.38, 0.42, 0.82);
    head.add(new SphereGeometry(0.14, 12, 10), "#241a14", e * 0.38, 0.42, 0.85);
    head.add(new SphereGeometry(0.045, 8, 6), "#ffffff", e * 0.38 + 0.06, 0.49, 0.97);
  }
  head.add(new CylinderGeometry(0, 0.15, 0.36, 8).rotateX(Math.PI * 0.82), "#dd9a35", 0, 0.2, 0.88);
  return [body.bake(), head.bake()];
}

/** A bookcase anyone may borrow from, with a pile waiting to be put back. */
function shareShelf() {
  const k = new Kit().frame(SHARE_SHELF);
  const rnd = seeded(77);
  k.box(3, 0.14, 0.75, OAK_DARK, 0, 0.12, 0).box(3, 2.1, 0.08, OAK_DARK, 0, 1.15, -0.32);
  for (const x of [-1.45, 0, 1.45]) k.box(0.1, 2.15, 0.75, OAK, x, 1.15, 0);
  for (const y of [0.82, 1.5]) k.box(2.9, 0.08, 0.7, OAK, 0, y, 0);
  k.gable(3.5, 0.62, 1.3, "#4f4483", 0, 2.2, 0);
  for (let row = 0; row < 3; row++)
    for (const from of [-1.36, 0.09]) {
      let x = from;
      while (x < from + 1.1) {
        const w = 0.09 + rnd() * 0.09;
        const h = 0.4 + rnd() * 0.15;
        if (rnd() > 0.14) k.box(w, h, 0.42, COVERS[Math.floor(rnd() * COVERS.length)], x + w / 2, [0.19, 0.86, 1.54][row] + h / 2, 0.05);
        x += w + 0.015;
      }
    }
  // books waiting to be put back
  for (let i = 0; i < 4; i++) k.add(new BoxGeometry(0.6, 0.12, 0.44).rotateY(rnd() - 0.5), COVERS[(i * 5) % COVERS.length], -1.95, 0.07 + i * 0.125, 0.35);
  return k.bake();
}

/** Things made of books on the roofs of the library, an owl that looks around, and a shared bookcase on the lawn. */
export function LibraryYard() {
  const still = useMemo(() => [openBook(), pile(), shareShelf()], []);
  const [body, head] = useMemo(owl, []);
  const near = useStore((s) => s.nearby === "guide");
  const look = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (!look.current) return;
    // holds each side for a while and turns quickly, as owls do
    const t = clock.elapsedTime * 0.5;
    look.current.rotation.y = Math.tanh(Math.sin(t) * 5) * 0.65;
    look.current.rotation.z = Math.tanh(Math.sin(t * 0.37) * 6) * 0.1;
  });
  return (
    <>
      {[...still, body].map((geo, i) => (
        <mesh key={i} geometry={geo} material={furnitureMat} castShadow receiveShadow raycast={() => null} />
      ))}
      <PlaceLabel position={[SHARE_SHELF[0], 3.7, SHARE_SHELF[1]]} scale={18}>
        <span>📚</span> 장르별 책 소개
      </PlaceLabel>
      <SpotRing at={SHARE_ENTRY} near={near} />
      <group ref={look} position={[OWL[0], OWL[1] + 2.3, OWL[2]]}>
        <mesh geometry={head} material={furnitureMat} castShadow raycast={() => null} />
      </group>
    </>
  );
}
