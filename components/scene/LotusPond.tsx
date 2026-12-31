"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Color, CylinderGeometry, IcosahedronGeometry, MeshStandardMaterial, Object3D, SphereGeometry, type Group, type InstancedMesh, type Mesh, type MeshStandardMaterial as Std } from "three";
import { stepWalk, stopWalk, useGardenWalk, walk } from "@/lib/gardenWalk";
import { POND, POND_ENTRY, STONES, STONE_BREATH, WALK_LIMIT, WATER_R, blooms, bloomSpots, visitorsAt, type VisitorId } from "@/lib/mindGarden";
import { reducedMotion } from "@/lib/motion";
import { myPos } from "@/lib/multiplayer";
import { useStore } from "@/lib/store";
import { Kit } from "./kit";
import { seeded } from "./layout";
import { LampLight } from "./lights";
import { PlaceLabel, SpotRing, furnitureMat } from "./Plaza";

const STONE = ["#9a958c", "#aaa59b", "#8b877f"];
const [PX, PZ] = POND;
const none = () => null;
const glow = new MeshStandardMaterial({ vertexColors: true, roughness: 0.4, emissive: "#ffc774" });
const flowerMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.6, emissive: "#f7a8cf", emissiveIntensity: 0.12 });

/** Rocks round the water, reeds, cushions and the four stone lanterns of the plaza. */
function buildBank() {
  const k = new Kit().frame(POND);
  const lit = new Kit().frame(POND);
  const rnd = seeded(77);
  for (let i = 0; i < 44; i++) {
    const a = (i / 44) * Math.PI * 2;
    const s = 0.34 + rnd() * 0.16;
    k.add(new IcosahedronGeometry(s, 1).scale(1.15, 0.62, 0.9).rotateY(rnd() * 6), STONE[i % 3], Math.cos(a) * 5.28, 0.08, Math.sin(a) * 5.28);
  }
  // reeds in three clumps at the back, away from the camera's view of the flowers
  for (const deg of [205, 262, 318]) {
    const a = (deg * Math.PI) / 180;
    for (let i = 0; i < 9; i++) {
      const x = Math.cos(a) * 4.75 + rnd() * 0.8 - 0.4;
      const z = Math.sin(a) * 4.75 + rnd() * 0.5 - 0.25;
      const h = 0.8 + rnd() * 0.7;
      k.pole(0.015, 0.03, h, "#5f7f3c", x, 0, z, 4);
      if (i % 3 === 0) k.pole(0.055, 0.055, 0.26, "#7a4f2e", x, h, z, 6);
    }
  }
  for (const [x, z] of STONES) k.add(new CylinderGeometry(0.56, 0.62, 0.1, 9).rotateY(rnd() * 3), "#b7b2a7", x - PX, 0.05, z - PZ);
  k.frame([0, 0]);
  lit.frame([0, 0]);
  for (const [x, z] of [[-7, 4], [7, 4], [-7, -6], [7, -6]] as const) {
    k.pole(0.32, 0.4, 0.14, STONE[0], x, 0, z, 8).pole(0.13, 0.2, 0.86, STONE[1], x, 0.14, z, 8).pole(0.4, 0.26, 0.12, STONE[0], x, 1, z, 6);
    lit.pole(0.24, 0.24, 0.34, "#ffe3a6", x, 1.12, z, 6);
    k.cone(0.56, 0.34, STONE[2], x, 1.46, z, 6).add(new SphereGeometry(0.09, 8, 6), STONE[0], x, 1.84, z);
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    k.add(new SphereGeometry(0.5, 16, 8).scale(1, 0.34, 1), ["#a99bdc", "#8fa3d6", "#dba3bd"][i % 3], Math.cos(a) * 5.2, 0.16, Math.sin(a) * 5.2);
  }
  return [k.bake(), lit.bake()];
}

/** A leaf with a slit, lying on the water. Apart from its flower, so the flower's glow and tint do not colour it. */
const buildLeaf = () => new Kit().add(new CylinderGeometry(0.52, 0.5, 0.025, 18, 1, false, 0.2, Math.PI * 2 - 0.4), "#4c7a3a", 0.06, 0, 0.05).bake();

/** An open lotus of three rings of petals. */
function buildLotus(petals: [string, string, string], heart: string) {
  const k = new Kit();
  for (const [ring, n, r, tilt, len] of [[0, 8, 0.17, 1.05, 0.3], [1, 7, 0.11, 0.65, 0.29], [2, 5, 0.06, 0.28, 0.25]] as const)
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + ring * 0.4;
      const petal = new SphereGeometry(len / 2, 7, 6).scale(0.52, 1, 0.24).translate(0, len / 2, 0).rotateX(tilt).rotateY(a);
      k.add(petal, petals[ring], Math.sin(a) * r * 0.5, 0.05, Math.cos(a) * r * 0.5);
    }
  k.pole(0.055, 0.04, 0.1, heart, 0, 0.1, 0, 8);
  return k.bake();
}

function buildTower() {
  const k = new Kit().frame(POND);
  k.add(new IcosahedronGeometry(1.15, 2).scale(1, 0.3, 1), "#7c8b57", 0, 0.02, 0);
  let y = 0.28;
  for (const [i, r] of [0.52, 0.42, 0.33, 0.25, 0.17].entries()) {
    k.add(new IcosahedronGeometry(r, 1).scale(1, 0.46, 0.9).rotateY(i * 1.3), STONE[i % 3], (i % 2 ? 1 : -1) * 0.03, y + r * 0.4, 0);
    y += r * 0.82;
  }
  return k.bake();
}

function buildKoi(body: string, patch: string) {
  const k = new Kit();
  k.add(new SphereGeometry(0.2, 10, 8).scale(0.62, 0.5, 1.7), body);
  k.add(new SphereGeometry(0.13, 8, 6).scale(0.85, 0.6, 1.1), patch, 0, 0.045, 0.12).add(new SphereGeometry(0.1, 8, 6).scale(0.9, 0.6, 1.1), patch, 0, 0.045, -0.15);
  for (const e of [-1, 1]) k.add(new SphereGeometry(0.1, 6, 5).scale(1.1, 0.12, 0.6).rotateY(e * 0.6), body, e * 0.15, 0, 0.1).add(new SphereGeometry(0.1, 6, 5).scale(0.5, 0.14, 1.3).rotateY(e * 0.4), patch, e * 0.05, 0, -0.42);
  return k.bake();
}

function buildFloat() {
  const k = new Kit();
  k.pole(0.24, 0.2, 0.06, "#8d6340", 0, 0, 0, 8);
  return k.bake();
}
const floatLight = () => new Kit().pole(0.13, 0.17, 0.26, "#ffd98c", 0, 0.06, 0, 8).bake();

/** The pond of the meditation hall. One flower opens for every day of meditation, and friends come to it over time. */
export function LotusPond({ lampsOn }: { lampsOn: boolean }) {
  const near = useStore((s) => s.nearby === "lotus");
  const n = useStore((s) => blooms(s.meditation.days));
  const walking = useGardenWalk((s) => s.on);
  const [bank, lanterns] = useMemo(buildBank, []);
  const here = new Set<VisitorId>(visitorsAt(n).map((v) => v.id));
  glow.emissiveIntensity = lampsOn ? 1 : 0.35;
  flowerMat.emissiveIntensity = lampsOn ? 0.4 : 0.12;
  return (
    <>
      <mesh position={[PX, 0.03, PZ]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow raycast={none}>
        <circleGeometry args={[WATER_R + 0.35, 48]} />
        <meshStandardMaterial color="#3f8f9c" roughness={0.08} metalness={0.25} />
      </mesh>
      <mesh geometry={bank} material={furnitureMat} castShadow receiveShadow raycast={none} />
      <mesh geometry={lanterns} material={glow} raycast={none} />
      <Flowers n={n} />
      {here.has("koi") && <Koi />}
      {here.has("lights") && <FloatingLights lampsOn={lampsOn} />}
      {here.has("tower") && <Tower />}
      {here.has("gold") && <GoldenLotus />}
      <PathOfStones />
      {/* out of the way while you walk round it */}
      {!walking && (
        <PlaceLabel position={[PX, 3.4, PZ]} scale={20}>
          <span>🪷</span> 마음 연못
        </PlaceLabel>
      )}
      <SpotRing at={POND_ENTRY} near={near} />
    </>
  );
}

const seat = new Object3D();

function Flowers({ n }: { n: number }) {
  const ref = useRef<InstancedMesh>(null);
  const pads = useRef<InstancedMesh>(null);
  const pad = useMemo(buildLeaf, []);
  const geo = useMemo(() => buildLotus(["#f4b6d2", "#f9cfe0", "#fdeaf1"], "#e9b949"), []);
  // an empty pond still has a few leaves with buds, so it looks like something is about to grow
  const leaf = useMemo(() => {
    const k = new Kit();
    for (const [x, z, r] of [[-2.7, 1.4, 0.5], [2.9, 0.6, 0.42], [0.8, 3.1, 0.55], [-1.6, -2.8, 0.46], [2.1, -2.4, 0.5], [-3.7, -0.7, 0.4]] as const) {
      k.add(new CylinderGeometry(r, r, 0.02, 16, 1, false, x, Math.PI * 2 - 0.4), "#5b8a45", PX + x, 0.045, PZ + z);
      k.add(new SphereGeometry(0.08, 8, 6).scale(1, 1.6, 1), "#eaa3c4", PX + x + r * 0.5, 0.18, PZ + z);
    }
    return k.bake();
  }, []);
  useLayoutEffect(() => {
    const mesh = ref.current;
    const under = pads.current;
    if (!mesh || !under) return;
    const rnd = seeded(31);
    const tint = new Color();
    bloomSpots(n).forEach(([x, z], i) => {
      seat.position.set(x, 0.07, z);
      seat.rotation.set(0, rnd() * 6, 0);
      seat.scale.setScalar(1.05 + rnd() * 0.35);
      seat.updateMatrix();
      mesh.setMatrixAt(i, seat.matrix);
      under.setMatrixAt(i, seat.matrix);
      mesh.setColorAt(i, tint.setHSL(0.9 + rnd() * 0.1, 0.5, 0.86 + rnd() * 0.12));
    });
    mesh.instanceMatrix.needsUpdate = under.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
    under.computeBoundingSphere();
  }, [n]);
  return (
    <>
      <mesh geometry={leaf} material={furnitureMat} raycast={none} />
      {n > 0 && (
        <group key={n}>
          <instancedMesh ref={pads} args={[pad, furnitureMat, n]} raycast={none} />
          <instancedMesh ref={ref} args={[geo, flowerMat, n]} raycast={none} />
        </group>
      )}
    </>
  );
}

function Koi() {
  const refs = useRef<(Mesh | null)[]>([]);
  const geos = useMemo(() => [buildKoi("#f3efe6", "#e2622f"), buildKoi("#e98a35", "#fbe9cf"), buildKoi("#f3efe6", "#3b3b40"), buildKoi("#edc355", "#e98a35")], []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    refs.current.forEach((m, i) => {
      if (!m) return;
      const dir = i % 2 ? -1 : 1;
      const a = dir * t * (0.16 + i * 0.03) + i * 1.7;
      const r = 2.5 + i * 0.5 + Math.sin(t * 0.4 + i * 2) * 0.35;
      m.position.set(PX + Math.cos(a) * r, 0.05, PZ + Math.sin(a) * r);
      m.rotation.y = -a + (dir > 0 ? 0 : Math.PI) + Math.sin(t * 5 + i) * 0.12;
    });
  });
  return geos.map((g, i) => <mesh key={i} ref={(m) => void (refs.current[i] = m)} geometry={g} material={furnitureMat} raycast={none} />);
}

function FloatingLights({ lampsOn }: { lampsOn: boolean }) {
  const group = useRef<Group>(null);
  const [base, light] = useMemo(() => [buildFloat(), floatLight()], []);
  useFrame(({ clock }) => {
    if (reducedMotion()) return;
    group.current?.children.forEach((c, i) => {
      if (i < SPOTS.length) c.position.y = 0.05 + Math.sin(clock.elapsedTime * 0.9 + i * 1.4) * 0.02;
    });
  });
  return (
    <group ref={group} position={[PX, 0, PZ]}>
      {SPOTS.map(([x, z]) => (
        <group key={x} position={[x, 0.05, z]}>
          <mesh geometry={base} material={furnitureMat} raycast={none} />
          <mesh geometry={light} material={glow} raycast={none} />
        </group>
      ))}
      {lampsOn && <LampLight position={[0, 1.4, 1]} color="#ffcf87" intensity={10} distance={9} />}
    </group>
  );
}
const SPOTS: [number, number][] = [[-3.7, 2.6], [3.6, 2.8], [-0.4, 4.55], [4.5, -0.6], [-4.5, -0.4]];

function Tower() {
  const geo = useMemo(buildTower, []);
  return <mesh geometry={geo} material={furnitureMat} castShadow raycast={none} />;
}

function GoldenLotus() {
  const ref = useRef<Group>(null);
  const [geo, pad] = useMemo(() => [buildLotus(["#e8a92c", "#f4c553", "#ffe7a3"], "#fff3cf"), buildLeaf()], []);
  useFrame(({ clock }) => {
    if (ref.current && !reducedMotion()) ref.current.rotation.y = clock.elapsedTime * 0.15;
  });
  return (
    <group ref={ref} position={[PX + 0.2, 0.08, PZ + 1.75]} scale={1.9}>
      <mesh geometry={pad} material={furnitureMat} raycast={none} />
      <mesh geometry={geo} material={glow} raycast={none} />
    </group>
  );
}

/** Lights the stone to stand on, and those already walked. */
function PathOfStones() {
  const on = useGardenWalk((s) => s.on);
  const discs = useRef<(Mesh | null)[]>([]);
  useFrame(({ clock }, rawDt) => {
    const st = useGardenWalk.getState();
    if (!st.on) return;
    // a trip, a window or strolling off ends the walk
    const away = Math.hypot(myPos.x - PX, myPos.z - PZ) > WALK_LIMIT;
    if (useStore.getState().panel || away) return stopWalk();
    stepWalk(myPos.x, myPos.z, Math.min(rawDt, 0.1));
    const { at, held } = walk.now;
    discs.current.forEach((d, i) => {
      if (!d) return;
      const mat = d.material as Std;
      d.visible = i <= at;
      mat.opacity = i < at ? 0.55 : 0.35 + (0.6 * held) / STONE_BREATH;
      d.scale.setScalar(i < at ? 0.8 : 1 + (held ? held / STONE_BREATH / 3 : 0.12 + Math.sin(clock.elapsedTime * 3) * 0.12));
    });
  });
  if (!on) return null;
  return STONES.map(([x, z], i) => (
    <mesh key={i} ref={(m) => void (discs.current[i] = m)} position={[x, 0.115, z]} rotation={[-Math.PI / 2, 0, 0]} visible={i === 0} raycast={none}>
      <circleGeometry args={[0.6, 24]} />
      <meshBasicMaterial color={i % 2 ? "#ffb7d5" : "#ffe08a"} transparent opacity={0.4} depthWrite={false} />
    </mesh>
  ));
}

