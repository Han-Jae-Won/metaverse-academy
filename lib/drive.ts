import { create } from "zustand";
import { CARS, another, useRides, type CarKind } from "./rides";
import type { Vec2 } from "./world/map";

/** Driving your own car round the village. Nothing here depends on three.js; the scene part is components/scene/MyCar.tsx. */
export type Drive = { x: number; z: number; yaw: number; v: number; steer: number };
/** Where the car waits, beside the walk from the plaza to the bridge, and which way it points. */
export const PARKING = { x: 10.5, z: 38.5, yaw: Math.PI };
/** The parking place and the way in to it, as [x from, x to, z from, z to]. */
export const PARKING_LOT: [number, number, number, number] = [7.4, 13.6, 34, 42.5];

const CRUISE = 9;
const FAST = 15;
const REVERSE = 4;
const WHEELBASE = 2.9;

/** `turn` 1 is right, `go` 1 is ahead. */
export type Pedals = { turn: number; go: number; fast: boolean };
/** Pushes a round thing of radius r out of whatever is solid. */
export type Clear = (x: number, z: number, r: number) => Vec2;

/** Moves the car a little. `half` is half its length. Returns how hard it hit something, 0 if it did not. */
export function stepCar(c: Drive, p: Pedals, dt: number, half: number, clear: Clear) {
  const want = p.go > 0 ? p.go * (p.fast ? FAST : CRUISE) : p.go < 0 ? (c.v > 0.5 ? 0 : p.go * REVERSE) : 0;
  // brakes bite harder than the engine pulls, and it rolls a while when you let go
  const rate = p.go < 0 && c.v > 0.5 ? 17 : p.go ? 6.5 : 5;
  c.v += Math.max(-rate * dt, Math.min(rate * dt, want - c.v));
  c.steer += (p.turn - c.steer) * Math.min(1, dt * 6);
  // the faster it goes, the less the wheels turn
  const lock = 0.62 / (1 + (Math.abs(c.v) / 13) ** 2);
  c.yaw -= ((c.v * Math.tan(c.steer * lock)) / WHEELBASE) * dt;
  const [fx, fz] = [Math.sin(c.yaw), Math.cos(c.yaw)];
  const x = c.x + fx * c.v * dt;
  const z = c.z + fz * c.v * dt;
  // three circles along its length keep it out of walls; a push on one end also turns it
  const r = 0.95;
  const reach = half - r;
  const [ax, az] = clear(x + fx * reach, z + fz * reach, r);
  const [bx, bz] = clear(x - fx * reach, z - fz * reach, r);
  const push = Math.max(Math.hypot(ax - x - fx * reach, az - z - fz * reach), Math.hypot(bx - x + fx * reach, bz - z + fz * reach));
  c.x = x;
  c.z = z;
  let hit = 0;
  if (push > 1e-3) {
    c.x = (ax + bx) / 2;
    c.z = (az + bz) / 2;
    c.yaw = Math.atan2(ax - bx, az - bz);
    // sliding along a wall costs a little speed, driving into it nearly all
    const kept = Math.max(0, 1 - push / Math.max(0.02, Math.abs(c.v) * dt));
    hit = Math.abs(c.v) * (1 - kept);
    c.v *= Math.max(0.1, 1 - (1 - kept) * Math.min(1, dt * 14));
  }
  const [mx, mz] = clear(c.x, c.z, r);
  c.x = mx;
  c.z = mz;
  return hit;
}

/** The front wheels' angle for the picture. */
export const wheelAngle = (c: Drive) => -c.steer * 0.5;

/** The car itself, changed on every frame. */
export const myCar: Drive = { ...PARKING, v: 0, steer: 0 };
/** Things only a car cares about, such as trees and lamp posts, as [x, z, radius]. */
export const roadside = new Map<string, [number, number, number][]>();

type State = {
  driving: boolean;
  /** Seen from the seat instead of from behind. Also used on trips. */
  inside: boolean;
  /** The kind you get while "a different one every time" is chosen. */
  lucky: CarKind;
};
export const useDrive = create<State>()(() => ({ driving: false, inside: false, lucky: "sports" }));
/** The car that is yours now. */
export const myKind = () => useRides.getState().car ?? useDrive.getState().lucky;
export const nextLucky = () => useDrive.setState((s) => ({ lucky: another(CARS, s.lucky) }));

const DRIVING = " 운전 중";
export const driveStatus = () => CARS.find((c) => c.id === myKind())!.emoji + DRIVING;
/** Which car a friend's status says they drive. */
export const carOfStatus = (status?: string): CarKind | null => (status?.endsWith(DRIVING) ? (CARS.find((c) => status.startsWith(c.emoji))?.id ?? null) : null);
