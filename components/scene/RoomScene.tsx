"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { BufferAttribute, Color, MeshBasicMaterial, MeshStandardMaterial, Plane, PlaneGeometry, Raycaster, Vector2, Vector3, type Group, type Mesh, type MeshBasicMaterial as BasicMat } from "three";
import { CELL, COLS, ROWS, arrange, cellsOf, centerOf, fits, roomItem, standAt, type Placed, type RoomItem, type RoomShareData, type Spot } from "@/lib/room";
import { reducedMotion } from "@/lib/motion";
import { Avatar } from "./Avatar";
import { hasTexture, roomModel, roomTexture } from "./roomModels";

const WIDE = COLS * CELL;
const DEEP = ROWS * CELL;
const HIGH = 2.9;
/** Middle height of things on the wall. */
const HANG = 1.95;
const SCALE = 0.58;

const solidMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.75 });
const glowMat = new MeshBasicMaterial({ vertexColors: true, toneMapped: false });

/** What the owner can do. Without it the room is only for looking at (the shared link). */
export type RoomEditor = {
  selected: string | null;
  onSelect: (value: string | null) => void;
  onMove: (value: string, spot: Spot) => void;
};
type Props = { data: RoomShareData; using: string | null; onUse?: (value: string) => void; editor?: RoomEditor };

export default function RoomScene(props: Props) {
  return (
    <Canvas shadows flat dpr={[1, 1.75]} camera={{ fov: 38, position: [6.4, 5.4, 9.2] }} onPointerMissed={() => props.editor?.onSelect(null)} style={{ touchAction: "none" }}>
      <RoomWorld {...props} />
    </Canvas>
  );
}

function RoomWorld({ data, using, onUse, editor }: Props) {
  const { placed, onDesk } = useMemo(() => arrange(data.r, data.p ?? {}), [data.r, data.p]);
  const night = data.t === "night";
  const [drag, setDrag] = useState<{ value: string; spot: Spot; ok: boolean } | null>(null);
  const live = drag ? placed.map((p) => (p.item.value === drag.value ? { ...p, ...drag.spot } : p)) : placed;
  const chosen = live.find((p) => p.item.value === editor?.selected);
  const grab = useDrag(placed, setDrag, editor);
  const has = (v: string) => placed.some((p) => p.item.value === v) || onDesk.includes(v);

  return (
    <>
      <color attach="background" args={[night ? "#20264a" : "#e9dfcb"]} />
      <ambientLight intensity={night ? 0.8 : 2} color={night ? "#8f9be0" : "#fff6e8"} />
      <directionalLight
        position={[5, 8, 6]}
        intensity={night ? 0.6 : 1.7}
        color={night ? "#aab6ff" : "#fff2dc"}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-normalBias={0.03}
        shadow-bias={-0.0004}
      />
      <Shell paper={data.w} floor={data.f} night={night} />
      <Certificates n={data.k} />
      {live.map((p) => (
        <Thing
          key={p.item.value}
          p={p}
          night={night}
          lifted={drag?.value === p.item.value}
          desk={p.item.value === "desk" ? onDesk : undefined}
          onDown={(e) => {
            if (editor?.selected === p.item.value) grab(e, p);
          }}
          onTap={() => {
            if (editor) editor.onSelect(p.item.value);
            else if (p.item.use) onUse?.(p.item.value);
          }}
        />
      ))}
      {chosen && <Footprint p={chosen} ok={drag?.ok ?? true} />}
      {night && has("starlight") && <CeilingStars />}
      <Owner data={data} placed={live} using={using} />
      <Eye still={!!drag} />
    </>
  );
}

/** Pulls the chosen thing over the floor (or along the wall) from cell to cell. */
function useDrag(placed: Placed[], setDrag: (d: { value: string; spot: Spot; ok: boolean } | null) => void, editor?: RoomEditor) {
  const { camera, gl } = useThree();
  const stop = useRef<(() => void) | null>(null);
  useEffect(() => () => stop.current?.(), []);
  return (e: ThreeEvent<PointerEvent>, p: Placed) => {
    if (!editor || stop.current) return;
    e.stopPropagation();
    const wall = p.item.layer === "wall";
    const plane = wall ? new Plane(new Vector3(0, 0, 1), DEEP / 2) : new Plane(new Vector3(0, 1, 0), 0);
    const ray = new Raycaster();
    const hit = new Vector3();
    const at = (ev: { clientX: number; clientY: number }) => {
      const r = gl.domElement.getBoundingClientRect();
      ray.setFromCamera(new Vector2(((ev.clientX - r.left) / r.width) * 2 - 1, 1 - ((ev.clientY - r.top) / r.height) * 2), camera);
      return ray.ray.intersectPlane(plane, hit);
    };
    const start = at(e.nativeEvent);
    if (!start) return;
    const from = start.clone();
    const pointer = e.pointerId;
    let last: { spot: Spot; ok: boolean } | null = null;
    const move = (ev: PointerEvent) => {
      if (ev.pointerId !== pointer || !at(ev)) return;
      const [w, d] = cellsOf(p.item, p.r);
      const clamp = (n: number, max: number) => Math.max(0, Math.min(max, Math.round(n)));
      const spot = {
        x: clamp(p.x + (hit.x - from.x) / CELL, COLS - w),
        z: wall ? 0 : clamp(p.z + (hit.z - from.z) / CELL, ROWS - d),
        r: p.r,
      };
      if (last && spot.x === last.spot.x && spot.z === last.spot.z) return;
      last = { spot, ok: fits(p.item, spot, placed) };
      setDrag({ value: p.item.value, ...last });
    };
    const end = (ev: PointerEvent) => {
      if (ev.pointerId !== pointer) return;
      stop.current?.();
      if (ev.type === "pointerup" && last?.ok) editor.onMove(p.item.value, last.spot);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    stop.current = () => {
      stop.current = null;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      setDrag(null);
    };
    setDrag({ value: p.item.value, spot: { x: p.x, z: p.z, r: p.r }, ok: true });
  };
}

/** The camera: far enough back for the shape of the window, and never behind the two walls. */
function Eye({ still }: { still: boolean }) {
  const { camera, size } = useThree();
  const far = Math.max(11.8, 5.35 / (Math.tan((19 * Math.PI) / 180) * (size.width / size.height)));
  useEffect(() => {
    camera.position.sub(target).setLength(far).add(target);
    camera.updateProjectionMatrix();
  }, [camera, far]);
  return (
    <OrbitControls
      enabled={!still}
      enablePan={false}
      target={target}
      minDistance={4}
      maxDistance={far * 1.25}
      minAzimuthAngle={-0.12}
      maxAzimuthAngle={Math.PI / 2 + 0.12}
      minPolarAngle={0.25}
      maxPolarAngle={1.5}
    />
  );
}
const target = new Vector3(0, 0.7, 0);

/* ---------------- walls and floor ---------------- */

/** A flat panel whose pattern keeps its size: `tileW` by `tileH` metres each time. */
function panel(w: number, h: number, tileW: number, tileH: number) {
  const g = new PlaneGeometry(w, h);
  const uv = g.getAttribute("uv") as BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * w) / tileW, (uv.getY(i) * h) / tileH);
  return g;
}
const floorGeo = panel(WIDE, DEEP, 2, 2).rotateX(-Math.PI / 2);
const backGeo = panel(WIDE, HIGH, HIGH, HIGH);
const sideGeo = panel(DEEP, HIGH, HIGH, HIGH);

function Shell({ paper, floor, night }: { paper?: string; floor?: string; night: boolean }) {
  const wall = roomTexture(hasTexture(`paper-${paper}`) ? `paper-${paper}` : "paper-cream");
  const ground = roomTexture(hasTexture(`floor-${floor}`) ? `floor-${floor}` : "floor-oak");
  const trim = <meshStandardMaterial color="#fbf6ec" roughness={0.7} />;
  return (
    <group>
      <mesh geometry={floorGeo} receiveShadow>
        <meshStandardMaterial map={ground} roughness={0.8} />
      </mesh>
      <mesh position={[-0.06, -0.09, -0.06]}>
        <boxGeometry args={[WIDE + 0.12, 0.17, DEEP + 0.12]} />
        <meshStandardMaterial color="#8a5f3a" />
      </mesh>
      <mesh geometry={backGeo} position={[0, HIGH / 2, -DEEP / 2]} receiveShadow>
        <meshStandardMaterial map={wall} roughness={0.95} />
      </mesh>
      <mesh geometry={sideGeo} position={[-WIDE / 2, HIGH / 2, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <meshStandardMaterial map={wall} roughness={0.95} />
      </mesh>
      {/* outside of the walls and a rail along their tops */}
      <mesh position={[-0.06, HIGH / 2, -DEEP / 2 - 0.065]}>
        <boxGeometry args={[WIDE + 0.12, HIGH + 0.06, 0.12]} />
        {trim}
      </mesh>
      <mesh position={[-WIDE / 2 - 0.065, HIGH / 2, 0]}>
        <boxGeometry args={[0.12, HIGH + 0.06, DEEP]} />
        {trim}
      </mesh>
      <mesh position={[0, 0.06, -DEEP / 2 + 0.012]}>
        <boxGeometry args={[WIDE, 0.12, 0.024]} />
        {trim}
      </mesh>
      <mesh position={[-WIDE / 2 + 0.012, 0.06, 0]}>
        <boxGeometry args={[0.024, 0.12, DEEP]} />
        {trim}
      </mesh>
      {/* window */}
      <group position={[-WIDE / 2 + 0.03, 1.65, 1.35]} rotation={[0, Math.PI / 2, 0]}>
        <mesh>
          <boxGeometry args={[1.75, 1.4, 0.06]} />
          {trim}
        </mesh>
        <mesh position={[0, 0, 0.035]}>
          <planeGeometry args={[1.6, 1.25]} />
          <meshBasicMaterial color={night ? "#27336b" : "#a9d8ee"} toneMapped={false} />
        </mesh>
        <mesh position={night ? [0.4, 0.3, 0.038] : [-0.42, 0.28, 0.038]}>
          <circleGeometry args={[0.15, 24]} />
          <meshBasicMaterial color={night ? "#fdf3c8" : "#fff0a8"} toneMapped={false} />
        </mesh>
        <mesh position={[0, 0, 0.045]}>
          <boxGeometry args={[0.05, 1.25, 0.03]} />
          {trim}
        </mesh>
        <mesh position={[0, 0, 0.045]}>
          <boxGeometry args={[1.6, 0.05, 0.03]} />
          {trim}
        </mesh>
        <mesh position={[0, -0.74, 0.08]} castShadow>
          <boxGeometry args={[1.95, 0.06, 0.2]} />
          {trim}
        </mesh>
      </group>
    </group>
  );
}

/** Certificates the student earned hang on the side wall by themselves. */
function Certificates({ n }: { n: number }) {
  return (
    <group position={[-WIDE / 2 + 0.03, 1.75, -1.3]} rotation={[0, Math.PI / 2, 0]}>
      {Array.from({ length: Math.min(4, Math.max(0, Math.floor(n))) }, (_, i) => (
        <group key={i} position={[-0.42 + (i % 2) * 0.84, i < 2 ? 0.32 : -0.32, 0]}>
          <mesh>
            <boxGeometry args={[0.72, 0.52, 0.04]} />
            <meshStandardMaterial color="#c79a3b" metalness={0.3} roughness={0.45} />
          </mesh>
          <mesh position={[0, 0, 0.022]}>
            <planeGeometry args={[0.62, 0.42]} />
            <meshStandardMaterial color="#fffaf0" />
          </mesh>
          <mesh position={[0, 0.09, 0.024]}>
            <planeGeometry args={[0.36, 0.045]} />
            <meshStandardMaterial color="#34434b" />
          </mesh>
          <mesh position={[0, -0.01, 0.024]}>
            <planeGeometry args={[0.46, 0.02]} />
            <meshStandardMaterial color="#b9b3a8" />
          </mesh>
          <mesh position={[0.2, -0.12, 0.025]}>
            <circleGeometry args={[0.05, 16]} />
            <meshStandardMaterial color="#c8453d" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* ---------------- furniture ---------------- */

function Thing({ p, night, lifted, desk, onDown, onTap }: { p: Placed; night: boolean; lifted: boolean; desk?: string[]; onDown: (e: ThreeEvent<PointerEvent>) => void; onTap: () => void }) {
  const [x, z] = centerOf(p.item, p);
  const wall = p.item.layer === "wall";
  const rug = p.item.layer === "rug";
  return (
    <group
      position={wall ? [x, HANG, -DEEP / 2] : [x, lifted ? 0.12 : rug ? 0.002 : 0, z]}
      rotation={[0, wall ? 0 : (p.r * Math.PI) / 2, 0]}
      onPointerDown={onDown}
      onClick={(e) => {
        e.stopPropagation();
        if (e.delta < 8) onTap();
      }}
    >
      <Model value={p.item.value} flat={rug} />
      {desk?.map((v) => (
        <group key={v}>
          <Model value={v} />
          <Extra value={v} night={night} />
        </group>
      ))}
      <Extra value={p.item.value} night={night} />
    </group>
  );
}

function Model({ value, flat }: { value: string; flat?: boolean }) {
  const { solid, glow } = roomModel(value);
  return (
    <>
      {solid && <mesh geometry={solid} material={solidMat} castShadow={!flat} receiveShadow />}
      {glow && <mesh geometry={glow} material={glowMat} />}
    </>
  );
}

/** Moving parts, pictures and light that a plain model can't have. */
function Extra({ value, night }: { value: string; night: boolean }) {
  switch (value) {
    case "clock":
      return <ClockHands />;
    case "painting":
      return <Picture name="painting" size={[1.24, 0.79]} z={0.065} />;
    case "worldmap":
      return <Picture name="worldmap" size={[1.74, 0.89]} z={0.045} />;
    case "tv":
      return <Dancing at={[0, 0.94, -0.015]} w={1.4} h={0.76} bars={9} />;
    case "arcade":
      return <Dancing at={[0, 1.22, 0.008]} w={0.62} h={0.52} bars={5} />;
    case "fishtank":
      return <Fish />;
    case "globe":
      return <Globe />;
    case "floorlamp":
      return night ? <pointLight position={[0, 1.4, 0.3]} color="#ffd9a0" intensity={7} distance={6} /> : null;
    case "lamp":
      return night ? <pointLight position={[0.8, 1.1, -0.1]} color="#ffd9a0" intensity={3.5} distance={4.5} /> : null;
    case "starlight":
      return <pointLight position={[0, 0.7, 0]} color="#a78bfa" intensity={night ? 6 : 1.5} distance={6} />;
    case "neon":
      return night ? <pointLight position={[0, 0, 0.5]} color="#ff8fc7" intensity={3} distance={4} /> : null;
    default:
      return null;
  }
}

function Picture({ name, size, z }: { name: string; size: [number, number]; z: number }) {
  return (
    <mesh position={[0, 0, z]}>
      <planeGeometry args={size} />
      <meshStandardMaterial map={roomTexture(name)} roughness={0.9} />
    </mesh>
  );
}

/** Shows the real time. */
function ClockHands() {
  const h = useRef<Group>(null);
  const m = useRef<Group>(null);
  useFrame(() => {
    const d = new Date();
    const min = d.getMinutes() + d.getSeconds() / 60;
    if (m.current) m.current.rotation.z = (-min / 60) * Math.PI * 2;
    if (h.current) h.current.rotation.z = (-((d.getHours() % 12) + min / 60) / 12) * Math.PI * 2;
  });
  return (
    <group position={[0, 0, 0.072]}>
      <group ref={h}>
        <mesh position={[0, 0.06, 0]}>
          <boxGeometry args={[0.025, 0.14, 0.008]} />
          <meshStandardMaterial color="#2a333b" />
        </mesh>
      </group>
      <group ref={m}>
        <mesh position={[0, 0.09, 0.008]}>
          <boxGeometry args={[0.016, 0.21, 0.006]} />
          <meshStandardMaterial color="#c8453d" />
        </mesh>
      </group>
    </group>
  );
}

/** A lit screen with bars that move to music. */
function Dancing({ at, w, h, bars }: { at: [number, number, number]; w: number; h: number; bars: number }) {
  const g = useRef<Group>(null);
  const back = useRef<BasicMat>(null);
  const tint = useMemo(() => new Color(), []);
  const still = useMemo(() => reducedMotion(), []);
  useFrame(({ clock }) => {
    const t = still ? 2 : clock.elapsedTime;
    back.current?.color.copy(tint.setHSL((t * 0.03 + 0.6) % 1, 0.45, 0.24));
    g.current?.children.forEach((c, i) => {
      const s = 0.15 + 0.32 * (1 + Math.sin(t * (2 + (i % 4) * 0.7) + i * 1.7));
      c.scale.y = s;
      c.position.y = -h * 0.42 + (s * h * 0.84) / 2;
    });
  });
  return (
    <group position={at}>
      <mesh>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial ref={back} color="#1f3a5c" toneMapped={false} />
      </mesh>
      <group ref={g} position={[0, 0, 0.004]}>
        {Array.from({ length: bars }, (_, i) => (
          <mesh key={i} position={[(i - (bars - 1) / 2) * ((w * 0.9) / bars), 0, 0]}>
            <planeGeometry args={[(w * 0.62) / bars, h * 0.84]} />
            <meshBasicMaterial color={`hsl(${20 + i * 34}, 80%, 68%)`} toneMapped={false} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function Fish() {
  const g = useRef<Group>(null);
  useFrame(({ clock }) => {
    g.current?.children.forEach((f, i) => {
      const t = clock.elapsedTime * (0.5 + i * 0.09) + i * 2;
      f.position.set(Math.sin(t) * 0.45, 0.78 + (i % 3) * 0.1 + Math.sin(t * 2.3) * 0.02, Math.cos(t) * 0.09);
      f.rotation.y = Math.cos(t) > 0 ? 0 : Math.PI;
    });
  });
  return (
    <>
      <group ref={g}>
        {["#ff8a3d", "#ffd166", "#6fb7ff", "#ff8fb1"].map((c) => (
          <group key={c}>
            <mesh scale={[1.5, 1, 0.6]}>
              <sphereGeometry args={[0.045, 10, 8]} />
              <meshBasicMaterial color={c} />
            </mesh>
            <mesh position={[-0.08, 0, 0]} rotation={[0, 0, -Math.PI / 2]} scale={[1, 1, 0.4]}>
              <coneGeometry args={[0.04, 0.06, 8]} />
              <meshBasicMaterial color={c} />
            </mesh>
          </group>
        ))}
      </group>
      <mesh position={[0, 0.83, 0]}>
        <boxGeometry args={[1.26, 0.56, 0.38]} />
        <meshStandardMaterial color="#8fd8ea" transparent opacity={0.32} roughness={0.1} depthWrite={false} />
      </mesh>
    </>
  );
}

function Globe() {
  const g = useRef<Mesh>(null);
  useFrame((_, dt) => {
    if (g.current) g.current.rotation.y += dt * 0.6;
  });
  return (
    <mesh ref={g} position={[-0.95, 0.93, -0.45]} castShadow>
      <sphereGeometry args={[0.135, 22, 16]} />
      <meshStandardMaterial map={roomTexture("worldmap")} roughness={0.5} />
    </mesh>
  );
}

/** With the lights off, the star lamp paints stars on the walls. */
function CeilingStars() {
  const mat = useRef<BasicMat>(null);
  useFrame(({ clock }) => {
    if (mat.current) mat.current.opacity = 0.75 + Math.sin(clock.elapsedTime * 1.4) * 0.2;
  });
  const geo = useMemo(() => {
    const g = new PlaneGeometry(1, 1);
    const n = 140;
    const pos = new Float32Array(n * 9);
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < n; i++) {
      const s = 0.008 + rnd() * 0.016;
      const y = 0.4 + rnd() * 2.4;
      const back = i % 2;
      const u = (rnd() - 0.5) * (back ? WIDE : DEEP) * 0.96;
      for (let k = 0; k < 3; k++) {
        const a = (k * 2 * Math.PI) / 3 + rnd();
        const du = Math.cos(a) * s;
        const dy = Math.sin(a) * s;
        pos.set(back ? [u + du, y + dy, -DEEP / 2 + 0.01] : [-WIDE / 2 + 0.01, y + dy, u - du], (i * 3 + k) * 3);
      }
    }
    g.setIndex(null);
    g.deleteAttribute("uv");
    g.deleteAttribute("normal");
    g.setAttribute("position", new BufferAttribute(pos, 3));
    return g;
  }, []);
  return (
    <mesh geometry={geo} raycast={() => null}>
      <meshBasicMaterial ref={mat} color="#e4d9ff" transparent toneMapped={false} side={2} />
    </mesh>
  );
}

/** Coloured patch under the chosen thing: green where it can stand, red where it can't. */
function Footprint({ p, ok }: { p: Placed; ok: boolean }) {
  const [w, d] = cellsOf(p.item, p.r);
  const [x, z] = centerOf(p.item, p);
  const wall = p.item.layer === "wall";
  return (
    <mesh position={wall ? [x, HANG, -DEEP / 2 + 0.012] : [x, 0.03, z]} rotation={wall ? [0, 0, 0] : [-Math.PI / 2, 0, 0]} raycast={() => null} renderOrder={2}>
      <planeGeometry args={[w * CELL + 0.06, wall ? 1.12 : d * CELL + 0.06]} />
      <meshBasicMaterial color={ok ? "#22c55e" : "#ef4444"} transparent opacity={0.45} depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

/* ---------------- the student ---------------- */

function poseSpot(item: RoomItem, spot: Spot) {
  const use = item.use!;
  const [cx, cz] = centerOf(item, spot);
  const yaw = (spot.r * Math.PI) / 2;
  const [ux, uy, uz] = use.at;
  return { x: cx + ux * Math.cos(yaw) + uz * Math.sin(yaw), y: uy, z: cz - ux * Math.sin(yaw) + uz * Math.cos(yaw), yaw: yaw + ((use.turn ?? 0) * Math.PI) / 2, pose: use.pose };
}

function Owner({ data, placed, using }: { data: RoomShareData; placed: Placed[]; using: string | null }) {
  const at = using && roomItem(using)?.use ? placed.find((p) => p.item.value === using) : undefined;
  const stand = standAt(placed);
  const goal = at ? poseSpot(at.item, at) : { x: stand[0], y: 0, z: stand[1], yaw: 0.6, pose: null };
  const g = useRef<Group>(null);
  const walk = useRef(0);
  const [there, setThere] = useState(true);
  useFrame((_, dt) => {
    const o = g.current;
    if (!o) return;
    const dx = goal.x - o.position.x;
    const dz = goal.z - o.position.z;
    const d = Math.hypot(dx, dz);
    const step = Math.min(dt, 0.1) * 3.2;
    const far = d > step;
    walk.current = far ? 1 : 0;
    if (far) {
      o.position.x += (dx / d) * step;
      o.position.z += (dz / d) * step;
      // small hops, so walking over a sofa looks meant
      o.position.y = Math.abs(Math.sin(d * 5)) * 0.18 + (d < 0.8 ? goal.y * (1 - d / 0.8) : 0);
      o.rotation.y = Math.atan2(dx, dz);
    } else {
      o.position.set(goal.x, goal.y, goal.z);
      o.rotation.y = goal.yaw;
    }
    if (there === far) setThere(!far);
  });
  const lying = there && goal.pose === "lie";
  return (
    <group ref={g} position={[stand[0], 0, stand[1]]} raycast={() => null}>
      <group rotation={[lying ? -Math.PI / 2 : 0, 0, 0]} scale={SCALE}>
        <Avatar color={data.c} hat={data.h} look={data.l} emote={there && goal.pose && goal.pose !== "lie" ? goal.pose : null} speedRef={walk} idle={lying ? undefined : "player"} />
      </group>
    </group>
  );
}
