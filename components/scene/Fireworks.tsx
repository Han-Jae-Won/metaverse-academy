"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import {
  AdditiveBlending,
  CanvasTexture,
  Color,
  MeshBasicMaterial,
  Object3D,
  OctahedronGeometry,
  PlaneGeometry,
  Vector3,
  type InstancedMesh,
  type PerspectiveCamera,
} from "three";
import { SHOW_SECONDS, SLOTS, launchFireworks, makeShow, scheduledShow, sparkDir, useFireworks, type Show } from "@/lib/fireworks";
import { boom } from "@/lib/ambient";
import { useGraphics } from "@/lib/graphics";
import { reducedMotion } from "@/lib/motion";
import { myPos } from "@/lib/multiplayer";
import { useStore } from "@/lib/store";
import { useStudy } from "@/lib/study";
import { paletteFor, useTimeOfDay } from "@/lib/timeOfDay";
import { trip } from "./Trip";

const busy = () => !!useStore.getState().panel || !!trip.current || useStudy.getState().mode === "study";

/** Starts the evening shows by the clock and plays whichever show is on. */
export function Fireworks() {
  const show = useFireworks((s) => s.show);
  const seen = useRef(-1);
  useEffect(() => {
    // Test hook, like Player's.
    if (new URLSearchParams(window.location.search).has("debug")) Object.assign(window, { __fireworks: launchFireworks });
    const t = setInterval(() => {
      if (useFireworks.getState().show || reducedMotion() || busy()) return;
      const now = scheduledShow(paletteFor(useTimeOfDay.getState().mode).phase, Date.now());
      if (!now || now.seed === seen.current) return;
      seen.current = now.seed;
      useFireworks.setState({ show: { ...now, from: "clock" } });
    }, 1000);
    return () => {
      clearInterval(t);
      useFireworks.setState({ show: null });
    };
  }, []);
  // Someone else's show must not interrupt studying or reading.
  const skip = show?.from === "friend" && (reducedMotion() || busy());
  useEffect(() => {
    if (skip) useFireworks.setState({ show: null });
  }, [skip]);
  return show && !skip ? <Sky key={`${show.from}-${show.seed}`} show={show} /> : null;
}

const sparkGeo = new OctahedronGeometry(1, 0).scale(1, 1, 2.6); // long along +z, the way it flies
const sparkMat = new MeshBasicMaterial({ toneMapped: false, fog: false });
const haloGeo = new PlaneGeometry(2, 2);
let haloMat: MeshBasicMaterial | null = null;
function halo() {
  if (haloMat) return haloMat;
  const cv = document.createElement("canvas");
  cv.width = cv.height = 64;
  const g = cv.getContext("2d")!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  // falls off fast and reaches zero gently, so no edge shows against the sky
  for (let i = 0; i <= 10; i++) {
    const v = Math.round(255 * Math.pow(1 - i / 10, 3));
    grad.addColorStop(i / 10, `rgb(${v},${v},${v})`);
  }
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  haloMat = new MeshBasicMaterial({ map: new CanvasTexture(cv), blending: AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false, fog: false });
  return haloMat;
}

const o = new Object3D();
const vel = new Vector3();
const FORWARD = new Vector3(0, 0, 1);
const view = new Vector3();
const tone = new Color();

/** Two draw calls: every spark, and the soft glow behind each burst. */
function Sky({ show }: { show: Show }) {
  const sparks = useRef<InstancedMesh>(null);
  const halos = useRef<InstancedMesh>(null);
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const t = useRef(show.t);
  const slotShell = useRef<number[]>(Array(SLOTS).fill(-1));
  const boomed = useRef(-1);
  const n = useGraphics((s) => s.quality) === "high" ? 140 : 84;
  const shells = useMemo(() => makeShow(show.seed), [show.seed]);
  // Laid out in the view the player has right now: +x is screen right, -z is away from the camera.
  const place = useMemo(() => {
    camera.getWorldDirection(view);
    const back = Math.hypot(camera.position.x - myPos.x, camera.position.z - myPos.z);
    return { pos: [myPos.x, 0, myPos.z] as const, yaw: Math.atan2(-view.x, -view.z), back };
  }, [camera]);

  useEffect(() => {
    if (show.from === "me") {
      // Fireworks need a dark sky, so by day the campus turns to night until the show is over.
      const before = useTimeOfDay.getState().mode;
      const phase = paletteFor(before).phase;
      if (phase === "sunset" || phase === "night") return;
      useTimeOfDay.getState().setMode("night");
      return () => {
        if (useTimeOfDay.getState().mode === "night") useTimeOfDay.getState().setMode(before);
      };
    }
    const text = show.from === "clock" ? "🎆 불꽃놀이가 시작됐어요! 하늘을 보세요" : `🎆 ${show.name || "친구"}님이 불꽃놀이를 시작했어요`;
    useStore.getState().showToast(text);
  }, [show]);

  useEffect(() => {
    slotShell.current.fill(-1);
    const meshes = [sparks.current, halos.current];
    return () => meshes.forEach((m) => m?.dispose());
  }, [n]);

  useFrame((_, rawDt) => {
    t.current += Math.min(rawDt, 0.1);
    const now = t.current;
    if (now >= SHOW_SECONDS) {
      useFireworks.setState({ show: null });
      return;
    }
    const sm = sparks.current;
    const hm = halos.current;
    if (!sm || !hm) return;
    const tan = Math.tan((camera.fov * Math.PI) / 360) * camera.aspect;
    for (let slot = 0; slot < SLOTS; slot++) {
      // the newest shell already launched in this slot
      let i = slot;
      while (i + SLOTS < shells.length && shells[i + SLOTS].at <= now) i += SLOTS;
      const s = shells[i];
      const age = s ? now - s.at : -1;
      const base = slot * n;
      const on = !!s && age > 0 && age < s.rise + s.burn;
      if (on && slotShell.current[slot] !== i) {
        slotShell.current[slot] = i;
        for (let j = 0; j < n; j++) sm.setColorAt(base + j, tone.set(s.colors[j % 3 === 0 ? 1 : 0]));
        if (sm.instanceColor) sm.instanceColor.needsUpdate = true;
      }
      const cx = on ? s.x * Math.min(18, (place.back - s.z) * tan * 0.85) : 0;
      const k = on ? (age - s.rise) / s.burn : -1;
      // on narrow phone screens a full-size burst would run off both sides
      const size = on ? Math.min(s.size, (place.back - s.z) * tan * 0.6) : 0;
      if (on && k >= 0 && i > boomed.current) {
        boomed.current = i;
        if (show.from === "me") boom(0.16 + size * 0.02);
      }
      for (let j = 0; j < n; j++) {
        o.quaternion.identity();
        o.position.set(cx, 0, on ? s.z : 0);
        if (!on) o.scale.setScalar(0);
        else if (k < 0) {
          // climbing, with a short tail of embers
          const u = Math.max(0, age - j * 0.022) / s.rise;
          o.position.y = s.y * (1 - (1 - u) * (1 - u));
          o.position.x += Math.sin(age * 14 + j) * 0.05;
          o.scale.setScalar(j < 12 ? 0.15 * (1 - j / 13) : 0);
        } else {
          const [dx, dy, dz] = sparkDir(s.kind, j, n);
          const flat = s.kind === "heart" || s.kind === "star";
          const drop = s.kind === "willow" ? 7 : s.kind === "palm" ? 4.5 : flat ? 0.9 : 2.2;
          const out = 1 - Math.pow(1 - k, 4);
          o.position.x += dx * size * out;
          o.position.y = s.y + dy * size * out - drop * k * k;
          o.position.z += dz * size * out;
          const push = 4 * Math.pow(1 - k, 3) * size;
          vel.set(dx * push, dy * push - 2 * drop * k, dz * push);
          const fast = vel.length();
          if (fast > 0.01) o.quaternion.setFromUnitVectors(FORWARD, vel.divideScalar(fast));
          const twinkle = k > 0.5 ? 0.55 + 0.45 * Math.sin(now * 34 + j * 2.1) : 1;
          const w = 0.095 * (1 - k * k * k) * twinkle * Math.min(1, k * 14 + 0.2);
          o.scale.set(w, w, w * (0.6 + Math.min(2.4, fast * 0.24)));
        }
        o.updateMatrix();
        sm.setMatrixAt(base + j, o.matrix);
      }
      const glow = k >= 0 ? Math.pow(1 - k, 3) : 0;
      o.quaternion.identity();
      o.position.set(cx, on ? s.y : 0, on ? s.z - 0.5 : 0);
      o.scale.setScalar(glow > 0.01 ? size * 1.35 * (1 + k) : 0);
      o.updateMatrix();
      hm.setMatrixAt(slot, o.matrix);
      hm.setColorAt(slot, on ? tone.set(s.colors[0]).multiplyScalar(glow * 0.75) : tone.setScalar(0));
    }
    sm.instanceMatrix.needsUpdate = true;
    hm.instanceMatrix.needsUpdate = true;
    if (hm.instanceColor) hm.instanceColor.needsUpdate = true;
  });

  return (
    <group position={place.pos} rotation={[0, place.yaw, 0]} dispose={null}>
      <instancedMesh key={n} ref={sparks} args={[sparkGeo, sparkMat, SLOTS * n]} frustumCulled={false} raycast={() => null} />
      <instancedMesh ref={halos} args={[haloGeo, halo(), SLOTS]} frustumCulled={false} raycast={() => null} />
    </group>
  );
}
