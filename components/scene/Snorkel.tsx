"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  ConeGeometry,
  CylinderGeometry,
  IcosahedronGeometry,
  MeshStandardMaterial,
  Object3D,
  RingGeometry,
  SphereGeometry,
  TorusGeometry,
  type BufferGeometry,
  type Group,
  type InstancedMesh,
} from "three";
import { Html } from "@react-three/drei";
import {
  LAGOON_R,
  OBSERVE_REACH,
  REEF_CREATURES,
  creatureAt,
  nearestCreature,
  stepSnorkel,
  type ReefCreature,
  type ReefModelKind,
} from "@/lib/reef";
import { SNORKEL_SPOT } from "@/lib/sea";
import { resetSnorkel, snorkeler, useSea } from "@/lib/seaPlay";
import { useStore } from "@/lib/store";
import { SEA_Y } from "./Islands";
import { Kit } from "./kit";
import { seeded } from "./layout";

/** Input vector [-1..1, -1..1] fed by Player.tsx from keyboard or touch stick while snorkeling. */
export const snorkelMove = { x: 0, z: 0 };

/** World-space position of the snorkeler for Player.tsx and its camera. */
export const snorkelPose = () => ({
  x: SNORKEL_SPOT[0] + snorkeler.x,
  y: SEA_Y + 0.14,
  z: SNORKEL_SPOT[1] + snorkeler.z,
  yaw: snorkeler.yaw,
  speed: snorkeler.speed,
});

const gearMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.35 });
const maskGeo = (() => {
  const k = new Kit();
  // diving mask visor on the forehead/eyes (+z front) and breathing snorkel tube on the right
  k.box(0.54, 0.22, 0.14, "#0284c7", 0, 2.0, 0.34);
  k.box(0.46, 0.15, 0.16, "#bae6fd", 0, 2.0, 0.35);
  k.pole(0.035, 0.035, 0.62, "#facc15", 0.38, 1.92, 0.12, 8);
  k.add(new SphereGeometry(0.055, 8, 6), "#fb7185", 0.38, 2.56, 0.12);
  return k.bake();
})();

/** Cute snorkel mask and breathing tube worn while snorkeling. */
export function SnorkelGear() {
  return <mesh geometry={maskGeo} material={gearMat} raycast={() => null} />;
}

const creatureMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.38 });
const reefMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.72 });

function buildCreatureGeo(c: ReefCreature): BufferGeometry {
  const k = new Kit();
  const id: ReefModelKind = c.id;
  if (id === "clownfish") {
    k.add(new SphereGeometry(0.32, 14, 10).scale(0.55, 0.78, 1.35), c.color);
    for (const z of [-0.14, 0.12]) k.add(new CylinderGeometry(0.24, 0.24, 0.11, 12).rotateX(Math.PI / 2).scale(0.76, 1.04, 1), c.accent, 0, 0, z);
    k.add(new ConeGeometry(0.24, 0.32, 4).scale(0.25, 1, 1).rotateX(Math.PI / 2), c.color, 0, 0, -0.5);
    k.add(new SphereGeometry(0.045, 6, 6), "#0f172a", 0.12, 0.06, 0.28);
    k.add(new SphereGeometry(0.045, 6, 6), "#0f172a", -0.12, 0.06, 0.28);
  } else if (id === "turtle") {
    k.add(new SphereGeometry(0.62, 16, 12).scale(0.95, 0.42, 1.2), "#15803d");
    k.add(new SphereGeometry(0.56, 12, 10).scale(0.88, 0.3, 1.12), "#fde68a", 0, -0.08, 0);
    k.add(new SphereGeometry(0.2, 12, 10).scale(0.85, 0.8, 1.2), "#4ade80", 0, 0.05, 0.82);
    for (const e of [-1, 1]) {
      k.add(new SphereGeometry(0.36, 10, 8).scale(1.3, 0.16, 0.45).rotateY(e * -0.35), "#22c55e", e * 0.68, -0.02, 0.25);
      k.add(new SphereGeometry(0.22, 8, 6).scale(0.9, 0.15, 0.45).rotateY(e * 0.35), "#22c55e", e * 0.42, -0.04, -0.58);
      k.add(new SphereGeometry(0.04, 6, 6), "#0f172a", e * 0.12, 0.09, 0.96);
    }
  } else if (id === "seahorse") {
    k.add(new SphereGeometry(0.22, 12, 10).scale(0.7, 1.25, 0.85), c.color, 0, 0.1, 0);
    k.add(new SphereGeometry(0.16, 10, 8), c.color, 0, 0.44, 0.08);
    k.add(new CylinderGeometry(0.04, 0.07, 0.26, 8).rotateX(Math.PI / 2), c.accent, 0, 0.43, 0.26);
    k.add(new TorusGeometry(0.16, 0.05, 8, 14, Math.PI * 1.4).rotateY(Math.PI / 2), c.color, 0, -0.24, -0.04);
    k.box(0.04, 0.22, 0.14, c.accent, 0, 0.12, -0.18);
  } else if (id === "puffer") {
    k.add(new SphereGeometry(0.44, 16, 12), c.color);
    k.add(new SphereGeometry(0.4, 14, 10), c.accent, 0, -0.07, 0.04);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      k.cone(0.05, 0.14, "#ca8a04", Math.cos(a) * 0.38, Math.sin(a) * 0.28, 0, 5);
    }
    k.add(new ConeGeometry(0.18, 0.24, 4).rotateX(Math.PI / 2), c.color, 0, 0, -0.5);
    for (const e of [-1, 1]) k.add(new SphereGeometry(0.055, 8, 6), "#0f172a", e * 0.18, 0.12, 0.36);
  } else if (id === "starfish") {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      k.add(new ConeGeometry(0.18, 0.62, 6).rotateX(Math.PI / 2).rotateY(a), c.color, Math.sin(a) * 0.24, 0, Math.cos(a) * 0.24);
    }
    k.add(new SphereGeometry(0.22, 10, 8).scale(1, 0.45, 1), c.accent, 0, 0.03, 0);
  } else if (id === "octopus") {
    k.add(new SphereGeometry(0.38, 14, 12).scale(1, 1.15, 1), c.color, 0, 0.24, 0);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      k.add(new CylinderGeometry(0.045, 0.08, 0.56, 8).rotateZ(Math.PI / 2.4).rotateY(a), c.color, Math.cos(a) * 0.36, -0.02, Math.sin(a) * 0.36);
    }
    for (const e of [-1, 1]) k.add(new SphereGeometry(0.055, 8, 6), "#0f172a", e * 0.15, 0.22, 0.34);
  } else if (id === "jellyfish") {
    k.add(new SphereGeometry(0.42, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), c.color, 0, 0.16, 0);
    k.add(new SphereGeometry(0.34, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), c.accent, 0, 0.2, 0);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      k.pole(0.022, 0.015, 0.58, c.accent, Math.cos(a) * 0.2, -0.42, Math.sin(a) * 0.2, 5);
    }
  } else if (id === "crab") {
    k.add(new SphereGeometry(0.36, 14, 10).scale(1.25, 0.52, 0.9), c.color);
    for (const e of [-1, 1]) {
      k.add(new SphereGeometry(0.14, 10, 8).scale(0.8, 0.65, 1.3), c.color, e * 0.44, 0.04, 0.34);
      k.pole(0.025, 0.025, 0.16, "#1e293b", e * 0.14, 0.14, 0.24, 5);
      k.add(new SphereGeometry(0.045, 6, 6), "#0f172a", e * 0.14, 0.31, 0.24);
      for (let l = -1; l <= 1; l++) k.box(0.28, 0.05, 0.05, c.color, e * 0.48, -0.06, l * 0.16);
    }
  } else if (id === "manta") {
    k.add(new SphereGeometry(0.65, 16, 10).scale(1.95, 0.16, 1.15), c.color);
    k.add(new SphereGeometry(0.58, 12, 8).scale(1.75, 0.12, 1.0), c.accent, 0, -0.04, 0);
    k.pole(0.02, 0.045, 1.1, c.color, 0, 0, -0.95, 6);
    for (const e of [-1, 1]) k.box(0.1, 0.06, 0.32, c.color, e * 0.26, 0, 0.72);
  } else {
    // whaleshark: wide gentle spotted giant
    k.add(new SphereGeometry(0.75, 18, 12).scale(0.85, 0.55, 2.05), c.color);
    k.add(new SphereGeometry(0.68, 14, 10).scale(0.78, 0.42, 1.9), c.accent, 0, -0.1, 0.05);
    k.add(new ConeGeometry(0.32, 0.55, 4).scale(0.25, 1, 1), c.color, 0, 0.52, -0.1);
    k.add(new ConeGeometry(0.45, 0.62, 4).scale(0.22, 1.25, 1).rotateX(Math.PI / 2), c.color, 0, 0.08, -1.62);
    for (const e of [-1, 1]) {
      k.add(new SphereGeometry(0.38, 10, 8).scale(1.45, 0.14, 0.52).rotateY(e * -0.3), c.color, e * 0.74, -0.08, 0.35);
      for (const z of [-0.7, -0.2, 0.3, 0.75]) k.add(new SphereGeometry(0.055, 6, 6), "#ffffff", e * 0.34, 0.25, z);
    }
  }
  return k.bake();
}

function buildCoralLagoon() {
  const k = new Kit();
  const rnd = seeded(909);
  // Bright shallow sandy floor slightly under the water surface so colors pop clearly
  k.pole(LAGOON_R + 6, LAGOON_R + 8, 0.3, "#7dd3fc", 0, -1.85, 0, 48);
  k.pole(LAGOON_R + 2, LAGOON_R + 3, 0.22, "#bae6fd", 0, -1.62, 0, 48);

  const coralColors = ["#fb7185", "#f97316", "#c084fc", "#facc15", "#2dd4bf", "#f472b6"];
  for (let i = 0; i < 48; i++) {
    const a = rnd() * Math.PI * 2;
    const r = 3 + Math.sqrt(rnd()) * (LAGOON_R - 2);
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    const color = coralColors[i % coralColors.length];
    k.frame([x, z], rnd() * Math.PI * 2, -1.4);
    const kind = i % 3;
    if (kind === 0) {
      // brain coral dome
      const s = 0.65 + rnd() * 0.65;
      k.add(new IcosahedronGeometry(s, 1).scale(1.1, 0.75, 1.1), color, 0, s * 0.5, 0);
    } else if (kind === 1) {
      // branching staghorn coral
      k.pole(0.12, 0.18, 1.1, color, 0, 0, 0, 7);
      k.add(new CylinderGeometry(0.08, 0.11, 0.8, 7).rotateZ(0.55), color, -0.25, 0.65, 0);
      k.add(new CylinderGeometry(0.08, 0.11, 0.8, 7).rotateZ(-0.5), color, 0.25, 0.7, 0.1);
    } else {
      // sea rock + swaying kelp stalks
      k.add(new IcosahedronGeometry(0.75, 0).scale(1.3, 0.6, 1), "#64748b", 0, 0.2, 0);
      k.pole(0.06, 0.09, 1.45, "#10b981", 0.2, 0.2, -0.1, 6);
      k.pole(0.05, 0.08, 1.2, "#34d399", -0.22, 0.2, 0.15, 6);
    }
  }
  // Ring of boundary reef buoys around the lagoon perimeter
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    k.frame([Math.cos(a) * (LAGOON_R + 1.2), Math.sin(a) * (LAGOON_R + 1.2)], 0, 0);
    k.add(new SphereGeometry(0.32, 10, 8), i % 2 ? "#f8fafc" : "#38bdf8", 0, 0.05, 0);
  }
  return k.bake();
}

const BUBBLES = 56;
const bubbleGeo = new SphereGeometry(0.1, 8, 6);
const ringGeo = new RingGeometry(1.15, 1.42, 32).rotateX(-Math.PI / 2);
const o = new Object3D();

export function SnorkelScene() {
  return useStore((s) => s.panel === "snorkel") ? <Lagoon /> : null;
}

function Lagoon() {
  const reef = useSea((s) => s.reef);
  const lagoonGeo = useMemo(buildCoralLagoon, []);
  const creatureGeos = useMemo(() => REEF_CREATURES.map(buildCreatureGeo), []);
  const refs = useRef<(Group | null)[]>([]);
  const ringRef = useRef<Group>(null);
  const bubblesRef = useRef<InstancedMesh>(null);

  useEffect(() => {
    resetSnorkel();
    return () => {
      snorkelMove.x = 0;
      snorkelMove.z = 0;
      resetSnorkel();
    };
  }, []);

  useFrame(({ clock }, raw) => {
    const dt = Math.min(raw, 0.1);
    const t = clock.elapsedTime;
    stepSnorkel(snorkeler, snorkelMove.x, snorkelMove.z, dt);

    REEF_CREATURES.forEach((c, i) => {
      const g = refs.current[i];
      if (!g) return;
      const p = creatureAt(c, snorkeler.t, i);
      g.position.set(p.x, -1.35 + p.y, p.z);
      g.rotation.set(0, p.yaw, Math.sin(t * 2.5 + i) * 0.06);
    });

    const near = nearestCreature(snorkeler);
    if (ringRef.current) {
      const idx = REEF_CREATURES.findIndex((c) => c.id === near.creature.id);
      const p = creatureAt(near.creature, snorkeler.t, idx);
      ringRef.current.visible = near.dist <= OBSERVE_REACH;
      ringRef.current.position.set(p.x, 0.06, p.z);
      ringRef.current.scale.setScalar(1 + Math.sin(t * 4) * 0.08);
    }

    const b = bubblesRef.current;
    if (b) {
      for (let i = 0; i < BUBBLES; i++) {
        const u = ((t * 0.48 + i * 0.19) % 1);
        const c = REEF_CREATURES[i % REEF_CREATURES.length];
        const bx = i < 16 ? snorkeler.x + Math.sin(i * 2.3 + t) * 0.5 : c.home[0] + Math.sin(i * 4.1) * 1.6;
        const bz = i < 16 ? snorkeler.z + Math.cos(i * 2.3 + t) * 0.5 : c.home[1] + Math.cos(i * 3.7) * 1.6;
        o.position.set(bx, -1.2 + u * 1.45, bz);
        o.scale.setScalar((0.6 + (i % 4) * 0.3) * Math.sin(u * Math.PI));
        o.updateMatrix();
        b.setMatrixAt(i, o.matrix);
      }
      b.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group position={[SNORKEL_SPOT[0], SEA_Y, SNORKEL_SPOT[1]]}>
      <mesh geometry={lagoonGeo} material={reefMat} receiveShadow raycast={() => null} />
      {REEF_CREATURES.map((c, i) => {
        const seen = (reef[c.id] ?? 0) > 0;
        return (
          <group key={c.id} ref={(el) => void (refs.current[i] = el)}>
            <mesh geometry={creatureGeos[i]} material={creatureMat} scale={1.35} castShadow raycast={() => null} />
            <Html position={[0, 1.05, 0]} center distanceFactor={16} zIndexRange={[6, 0]} style={{ pointerEvents: "none" }}>
              <div
                className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-extrabold shadow ${
                  seen ? "bg-white/90 text-slate-800" : "bg-amber-300/95 text-amber-950"
                }`}
              >
                {c.emoji} {c.name} {!seen && "NEW"}
              </div>
            </Html>
          </group>
        );
      })}
      <group ref={ringRef} visible={false}>
        <mesh geometry={ringGeo} raycast={() => null}>
          <meshBasicMaterial color="#fde047" transparent opacity={0.85} depthWrite={false} />
        </mesh>
      </group>
      <instancedMesh ref={bubblesRef} args={[bubbleGeo, undefined, BUBBLES]} frustumCulled={false} raycast={() => null}>
        <meshBasicMaterial color="#e0f2fe" transparent opacity={0.72} depthWrite={false} />
      </instancedMesh>
    </group>
  );
}
