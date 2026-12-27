"use client";

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { CapsuleGeometry, CircleGeometry, Color, CylinderGeometry, MeshStandardMaterial, Object3D, SphereGeometry, TorusGeometry, type Group, type InstancedMesh } from "three";
import { POND, POND_ENTRY } from "@/lib/mindGarden";
import { reducedMotion } from "@/lib/motion";
import { myPos } from "@/lib/multiplayer";
import { GOAL, PUDDLES, SIDE, START, newMemory, practise, reachable, show, type Memory } from "@/lib/robotDog";
import { useStore } from "@/lib/store";
import { Kit } from "./kit";
import { PlaceLabel, SpotRing, furnitureMat } from "./Plaza";

const [YX, YZ] = POND;
const TILE = 1.42;
const TOP = 0.34;
const none = () => null;
const spot = (t: number): [number, number] => [((t % SIDE) - (SIDE - 1) / 2) * TILE, (Math.floor(t / SIDE) - (SIDE - 1) / 2) * TILE];
const SHELL = "#eef1f0";
const JOINT = "#46545c";
const lit = new MeshStandardMaterial({ color: "#9fe6ff", emissive: "#5fd0f5", emissiveIntensity: 1.1, roughness: 0.4 });
const water = new MeshStandardMaterial({ color: "#4f9fc4", roughness: 0.1, metalness: 0.2 });
const arrowMat = new MeshStandardMaterial({ color: "#ffffff", roughness: 0.7 });
const puddle = new CircleGeometry(TILE * 0.4, 24).rotateX(-Math.PI / 2);
/** Lies flat, pointing north. */
const arrow = new CircleGeometry(0.34, 3).rotateZ(Math.PI / 2).scale(1, 1.15, 1).rotateX(-Math.PI / 2);

/** Round floor, the 25 tiles, a low rail and the two flags. */
function buildYard() {
  const k = new Kit();
  k.add(new CylinderGeometry(5.5, 5.6, 0.18, 56), "#c9cfd0", 0, 0.09, 0);
  k.add(new TorusGeometry(5.4, 0.07, 8, 64).rotateX(Math.PI / 2), "#2b6f8f", 0, 0.62, 0);
  for (let i = 0; i < 20; i++) {
    const a = ((i + 0.5) / 20) * Math.PI * 2;
    k.pole(0.05, 0.06, 0.46, JOINT, Math.cos(a) * 5.4, 0.16, Math.sin(a) * 5.4, 8);
  }
  for (let t = 0; t < SIDE * SIDE; t++) {
    const [x, z] = spot(t);
    k.box(TILE - 0.08, 0.16, TILE - 0.08, t === START ? "#8fc7dd" : t === GOAL ? "#f1c86a" : (t % SIDE) + Math.floor(t / SIDE) & 1 ? "#dfe6df" : "#eef2ec", x, 0.26, z);
  }
  // the bone
  const [gx, gz] = spot(GOAL);
  k.add(new CylinderGeometry(0.09, 0.09, 0.6, 10).rotateZ(Math.PI / 2 - 0.4), "#fffaf0", gx, TOP + 0.36, gz);
  for (const e of [-1, 1]) for (const s of [-0.09, 0.09]) k.add(new SphereGeometry(0.13, 10, 8), "#fffaf0", gx + e * 0.3 - s * 0.4, TOP + 0.36 + e * 0.13 + s, gz);
  return k.bake();
}

/** A round little robot that watches from the side. */
function buildWatcher(tone: string) {
  const k = new Kit();
  k.add(new CapsuleGeometry(0.3, 0.2, 6, 16), SHELL, 0, 0.52, 0);
  k.add(new TorusGeometry(0.31, 0.04, 6, 24).rotateX(Math.PI / 2), tone, 0, 0.44, 0);
  k.add(new CapsuleGeometry(0.26, 0.2, 6, 16).rotateZ(Math.PI / 2), SHELL, 0, 1.12, 0);
  k.add(new CapsuleGeometry(0.17, 0.2, 5, 14).rotateZ(Math.PI / 2).scale(1, 1, 0.5), "#1d2b31", 0, 1.12, 0.19);
  k.add(new CylinderGeometry(0.015, 0.015, 0.22, 6), JOINT, 0, 1.46, 0);
  for (const e of [-1, 1]) k.add(new CapsuleGeometry(0.07, 0.24, 4, 8).rotateZ(e * 0.5), tone, e * 0.4, 0.62, 0);
  const l = new Kit();
  for (const e of [-1, 1]) l.add(new SphereGeometry(0.045, 8, 6), "#ffffff", e * 0.1, 1.14, 0.28);
  l.add(new SphereGeometry(0.05, 8, 6), "#ffffff", 0, 1.6, 0);
  return [k.bake(), l.bake()] as const;
}

/** Looks along +z. */
function buildDog() {
  const k = new Kit();
  k.add(new CapsuleGeometry(0.2, 0.42, 6, 14).rotateX(Math.PI / 2), SHELL, 0, 0.46, 0);
  k.add(new TorusGeometry(0.2, 0.035, 6, 20), "#d9772b", 0, 0.5, 0.26);
  k.add(new SphereGeometry(0.22, 16, 12), SHELL, 0, 0.74, 0.42);
  k.box(0.2, 0.14, 0.2, JOINT, 0, 0.68, 0.62);
  for (const e of [-1, 1]) {
    k.add(new CapsuleGeometry(0.055, 0.14, 4, 8).rotateZ(e * 0.35), "#d9772b", e * 0.2, 0.86, 0.38);
    for (const z of [-0.2, 0.22]) k.add(new CapsuleGeometry(0.06, 0.2, 4, 8), JOINT, e * 0.14, 0.18, z);
  }
  k.add(new CapsuleGeometry(0.035, 0.22, 4, 8).rotateX(-0.6), "#d9772b", 0, 0.68, -0.42);
  const l = new Kit();
  for (const e of [-1, 1]) l.add(new SphereGeometry(0.045, 8, 6), "#ffffff", e * 0.09, 0.8, 0.6);
  return [k.bake(), l.bake()] as const;
}

/** Another set of puddles the bone can still be reached round. */
function moved(): number[] {
  for (;;) {
    const p = new Set<number>();
    while (p.size < PUDDLES.length) {
      const t = Math.floor(Math.random() * SIDE * SIDE);
      if (t !== START && t !== GOAL) p.add(t);
    }
    if (reachable([...p])) return [...p];
  }
}

const HOP = 0.42;
const REST = 1.3;
/** Finds the bone this many times before the puddles move. */
const TREATS = 3;

/**
 * The AI hall's playground. The dog on the tiles really learns while you watch (lib/robotDog.ts): it blunders into puddles
 * at first, the arrows on the tiles show what it has come to prefer, and once it knows the way the puddles move.
 */
export function RobotYard() {
  const near = useStore((s) => s.nearby === "ai:play");
  const still = useMemo(reducedMotion, []);
  const geo = useMemo(() => ({ yard: buildYard(), dog: buildDog(), left: buildWatcher("#d9772b"), right: buildWatcher("#3d8a55") }), []);
  const [puddles, setPuddles] = useState(PUDDLES);
  const [count, setCount] = useState(0);
  const dog = useRef<Group>(null);
  const fans = useRef<(Group | null)[]>([]);
  const arrows = useRef<InstancedMesh>(null);
  const live = useRef({ memory: newMemory() as Memory, path: [START], t: 0, wins: 0, runs: 0 });

  const point = (memory: Memory, wet: number[]) => {
    const mesh = arrows.current;
    if (!mesh) return;
    const o = new Object3D();
    const c = new Color();
    memory.forEach((scores, t) => {
      const top = Math.max(...scores);
      const [x, z] = spot(t);
      o.position.set(x, TOP + 0.02, z);
      o.rotation.y = (-scores.indexOf(top) * Math.PI) / 2;
      o.scale.setScalar(top > 0.05 && !wet.includes(t) && t !== GOAL ? 0.6 + Math.min(0.6, top / 12) : 0);
      o.updateMatrix();
      mesh.setMatrixAt(t, o.matrix);
      mesh.setColorAt(t, c.set("#d8d3bd").lerp(new Color("#e8932a"), Math.min(1, top / 9)));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  };
  useLayoutEffect(() => {
    // someone who wants less movement sees a dog that has already learned
    const l = live.current;
    if (still) for (let i = 0; i < 60; i++) l.memory = practise({ puddles: PUDDLES }, l.memory).memory;
    point(l.memory, PUDDLES);
  }, [still]);

  useFrame((_, dt) => {
    const d = dog.current;
    if (!d || still || Math.hypot(myPos.x - YX, myPos.z - YZ) > 42) return;
    const l = live.current;
    l.t += Math.min(dt, 0.1);
    const end = (l.path.length - 1) * HOP;
    const i = Math.min(l.path.length - 1, Math.floor(l.t / HOP));
    const f = Math.min(1, (l.t - i * HOP) / HOP);
    const [ax, az] = spot(l.path[i]);
    const [bx, bz] = spot(l.path[Math.min(i + 1, l.path.length - 1)]);
    const going = l.t < end;
    d.position.set(ax + (bx - ax) * f, TOP + (going ? Math.sin(f * Math.PI) * 0.22 : 0), az + (bz - az) * f);
    if (ax !== bx || az !== bz) {
      const turn = Math.atan2(bx - ax, bz - az) - d.rotation.y;
      d.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-dt * 14));
    }
    const got = !going && l.path.at(-1) === GOAL;
    const wet = !going && puddles.includes(l.path.at(-1)!);
    // happy at the bone, shaking itself dry after a puddle
    if (got) d.position.y += Math.abs(Math.sin(l.t * 9)) * 0.3;
    d.rotation.z = wet ? Math.sin(l.t * 34) * 0.2 : 0;
    fans.current.forEach((g, k) => g && (g.position.y = 0.17 + (got ? Math.abs(Math.sin(l.t * 8 + k)) * 0.45 : 0)));
    if (l.t < end + REST) return;

    // the next run: what it knows by heart once it knows the way, practice until then
    let wetNow = puddles;
    if (l.wins >= TREATS) {
      l.wins = 0;
      setPuddles((wetNow = moved()));
    }
    const board = { puddles: wetNow };
    const known = show(board, l.memory);
    if (known.end === "goal") {
      l.wins++;
      l.path = known.path;
    } else {
      let run;
      // long wanderings are practised off stage
      do {
        ({ run, memory: l.memory } = practise(board, l.memory));
        l.runs++;
      } while (run.path.length > 16);
      l.path = run.path;
    }
    l.t = 0;
    point(l.memory, wetNow);
    setCount(l.runs);
  });

  return (
    <>
      <group position={[YX, 0, YZ]}>
        <mesh geometry={geo.yard} material={furnitureMat} castShadow receiveShadow raycast={none} />
        {puddles.map((t) => (
          <mesh key={t} geometry={puddle} material={water} position={[spot(t)[0], TOP + 0.015, spot(t)[1]]} raycast={none} />
        ))}
        <instancedMesh ref={arrows} args={[arrow, arrowMat, SIDE * SIDE]} frustumCulled={false} raycast={none} />
        <group ref={dog} position={[spot(START)[0], TOP, spot(START)[1]]} rotation={[0, Math.PI, 0]} scale={1.25}>
          <mesh geometry={geo.dog[0]} material={furnitureMat} castShadow raycast={none} />
          <mesh geometry={geo.dog[1]} material={lit} raycast={none} />
        </group>
        {[geo.left, geo.right].map((g, i) => (
          <group key={i} ref={(x) => void (fans.current[i] = x)} position={[i ? 4.55 : -4.55, 0.17, 0]} rotation={[0, i ? -0.9 : 0.9, 0]}>
            <mesh geometry={g[0]} material={furnitureMat} castShadow raycast={none} />
            <mesh geometry={g[1]} material={lit} raycast={none} />
          </group>
        ))}
      </group>
      <PlaceLabel position={[YX, 3, YZ - 2.5]} scale={20}>
        <span>🐕</span> 로봇 놀이터{count > 0 && ` · 연습 ${count}번째`}
      </PlaceLabel>
      <SpotRing at={POND_ENTRY} near={near} />
    </>
  );
}
