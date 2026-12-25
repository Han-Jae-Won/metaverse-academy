"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { BufferGeometry, CircleGeometry, CylinderGeometry, DoubleSide, Float32BufferAttribute, MeshStandardMaterial, Object3D, SphereGeometry, type Group, type InstancedMesh } from "three";
import { AdditiveBlending } from "three";
import { BERTH, BOARD, BOTTLE_REACH, SURF_ENTRY, bottlesOf, landing } from "@/lib/sea";
import { boat, bottlesGotToday, useSea } from "@/lib/seaPlay";
import { myPos } from "@/lib/multiplayer";
import { today, useStore } from "@/lib/store";
import { useStudy } from "@/lib/study";
import { NearLabel, SEA_Y } from "./Islands";
import { Kit } from "./kit";
import { resolveCollision } from "./layout";
import { SpotRing, furnitureMat } from "./Plaza";
import { joystick, moveTarget, teleportRequest } from "./Player";
import { useTrip } from "./Trip";

const WHITE = "#f8f3e9";
const OAK = "#b07f52";
/** Height of the boat's floor, where you sit. */
export const DECK_Y = SEA_Y + 0.42;
const sailMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.75, side: DoubleSide });

/** Sail between the mast and the bow, a little full of wind. It is seen edge-on from behind, so it never hides the view. */
function sail(z0: number, z1: number, y0: number, y1: number, belly: number) {
  const N = 6;
  const at = (i: number, j: number) => {
    const u = i / N;
    const w = (j / N) * (1 - u);
    return [Math.sin(w * Math.PI) * (1 - u) * belly, y0 + (y1 - y0) * u, z0 + (z1 - z0) * w];
  };
  const pos: number[] = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (const [a, b] of [[0, 0], [0, 1], [1, 0], [1, 0], [0, 1], [1, 1]]) pos.push(...at(i + a, j + b));
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new Float32BufferAttribute(new Array((pos.length / 3) * 2).fill(0), 2));
  g.computeVertexNormals();
  return g;
}

/** Draws the front half in to a bow. */
function bow<T extends BufferGeometry>(g: T): T {
  const p = g.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    const u = Math.max(0, p.getZ(i) / 2.7);
    p.setX(i, p.getX(i) * (1 - u * u * 0.6));
    p.setZ(i, p.getZ(i) * (1 + u * u * 0.16));
  }
  g.computeVertexNormals();
  return g;
}

function boatGeometry(tone: string) {
  const k = new Kit();
  k.add(bow(new SphereGeometry(1, 28, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(1.1, 0.8, 2.7)), tone, 0, 0.5, 0);
  k.add(bow(new CylinderGeometry(1, 1, 0.14, 28, 1, true).scale(1.14, 1, 2.76)), WHITE, 0, 0.52, 0);
  k.add(bow(new CylinderGeometry(1, 1, 0.05, 28).scale(1.02, 1, 2.6)), "#d9b98f", 0, 0.38, 0);
  k.box(1.7, 0.1, 0.5, OAK, 0, 0.56, -1.15);
  k.box(0.1, 0.7, 0.45, OAK, 0, 0.3, -2.75);
  k.pole(0.06, 0.08, 4.7, OAK, 0, 0.4, 0.25, 8);
  k.box(0.07, 0.07, 2.2, OAK, 0, 1.05, 1.35);
  k.add(sail(0.32, 2.4, 1.12, 4.8, 0.42), WHITE);
  k.add(new CylinderGeometry(0.01, 0.34, 0.02, 3).rotateX(Math.PI / 2).rotateY(Math.PI / 2), tone, 0, 5.05, 0);
  return k.bake();
}

/** A sailing boat floating at the origin, pointing along +z. */
export function SailBoat({ tone }: { tone: string }) {
  const geo = useMemo(() => boatGeometry(tone), [tone]);
  return <mesh geometry={geo} material={sailMat} position={[0, -0.42, 0]} castShadow raycast={() => null} />;
}

/** How a boat rocks at time t. */
export const rock = (t: number) => ({ y: Math.sin(t * 1.5) * 0.07, pitch: Math.sin(t * 1.2) * 0.035, roll: Math.sin(t * 0.9 + 1) * 0.045 });

// ── getting on and off ───────────────────────────────────────────────────
const fade = () => useTrip.setState((s) => ({ cut: s.cut + 1 }));

export function boardBoat() {
  const s = useSea.getState();
  if (s.sailing) return;
  Object.assign(boat, s.moored && Math.hypot(myPos.x - BOARD[0], myPos.z - BOARD[1]) > 6 ? s.moored.boat : BERTH, { v: 0 });
  moveTarget.current = null;
  useStudy.getState().stop();
  useSea.setState({ sailing: true, moored: null, knowsBoat: true });
  if (!s.knowsBoat) useStore.getState().showToast(joystick.touch ? "⛵ 조이스틱을 위로 밀면 나아가고, 좌우로 밀면 돌아요" : "⛵ ↑ 나아가기, ← → 돌기, Shift 빠르게");
}

/** Step out where the boat is now. It waits there for you. */
export function goAshore() {
  const spot = landing(boat.x, boat.z);
  if (!spot || !useSea.getState().sailing) return;
  if (spot.at === BOARD) return backToJetty(false);
  const at = resolveCollision(...spot.at);
  teleportRequest.current = at;
  // bow to the sea, ready to leave
  useSea.setState({ sailing: false, moored: { boat: { x: boat.x, z: boat.z, yaw: Math.atan2(boat.x - at[0], boat.z - at[1]), v: 0 }, spot: at } });
}

export function backToJetty(far = true) {
  if (far) fade();
  teleportRequest.current = [...BOARD];
  useSea.setState({ sailing: false, moored: null });
}

// ── on the water ─────────────────────────────────────────────────────────
const TRAIL = 46;
const foamGeo = new CircleGeometry(1, 14).rotateX(-Math.PI / 2);
const o = new Object3D();

/** White water left behind by the boat you steer. */
export function Wake() {
  const m = useRef<InstancedMesh>(null);
  const puffs = useRef(Array.from({ length: TRAIL }, () => ({ x: 0, z: 0, age: 9, side: 1 })));
  const next = useRef(0);
  const gone = useRef(0);
  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.1);
    if (!m.current) return;
    if (useSea.getState().sailing && boat.v > 2 && (gone.current += boat.v * dt) > 0.62) {
      gone.current = 0;
      const p = puffs.current[(next.current = (next.current + 1) % TRAIL)];
      p.side = -p.side;
      const back = 2.3;
      p.x = boat.x - Math.sin(boat.yaw) * back + Math.cos(boat.yaw) * 0.5 * p.side;
      p.z = boat.z - Math.cos(boat.yaw) * back - Math.sin(boat.yaw) * 0.5 * p.side;
      p.age = 0;
    }
    puffs.current.forEach((p, i) => {
      p.age += dt / 1.7;
      const k = p.age >= 1 ? 0 : (0.35 + p.age * 1.1) * Math.min(1, (1 - p.age) * 2.2);
      o.position.set(p.x, SEA_Y + 0.035 + i * 0.0006, p.z);
      o.scale.set(k, 1, k);
      o.updateMatrix();
      m.current!.setMatrixAt(i, o.matrix);
    });
    m.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={m} args={[foamGeo, undefined, TRAIL]} frustumCulled={false} raycast={() => null}>
      <meshBasicMaterial color="#f4fbfb" transparent opacity={0.3} depthWrite={false} />
    </instancedMesh>
  );
}

/** The boat you left on another shore, with the circle to get back in. */
export function MooredBoat({ tone }: { tone: string }) {
  const moored = useSea((s) => s.moored);
  const near = useStore((s) => s.nearby === "boat");
  const g = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (!g.current) return;
    const r = rock(clock.elapsedTime);
    g.current.position.y = DECK_Y + r.y;
    g.current.rotation.z = r.roll;
  });
  if (!moored) return null;
  return (
    <>
      <group ref={g} position={[moored.boat.x, DECK_Y, moored.boat.z]} rotation={[0, moored.boat.yaw, 0, "YXZ"]}>
        <SailBoat tone={tone} />
      </group>
      <SpotRing at={moored.spot} near={near} />
    </>
  );
}

/** At the north beach: your boat at the jetty, the board rack, and the circles to start from. */
export function SeaSports({ tone }: { tone: string }) {
  const home = useSea((s) => !s.sailing && !s.moored);
  const nearBoat = useStore((s) => s.nearby === "boat");
  const nearSurf = useStore((s) => s.nearby === "surf");
  const g = useRef<Group>(null);
  const rack = useMemo(() => {
    const k = new Kit();
    k.frame([SURF_ENTRY[0] - 0.4, SURF_ENTRY[1] - 2.2]);
    for (const x of [-1.5, 1.5]) k.pole(0.07, 0.08, 1.35, OAK, x, 0, 0, 8);
    k.box(3.3, 0.1, 0.12, OAK, 0, 1.25, 0);
    ["#e9b44c", "#2f7f79", "#c8553d", "#5b6fb0"].forEach((c, i) => {
      const x = -1.1 + i * 0.72;
      k.add(new SphereGeometry(1, 14, 10).scale(0.29, 1.15, 0.06).rotateX(-0.12), c, x, 1.12, 0.16);
      k.add(new SphereGeometry(1, 10, 8).scale(0.05, 1.05, 0.068).rotateX(-0.12), WHITE, x, 1.12, 0.165);
    });
    return k.bake();
  }, []);
  useFrame(({ clock }) => {
    if (!g.current) return;
    const r = rock(clock.elapsedTime);
    g.current.position.y = DECK_Y + r.y;
    g.current.rotation.set(r.pitch, BERTH.yaw, r.roll);
  });
  return (
    <>
      <mesh geometry={rack} material={furnitureMat} castShadow raycast={() => null} />
      <SpotRing at={SURF_ENTRY} near={nearSurf} />
      <SpotRing at={BOARD} r={1.1} near={nearBoat} />
      <NearLabel at={[SURF_ENTRY[0], SURF_ENTRY[1] - 2]} y={3.4} within={34}>
        <span>🏄</span> 서핑
      </NearLabel>
      <NearLabel at={BOARD} y={3.6} within={34}>
        <span>⛵</span> 배 타기
      </NearLabel>
      {home && (
        <group ref={g} position={[BERTH.x - 1.7, DECK_Y, BERTH.z + 3]} rotation={[0, BERTH.yaw, 0, "YXZ"]}>
          <SailBoat tone={tone} />
        </group>
      )}
    </>
  );
}

const bottleGeo = new Kit()
  .add(new CylinderGeometry(0.42, 0.42, 1.1, 14), "#7fc4a5", 0, 0.1, 0)
  .add(new SphereGeometry(0.42, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), "#7fc4a5", 0, 0.65, 0)
  .add(new CylinderGeometry(0.15, 0.18, 0.5, 10), "#8fd0b2", 0, 1.2, 0)
  .add(new CylinderGeometry(0.17, 0.14, 0.26, 10), "#a8703f", 0, 1.52, 0)
  .add(new CylinderGeometry(0.435, 0.435, 0.55, 14), "#f7ecd0", 0, 0.12, 0)
  .bake();

/** Today's bottles with a letter inside, each under a beam of light. Sail into one to read it. */
export function Bottles() {
  const got = useSea(bottlesGotToday);
  const list = useMemo(() => bottlesOf(today()), []);
  const refs = useRef<(Group | null)[]>([]);
  useFrame(({ clock, camera }) => {
    const t = clock.elapsedTime;
    const { sailing, collect } = useSea.getState();
    list.forEach(({ at: [x, z] }, i) => {
      const g = refs.current[i];
      if (!g) return;
      g.visible = Math.hypot(camera.position.x - x, camera.position.z - z) < 190;
      if (!g.visible) return;
      g.children[0].position.y = Math.sin(t * 1.7 + i) * 0.12;
      g.children[0].rotation.set(0.5 + Math.sin(t * 1.1 + i) * 0.15, t * 0.4 + i, 0.35);
      if (sailing && Math.hypot(boat.x - x, boat.z - z) < BOTTLE_REACH) collect(i);
    });
  });
  return list.map(({ at }, i) =>
    got.includes(i) ? null : (
      <group key={i} ref={(el) => void (refs.current[i] = el)} position={[at[0], SEA_Y, at[1]]}>
        <mesh geometry={bottleGeo} scale={1.25} raycast={() => null}>
          <meshStandardMaterial vertexColors roughness={0.25} metalness={0.1} />
        </mesh>
        <mesh position={[0, 8, 0]} raycast={() => null}>
          <cylinderGeometry args={[0.3, 0.9, 16, 12, 1, true]} />
          <meshBasicMaterial color="#c9fff0" transparent opacity={0.3} depthWrite={false} blending={AdditiveBlending} />
        </mesh>
      </group>
    ),
  );
}
