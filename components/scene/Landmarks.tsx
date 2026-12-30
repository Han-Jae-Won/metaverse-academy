"use client";

import { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { CircleGeometry, PlaneGeometry, type BufferGeometry, type Group, type Mesh, type MeshStandardMaterial } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { useAdventure } from "@/lib/adventure";
import { FIELD_MISSIONS } from "@/lib/fieldMissions";
import { LANDMARKS, LANDMARK_RADIUS, viewDir, viewPoint, type Landmark } from "@/lib/landmarks";
import { myPos } from "@/lib/multiplayer";
import { useStore } from "@/lib/store";
import { spatial } from "@/lib/wasmSpatial";
import { SHAPES } from "@/lib/world/shapes";
import { builtMat, ground } from "./materials";
import { PlaceLabel } from "./Plaza";
import { buildModel, modelTop, siteOf, type SiteGround } from "./shapeKit";

/** Draw distance for models, rings, and name tags. */
const SHOW_MODEL = 125;
const SHOW_RING = 45;
const SHOW_LABEL = 48;
/** Within this distance of the camera a model shows its small parts. */
const FINE = 46;

const landmarkMat = builtMat();

/** The floor of a site, with a path to where visitors stand. Laid flat, front toward +z. */
const siteGeo: BufferGeometry = mergeGeometries([
  new CircleGeometry(LANDMARK_RADIUS + 1.6, 48).rotateX(-Math.PI / 2),
  new PlaneGeometry(2.4, 3.4).rotateX(-Math.PI / 2).translate(0, 0, LANDMARK_RADIUS + 3),
])!;
const SITE_MAT: Record<Exclude<SiteGround, "none">, MeshStandardMaterial> = {
  slabs: ground("slabs", { color: "#c9c0b0" }),
  earth: ground("earth", { color: "#b59f78" }),
  sand: ground("earth", { color: "#dcc392" }),
};
/** Nothing until the model is built, so the first sight of an island does not stall. */
const EMPTY = new PlaneGeometry(0, 0);

/** World landmarks: batched WASM culling (1 useFrame for all 114 sites instead of 114 hooks). */
export function Landmarks() {
  const siteRefs = useRef<(Group | null)[]>([]);
  const ringRefs = useRef<(Mesh | null)[]>([]);
  const modelRefs = useRef<(Mesh | null)[]>([]);
  /** 0 not built yet, 1 the light model, 2 the full one */
  const built = useRef<number[]>(LANDMARKS.map(() => 0));
  const [labelMask, setLabelMask] = useState<string>("");
  const lastLabelKey = useRef("");

  useFrame(({ clock, camera }) => {
    spatial.cullLandmarks(camera.position.x, camera.position.z, myPos.x, myPos.z, SHOW_MODEL, SHOW_RING, SHOW_LABEL, 3.5);
    const focus = useStore.getState().nearby;
    const focused = !!focus?.startsWith("landmark:");
    const fLm = focused ? LANDMARKS.find((x) => `landmark:${x.id}` === focus) : undefined;
    const pulse = 1 + Math.sin(clock.elapsedTime * 3) * 0.08;
    const activeLabels: number[] = [];
    const todo: [index: number, away: number, want: number][] = [];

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
      const mesh = modelRefs.current[i];
      if (visible && mesh) {
        const d = Math.hypot(camera.position.x - l.pos[0], camera.position.z - l.pos[1]);
        // a little slack, so a model at the edge does not flicker between the two
        const want = d < FINE + (built.current[i] === 2 ? 4 : 0) ? 2 : 1;
        if (built.current[i] !== want) todo.push([i, Math.min(d, Math.hypot(myPos.x - l.pos[0], myPos.z - l.pos[1])), want]);
      }
      const r = ringRefs.current[i];
      if (r) {
        const ringOn = visible && flag >= 2;
        r.visible = ringOn;
        if (ringOn) r.scale.setScalar(pulse);
      }
      const wantLabel = visible && (focused ? focus === `landmark:${l.id}` : flag >= 3);
      if (wantLabel) activeLabels.push(i);
    }

    // building a model takes a few milliseconds, so the nearest come first and a frame stops after a few
    const until = performance.now() + 6;
    for (const [i, , want] of todo.sort((a, b) => a[1] - b[1])) {
      const mesh = modelRefs.current[i]!;
      const level = built.current[i] ? want : 1;
      mesh.geometry = buildModel(SHAPES[LANDMARKS[i].id], level === 1);
      built.current[i] = level;
      if (performance.now() > until) break;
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
          onModelRef={(el) => {
            modelRefs.current[i] = el;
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
  onModelRef,
  onRingRef,
}: {
  l: Landmark;
  labelOn: boolean;
  onSiteRef: (el: Group | null) => void;
  onModelRef: (el: Mesh | null) => void;
  onRingRef: (el: Mesh | null) => void;
}) {
  const near = useStore((s) => s.nearby === `landmark:${l.id}`);
  const stamped = useStore((s) => s.stamps.includes(l.id));
  const missionLeft = useAdventure((s) => !!FIELD_MISSIONS[l.id] && !s.fieldDone.includes(l.id));
  const [vx, vz] = viewPoint(l);
  const floor = useMemo(() => siteOf(SHAPES[l.id]).ground, [l.id]);
  // Turn the model so its front (+z) faces the spot where you stand to look at them.
  const [fx, fz] = viewDir(l);
  const facing = Math.atan2(fx, fz);

  return (
    <group ref={onSiteRef}>
      <group position={[l.pos[0], 0, l.pos[1]]}>
        <mesh ref={onModelRef} geometry={EMPTY} material={landmarkMat} rotation={[0, facing, 0]} castShadow receiveShadow />
        {floor !== "none" && <mesh geometry={siteGeo} material={SITE_MAT[floor]} position={[0, 0.02, 0]} rotation={[0, facing, 0]} receiveShadow raycast={() => null} />}
        {labelOn && (
          <PlaceLabel position={[0, modelTop(SHAPES[l.id]) + 1.5, 0]} scale={26}>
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

