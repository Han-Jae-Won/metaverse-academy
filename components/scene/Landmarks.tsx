"use client";

import { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { useAdventure } from "@/lib/adventure";
import { FIELD_MISSIONS } from "@/lib/fieldMissions";
import { PlaceLabel } from "./Plaza";
import { weather } from "./materials";
import { MeshStandardMaterial, type Group, type Mesh } from "three";
import { LANDMARKS, LANDMARK_RADIUS, viewDir, viewPoint, type Landmark } from "@/lib/landmarks";
import { useStore } from "@/lib/store";
import { buildModel, modelTop } from "./shapeKit";
import { spatial } from "@/lib/wasmSpatial";
import { myPos } from "@/lib/multiplayer";

import { useGraphics } from "@/lib/graphics";

/** Draw distance for models, rings, and name tags. */
const SHOW_MODEL = 125;
const SHOW_RING = 45;
const SHOW_LABEL = 48;

let glScriptMat: MeshStandardMaterial | null = null;
let gpuScriptMat: MeshStandardMaterial | null = null;
function getScriptMaterial(webgpu: boolean) {
  if (webgpu) {
    if (!gpuScriptMat) gpuScriptMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.82, metalness: 0.03, envMapIntensity: 0.9 });
    return gpuScriptMat;
  }
  if (!glScriptMat) {
    glScriptMat = weather(new MeshStandardMaterial({ vertexColors: true, roughness: 0.82, metalness: 0.03, envMapIntensity: 0.9 }), {
      scale: 1.6,
      strength: 0.16,
      tint: "#4a4036",
      grime: 0.8,
    });
  }
  return glScriptMat;
}

/** World landmarks: batched WASM culling (1 useFrame for all 114 sites instead of 114 hooks). */
export function Landmarks() {
  const siteRefs = useRef<(Group | null)[]>([]);
  const ringRefs = useRef<(Mesh | null)[]>([]);
  const [labelMask, setLabelMask] = useState<string>("");
  const lastLabelKey = useRef("");

  useFrame(({ clock, camera }) => {
    spatial.cullLandmarks(camera.position.x, camera.position.z, myPos.x, myPos.z, SHOW_MODEL, SHOW_RING, SHOW_LABEL, 3.5);
    const focus = useStore.getState().nearby;
    const focused = !!focus?.startsWith("landmark:");
    const fLm = focused ? LANDMARKS.find((x) => `landmark:${x.id}` === focus) : undefined;
    const pulse = 1 + Math.sin(clock.elapsedTime * 3) * 0.08;
    const activeLabels: number[] = [];

    for (let i = 0; i < LANDMARKS.length; i++) {
      const l = LANDMARKS[i];
      const flag = spatial.flags[i];
      let visible = flag >= 1;
      if (visible && fLm && fLm.id !== l.id) {
        const d = Math.hypot(camera.position.x - l.pos[0], camera.position.z - l.pos[1]);
        if (distToSegment(l.pos[0], l.pos[1], camera.position.x, camera.position.z, fLm.pos[0], fLm.pos[1]) < 9 || d < 14) {
          visible = false;
        }
      }
      // never let a monument stand between the camera and the walker
      if (visible && !focused) {
        const cam = Math.hypot(camera.position.x - l.pos[0], camera.position.z - l.pos[1]);
        const me = Math.hypot(camera.position.x - myPos.x, camera.position.z - myPos.z);
        if (cam < me && distToSegment(l.pos[0], l.pos[1], camera.position.x, camera.position.z, myPos.x, myPos.z) < LANDMARK_RADIUS + 1) visible = false;
      }
      const g = siteRefs.current[i];
      if (g) g.visible = visible;
      const r = ringRefs.current[i];
      if (r) {
        const ringOn = visible && flag >= 2;
        r.visible = ringOn;
        if (ringOn) r.scale.setScalar(pulse);
      }
      const wantLabel = visible && (focused ? focus === `landmark:${l.id}` : flag >= 3);
      if (wantLabel) activeLabels.push(i);
    }

    const key = activeLabels.join(",");
    if (key !== lastLabelKey.current) {
      lastLabelKey.current = key;
      setLabelMask(key);
    }
  });

  const labelSet = useMemo(() => new Set(labelMask ? labelMask.split(",").map(Number) : []), [labelMask]);

  return (
    <>
      {LANDMARKS.map((l, i) => (
        <LandmarkSite
          key={l.id}
          l={l}
          labelOn={labelSet.has(i)}
          onSiteRef={(el) => {
            siteRefs.current[i] = el;
          }}
          onRingRef={(el) => {
            ringRefs.current[i] = el;
          }}
        />
      ))}
    </>
  );
}

function distToSegment(px: number, pz: number, ax: number, az: number, bx: number, bz: number) {
  const dx = bx - ax,
    dz = bz - az;
  const len2 = dx * dx + dz * dz || 1;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / len2));
  return Math.hypot(px - (ax + t * dx), pz - (az + t * dz));
}

function LandmarkSite({
  l,
  labelOn,
  onSiteRef,
  onRingRef,
}: {
  l: Landmark;
  labelOn: boolean;
  onSiteRef: (el: Group | null) => void;
  onRingRef: (el: Mesh | null) => void;
}) {
  const near = useStore((s) => s.nearby === `landmark:${l.id}`);
  const stamped = useStore((s) => s.stamps.includes(l.id));
  const missionLeft = useAdventure((s) => !!FIELD_MISSIONS[l.id] && !s.fieldDone.includes(l.id));
  const webgpu = useGraphics((s) => s.activeBackend === "webgpu");
  const scriptMat = useMemo(() => getScriptMaterial(webgpu), [webgpu]);
  const [vx, vz] = viewPoint(l);
  const geometry = useMemo(() => (l.model ? buildModel(l.model) : null), [l.model]);
  const height = l.height || (l.model ? modelTop(l.model) : 12);
  const Model = MODELS[l.id];
  // Turn script models so their front (+z) faces the spot where you stand to look at them.
  const [fx, fz] = viewDir(l);
  const facing = Math.atan2(fx, fz);

  return (
    <group ref={onSiteRef}>
      <group position={[l.pos[0], 0, l.pos[1]]}>
        {Model && <Model />}
        {geometry && <mesh geometry={geometry} material={scriptMat} rotation={[0, facing, 0]} castShadow receiveShadow />}
        {labelOn && (
          <PlaceLabel position={[0, height + 1.5, 0]} scale={26}>
            <span>{l.emoji}</span> {l.name} <span>{stamped ? "✅" : l.flag}</span> {missionLeft && <span>🎒</span>}
          </PlaceLabel>
        )}
      </group>
      <mesh ref={onRingRef} position={[vx, 0.03, vz]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
        <ringGeometry args={[1.14, 1.3, 40]} />
        <meshBasicMaterial color={near ? "#facc15" : "#fde68a"} transparent opacity={near ? 0.95 : 0.7} />
      </mesh>
    </group>
  );
}

const iron = "#8b5a2b";

function Eiffel() {
  return (
    <group>
      {/* base plaza */}
      <mesh position={[0, 0.05, 0]} receiveShadow>
        <boxGeometry args={[11, 0.1, 11]} />
        <meshStandardMaterial color="#d6d3d1" />
      </mesh>
      {[
        [4.5, 2.4, 6, 3],
        [2.4, 1.1, 7, 9.5],
        [1.1, 0.15, 8.5, 17.25],
      ].map(([rb, rt, h, y], i) => (
        <group key={i}>
          <mesh position={[0, y, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <cylinderGeometry args={[rt, rb, h, 4, 4, true]} />
            <meshStandardMaterial color={iron} wireframe />
          </mesh>
          <mesh position={[0, y, 0]} rotation={[0, Math.PI / 4, 0]}>
            <cylinderGeometry args={[rt * 0.92, rb * 0.92, h, 4, 1, true]} />
            <meshStandardMaterial color={iron} transparent opacity={0.35} side={2} />
          </mesh>
        </group>
      ))}
      {[6, 13].map((y, i) => (
        <mesh key={y} position={[0, y, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <cylinderGeometry args={[i ? 1.4 : 2.8, i ? 1.4 : 2.8, 0.5, 4]} />
          <meshStandardMaterial color="#6b4423" />
        </mesh>
      ))}
      <mesh position={[0, 22, 0]}>
        <cylinderGeometry args={[0.05, 0.12, 2, 6]} />
        <meshStandardMaterial color="#e5e7eb" />
      </mesh>
    </group>
  );
}

function Liberty() {
  const copper = "#5fb39b";
  return (
    <group>
      <mesh position={[0, 2.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[6, 5, 6]} />
        <meshStandardMaterial color="#d6c7a1" />
      </mesh>
      <mesh position={[0, 5.4, 0]} castShadow>
        <boxGeometry args={[4, 0.8, 4]} />
        <meshStandardMaterial color="#c8b78e" />
      </mesh>
      {/* robe */}
      <mesh position={[0, 8.6, 0]} castShadow>
        <coneGeometry args={[1.7, 6, 12]} />
        <meshStandardMaterial color={copper} />
      </mesh>
      <mesh position={[0, 11.8, 0]} castShadow>
        <sphereGeometry args={[0.7, 16, 16]} />
        <meshStandardMaterial color={copper} />
      </mesh>
      {/* crown */}
      {Array.from({ length: 7 }).map((_, i) => {
        const a = -Math.PI / 2 + ((i - 3) / 7) * Math.PI;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.6, 12.5, Math.sin(a) * -0.6]} rotation={[Math.sin(a) * 0.8, 0, Math.cos(a) * -0.8]}>
            <coneGeometry args={[0.1, 0.8, 4]} />
            <meshStandardMaterial color={copper} />
          </mesh>
        );
      })}
      {/* raised arm + torch */}
      <mesh position={[0.9, 12.6, 0]} rotation={[0, 0, -0.2]} castShadow>
        <cylinderGeometry args={[0.22, 0.28, 2.6, 8]} />
        <meshStandardMaterial color={copper} />
      </mesh>
      <mesh position={[1.15, 14.1, 0]}>
        <cylinderGeometry args={[0.35, 0.2, 0.5, 8]} />
        <meshStandardMaterial color="#d4af37" metalness={0.6} roughness={0.3} />
      </mesh>
      <Flame position={[1.15, 14.65, 0]} />
      {/* tablet */}
      <mesh position={[-1.1, 9.8, 0.6]} rotation={[0.2, 0, 0.3]}>
        <boxGeometry args={[0.7, 1.2, 0.2]} />
        <meshStandardMaterial color={copper} />
      </mesh>
    </group>
  );
}

function Flame({ position }: { position: [number, number, number] }) {
  const m = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    if (m.current) m.current.scale.y = 1 + Math.sin(clock.elapsedTime * 9) * 0.15;
  });
  return (
    <mesh ref={m} position={position}>
      <coneGeometry args={[0.3, 0.8, 10]} />
      <meshStandardMaterial color="#fbbf24" emissive="#f97316" emissiveIntensity={1.2} />
    </mesh>
  );
}

function Namsan() {
  return (
    <group>
      {/* hill */}
      <mesh position={[0, 0, 0]} scale={[1, 0.45, 1]} receiveShadow castShadow>
        <sphereGeometry args={[5.5, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#4d7c0f" />
      </mesh>
      <mesh position={[0, 2.6, 0]} castShadow>
        <cylinderGeometry args={[1.0, 1.3, 1.4, 16]} />
        <meshStandardMaterial color="#e5e7eb" />
      </mesh>
      <mesh position={[0, 8.5, 0]} castShadow>
        <cylinderGeometry args={[0.45, 0.65, 11, 16]} />
        <meshStandardMaterial color="#f8fafc" />
      </mesh>
      <mesh position={[0, 13.8, 0]} castShadow>
        <cylinderGeometry args={[1.6, 1.1, 1.6, 20]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.3} />
      </mesh>
      <mesh position={[0, 13.8, 0]}>
        <cylinderGeometry args={[1.62, 1.62, 0.4, 20]} />
        <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={0.5} />
      </mesh>
      <mesh position={[0, 15.0, 0]}>
        <cylinderGeometry args={[0.9, 1.4, 0.8, 20]} />
        <meshStandardMaterial color="#e2e8f0" />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0, 16.2 + i * 1, 0]}>
          <cylinderGeometry args={[0.12 - i * 0.03, 0.15 - i * 0.03, 1, 8]} />
          <meshStandardMaterial color={i % 2 ? "#ffffff" : "#ef4444"} />
        </mesh>
      ))}
    </group>
  );
}

function Pyramid() {
  const sand = "#e7c98a";
  return (
    <group>
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[8, 32]} />
        <meshStandardMaterial color="#f3dfa8" />
      </mesh>
      <mesh position={[0, 4, 0]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
        <coneGeometry args={[6.2, 8, 4]} />
        <meshStandardMaterial color={sand} flatShading />
      </mesh>
      <mesh position={[-5.5, 1.6, -3]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[2.4, 3.2, 4]} />
        <meshStandardMaterial color="#d9b872" flatShading />
      </mesh>
      {/* palm */}
      <group position={[5.5, 0, 3]}>
        <mesh position={[0, 1.6, 0]} rotation={[0, 0, 0.15]}>
          <cylinderGeometry args={[0.12, 0.18, 3.2, 6]} />
          <meshStandardMaterial color="#92400e" />
        </mesh>
        {Array.from({ length: 5 }).map((_, i) => (
          <mesh key={i} position={[0.25, 3.2, 0]} rotation={[0.6, (i / 5) * Math.PI * 2, 0]}>
            <boxGeometry args={[0.25, 0.05, 1.6]} />
            <meshStandardMaterial color="#16a34a" />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function Plinth({ r = 6, color = "#d6d3d1" }: { r?: number; color?: string }) {
  return (
    <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow raycast={() => null}>
      <circleGeometry args={[r, 32]} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
}

function BigBen() {
  const stone = "#c9a96e";
  return (
    <group>
      <Plinth r={5} />
      <mesh position={[0, 5, 0]} castShadow>
        <boxGeometry args={[3, 10, 3]} />
        <meshStandardMaterial color={stone} />
      </mesh>
      <mesh position={[0, 11, 0]} castShadow>
        <boxGeometry args={[3.4, 2, 3.4]} />
        <meshStandardMaterial color="#b8925a" />
      </mesh>
      {[0, Math.PI / 2, Math.PI, -Math.PI / 2].map((a) => (
        <group key={a} rotation={[0, a, 0]}>
          <mesh position={[0, 11, 1.72]}>
            <circleGeometry args={[0.85, 24]} />
            <meshStandardMaterial color="#fefce8" />
          </mesh>
          <mesh position={[0, 11.25, 1.74]}>
            <boxGeometry args={[0.08, 0.6, 0.02]} />
            <meshStandardMaterial color="#111827" />
          </mesh>
          <mesh position={[0.2, 11, 1.74]}>
            <boxGeometry args={[0.45, 0.07, 0.02]} />
            <meshStandardMaterial color="#111827" />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 12.6, 0]} castShadow>
        <boxGeometry args={[2.8, 1.2, 2.8]} />
        <meshStandardMaterial color={stone} />
      </mesh>
      <mesh position={[0, 14.6, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[2, 2.8, 4]} />
        <meshStandardMaterial color="#365314" />
      </mesh>
      <mesh position={[0, 16.4, 0]}>
        <cylinderGeometry args={[0.04, 0.08, 1, 6]} />
        <meshStandardMaterial color="#d4af37" metalness={0.6} />
      </mesh>
    </group>
  );
}

function Taj() {
  const marble = "#f8fafc";
  return (
    <group>
      <Plinth r={6.5} color="#e7e5e4" />
      <mesh position={[0, 0.5, 0]} receiveShadow castShadow>
        <boxGeometry args={[9, 1, 9]} />
        <meshStandardMaterial color="#f1f5f9" />
      </mesh>
      <mesh position={[0, 3, 0]} castShadow>
        <boxGeometry args={[5, 4, 5]} />
        <meshStandardMaterial color={marble} />
      </mesh>
      <mesh position={[0, 2.8, 2.52]}>
        <planeGeometry args={[1.6, 2.6]} />
        <meshStandardMaterial color="#cbd5e1" />
      </mesh>
      <mesh position={[0, 5.4, 0]}>
        <cylinderGeometry args={[1.6, 1.6, 0.8, 24]} />
        <meshStandardMaterial color={marble} />
      </mesh>
      <mesh position={[0, 6.6, 0]} scale={[1, 1.25, 1]} castShadow>
        <sphereGeometry args={[1.9, 24, 16]} />
        <meshStandardMaterial color={marble} />
      </mesh>
      <mesh position={[0, 9.5, 0]}>
        <coneGeometry args={[0.18, 1, 8]} />
        <meshStandardMaterial color="#d4af37" metalness={0.6} />
      </mesh>
      {[
        [-3.9, -3.9],
        [3.9, -3.9],
        [-3.9, 3.9],
        [3.9, 3.9],
      ].map(([x, z]) => (
        <group key={`${x}${z}`} position={[x, 0, z]}>
          <mesh position={[0, 4, 0]} castShadow>
            <cylinderGeometry args={[0.3, 0.38, 6, 10]} />
            <meshStandardMaterial color={marble} />
          </mesh>
          <mesh position={[0, 7.3, 0]}>
            <sphereGeometry args={[0.45, 12, 10]} />
            <meshStandardMaterial color={marble} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Opera() {
  const shells: [number, number, number, number][] = [
    // x, z, scale, tilt
    [-2.6, 1.2, 1.0, 0.35],
    [-0.6, 0.4, 1.25, 0.3],
    [1.6, -0.4, 1.45, 0.25],
    [3.6, -1.0, 1.1, 0.3],
  ];
  return (
    <group>
      <Plinth r={6.5} color="#7dd3fc" />
      <mesh position={[0.5, 0.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[9, 1.2, 4.5]} />
        <meshStandardMaterial color="#d6b48a" />
      </mesh>
      {shells.map(([x, z, s, tilt], i) => (
        <mesh key={i} position={[x, 1.2, z]} rotation={[0, -0.5, tilt]} scale={[0.9 * s, 3 * s, 1.6 * s]} castShadow>
          <sphereGeometry args={[1, 20, 12, 0, Math.PI, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#fafaf9" side={2} />
        </mesh>
      ))}
    </group>
  );
}

function Fuji() {
  return (
    <group>
      <mesh position={[0, 5, 0]} castShadow receiveShadow>
        <coneGeometry args={[7, 10, 32, 1, true]} />
        <meshStandardMaterial color="#64748b" side={2} />
      </mesh>
      <mesh position={[0, 8.6, 0]}>
        <coneGeometry args={[2.52, 3.6, 32]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0, 10.5, 0]} rotation={[Math.PI, 0, 0]}>
        <cylinderGeometry args={[0.8, 0.8, 0.2, 16]} />
        <meshStandardMaterial color="#f1f5f9" />
      </mesh>
      {/* cherry trees */}
      {[
        [-5.5, 4],
        [5.8, 3],
        [-3, 6],
      ].map(([x, z]) => (
        <group key={`${x}${z}`} position={[x, 0, z]}>
          <mesh position={[0, 0.8, 0]}>
            <cylinderGeometry args={[0.12, 0.18, 1.6, 6]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
          <mesh position={[0, 2, 0]}>
            <sphereGeometry args={[0.9, 12, 10]} />
            <meshStandardMaterial color="#f9a8d4" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Christ() {
  const stone = "#e7e5e4";
  return (
    <group>
      {/* Corcovado hill */}
      <mesh scale={[1, 0.55, 1]} castShadow receiveShadow>
        <sphereGeometry args={[5.5, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#3f6212" />
      </mesh>
      <mesh position={[0, 3.6, 0]} castShadow>
        <boxGeometry args={[1.4, 1.2, 1.4]} />
        <meshStandardMaterial color="#d6d3d1" />
      </mesh>
      <mesh position={[0, 7.2, 0]} castShadow>
        <cylinderGeometry args={[0.6, 0.9, 6, 12]} />
        <meshStandardMaterial color={stone} />
      </mesh>
      <mesh position={[0, 9.4, 0]} castShadow>
        <boxGeometry args={[7, 0.6, 0.6]} />
        <meshStandardMaterial color={stone} />
      </mesh>
      <mesh position={[0, 10.6, 0]} castShadow>
        <sphereGeometry args={[0.55, 16, 12]} />
        <meshStandardMaterial color={stone} />
      </mesh>
    </group>
  );
}

function GreatWall() {
  const brick = "#a8a29e";
  return (
    <group>
      {/* wall running east-west across a small hill */}
      <mesh scale={[1.3, 0.35, 0.7]} receiveShadow>
        <sphereGeometry args={[5.5, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#65a30d" />
      </mesh>
      {[-4.2, -1.4, 1.4, 4.2].map((x) => {
        const y = 1.9 * Math.sqrt(Math.max(0, 1 - (x / 7.2) ** 2));
        return (
          <mesh key={x} position={[x, y + 0.9, 0]} castShadow>
            <boxGeometry args={[2.9, 1.8, 1.4]} />
            <meshStandardMaterial color={brick} />
          </mesh>
        );
      })}
      {[-6, 0, 6].map((x) => (
        <group key={x} position={[x, x === 0 ? 1.9 : 0.6, 0]}>
          <mesh position={[0, 1.8, 0]} castShadow>
            <boxGeometry args={[2.2, 3.6, 2.2]} />
            <meshStandardMaterial color="#d6d3d1" />
          </mesh>
          {[-0.75, 0, 0.75].map((dx) => (
            <mesh key={dx} position={[dx, 3.85, 0.95]}>
              <boxGeometry args={[0.4, 0.5, 0.3]} />
              <meshStandardMaterial color="#d6d3d1" />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

function Colosseum() {
  const travertine = "#e0c9a6";
  return (
    <group>
      <Plinth r={6.5} color="#d6d3d1" />
      <mesh position={[0, 2.5, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[5, 5, 5, 32, 1, true]} />
        <meshStandardMaterial color={travertine} side={2} />
      </mesh>
      {/* broken top on the back half */}
      <mesh position={[0, 5.9, 0]}>
        <cylinderGeometry args={[5, 5, 1.8, 32, 1, true, Math.PI * 0.55, Math.PI * 0.9]} />
        <meshStandardMaterial color={travertine} side={2} />
      </mesh>
      {Array.from({ length: 3 }).flatMap((_, row) =>
        Array.from({ length: 20 }).map((__, i) => {
          const a = (i / 20) * Math.PI * 2;
          return (
            <mesh key={`${row}-${i}`} position={[Math.sin(a) * 5.02, 1 + row * 1.6, Math.cos(a) * 5.02]} rotation={[0, a, 0]}>
              <planeGeometry args={[0.8, 1.1]} />
              <meshStandardMaterial color="#7c6a55" />
            </mesh>
          );
        }),
      )}
      <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[4.9, 32]} />
        <meshStandardMaterial color="#d4a373" />
      </mesh>
    </group>
  );
}

function Chichen() {
  const steps = 9;
  return (
    <group>
      <Plinth r={6.5} color="#a3b18a" />
      {Array.from({ length: steps }).map((_, i) => {
        const w = 9 - i * 0.85;
        return (
          <mesh key={i} position={[0, 0.4 + i * 0.8, 0]} castShadow receiveShadow>
            <boxGeometry args={[w, 0.8, w]} />
            <meshStandardMaterial color={i % 2 ? "#cdb68a" : "#bfa577"} />
          </mesh>
        );
      })}
      {/* front stairway */}
      <mesh position={[0, 3.6, 2.6]} rotation={[0.78, 0, 0]}>
        <boxGeometry args={[1.6, 0.3, 9.8]} />
        <meshStandardMaterial color="#e7d3a8" />
      </mesh>
      {/* temple on top */}
      <mesh position={[0, steps * 0.8 + 0.9, 0]} castShadow>
        <boxGeometry args={[2.4, 1.8, 2.4]} />
        <meshStandardMaterial color="#d6c094" />
      </mesh>
      <mesh position={[0, steps * 0.8 + 0.6, 1.22]}>
        <planeGeometry args={[0.8, 1.1]} />
        <meshStandardMaterial color="#3f3a2e" />
      </mesh>
    </group>
  );
}

function Baobab() {
  const trees: [number, number, number][] = [
    [-4, -1.5, 1],
    [-1.3, -2.5, 1.2],
    [1.6, -1.8, 1.05],
    [4.2, -0.8, 0.9],
  ];
  return (
    <group>
      <Plinth r={6.5} color="#e3b16a" />
      {/* red dirt road */}
      <mesh position={[0, 0.05, 1.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[12, 2]} />
        <meshStandardMaterial color="#c2410c" />
      </mesh>
      {trees.map(([x, z, s]) => (
        <group key={x} position={[x, 0, z]} scale={s}>
          <mesh position={[0, 3.5, 0]} castShadow>
            <cylinderGeometry args={[0.65, 0.95, 7, 12]} />
            <meshStandardMaterial color="#a16207" />
          </mesh>
          {Array.from({ length: 6 }).map((_, i) => {
            const a = (i / 6) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.cos(a) * 0.9, 7.3, Math.sin(a) * 0.9]} rotation={[Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9]}>
                <cylinderGeometry args={[0.08, 0.16, 1.6, 6]} />
                <meshStandardMaterial color="#854d0e" />
              </mesh>
            );
          })}
          <mesh position={[0, 7.9, 0]} scale={[1.6, 0.45, 1.6]}>
            <sphereGeometry args={[1, 12, 8]} />
            <meshStandardMaterial color="#4d7c0f" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Machu() {
  return (
    <group>
      {/* terraced mountainside */}
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[0, 0.5 + i * 1, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[6 - i * 1.1, 6.2 - i * 1.1, 1, 24]} />
          <meshStandardMaterial color={i % 2 ? "#65a30d" : "#4d7c0f"} />
        </mesh>
      ))}
      {/* stone ruins on the terraces */}
      {[
        [-3.5, 1, 1.5],
        [3.2, 1, 2],
        [-1.6, 2, 2.6],
        [2.2, 3, -1],
        [0, 3, 1.4],
      ].map(([x, y, z]) => (
        <mesh key={`${x}${z}`} position={[x, y + 0.45, z]} castShadow>
          <boxGeometry args={[1.2, 0.9, 0.9]} />
          <meshStandardMaterial color="#a8a29e" />
        </mesh>
      ))}
      {/* Huayna Picchu peak behind */}
      <mesh position={[0, 5, -4.5]} castShadow>
        <coneGeometry args={[2.6, 10, 7]} />
        <meshStandardMaterial color="#365314" flatShading />
      </mesh>
    </group>
  );
}

const MODELS: Record<string, (() => React.JSX.Element) | undefined> = {
  eiffel: Eiffel,
  liberty: Liberty,
  namsan: Namsan,
  pyramid: Pyramid,
  bigben: BigBen,
  taj: Taj,
  opera: Opera,
  fuji: Fuji,
  christ: Christ,
  baobab: Baobab,
  machu: Machu,
  chichen: Chichen,
  greatwall: GreatWall,
  colosseum: Colosseum,
};
