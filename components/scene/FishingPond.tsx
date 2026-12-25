"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CircleGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DodecahedronGeometry,
  Line,
  LineBasicMaterial,
  Object3D,
  RingGeometry,
  SphereGeometry,
  type Group,
  type InstancedMesh,
  type Mesh,
  type MeshStandardMaterial,
} from "three";
import { reel, useFishing, type FishingPhase } from "@/lib/fishing";
import { myPos } from "@/lib/multiplayer";
import { useStore } from "@/lib/store";
import { ROD_TIP } from "./Avatar";
import { bake, type Part } from "./bake";
import { FISHING_ENTRY, FISHING_POS, FISHING_RADIUS as R, seeded } from "./layout";
import { PlaceLabel, SpotRing, furnitureMat } from "./Plaza";

const flat = [-Math.PI / 2, 0, 0] as [number, number, number];
const WATER_Y = 0.035;
const DECK_W = 7.6;

/** Bank, deck, plants and signpost, all in one mesh. The pond's own space: water in the middle, deck toward -z. */
function pondGeometry() {
  const parts: Part[] = [];
  const rnd = seeded(77);
  parts.push({ geo: new RingGeometry(R - 0.15, R + 0.75, 56), color: "#b9a98a", at: [0, 0.028, 0], rot: flat });
  const stones = ["#8f8a80", "#a8a29a", "#7c7870", "#b5afa4"];
  for (let i = 0; i < 46; i++) {
    const a = (i / 46) * Math.PI * 2;
    const x = Math.cos(a) * (R + 0.12);
    const z = Math.sin(a) * (R + 0.12);
    if (z < 0 && Math.abs(x) < DECK_W / 2 + 0.3) continue;
    const s = 0.3 + rnd() * 0.24;
    parts.push({ geo: new DodecahedronGeometry(s, 0).scale(1.2, 0.62, 1), color: stones[i % 4], at: [x, s * 0.22, z], rot: [0, rnd() * 6, 0] });
  }
  // deck: planks running out over the water, on dark beams
  const from = -R - 1.7;
  const to = -R + 0.95;
  const n = 18;
  for (let i = 0; i < n; i++) {
    const w = DECK_W / n;
    parts.push({
      geo: new BoxGeometry(w - 0.04, 0.07, to - from + (i % 3) * 0.08),
      color: ["#b98a5c", "#a97b4f", "#c0936a"][i % 3],
      at: [-DECK_W / 2 + w * (i + 0.5), 0.045, (from + to) / 2],
    });
  }
  for (const x of [-DECK_W / 2, DECK_W / 2]) {
    for (const z of [to - 0.05, from + 0.15]) {
      parts.push({ geo: new CylinderGeometry(0.11, 0.13, 0.95, 10), color: "#6f4e31", at: [x, 0.42, z] });
      parts.push({ geo: new CylinderGeometry(0.13, 0.13, 0.05, 10), color: "#e6ddc9", at: [x, 0.92, z] });
    }
    parts.push({ geo: new CylinderGeometry(0.035, 0.035, to - from - 0.2, 6), color: "#d9cba8", at: [x, 0.74, (from + to) / 2], rot: [Math.PI / 2, 0, 0] });
  }
  // bucket and tackle box
  parts.push({ geo: new CylinderGeometry(0.27, 0.21, 0.42, 14), color: "#5f7f8c", at: [-3.3, 0.29, -R - 0.9] });
  parts.push({ geo: new CylinderGeometry(0.24, 0.24, 0.02, 14), color: "#4b9fb0", at: [-3.3, 0.495, -R - 0.9] });
  parts.push({ geo: new BoxGeometry(0.62, 0.3, 0.36), color: "#b5432f", at: [3.25, 0.23, -R - 1.05], rot: [0, 0.3, 0] });
  parts.push({ geo: new BoxGeometry(0.66, 0.06, 0.4), color: "#e6ddc9", at: [3.25, 0.4, -R - 1.05], rot: [0, 0.3, 0] });
  // reeds on the far bank, where they do not hide the float
  for (const a of [0.12, 0.42, 1.0, 2.05, 2.62, 3.0]) {
    for (let i = 0; i < 9; i++) {
      const r = R - 0.55 + rnd() * 0.8;
      const b = a + (rnd() - 0.5) * 0.22;
      const h = 0.9 + rnd() * 0.9;
      const lean = (rnd() - 0.5) * 0.25;
      const at: [number, number, number] = [Math.cos(b) * r, h / 2, Math.sin(b) * r];
      parts.push({ geo: new ConeGeometry(0.045, h, 4), color: i % 2 ? "#6f8f45" : "#5b7a3a", at, rot: [lean, 0, lean] });
      if (i % 3 === 0) parts.push({ geo: new CylinderGeometry(0.06, 0.06, 0.3, 8), color: "#6b4426", at: [at[0], h * 0.95, at[2]] });
    }
  }
  // water lilies
  for (const [x, z, s] of [
    [-3.9, 1.3, 0.55],
    [-3.2, 2.3, 0.42],
    [-4.5, 2.2, 0.36],
    [3.7, 2.6, 0.5],
    [4.4, 1.7, 0.38],
    [0.6, 5.0, 0.44],
  ]) {
    parts.push({ geo: new CircleGeometry(s, 18, 0.3, Math.PI * 2 - 0.55), color: "#5d8a4a", at: [x, WATER_Y + 0.02, z], rot: [-Math.PI / 2, 0, x * 3] });
  }
  for (const [x, z] of [
    [-3.9, 1.3],
    [3.7, 2.6],
  ]) {
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * Math.PI * 2;
      parts.push({ geo: new SphereGeometry(0.1, 8, 6).scale(0.6, 1.3, 0.6), color: "#f3c9d6", at: [x + Math.cos(a) * 0.12, 0.17, z + Math.sin(a) * 0.12], rot: [Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6] });
    }
    parts.push({ geo: new SphereGeometry(0.07, 8, 6), color: "#eab84a", at: [x, 0.2, z] });
  }
  return bake(parts);
}

const fishGeo = (() => {
  const parts: Part[] = [
    { geo: new SphereGeometry(0.3, 14, 10).scale(0.42, 0.62, 1.25), color: "#ffffff" },
    { geo: new ConeGeometry(0.24, 0.32, 4).scale(0.25, 1, 1), color: "#e8e8e8", at: [0, 0, -0.46], rot: [Math.PI / 2, 0, 0] },
    { geo: new ConeGeometry(0.14, 0.24, 4).scale(0.25, 1, 1.2), color: "#e8e8e8", at: [0, 0.22, 0], rot: [-0.4, 0, 0] },
    { geo: new SphereGeometry(0.04, 6, 6), color: "#101010", at: [0.1, 0.05, 0.24] },
    { geo: new SphereGeometry(0.04, 6, 6), color: "#101010", at: [-0.1, 0.05, 0.24] },
  ];
  return bake(parts);
})();
const shadowGeo = new SphereGeometry(0.3, 10, 6).scale(0.5, 0.02, 1.4);

const SHADOWS = 6;
const LINE_POINTS = 14;
const RIPPLES = 3;
const dummy = new Object3D();

/** Fishing pond with a deck. Shows the float, line and catch of whoever plays on this device. */
export function FishingPond({ lampsOn = false }: { lampsOn?: boolean }) {
  const near = useStore((s) => s.nearby === "fishing");
  const playing = useStore((s) => s.panel === "fishing");
  const geo = useMemo(pondGeometry, []);
  const shadows = useRef<InstancedMesh>(null);
  useFrame(({ clock }) => {
    const m = shadows.current;
    if (!m) return;
    const t = clock.elapsedTime;
    for (let i = 0; i < SHADOWS; i++) {
      const dir = i % 2 ? 1 : -1;
      const a = dir * t * (0.16 + i * 0.025) + i * 2.1;
      const r = 1.6 + i * 0.62 + Math.sin(t * 0.4 + i) * 0.4;
      dummy.position.set(Math.cos(a) * r, WATER_Y + 0.008, Math.sin(a) * r);
      dummy.rotation.set(0, -a + (dir > 0 ? 0 : Math.PI) + Math.sin(t * 5 + i) * 0.12, 0);
      dummy.scale.setScalar(0.7 + (i % 3) * 0.3);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });
  return (
    <>
      <group position={[FISHING_POS[0], 0, FISHING_POS[1]]}>
        <mesh position={[0, WATER_Y, 0]} rotation={flat} receiveShadow raycast={() => null}>
          <circleGeometry args={[R, 56]} />
          <meshStandardMaterial color="#3f8f9f" roughness={0.12} metalness={0.25} />
        </mesh>
        <mesh geometry={geo} material={furnitureMat} castShadow receiveShadow raycast={() => null} />
        <instancedMesh ref={shadows} args={[shadowGeo, undefined, SHADOWS]} frustumCulled={false} raycast={() => null}>
          <meshBasicMaterial color="#12363f" transparent opacity={0.42} depthWrite={false} />
        </instancedMesh>
        {lampsOn && <pointLight position={[0, 3, -R + 1]} color="#ffd9a0" intensity={14} distance={15} decay={2} />}
        {!playing && (
          <PlaceLabel position={[0, 3.1, -R]} scale={18}>
            <span>🎣</span> 낚시터
          </PlaceLabel>
        )}
      </group>
      <SpotRing at={FISHING_ENTRY} near={near} />
      {playing && <Tackle />}
    </>
  );
}

/** Where the float lands from where you stand: far out and to the rod side, so your own back does not hide it. */
const CAST_X = 1.7;
const CAST_Z = 4.4;
const CAST_TIME = 0.65;
const HOP_TIME = 0.9;

/** Float, line, ripples and the caught fish, in world space next to the player. */
function Tackle() {
  const float = useRef<Group>(null);
  const ripples = useRef<(Mesh | null)[]>([]);
  const fish = useRef<Mesh>(null);
  const seen = useRef<{ phase: FishingPhase; at: number }>({ phase: "ready", at: 0 });
  const line = useMemo(() => {
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(new Float32Array(LINE_POINTS * 3), 3));
    const l = new Line(g, new LineBasicMaterial({ color: "#f4f7f7", transparent: true, opacity: 0.8 }));
    l.frustumCulled = false;
    l.raycast = () => {};
    return l;
  }, []);

  useFrame(({ clock }) => {
    const { phase, last } = useFishing.getState();
    const t = clock.elapsedTime;
    if (seen.current.phase !== phase) seen.current = { phase, at: t };
    const since = t - seen.current.at;
    const tip = [myPos.x + ROD_TIP[0], ROD_TIP[1], myPos.z + ROD_TIP[2]];
    const f = float.current;
    if (!f) return;

    const out = phase === "wait" || phase === "bite" || phase === "reel";
    let x = tip[0];
    let y = tip[1] - 1.5 + Math.sin(t * 1.7) * 0.04;
    let z = tip[2] + Math.sin(t * 1.3) * 0.06;
    if (out) {
      const k = phase === "wait" ? Math.min(1, since / CAST_TIME) : 1;
      const tx = myPos.x + CAST_X;
      const tz = myPos.z + CAST_Z;
      x = tip[0] + (tx - tip[0]) * k;
      z = tip[2] + (tz - tip[2]) * k;
      y = k < 1 ? tip[1] * (1 - k) + WATER_Y * k + Math.sin(k * Math.PI) * 1.1 : WATER_Y + 0.05 + Math.sin(t * 2.2) * 0.025;
      if (phase === "bite") y = WATER_Y - 0.1 + Math.sin(t * 22) * 0.06;
      if (phase === "reel") {
        // the float follows the fish on the bar and comes closer as you win
        x = tx - (reel.current.fish - 0.5) * 2.2;
        z = tz - reel.current.progress * 1.9;
        y = WATER_Y - 0.04 + Math.sin(t * 18) * 0.05;
      }
    }
    f.position.set(x, y, z);

    // line: tight in a fight, slack otherwise
    const sag = phase === "reel" ? 0.05 : out ? 0.55 : 0.02;
    const p = line.geometry.getAttribute("position") as BufferAttribute;
    for (let i = 0; i < LINE_POINTS; i++) {
      const k = i / (LINE_POINTS - 1);
      p.setXYZ(i, tip[0] + (x - tip[0]) * k, Math.max(WATER_Y, tip[1] + (y + 0.12 - tip[1]) * k - Math.sin(k * Math.PI) * sag), tip[2] + (z - tip[2]) * k);
    }
    p.needsUpdate = true;

    const lively = phase === "bite" || phase === "reel";
    const wet = out && (phase !== "wait" || since > CAST_TIME);
    ripples.current.forEach((r, i) => {
      if (!r) return;
      r.visible = wet;
      const k = (t * (lively ? 1.5 : 0.45) + i / RIPPLES) % 1;
      r.position.set(x, WATER_Y + 0.012, z);
      r.scale.setScalar(0.15 + k * (lively ? 1.5 : 0.8));
      (r.material as MeshStandardMaterial).opacity = (1 - k) * (lively ? 0.8 : 0.4);
    });

    const m = fish.current;
    if (!m) return;
    m.visible = phase === "caught" && !!last && (last.fish.look.shape === "fish" || last.fish.look.shape === "long");
    if (m.visible && last) {
      const k = Math.min(1, since / HOP_TIME);
      (m.material as MeshStandardMaterial).color.copy(tone.set(last.fish.look.color));
      // jumps out of the water, then hangs beside you
      m.position.set(myPos.x - 1.15 * k, WATER_Y + Math.sin(k * Math.PI * 0.62) * 2 + (k === 1 ? Math.sin(t * 3) * 0.05 : 0), myPos.z + 2.6 * (1 - k) + 0.9);
      m.rotation.set(k < 1 ? -1.2 + k * 1.2 : 0, -Math.PI / 2 + (k < 1 ? k * Math.PI * 2 : Math.sin(t * 2) * 0.35), 0);
      m.scale.setScalar(0.9 + Math.min(1.1, last.cm / 90));
    }
  });

  return (
    <>
      <primitive object={line} />
      <group ref={float} position={[0, -5, 0]}>
        <mesh position={[0, 0.06, 0]}>
          <sphereGeometry args={[0.13, 12, 10]} />
          <meshStandardMaterial color="#dc3b2a" emissive="#dc3b2a" emissiveIntensity={0.25} roughness={0.4} />
        </mesh>
        <mesh position={[0, -0.03, 0]}>
          <sphereGeometry args={[0.125, 12, 10]} />
          <meshStandardMaterial color="#ffffff" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.24, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.2, 6]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
      </group>
      {Array.from({ length: RIPPLES }, (_, i) => (
        <mesh key={i} ref={(el) => void (ripples.current[i] = el)} rotation={flat} visible={false} raycast={() => null}>
          <ringGeometry args={[0.92, 1, 36]} />
          <meshBasicMaterial color="#eafcff" transparent depthWrite={false} />
        </mesh>
      ))}
      <mesh ref={fish} geometry={fishGeo} visible={false} castShadow>
        <meshStandardMaterial vertexColors roughness={0.35} metalness={0.15} />
      </mesh>
    </>
  );
}

const tone = new Color();
