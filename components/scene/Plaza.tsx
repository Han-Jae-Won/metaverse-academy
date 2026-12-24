"use client";

import { useEffect, useMemo, useRef, type ReactNode, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import {
  BoxGeometry,
  CanvasTexture,
  Color,
  ConeGeometry,
  CylinderGeometry,
  IcosahedronGeometry,
  MeshStandardMaterial,
  Object3D,
  PlaneGeometry,
  RingGeometry,
  SphereGeometry,
  type Group,
  type InstancedMesh,
  type Mesh,
} from "three";
import { bake, type Part } from "./bake";
import { fountainProfile } from "./Architecture";
import { weathered } from "./materials";
import { useGraphics } from "@/lib/graphics";
import { BENCHES, BUILDINGS, FLOWER_BEDS, FOUNTAIN_RADIUS, doorPoint, seeded } from "./layout";

const flat = [-Math.PI / 2, 0, 0] as [number, number, number];
const pavingMat = weathered({ vertexColors: true, roughness: 0.88 }, { scale: 1.4, strength: 0.09, tint: "#7d7466" });
const furnitureMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.7 });

/** Laid stone: rings of alternating slabs around the fountain, with an inlay in the hall's colour. */
export function PlazaFloor({ accent }: { accent: string }) {
  const geo = useMemo(() => {
    const parts: Part[] = [];
    const ring = (a: number, b: number, color: string, y: number) => parts.push({ geo: new RingGeometry(a, b, 72), color, at: [0, y, 0], rot: flat });
    const slabs = (a: number, b: number, n: number, tones: string[], y: number) => {
      const step = (Math.PI * 2) / n;
      for (let i = 0; i < n; i++) parts.push({ geo: new RingGeometry(a, b, 4, 1, i * step + 0.006, step - 0.012), color: tones[i % tones.length], at: [0, y, 0], rot: flat });
    };
    ring(0.1, 8.25, "#8d867a", 0.018);
    slabs(2.95, 4.3, 24, ["#ddd6c8", "#d2cabb"], 0.022);
    ring(4.36, 4.56, accent, 0.022);
    slabs(4.62, 6.2, 36, ["#d6cebf", "#e0d9cc", "#cfc7b8"], 0.022);
    slabs(6.25, 7.75, 48, ["#dcd5c7", "#d0c8b9"], 0.022);
    ring(7.82, 8.0, accent, 0.022);
    return bake(parts);
  }, [accent]);
  return <mesh geometry={geo} material={pavingMat} receiveShadow raycast={() => null} />;
}

/** Paved walks from the plaza to each door, with a kerb on both sides. */
export function Walks() {
  const geo = useMemo(() => {
    const parts: Part[] = [];
    for (const b of BUILDINGS) {
      const [x, z] = doorPoint(b);
      const len = Math.hypot(x, z);
      const from = 7.9;
      const to = len + 1.1;
      const dir = Math.atan2(x, z);
      const lay = (w: number, l: number, off: number, along: number, color: string, y: number) => {
        const g = new PlaneGeometry(w, l);
        g.rotateX(-Math.PI / 2);
        g.translate(off, y, along);
        parts.push({ geo: g, color, rot: [0, dir, 0] });
      };
      lay(2.7, to - from, 0, (from + to) / 2, "#8d867a", 0.012);
      const n = Math.max(1, Math.round((to - from) / 1.1));
      const step = (to - from) / n;
      for (let i = 0; i < n; i++) lay(2.3, step - 0.05, 0, from + step * (i + 0.5), i % 2 ? "#d8d1c3" : "#cfc7b8", 0.016);
    }
    return parts.length ? bake(parts) : null;
  }, []);
  return geo && <mesh geometry={geo} material={pavingMat} receiveShadow raycast={() => null} />;
}

const DROPS = 144;

export function Fountain() {
  const stone = useMemo(() => fountainProfile(FOUNTAIN_RADIUS), []);
  const water = useRef<Mesh>(null);
  const drops = useRef<InstancedMesh>(null);
  const o = useMemo(() => new Object3D(), []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (water.current) water.current.position.y = 0.5 + Math.sin(t * 1.8) * 0.012;
    const m = drops.current;
    if (!m) return;
    for (let i = 0; i < DROPS; i++) {
      // 12 arcs falling from the top bowl into the basin
      const arc = (i % 12) * (Math.PI / 6);
      const k = (t * 0.75 + Math.floor(i / 12) / 12 + (i % 2) * 0.08) % 1;
      const r = 0.12 + k * 1.75;
      o.position.set(Math.cos(arc) * r, 2.35 + 2.1 * k - 4.0 * k * k, Math.sin(arc) * r);
      o.scale.set(0.032, 0.05 + 0.05 * k, 0.032);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });
  return (
    <group>
      <mesh geometry={stone} material={furnitureMat} castShadow receiveShadow />
      <mesh ref={water} position={[0, 0.5, 0]} rotation={flat}>
        <circleGeometry args={[FOUNTAIN_RADIUS - 0.3, 40]} />
        <meshStandardMaterial color="#3f97a8" roughness={0.08} metalness={0.25} />
      </mesh>
      <mesh position={[0, 1.58, 0]} rotation={flat}>
        <circleGeometry args={[0.98, 28]} />
        <meshStandardMaterial color="#5fb0bd" roughness={0.08} metalness={0.25} />
      </mesh>
      <instancedMesh ref={drops} args={[undefined, undefined, DROPS]} frustumCulled={false} raycast={() => null}>
        <octahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color="#e8fbff" emissive="#bfeaf2" emissiveIntensity={0.35} roughness={0.1} />
      </instancedMesh>
    </group>
  );
}

/** Slim street lamps around the plaza, clear of the boards at the south side. */
const LAMP_ANGLES = [22.5, 157.5, 202.5, 247.5, 292.5, 337.5].map((d) => (d * Math.PI) / 180);

export function Lamps({ lampsOn = false }: { lampsOn?: boolean }) {
  const [posts, bulbs] = useMemo(() => {
    const p: Part[] = [];
    const g: Part[] = [];
    for (const a of LAMP_ANGLES) {
      const x = Math.cos(a) * 8.9;
      const z = Math.sin(a) * 8.9;
      p.push({ geo: new CylinderGeometry(0.2, 0.24, 0.18, 14), color: "#2a333b", at: [x, 0.09, z] });
      p.push({ geo: new CylinderGeometry(0.05, 0.07, 3.1, 10), color: "#2a333b", at: [x, 1.65, z] });
      p.push({ geo: new CylinderGeometry(0.34, 0.34, 0.07, 20), color: "#2a333b", at: [x, 3.56, z] });
      g.push({ geo: new CylinderGeometry(0.2, 0.15, 0.36, 16), color: "#fff1cf", at: [x, 3.35, z] });
    }
    return [bake(p), bake(g)];
  }, []);
  return (
    <>
      <mesh geometry={posts} material={furnitureMat} castShadow />
      <mesh geometry={bulbs}>
        <meshStandardMaterial vertexColors emissive="#ffd48a" emissiveIntensity={lampsOn ? 2.2 : 0.25} />
      </mesh>
      {lampsOn &&
        [0, 1, 3, 5].map((i) => (
          <pointLight key={i} position={[Math.cos(LAMP_ANGLES[i]) * 8.9, 3.1, Math.sin(LAMP_ANGLES[i]) * 8.9]} color="#ffd9a0" intensity={11} distance={16} decay={2} />
        ))}
    </>
  );
}

/** Curved flower beds and benches hugging the plaza between the walks. */
export function PlazaGarden({ accent }: { accent: string }) {
  const { beds, plants } = useMemo(() => {
    const p: Part[] = [];
    const g: Part[] = [];
    const rnd = seeded(91);
    const petals = [accent, "#f4efe4", "#e9b44c", "#f4efe4"];
    for (const [from, to] of FLOWER_BEDS) {
      const len = to - from;
      p.push({ geo: new RingGeometry(9.35, 10.95, 28, 1, -to, len), color: "#8d867a", at: [0, 0.05, 0], rot: flat });
      p.push({ geo: new RingGeometry(9.5, 10.8, 28, 1, -to, len), color: "#4f6b38", at: [0, 0.07, 0], rot: flat });
      const n = Math.round(len * 58);
      for (let i = 0; i < n; i++) {
        const a = from + 0.03 + rnd() * (len - 0.06);
        const r = 9.65 + rnd() * 1.0;
        const s = 0.16 + rnd() * 0.16;
        const at: [number, number, number] = [Math.cos(a) * r, s * 0.8, Math.sin(a) * r];
        g.push({ geo: new IcosahedronGeometry(s, 0), color: rnd() < 0.5 ? "#5f8a3f" : "#4c7536", at });
        if (rnd() < 0.62) g.push({ geo: new IcosahedronGeometry(0.075, 0), color: petals[Math.floor(rnd() * petals.length)], at: [at[0], at[1] + s + 0.04, at[2]] });
      }
    }
    for (const [x, z] of BENCHES) {
      const yaw = Math.atan2(-x, -z);
      const put = (geo: BoxGeometry, color: string, lx: number, y: number, lz: number, tilt = 0) => {
        if (tilt) geo.rotateX(tilt);
        geo.translate(lx, y, lz);
        p.push({ geo, color, at: [x, 0, z], rot: [0, yaw, 0] });
      };
      for (const k of [-0.2, 0, 0.2]) put(new BoxGeometry(2, 0.06, 0.16), "#b07f52", 0, 0.48, k);
      for (const k of [0, 1]) put(new BoxGeometry(2, 0.14, 0.05), "#b07f52", 0, 0.72 + k * 0.2, -0.32 - k * 0.04, -0.15);
      for (const e of [-0.8, 0.8]) put(new BoxGeometry(0.07, 0.46, 0.5), "#2a333b", e, 0.23, 0);
    }
    return { beds: bake(p), plants: bake(g) };
  }, [accent]);
  return (
    <>
      <mesh geometry={beds} material={furnitureMat} castShadow receiveShadow />
      <mesh geometry={plants} material={furnitureMat} receiveShadow raycast={() => null} />
    </>
  );
}

/** Round shrubs and wildflowers scattered on the lawn wherever `free` allows. */
export function Meadow({ accent, free }: { accent: string; free: (x: number, z: number) => boolean }) {
  const shrubs = useRef<InstancedMesh>(null);
  const flowers = useRef<InstancedMesh>(null);
  const shadows = useGraphics((s) => s.quality) === "high";
  const SHRUBS = 90;
  const FLOWERS = 420;
  useEffect(() => {
    const rnd = seeded(1207);
    const o = new Object3D();
    const c = new Color();
    const scatter = (mesh: InstancedMesh | null, n: number, place: (i: number, x: number, z: number) => void, patch: number) => {
      if (!mesh) return;
      let cx = 0;
      let cz = 0;
      let i = 0;
      for (let guard = 0; i < n && guard < n * 30; guard++) {
        if (i % patch === 0 || guard % 40 === 0) {
          const a = rnd() * Math.PI * 2;
          const r = 12 + Math.sqrt(rnd()) * 42;
          cx = Math.cos(a) * r;
          cz = Math.sin(a) * r;
        }
        const x = cx + (rnd() - 0.5) * 4;
        const z = cz + (rnd() - 0.5) * 4;
        if (!free(x, z)) continue;
        place(i, x, z);
        o.updateMatrix();
        mesh.setMatrixAt(i, o.matrix);
        mesh.setColorAt(i, c);
        i++;
      }
      mesh.count = i;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.computeBoundingSphere();
    };
    scatter(shrubs.current, SHRUBS, (_, x, z) => {
      const s = 0.4 + rnd() * 0.5;
      o.position.set(x, s * 0.55, z);
      o.rotation.set(0, rnd() * 6, 0);
      o.scale.set(s, s * 0.8, s);
      c.set(rnd() < 0.5 ? "#5d8440" : "#6f9549").multiplyScalar(0.85 + rnd() * 0.3);
    }, 3);
    const tones = ["#f7f2e6", "#f0c25a", accent, "#f7f2e6"];
    scatter(flowers.current, FLOWERS, (i, x, z) => {
      o.position.set(x, 0.14, z);
      o.rotation.set(0, rnd() * 6, 0);
      o.scale.setScalar(0.07 + rnd() * 0.05);
      c.set(tones[Math.floor(i / 14) % tones.length]);
    }, 14);
  }, [accent, free]);
  return (
    <>
      <instancedMesh ref={shrubs} args={[undefined, undefined, SHRUBS]} castShadow={shadows} receiveShadow raycast={() => null}>
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial roughness={0.95} flatShading />
      </instancedMesh>
      <instancedMesh ref={flowers} args={[undefined, undefined, FLOWERS]} raycast={() => null}>
        <octahedronGeometry args={[1, 0]} />
        <meshStandardMaterial roughness={0.8} />
      </instancedMesh>
    </>
  );
}

let glowTex: CanvasTexture | null = null;
function glowTexture() {
  if (glowTex) return glowTex;
  const cv = document.createElement("canvas");
  cv.width = cv.height = 256;
  const g = cv.getContext("2d")!;
  // used as an alpha map: black is clear, white is solid
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "#101010");
  grad.addColorStop(0.65, "#3a3a3a");
  grad.addColorStop(0.97, "#b4b4b4");
  grad.addColorStop(1, "#000000");
  g.fillStyle = "#000";
  g.fillRect(0, 0, 256, 256);
  g.translate(128, 128);
  g.scale(1.74, 1.74);
  g.translate(-64, -64);
  g.fillStyle = grad;
  g.beginPath();
  g.arc(64, 64, 64, 0, Math.PI * 2);
  g.fill();
  // thin outer line
  g.strokeStyle = "#a8a8a8";
  g.lineWidth = 2.4;
  g.beginPath();
  g.arc(64, 64, 70.5, 0, Math.PI * 2);
  g.stroke();
  glowTex = new CanvasTexture(cv);
  return glowTex;
}

/** "Step here" marker: a soft pool of light with a floating pointer above it. */
export function SpotRing({ at, r = 1.25, near, color = "#fff6dd" }: { at: [number, number]; r?: number; near: boolean; color?: string }) {
  const g = useRef<Group>(null);
  const pin = useRef<Mesh>(null) as RefObject<Mesh>;
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    g.current?.scale.setScalar(1 + Math.sin(t * 2.4) * 0.035);
    if (pin.current) {
      pin.current.position.y = 1.0 + Math.sin(t * 2.4) * 0.12;
      pin.current.rotation.y = t * 1.2;
    }
  });
  const tone = near ? "#ffc53d" : color;
  return (
    <group position={[at[0], 0.045, at[1]]}>
      <group ref={g}>
        <mesh rotation={flat} raycast={() => null} renderOrder={1}>
          <planeGeometry args={[r * 2.3, r * 2.3]} />
          <meshBasicMaterial alphaMap={glowTexture()} color={tone} transparent opacity={near ? 1 : 0.75} depthWrite={false} />
        </mesh>
      </group>
      {!near && (
        <mesh ref={pin} rotation={[Math.PI, 0, 0]} raycast={() => null} geometry={pinGeo}>
          <meshBasicMaterial color={tone} />
        </mesh>
      )}
    </group>
  );
}
const pinGeo = new ConeGeometry(0.16, 0.26, 4);

/** Name plate floating over a place. One look for every building, landmark and corner. */
export function PlaceLabel({ position, scale = 22, children }: { position: [number, number, number]; scale?: number; children: ReactNode }) {
  return (
    <Html position={position} center distanceFactor={scale} zIndexRange={[5, 0]} style={{ pointerEvents: "none" }}>
      <div className="place-label">{children}</div>
    </Html>
  );
}

/** Freestanding board: dark frame, oak feet. */
export function boardGeometry(face: string) {
  return bake([
    { geo: new BoxGeometry(2.3, 1.3, 0.1), color: "#2a333b", at: [0, 1.6, 0] },
    { geo: new BoxGeometry(2.1, 1.1, 0.04), color: face, at: [0, 1.6, 0.06] },
    { geo: new BoxGeometry(2.5, 0.08, 0.3), color: "#b07f52", at: [0, 2.3, 0.05] },
    { geo: new BoxGeometry(0.09, 1.1, 0.09), color: "#2a333b", at: [-0.95, 0.5, 0] },
    { geo: new BoxGeometry(0.09, 1.1, 0.09), color: "#2a333b", at: [0.95, 0.5, 0] },
    { geo: new SphereGeometry(0.01, 4, 3), color: face, at: [0, 1.6, 0] },
  ]);
}
export { furnitureMat };
