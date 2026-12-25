"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { CircleGeometry, MeshBasicMaterial, Object3D, type Group, type InstancedMesh, type Mesh } from "three";
import { BALL_R } from "@/lib/golf";
import { ballAt, golf, isGolf, stance, stepGolf, useLeisure } from "@/lib/leisure";
import { myPos } from "@/lib/multiplayer";
import { useStore } from "@/lib/store";

const DOTS = 16;
const dotGeo = new CircleGeometry(0.1, 14).rotateX(-Math.PI / 2);
const dotMat = new MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.9, depthWrite: false });

/** The ball in play and the line that shows how far a shot would go. Runs the round while the golf strip is open. */
export function GolfBall() {
  const playing = useStore((s) => isGolf(s.panel));
  return playing ? <InPlay /> : null;
}

function InPlay() {
  const ball = useRef<Group>(null);
  const skin = useRef<Mesh>(null);
  const dots = useRef<InstancedMesh>(null);
  const tip = useRef<Mesh>(null);
  const o = useMemo(() => new Object3D(), []);
  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.1);
    const s = stance();
    stepGolf(dt, Math.hypot(myPos.x - s.pos[0], myPos.z - s.pos[1]) < 0.15);
    const { phase } = useLeisure.getState();
    const [x, z] = ballAt();
    const b = golf.ball;
    if (ball.current) {
      ball.current.visible = b.state !== "water";
      ball.current.position.set(x, b.state === "in" ? -0.05 : BALL_R + 0.03, z);
    }
    if (skin.current) {
      skin.current.rotation.x += (b.vz * dt) / BALL_R / 3;
      skin.current.rotation.z -= (b.vx * dt) / BALL_R / 3;
    }
    const m = dots.current;
    if (!m || !tip.current) return;
    const show = phase === "aim" || phase === "charge";
    m.visible = tip.current.visible = show;
    if (!show) return;
    // aiming: a line to the target distance. holding: as far as the ball would roll.
    const reach = phase === "charge" ? golf.power * golf.range : Math.min(golf.range, Math.hypot(golf.target[0] - b.x, golf.target[1] - b.z));
    const fx = Math.sin(golf.yaw);
    const fz = Math.cos(golf.yaw);
    for (let i = 0; i < DOTS; i++) {
      const d = 0.45 + ((i + 0.5) / DOTS) * Math.max(0, reach - 0.45);
      o.position.set(x + fx * d, 0.06, z + fz * d);
      o.scale.setScalar(phase === "charge" ? 1.35 : 0.9);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
    tip.current.position.set(x + fx * reach, 0.065, z + fz * reach);
    tip.current.rotation.y = golf.yaw;
  });
  return (
    <>
      <group ref={ball}>
        <mesh ref={skin} castShadow>
          <sphereGeometry args={[BALL_R, 18, 14]} />
          <meshStandardMaterial color="#ff5a3c" roughness={0.35} emissive="#ff5a3c" emissiveIntensity={0.25} />
        </mesh>
      </group>
      <instancedMesh ref={dots} args={[dotGeo, dotMat, DOTS]} frustumCulled={false} raycast={() => null} renderOrder={2} />
      <mesh ref={tip} raycast={() => null} renderOrder={2} geometry={tipGeo}>
        <meshBasicMaterial color="#ffd23f" transparent opacity={0.95} depthWrite={false} />
      </mesh>
    </>
  );
}
/** Triangle on the ground, pointing along +z. */
const tipGeo = new CircleGeometry(0.42, 3).rotateZ(-Math.PI / 2).rotateX(-Math.PI / 2);
