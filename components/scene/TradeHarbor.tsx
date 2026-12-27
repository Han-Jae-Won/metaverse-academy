"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { CatmullRomCurve3, CircleGeometry, ConeGeometry, CylinderGeometry, MeshStandardMaterial, SphereGeometry, TorusGeometry, Vector3, type Group } from "three";
import { POND, POND_ENTRY } from "@/lib/mindGarden";
import { reducedMotion } from "@/lib/motion";
import { myPos } from "@/lib/multiplayer";
import { useStore } from "@/lib/store";
import { Kit } from "./kit";
import { PlaceLabel, SpotRing, furnitureMat } from "./Plaza";

const [HX, HZ] = POND;
const SEA = 0.3;
const none = () => null;
const water = new MeshStandardMaterial({ color: "#4b9dbd", roughness: 0.16, metalness: 0.12 });
const sea = new CircleGeometry(5.05, 56).rotateX(-Math.PI / 2);
const SAND = "#ecd9a6";
const GRASS = "#7fb35c";
const RED = "#c94b3c";
const BLUE = "#33698f";
const YELLOW = "#e0a92e";

/** Our own quay at the plaza side, the palm island in the south west and the snowy one in the south east. Low, because the camera looks over it. */
function build() {
  const k = new Kit();
  k.add(new CylinderGeometry(5.5, 5.6, 0.24, 56), "#c4bfb0", 0, 0.12, 0);
  k.add(new TorusGeometry(5.28, 0.24, 8, 64).rotateX(Math.PI / 2), "#ddd6c4", 0, 0.32, 0);

  // quay with boxes, a crane and a light
  k.box(4.6, 0.36, 1.5, "#b9b2a2", 0, 0.42, -4).box(4.6, 0.06, 0.12, YELLOW, 0, 0.62, -3.3);
  for (const x of [-1.9, -0.6, 0.7, 2]) k.pole(0.07, 0.09, 0.2, "#3f4a44", x, 0.6, -3.42, 10);
  ([[-1.75, 0.6, BLUE], [-1.75, 1, YELLOW], [-0.75, 0.6, RED]] as const).forEach(([x, y, tone]) => {
    k.box(0.9, 0.4, 0.5, tone, x, y + 0.2, -4.2);
    for (let i = -2; i <= 2; i++) k.box(0.03, 0.34, 0.53, "#ffffff", x + i * 0.18, y + 0.2, -4.2);
  });
  for (const x of [0.75, 1.35]) for (const z of [-4.35, -3.75]) k.box(0.08, 1.3, 0.08, YELLOW, x, 1.25, z);
  k.box(0.8, 0.12, 0.8, YELLOW, 1.05, 1.92, -4.05).box(0.12, 0.12, 2.5, YELLOW, 1.05, 2.02, -3.3).box(0.4, 0.3, 0.4, "#f4efe2", 1.05, 2.13, -4.3);
  k.pole(0.015, 0.015, 0.7, "#3f4a44", 1.05, 1.28, -2.3, 5).box(0.42, 0.24, 0.3, RED, 1.05, 1.18, -2.3);
  k.pole(0.2, 0.28, 0.9, "#fbf8f1", 2.2, 0.6, -4.1, 16).pole(0.225, 0.25, 0.2, RED, 2.2, 0.95, -4.1, 16).pole(0.15, 0.15, 0.2, "#ffe08a", 2.2, 1.5, -4.1, 12).cone(0.24, 0.2, RED, 2.2, 1.7, -4.1, 16);

  // palm island
  const [px, pz] = [-2.75, 1.7];
  k.add(new SphereGeometry(1.35, 26, 10).scale(1, 0.24, 0.85), SAND, px, 0.28, pz).add(new SphereGeometry(0.8, 20, 8).scale(1, 0.26, 0.8), GRASS, px - 0.12, 0.44, pz - 0.05);
  for (const [dx, dz, h, lean] of [[-0.35, 0, 1.25, 0.18], [0.3, -0.25, 0.95, -0.22]] as const) {
    k.add(new CylinderGeometry(0.05, 0.08, h, 8).rotateZ(lean), "#9a6f45", px + dx - (Math.sin(lean) * h) / 2, 0.6 + h / 2, pz + dz);
    const [tx, ty] = [px + dx - Math.sin(lean) * h, 0.6 + h * 0.97];
    for (let i = 0; i < 6; i++) k.add(new SphereGeometry(0.4, 10, 6).scale(1, 0.14, 0.3).translate(0.36, 0, 0).rotateZ(-0.35).rotateY((i * Math.PI) / 3), i % 2 ? "#4f9440" : "#66ad4c", tx, ty, pz + dz);
    for (const e of [-1, 1]) k.add(new SphereGeometry(0.08, 8, 6), "#7c5433", tx + e * 0.08, ty - 0.08, pz + dz + 0.08);
  }
  k.box(0.4, 0.24, 0.3, "#a9774a", px + 0.7, 0.66, pz + 0.3);
  for (const [dx, dz] of [[0.6, 0.25], [0.76, 0.35], [0.7, 0.2]]) k.add(new SphereGeometry(0.09, 10, 8).scale(1, 1.2, 1), "#f0a03a", px + dx, 0.82, pz + dz);

  // snowy island
  const [sx, sz] = [2.75, 1.7];
  k.add(new SphereGeometry(1.35, 26, 10).scale(1, 0.26, 0.85), "#dfeaf0", sx, 0.28, sz).add(new SphereGeometry(0.85, 20, 10).scale(1, 0.42, 0.8), "#fbfdff", sx + 0.1, 0.42, sz - 0.1);
  for (const [dx, dz, s] of [[0.5, -0.1, 1], [-0.15, -0.35, 0.8]] as const) {
    k.pole(0.06 * s, 0.07 * s, 0.25, "#7c5433", sx + dx, 0.6, sz + dz, 8);
    for (let i = 0; i < 3; i++) k.add(new ConeGeometry((0.42 - i * 0.1) * s, 0.42 * s, 12), "#3f7d63", sx + dx, 0.95 * s + i * 0.27 * s + (1 - s) * 0.6, sz + dz).add(new ConeGeometry((0.24 - i * 0.05) * s, 0.2 * s, 12), "#ffffff", sx + dx, 1.08 * s + i * 0.27 * s + (1 - s) * 0.6, sz + dz);
  }
  k.add(new SphereGeometry(0.34, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), "#eef6fa", sx - 0.55, 0.55, sz + 0.25).add(new CylinderGeometry(0.13, 0.13, 0.2, 14).rotateX(Math.PI / 2), "#4a6274", sx - 0.55, 0.66, sz + 0.53);
  return k.bake();
}

/** Looks along +z. */
function buildShip() {
  const k = new Kit();
  k.add(new CylinderGeometry(0.34, 0.24, 0.3, 20).scale(1, 1, 2.1), BLUE, 0, 0.1, 0).add(new CylinderGeometry(0.36, 0.34, 0.06, 20).scale(1, 1, 2.1), "#fbf8f1", 0, 0.28, 0);
  k.box(0.4, 0.34, 0.3, "#fbf8f1", 0, 0.48, -0.42).box(0.42, 0.08, 0.32, "#4a6274", 0, 0.54, -0.42).pole(0.07, 0.07, 0.24, RED, 0, 0.65, -0.46, 12);
  return k.bake();
}
/** What it carries: from us, from the palm island, from the snowy one. */
const LOADS = [["#d9483b", "#e8ddc4"], ["#f0a03a", "#8a5a2c"], ["#e88f7a", "#eef6fa"]];
function buildLoad([a, b]: string[]) {
  return new Kit().box(0.36, 0.2, 0.3, a, 0, 0.41, 0.02).box(0.3, 0.2, 0.28, b, 0, 0.41, 0.36).box(0.26, 0.16, 0.26, a, 0, 0.59, 0.12).bake();
}

const line = (...p: [number, number][]) => new CatmullRomCurve3(p.map(([x, z]) => new Vector3(x, SEA, z)));
/** Out to the palm island, home, out to the snowy one, home. `load` is what it has on board. */
const LEGS = [
  { way: line([0, -2.7], [-1.6, -2], [-3.4, -0.9], [-2.6, 0.2]), load: 0 },
  { way: line([-2.6, 0.2], [-0.9, 0.7], [0.4, -0.8], [0, -2.7]), load: 1 },
  { way: line([0, -2.7], [1.6, -2], [3.4, -0.9], [2.6, 0.2]), load: 0 },
  { way: line([2.6, 0.2], [0.9, 0.7], [-0.4, -0.8], [0, -2.7]), load: 2 },
];
const SAIL = 7;
const STAY = 2.2;

/** The economy hall's harbour: a small ship keeps carrying things between our quay and two islands. */
export function TradeHarbor() {
  const near = useStore((s) => s.nearby === "econ:port");
  const still = useMemo(reducedMotion, []);
  const geo = useMemo(() => ({ base: build(), ship: buildShip(), loads: LOADS.map(buildLoad) }), []);
  const ship = useRef<Group>(null);
  const loads = useRef<(Group | null)[]>([]);
  useFrame(({ clock }) => {
    const s = ship.current;
    if (!s || still || Math.hypot(myPos.x - HX, myPos.z - HZ) > 42) return;
    const t = clock.elapsedTime % (LEGS.length * (SAIL + STAY));
    const { way, load } = LEGS[Math.floor(t / (SAIL + STAY))];
    const f = Math.min(1, (t % (SAIL + STAY)) / SAIL);
    const u = f * f * (3 - 2 * f);
    way.getPoint(u, s.position);
    const d = way.getTangent(Math.min(0.999, u));
    const turn = Math.atan2(d.x, d.z) - s.rotation.y;
    s.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * 0.08;
    s.position.y = SEA + 0.02 + Math.sin(clock.elapsedTime * 1.8) * 0.025;
    s.rotation.z = Math.sin(clock.elapsedTime * 1.3) * 0.03;
    // goods go ashore while it lies still
    loads.current.forEach((g, i) => g && (g.visible = i === load && f < 1));
  });
  return (
    <>
      <group position={[HX, 0, HZ]}>
        <mesh geometry={geo.base} material={furnitureMat} castShadow receiveShadow raycast={none} />
        <mesh geometry={sea} material={water} position={[0, SEA, 0]} receiveShadow raycast={none} />
        <group ref={ship} position={[0, SEA, -2.7]} rotation={[0, -Math.PI / 2, 0]} scale={1.25}>
          <mesh geometry={geo.ship} material={furnitureMat} castShadow raycast={none} />
          {geo.loads.map((g, i) => (
            <group key={i} ref={(x) => void (loads.current[i] = x)} visible={i === 0}>
              <mesh geometry={g} material={furnitureMat} castShadow raycast={none} />
            </group>
          ))}
        </group>
      </group>
      <PlaceLabel position={[HX, 3, HZ - 2.5]} scale={20}>
        <span>⛵</span> 무역항
      </PlaceLabel>
      <SpotRing at={POND_ENTRY} near={near} />
    </>
  );
}
