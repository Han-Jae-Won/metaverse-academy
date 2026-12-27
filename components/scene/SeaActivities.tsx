"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  AdditiveBlending,
  ConeGeometry,
  CylinderGeometry,
  IcosahedronGeometry,
  MeshStandardMaterial,
  RingGeometry,
  SphereGeometry,
  TorusGeometry,
  type BufferGeometry,
  type Group,
} from "three";
import { myPos } from "@/lib/multiplayer";
import {
  CLEANUP_ENTRY,
  DEBRIS_REACH,
  SHELL_REACH,
  SNORKEL_ENTRY,
  SWIM_ENTRY,
  WHALE_REACH,
  debrisOf,
  shellsOf,
  whalesOf,
  type ShellId,
  type WhaleKind,
} from "@/lib/sea";
import { boat, debrisGotToday, shellsGotToday, useSea, whalesGotToday } from "@/lib/seaPlay";
import { today, useStore } from "@/lib/store";
import { dolphinGeo } from "./fishModel";
import { NearLabel, SEA_Y } from "./Islands";
import { Kit } from "./kit";
import { SpotRing, furnitureMat } from "./Plaza";

const OAK = "#b07f52";
const WHITE = "#f8f3e9";
const seaMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.35 });

// ── 1. North beach props & entry rings (Snorkel, Swim, Cleanup) ──────────
export function BeachActivities() {
  const nearSnorkel = useStore((s) => s.nearby === "snorkel");
  const nearSwim = useStore((s) => s.nearby === "swim");
  const nearCleanup = useStore((s) => s.nearby === "cleanup");

  const propsGeo = useMemo(() => {
    const k = new Kit();

    // Snorkel stand on the north-east beach
    k.frame([SNORKEL_ENTRY[0] + 0.8, SNORKEL_ENTRY[1] - 2.0], -0.35);
    for (const x of [-1.1, 1.1]) k.pole(0.07, 0.08, 1.5, OAK, x, 0, 0, 8);
    k.box(2.5, 0.1, 0.14, OAK, 0, 1.35, 0);
    // Colorful flippers and masks hanging on the rack
    ["#0284c7", "#f97316", "#10b981"].forEach((c, i) => {
      const x = -0.7 + i * 0.7;
      k.box(0.32, 0.65, 0.06, c, x, 0.85, 0.1, -0.15);
      k.add(new TorusGeometry(0.14, 0.04, 8, 14), c, x, 1.38, 0.12);
    });
    // Diver-down red/white flag pole
    k.pole(0.05, 0.06, 2.7, WHITE, 1.45, 0, -0.15, 8);
    k.box(0.75, 0.46, 0.05, "#dc2626", 1.85, 2.4, -0.15);
    k.box(0.72, 0.1, 0.06, WHITE, 1.85, 2.4, -0.15);

    // Open-water swim starting post on the north-west beach
    k.frame([SWIM_ENTRY[0] - 0.6, SWIM_ENTRY[1] - 2.0], 0.25);
    k.pole(0.09, 0.11, 2.3, WHITE, 0, 0, 0, 10);
    k.pole(0.09, 0.1, 0.4, "#0284c7", 0, 1.7, 0, 10);
    k.add(new TorusGeometry(0.42, 0.12, 10, 20), "#f97316", 0, 1.35, 0.16);
    k.add(new TorusGeometry(0.42, 0.06, 8, 20), WHITE, 0, 1.35, 0.19);
    // Warm-up bench & swim pennant
    k.box(1.6, 0.1, 0.48, OAK, 1.35, 0.42, 0.2);
    for (const x of [0.75, 1.95]) k.box(0.1, 0.4, 0.42, OAK, x, 0.2, 0.2);
    k.box(0.68, 0.36, 0.05, "#0ea5e9", 0.38, 2.15, 0);

    // Ocean cleanup & seashell display station on the north beach
    k.frame([CLEANUP_ENTRY[0] + 0.4, CLEANUP_ENTRY[1] - 2.0], -0.2);
    k.box(1.9, 0.1, 0.9, OAK, 0, 0.78, 0);
    for (const [lx, lz] of [
      [-0.8, -0.35],
      [0.8, -0.35],
      [-0.8, 0.35],
      [0.8, 0.35],
    ]) {
      k.pole(0.06, 0.07, 0.78, OAK, lx, 0, lz, 6);
    }
    // Sample shells on the display table + blue eco recycling bin
    k.add(new SphereGeometry(0.18, 10, 8).scale(1.1, 0.6, 1), "#fda4af", -0.48, 0.9, 0.05);
    k.add(new ConeGeometry(0.16, 0.32, 8).rotateZ(1.2), "#fdba74", 0.05, 0.9, -0.05);
    k.add(new IcosahedronGeometry(0.15, 0), "#5eead4", 0.52, 0.92, 0.08);
    k.pole(0.36, 0.3, 0.85, "#0284c7", 1.45, 0, 0.1, 12);
    k.pole(0.39, 0.38, 0.1, "#bae6fd", 1.45, 0.85, 0.1, 12);

    return k.bake();
  }, []);

  return (
    <>
      <mesh geometry={propsGeo} material={furnitureMat} castShadow receiveShadow raycast={() => null} />
      <SpotRing at={SNORKEL_ENTRY} near={nearSnorkel} />
      <SpotRing at={SWIM_ENTRY} near={nearSwim} />
      <SpotRing at={CLEANUP_ENTRY} near={nearCleanup} />
      <NearLabel at={[SNORKEL_ENTRY[0], SNORKEL_ENTRY[1] - 1.8]} y={3.4} within={36}>
        <span>🤿</span> 스노클링
      </NearLabel>
      <NearLabel at={[SWIM_ENTRY[0], SWIM_ENTRY[1] - 1.8]} y={3.4} within={36}>
        <span>🏊</span> 바다 수영
      </NearLabel>
      <NearLabel at={[CLEANUP_ENTRY[0], CLEANUP_ENTRY[1] - 1.8]} y={3.2} within={34}>
        <span>🐚</span> 바다 정화 · 조개
      </NearLabel>
    </>
  );
}

// ── 2. Whale & marine mammal watching spots out at sea ───────────────────
function buildWhaleGeo(kind: WhaleKind): BufferGeometry {
  if (kind === "dolphin") return dolphinGeo;
  const k = new Kit();
  if (kind === "humpback" || kind === "orca") {
    const dark = kind === "orca" ? "#0f172a" : "#1e3a5f";
    const belly = "#f1f5f9";
    k.add(new SphereGeometry(1.15, 18, 14).scale(0.92, 0.72, 2.55), dark);
    k.add(new SphereGeometry(1.02, 16, 12).scale(0.84, 0.56, 2.35), belly, 0, -0.18, 0.12);
    if (kind === "orca") {
      // white eye patches
      for (const e of [-1, 1]) k.add(new SphereGeometry(0.24, 10, 8).scale(0.45, 0.7, 1.3), WHITE, e * 0.78, 0.18, 1.55);
    }
    // dorsal fin
    k.add(
      new ConeGeometry(0.36, kind === "orca" ? 1.25 : 0.55, 5).scale(0.25, 1, 1).rotateX(-0.32),
      dark,
      0,
      kind === "orca" ? 0.95 : 0.72,
      -0.35,
    );
    // pectoral flippers & tail flukes
    for (const e of [-1, 1]) {
      k.add(new SphereGeometry(0.55, 10, 8).scale(1.6, 0.14, 0.5).rotateY(e * -0.35), dark, e * 1.15, -0.15, 0.55);
    }
    k.add(new ConeGeometry(0.85, 0.9, 4).scale(1.65, 0.85, 0.18).rotateX(Math.PI / 2), dark, 0, 0.08, -2.95);
  } else if (kind === "seaturtle") {
    k.add(new SphereGeometry(0.85, 16, 12).scale(1.0, 0.42, 1.25), "#15803d");
    k.add(new SphereGeometry(0.28, 12, 10).scale(0.85, 0.8, 1.2), "#4ade80", 0, 0.12, 1.12);
    for (const e of [-1, 1]) {
      k.add(new SphereGeometry(0.48, 10, 8).scale(1.4, 0.15, 0.48).rotateY(e * -0.3), "#22c55e", e * 0.92, -0.02, 0.32);
    }
  } else {
    // seal on a small sea rock
    k.add(new IcosahedronGeometry(1.15, 1).scale(1.35, 0.48, 1.2), "#64748b", 0, -0.18, 0);
    k.add(new SphereGeometry(0.45, 14, 10).scale(0.85, 0.78, 1.65), "#94a3b8", 0, 0.34, -0.1);
    k.add(new SphereGeometry(0.3, 12, 10), "#cbd5e1", 0, 0.72, 0.46);
    for (const e of [-1, 1]) {
      k.add(new SphereGeometry(0.22, 8, 6).scale(1.2, 0.18, 0.45), "#64748b", e * 0.42, 0.3, 0.25);
      k.add(new SphereGeometry(0.045, 6, 6), "#0f172a", e * 0.11, 0.78, 0.71);
    }
  }
  return k.bake();
}

const whaleRingGeo = new RingGeometry(4.2, 4.75, 40).rotateX(-Math.PI / 2);

export function WhaleSpots() {
  const got = useSea(whalesGotToday);
  const list = useMemo(() => whalesOf(today()), []);
  const geos = useMemo(() => list.map((w) => buildWhaleGeo(w.species.id)), [list]);
  const refs = useRef<(Group | null)[]>([]);

  useFrame(({ clock, camera }) => {
    const t = clock.elapsedTime;
    const { sailing, spotWhale } = useSea.getState();
    list.forEach(({ at: [x, z], species }, i) => {
      const g = refs.current[i];
      if (!g) return;
      g.visible = Math.hypot(camera.position.x - x, camera.position.z - z) < 210;
      if (!g.visible) return;

      const animal = g.children[0];
      const spout = g.children[1];
      const turn = t * 0.35 + i * 1.4;
      if (animal) {
        if (species.id === "humpback" || species.id === "orca") {
          const cycle = (t * 0.55 + i) % (Math.PI * 2);
          const arch = Math.max(-0.45, Math.sin(cycle));
          animal.position.set(Math.cos(turn) * 1.8, arch * 0.95 - 0.15, Math.sin(turn) * 1.8);
          animal.rotation.set(-Math.cos(cycle) * 0.28, -turn, 0);
          if (spout) {
            const blow = Math.max(0, Math.sin(cycle));
            spout.visible = blow > 0.25;
            spout.position.set(animal.position.x, 1.4 + blow * 1.6, animal.position.z);
            spout.scale.set(0.7 + blow * 0.6, blow, 0.7 + blow * 0.6);
          }
        } else if (species.id === "dolphin") {
          const leap = Math.sin(t * 2.1 + i);
          animal.position.set(Math.cos(turn * 2) * 2.2, Math.max(-0.4, leap * 1.4), Math.sin(turn * 2) * 2.2);
          animal.rotation.set(-Math.cos(t * 2.1 + i) * 0.55, -turn * 2, 0);
          if (spout) spout.visible = false;
        } else {
          animal.position.y = Math.sin(t * 1.5 + i) * 0.12;
          animal.rotation.y = Math.sin(t * 0.7 + i) * 0.4;
          if (spout) spout.visible = false;
        }
      }
      if (sailing && Math.hypot(boat.x - x, boat.z - z) < WHALE_REACH) spotWhale(i);
    });
  });

  return (
    <>
      {list.map(({ at, species }, i) => {
        const seen = got.includes(i);
        return (
          <group key={species.id} ref={(el) => void (refs.current[i] = el)} position={[at[0], SEA_Y, at[1]]}>
            <mesh geometry={geos[i]} material={seaMat} scale={species.id === "dolphin" ? 1.35 : 1.15} castShadow raycast={() => null} />
            <mesh visible={false} raycast={() => null}>
              <coneGeometry args={[0.75, 3.2, 10, 1, true]} />
              <meshBasicMaterial color="#e0f2fe" transparent opacity={0.55} depthWrite={false} />
            </mesh>
            <mesh geometry={whaleRingGeo} position={[0, 0.06, 0]} raycast={() => null}>
              <meshBasicMaterial color={seen ? "#bae6fd" : "#38bdf8"} transparent opacity={seen ? 0.25 : 0.65} depthWrite={false} />
            </mesh>
            {!seen && (
              <mesh position={[0, 9, 0]} raycast={() => null}>
                <cylinderGeometry args={[0.35, 1.1, 18, 12, 1, true]} />
                <meshBasicMaterial color="#7dd3fc" transparent opacity={0.26} depthWrite={false} blending={AdditiveBlending} />
              </mesh>
            )}
          </group>
        );
      })}
    </>
  );
}

// ── 3. Floating ocean debris to scoop up by boat ─────────────────────────
const debrisGeo = new Kit()
  .box(0.75, 0.35, 0.55, "#f8fafc", -0.25, 0.05, 0)
  .add(new CylinderGeometry(0.18, 0.18, 0.62, 10).rotateZ(1.1), "#60a5fa", 0.35, 0.08, 0.2)
  .add(new TorusGeometry(0.38, 0.06, 8, 14).rotateX(Math.PI / 2), "#34d399", 0.1, 0.04, -0.22)
  .pole(0.05, 0.05, 0.95, "#f97316", 0, 0.1, 0, 6)
  .add(new SphereGeometry(0.14, 8, 6), "#fbbf24", 0, 1.1, 0)
  .bake();

export function OceanDebris() {
  const got = useSea(debrisGotToday);
  const list = useMemo(() => debrisOf(today()), []);
  const refs = useRef<(Group | null)[]>([]);

  useFrame(({ clock, camera }) => {
    const t = clock.elapsedTime;
    const { sailing, cleanDebris } = useSea.getState();
    list.forEach(({ at: [x, z] }, i) => {
      const g = refs.current[i];
      if (!g) return;
      g.visible = Math.hypot(camera.position.x - x, camera.position.z - z) < 190;
      if (!g.visible) return;
      g.children[0].position.y = Math.sin(t * 1.8 + i * 2) * 0.1;
      g.children[0].rotation.set(Math.sin(t * 1.2 + i) * 0.12, t * 0.25 + i, Math.cos(t * 1.1 + i) * 0.1);
      if (sailing && Math.hypot(boat.x - x, boat.z - z) < DEBRIS_REACH) cleanDebris(i);
    });
  });

  return (
    <>
      {list.map(({ at, item }, i) =>
        got.includes(i) ? null : (
          <group key={item.id} ref={(el) => void (refs.current[i] = el)} position={[at[0], SEA_Y, at[1]]}>
            <mesh geometry={debrisGeo} material={seaMat} scale={1.2} raycast={() => null} />
            <mesh position={[0, 7, 0]} raycast={() => null}>
              <cylinderGeometry args={[0.26, 0.85, 14, 12, 1, true]} />
              <meshBasicMaterial color="#fed7aa" transparent opacity={0.28} depthWrite={false} blending={AdditiveBlending} />
            </mesh>
          </group>
        ),
      )}
    </>
  );
}

// ── 4. Sparkling seashells along the village beach (on foot) ─────────────
function buildShellGeo(id: ShellId, color: string): BufferGeometry {
  const k = new Kit();
  if (id === "conch") {
    k.add(new ConeGeometry(0.28, 0.65, 12).rotateZ(1.25), color, 0, 0.2, 0);
    k.add(new SphereGeometry(0.22, 10, 8), "#ffe4e6", -0.14, 0.2, 0);
  } else if (id === "scallop") {
    k.add(new CylinderGeometry(0.34, 0.12, 0.12, 12).scale(1.15, 1, 0.9), color, 0, 0.12, 0);
  } else if (id === "pearl") {
    k.add(new SphereGeometry(0.3, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI), "#cbd5e1", 0, 0.18, 0);
    k.add(new SphereGeometry(0.13, 10, 8), "#ffffff", 0, 0.22, 0);
  } else if (id === "coral") {
    k.pole(0.08, 0.12, 0.42, color, 0, 0.05, 0, 7);
    k.add(new CylinderGeometry(0.06, 0.09, 0.32, 7).rotateZ(0.6), color, -0.12, 0.26, 0);
    k.add(new CylinderGeometry(0.06, 0.09, 0.32, 7).rotateZ(-0.55), color, 0.12, 0.28, 0);
  } else if (id === "seaglass") {
    k.add(new IcosahedronGeometry(0.26, 0).scale(1.1, 0.65, 0.9), color, 0, 0.18, 0);
  } else {
    k.add(new CylinderGeometry(0.32, 0.34, 0.09, 16), color, 0, 0.1, 0);
  }
  return k.bake();
}

export function BeachShells() {
  const got = useSea(shellsGotToday);
  const list = useMemo(() => shellsOf(today()), []);
  const geos = useMemo(() => list.map((s) => buildShellGeo(s.kind.id, s.kind.color)), [list]);
  const refs = useRef<(Group | null)[]>([]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const { sailing, pickShell } = useSea.getState();
    const panel = useStore.getState().panel;
    list.forEach(({ at: [x, z] }, i) => {
      const g = refs.current[i];
      if (!g) return;
      g.children[0].rotation.y = t * 1.1 + i;
      g.children[0].position.y = 0.08 + Math.sin(t * 2.2 + i) * 0.06;
      if (!sailing && !panel && Math.hypot(myPos.x - x, myPos.z - z) < SHELL_REACH) pickShell(i);
    });
  });

  return (
    <>
      {list.map(({ at, kind }, i) =>
        got.includes(i) ? null : (
          <group key={kind.id} ref={(el) => void (refs.current[i] = el)} position={[at[0], 0, at[1]]}>
            <mesh geometry={geos[i]} material={seaMat} scale={1.25} castShadow raycast={() => null} />
            <mesh position={[0, 2.8, 0]} raycast={() => null}>
              <cylinderGeometry args={[0.14, 0.42, 5.6, 10, 1, true]} />
              <meshBasicMaterial color="#fef08a" transparent opacity={0.25} depthWrite={false} blending={AdditiveBlending} />
            </mesh>
          </group>
        ),
      )}
    </>
  );
}
