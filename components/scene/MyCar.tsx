"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";
import { tap } from "@/lib/ambient";
import { PARKING, myCar, myKind, nextLucky, roadside, stepCar, useDrive, wheelAngle, type Pedals } from "@/lib/drive";
import { myPos, peerPositions } from "@/lib/multiplayer";
import { useRides } from "@/lib/rides";
import { useStore } from "@/lib/store";
import { useStudy } from "@/lib/study";
import { movingSolids, pushOut } from "@/lib/traffic";
import type { Vec2 } from "@/lib/world/map";
import { carModel } from "./carModels";
import { Car, type Motion } from "./GroundVehicles";
import { NearLabel } from "./Islands";
import { Kit } from "./kit";
import { resolveCollision } from "./layout";
import { npcPositions } from "./Npcs";
import { SpotRing, furnitureMat } from "./Plaza";
import { joystick, moveTarget, teleportRequest } from "./Player";
import { Rider, type Who } from "./Rider";
import { useTrip } from "./Trip";
import { vehicleMat } from "./vehicleKit";

/** South of this the road narrows to the footbridge. */
const SOUTH_END = 66;
const forward = (c = myCar): Vec2 => [Math.sin(c.yaw), Math.cos(c.yaw)];
const circles = (half: number): [number, number, number][] => {
  const [fx, fz] = forward();
  return [-1, 0, 1].map((k) => [myCar.x + fx * k * (half - 0.95), myCar.z + fz * k * (half - 0.95), 0.95]);
};

/** Everything a car must not run into: walls, other cars, trees, lamp posts and, above all, people. */
function clear(x: number, z: number, r: number): Vec2 {
  [x, z] = pushOut(x, z, r);
  const away = (sx: number, sz: number, gap: number) => {
    const d = Math.hypot(x - sx, z - sz);
    if (d >= gap || d < 1e-6) return;
    x = sx + ((x - sx) / d) * gap;
    z = sz + ((z - sz) / d) * gap;
  };
  for (const list of roadside.values()) for (const [sx, sz, sr] of list) away(sx, sz, sr + r);
  for (const n of npcPositions.values()) away(n.x, n.z, 0.7 + r);
  for (const p of peerPositions.values()) away(p.x, p.z, 0.7 + r);
  return resolveCollision(x, Math.min(SOUTH_END, z), r);
}

let knocked = 0;
/** One frame at the wheel. */
export function drive(pedals: Pedals, dt: number) {
  // small steps, so that a slow frame cannot jump through a tree
  const n = Math.max(1, Math.ceil(dt / 0.025));
  let hit = 0;
  for (let i = 0; i < n; i++) hit = Math.max(hit, stepCar(myCar, pedals, dt / n, carModel(myKind()).half, clear));
  if (hit > 3 && performance.now() - knocked > 600) {
    knocked = performance.now();
    tap(110, 0.3);
  }
}

const HINT = "metaverse-academy-drove";
export function startDriving() {
  if (useDrive.getState().driving) return;
  moveTarget.current = null;
  useStudy.getState().stop();
  movingSolids.delete("mine");
  Object.assign(myCar, { v: 0, steer: 0 });
  useDrive.setState({ driving: true });
  let knows = true;
  try {
    knows = !!sessionStorage.getItem(HINT);
    sessionStorage.setItem(HINT, "1");
  } catch {
    // private mode: just show no hint
  }
  if (!knows) useStore.getState().showToast(joystick.touch ? "🚗 조이스틱을 위로 밀면 달리고, 좌우로 돌아요" : "🚗 ↑ 달리기, ↓ 멈추기, ← → 돌기, Shift 빠르게, H 경적, V 시점");
}

/** From the travel panel: the car is waiting at its place, wherever you are in the village. */
export function driveFromParking() {
  if (useDrive.getState().driving) return;
  if (!useRides.getState().car) nextLucky();
  if (Math.hypot(myPos.x - myCar.x, myPos.z - myCar.z) > 12) {
    Object.assign(myCar, PARKING);
    useTrip.setState((s) => ({ cut: s.cut + 1 }));
  }
  startDriving();
}

/** Step out on the left, or on whichever side has room. */
export function getOut() {
  if (!useDrive.getState().driving) return;
  useDrive.setState({ driving: false });
  Object.assign(myCar, { v: 0, steer: 0 });
  const half = carModel(myKind()).half;
  movingSolids.set("mine", circles(half));
  const [fx, fz] = forward();
  const spots: Vec2[] = [[fz * 2, -fx * 2], [-fz * 2, fx * 2], [-fx * (half + 1.2), -fz * (half + 1.2)], [fx * (half + 1.2), fz * (half + 1.2)]].map(([dx, dz]) => [myCar.x + dx, myCar.z + dz]);
  const free = spots.find((s) => Math.hypot(...(resolveCollision(...pushOut(...s)).map((v, i) => v - s[i]) as Vec2)) < 0.05) ?? spots[0];
  teleportRequest.current = resolveCollision(...pushOut(...free));
}

/** Close enough to your parked car to get in. */
export const besideMyCar = (x: number, z: number) => circles(carModel(myKind()).half).some(([cx, cz]) => Math.hypot(x - cx, z - cz) < 2.3);

/** You at the wheel. Its parent stands where the car is. */
export function DrivenCar({ paint, ...who }: Who & { paint?: string }) {
  const kind = useRides((s) => s.car) ?? useDrive.getState().lucky;
  const motion = useRef<Motion>({ v: 0, steer: 0 });
  useFrame(() => {
    motion.current.v = myCar.v;
    motion.current.steer = wheelAngle(myCar);
  });
  return (
    <Car kind={kind} paint={paint} motion={motion}>
      <Rider {...who} at={carModel(kind).seat} />
    </Car>
  );
}

const pad = () => {
  const k = new Kit().frame([PARKING.x, PARKING.z]);
  k.box(4.3, 0.05, 7.2, "#8d8a82", 0, 0, 0);
  for (const x of [-1.85, 1.85]) k.box(0.1, 0.052, 6.2, "#f1ede2", x, 0.002, 0.1);
  k.box(3.8, 0.052, 0.1, "#f1ede2", 0, 0.002, 3.2);
  // wheel stop and the sign
  k.box(1.9, 0.16, 0.2, "#d3cfc4", 0, 0.08, 2.75);
  k.pole(0.035, 0.035, 2.1, "#6f767b", 2.35, 0, 3.1, 8);
  k.box(0.62, 0.62, 0.04, "#1f5aa6", 2.35, 2.2, 3.1);
  for (const [w, h, x, y] of [[0.08, 0.42, -0.12, 0], [0.22, 0.08, 0.02, 0.17], [0.22, 0.08, 0.02, -0.02], [0.08, 0.24, 0.12, 0.075]]) for (const s of [-1, 1]) k.box(w, h, 0.02, "#f4f1e8", 2.35 + x * s, 2.2 + y, 3.1 + s * 0.025);
  return k.bake();
};

/** The parking place with your car, or the car wherever you left it. */
export function MyCarSpot() {
  const driving = useDrive((s) => s.driving);
  const lucky = useDrive((s) => s.lucky);
  const chosen = useRides((s) => s.car);
  const paint = useStore((s) => s.look.ride) || undefined;
  const near = useStore((s) => s.nearby === "drive");
  const kind = chosen ?? lucky;
  const geo = useMemo(pad, []);
  const g = useRef<Group>(null);
  useEffect(() => {
    if (driving) return;
    movingSolids.set("mine", circles(carModel(kind).half));
    return () => void movingSolids.delete("mine");
  }, [driving, kind]);
  useFrame(() => {
    if (!g.current) return;
    g.current.position.set(myCar.x, 0.03, myCar.z);
    g.current.rotation.y = myCar.yaw;
  });
  const home = Math.hypot(myCar.x - PARKING.x, myCar.z - PARKING.z) < 0.5;
  return (
    <>
      <mesh geometry={geo} material={furnitureMat} receiveShadow raycast={() => null} />
      {!driving && (
        <>
          <group ref={g}>
            <mesh geometry={carModel(kind, paint).parked} material={vehicleMat} castShadow raycast={() => null} />
          </group>
          <SpotRing at={beside(home)} near={near} />
          <NearLabel at={[myCar.x, myCar.z]} y={3.4} within={34}>
            <span>🚗</span> 직접 운전하기
          </NearLabel>
        </>
      )}
    </>
  );
}
/** The ring by the driver's door. */
const beside = (home: boolean): Vec2 => {
  const [fx, fz] = forward(home ? { ...PARKING, v: 0, steer: 0 } : myCar);
  return [myCar.x + fz * 2.1, myCar.z - fx * 2.1];
};
