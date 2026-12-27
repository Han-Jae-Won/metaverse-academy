"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  CircleGeometry,
  CylinderGeometry,
  MeshStandardMaterial,
  Object3D,
  RingGeometry,
  SphereGeometry,
  type Group,
  type InstancedMesh,
} from "three";
import { SWIM_SPOT } from "@/lib/sea";
import { resetSwim, stepSwimFrame, swimmer, useSea } from "@/lib/seaPlay";
import { useStore } from "@/lib/store";
import { COURSE_LEN, GATE_HALF, LANE_HALF } from "@/lib/swim";
import { SEA_Y } from "./Islands";
import { Kit } from "./kit";

/** World-space position of the sea swimmer for Player.tsx and its chase camera. */
export const swimPose = () => ({
  x: SWIM_SPOT[0] + swimmer.race.x,
  y: SEA_Y + 0.14,
  z: SWIM_SPOT[1] - swimmer.race.z,
  yaw: Math.PI - swimmer.race.vx * 0.045,
  speed: Math.min(1, swimmer.race.speed / 9),
});

const buoyMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.4 });

const redBuoyGeo = new Kit()
  .pole(0.45, 0.56, 0.5, "#ef4444", 0, -0.15, 0, 14)
  .pole(0.32, 0.45, 0.28, "#f8fafc", 0, 0.35, 0, 14)
  .pole(0.12, 0.3, 0.52, "#ef4444", 0, 0.63, 0, 14)
  .add(new SphereGeometry(0.16, 10, 8), "#facc15", 0, 1.25, 0)
  .bake();

const greenBuoyGeo = new Kit()
  .pole(0.45, 0.56, 0.5, "#10b981", 0, -0.15, 0, 14)
  .pole(0.32, 0.45, 0.28, "#f8fafc", 0, 0.35, 0, 14)
  .pole(0.12, 0.3, 0.52, "#10b981", 0, 0.63, 0, 14)
  .add(new SphereGeometry(0.18, 10, 8), "#fef08a", 0, 1.25, 0)
  .bake();

const jellyGeo = new Kit()
  .add(new SphereGeometry(0.62, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), "#f472b6", 0, 0.12, 0)
  .add(new SphereGeometry(0.48, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), "#fbcfe8", 0, 0.16, 0)
  .bake();

const currentGeo = new RingGeometry(0.95, 1.45, 24).rotateX(-Math.PI / 2);
const foamGeo = new CircleGeometry(0.55, 12).rotateX(-Math.PI / 2);

function buildCourseFrame() {
  const k = new Kit();
  // Floating lane rope floats on left and right boundaries
  for (let z = 0; z <= COURSE_LEN; z += 4.5) {
    const color = Math.floor(z / 4.5) % 2 === 0 ? "#f8fafc" : "#38bdf8";
    for (const side of [-1, 1]) {
      k.add(
        new CylinderGeometry(0.16, 0.16, 0.72, 10).rotateX(Math.PI / 2),
        color,
        side * (LANE_HALF + 0.8),
        0.04,
        -z,
      );
    }
  }
  // Finish arch at the north end of the lane (-COURSE_LEN)
  k.frame([0, -COURSE_LEN]);
  for (const side of [-1, 1]) {
    k.pole(1.1, 1.2, 0.35, "#facc15", side * (LANE_HALF + 0.8), -0.1, 0, 16);
    k.pole(0.24, 0.28, 5.2, "#0284c7", side * (LANE_HALF + 0.8), 0.2, 0, 12);
  }
  k.box((LANE_HALF + 1.1) * 2, 0.85, 0.45, "#facc15", 0, 5.4, 0);
  for (let i = -5; i <= 5; i++) {
    k.box(1.1, 0.55, 0.5, i % 2 === 0 ? "#0f172a" : "#ffffff", i * 1.5, 5.4, 0);
  }
  return k.bake();
}

const SPLASHES = 28;
const o = new Object3D();

export function SwimScene() {
  return useStore((s) => s.panel === "swim") ? <Course /> : null;
}

function Course() {
  const frameGeo = useMemo(buildCourseFrame, []);
  const gateRefs = useRef<(Group | null)[]>([]);
  const hazardRefs = useRef<(Group | null)[]>([]);
  const foamRef = useRef<InstancedMesh>(null);
  const puffs = useRef(Array.from({ length: SPLASHES }, () => ({ x: 0, z: 0, age: 9 })));
  const nextPuff = useRef(0);
  const puffTimer = useRef(0);

  // Force re-mount of gate/hazard groups when a new race begins
  const swimPhase = useSea((s) => s.swimPhase);
  void swimPhase;

  useEffect(() => {
    resetSwim();
    return () => {
      swimmer.steer = 0;
      resetSwim();
    };
  }, []);

  useFrame(({ clock }, raw) => {
    const dt = Math.min(raw, 0.1);
    const t = clock.elapsedTime;
    stepSwimFrame(dt);

    const r = swimmer.race;
    r.gates.forEach((g, i) => {
      const grp = gateRefs.current[i];
      if (!grp) return;
      grp.position.set(g.x, Math.sin(t * 2 + i) * 0.06, -g.z);
      const redMesh = grp.children[0];
      const greenMesh = grp.children[1];
      if (redMesh && greenMesh) {
        redMesh.visible = !g.passed;
        greenMesh.visible = g.passed;
      }
    });

    r.hazards.forEach((h, i) => {
      const grp = hazardRefs.current[i];
      if (!grp) return;
      grp.visible = !h.hit;
      grp.position.set(h.x, h.kind === "jelly" ? Math.sin(t * 2.6 + i) * 0.08 : 0.05, -h.z);
      if (h.kind === "current") grp.scale.setScalar(1 + Math.sin(t * 4 + i) * 0.1);
    });

    const f = foamRef.current;
    if (f) {
      puffTimer.current += dt * (2 + r.speed * 0.9);
      if (useSea.getState().swimPhase === "race" && puffTimer.current > 0.25) {
        puffTimer.current = 0;
        const p = puffs.current[(nextPuff.current = (nextPuff.current + 1) % SPLASHES)];
        p.x = r.x + (Math.random() - 0.5) * 0.65;
        p.z = -r.z + 0.9;
        p.age = 0;
      }
      puffs.current.forEach((p, i) => {
        p.age += dt / 1.1;
        const s = p.age >= 1 ? 0 : (0.4 + p.age * 0.9) * (1 - p.age);
        o.position.set(p.x, 0.04 + i * 0.0005, p.z);
        o.scale.set(s, 1, s);
        o.updateMatrix();
        f.setMatrixAt(i, o.matrix);
      });
      f.instanceMatrix.needsUpdate = true;
    }
  });

  const r = swimmer.race;
  return (
    <group position={[SWIM_SPOT[0], SEA_Y, SWIM_SPOT[1]]}>
      <mesh geometry={frameGeo} material={buoyMat} castShadow raycast={() => null} />
      {r.gates.map((g, i) => (
        <group key={i} ref={(el) => void (gateRefs.current[i] = el)} position={[g.x, 0, -g.z]}>
          <group>
            <mesh geometry={redBuoyGeo} material={buoyMat} position={[-GATE_HALF, 0, 0]} castShadow raycast={() => null} />
            <mesh geometry={redBuoyGeo} material={buoyMat} position={[GATE_HALF, 0, 0]} castShadow raycast={() => null} />
          </group>
          <group visible={false}>
            <mesh geometry={greenBuoyGeo} material={buoyMat} position={[-GATE_HALF, 0, 0]} castShadow raycast={() => null} />
            <mesh geometry={greenBuoyGeo} material={buoyMat} position={[GATE_HALF, 0, 0]} castShadow raycast={() => null} />
          </group>
        </group>
      ))}
      {r.hazards.map((h, i) => (
        <group key={i} ref={(el) => void (hazardRefs.current[i] = el)} position={[h.x, 0, -h.z]}>
          {h.kind === "current" ? (
            <mesh geometry={currentGeo} raycast={() => null}>
              <meshBasicMaterial color="#fde047" transparent opacity={0.8} depthWrite={false} />
            </mesh>
          ) : (
            <mesh geometry={jellyGeo} material={buoyMat} raycast={() => null} />
          )}
        </group>
      ))}
      <instancedMesh ref={foamRef} args={[foamGeo, undefined, SPLASHES]} frustumCulled={false} raycast={() => null}>
        <meshBasicMaterial color="#f0fdfa" transparent opacity={0.55} depthWrite={false} />
      </instancedMesh>
    </group>
  );
}
