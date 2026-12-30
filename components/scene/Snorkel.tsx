"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  BufferAttribute,
  CircleGeometry,
  Color,
  MeshStandardMaterial,
  Object3D,
  RingGeometry,
  SphereGeometry,
  TorusGeometry,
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
} from "@/lib/reef";
import { SNORKEL_SPOT } from "@/lib/sea";
import { resetSnorkel, snorkeler, useSea } from "@/lib/seaPlay";
import { useStore } from "@/lib/store";
import { SEA_Y } from "./Islands";
import { Kit } from "./kit";
import { ground } from "./materials";
import { coralGeo, reefGeo } from "./seaModels";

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

const creatureMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.34 });
const reefMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.72 });

const reefFloor = ground("lawn", { vertexColors: true });

/** Sand in low drifts, a little deeper toward the rim. */
function floorGeo() {
  const g = new CircleGeometry(LAGOON_R + 9, 72).rotateX(-Math.PI / 2);
  const n = g.getAttribute("position").count;
  const sand = new Color("#c4c6a4");
  g.setAttribute("color", new BufferAttribute(new Float32Array(Array.from({ length: n }, () => [sand.r, sand.g, sand.b]).flat()), 3));
  g.setAttribute("aLawn", new BufferAttribute(new Float32Array(n), 1));
  return g;
}

/** Buoys round the edge of the reef. */
function buoysGeo() {
  const k = new Kit();
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    k.frame([Math.cos(a) * (LAGOON_R + 1.2), Math.sin(a) * (LAGOON_R + 1.2)]);
    k.add(new SphereGeometry(0.32, 16, 12), i % 2 ? "#eceae4" : "#c4552f", 0, 0.05, 0);
    k.add(new TorusGeometry(0.32, 0.03, 6, 20).rotateX(Math.PI / 2), "#2a333b", 0, 0.05, 0);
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
  const [floor, corals, buoys] = useMemo(() => [floorGeo(), coralGeo(LAGOON_R), buoysGeo()], []);
  const creatureGeos = useMemo(() => REEF_CREATURES.map((c) => reefGeo(c.id, c.color, c.accent)), []);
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
      <mesh geometry={floor} material={reefFloor} position={[0, -1.75, 0]} receiveShadow raycast={() => null} />
      <mesh geometry={corals} material={reefMat} position={[0, -1.72, 0]} castShadow receiveShadow raycast={() => null} />
      <mesh geometry={buoys} material={gearMat} raycast={() => null} />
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
          <meshBasicMaterial color="#fde047" transparent opacity={0.6} depthWrite={false} />
        </mesh>
      </group>
      <instancedMesh ref={bubblesRef} args={[bubbleGeo, undefined, BUBBLES]} frustumCulled={false} raycast={() => null}>
        <meshBasicMaterial color="#e0f2fe" transparent opacity={0.4} depthWrite={false} />
      </instancedMesh>
    </group>
  );
}
