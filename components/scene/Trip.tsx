"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { create } from "zustand";
import type { Group } from "three";
import { viewDir, viewPoint, type Landmark } from "@/lib/landmarks";
import { myPos } from "@/lib/multiplayer";
import { board } from "@/lib/rides";
import { RAIL_LINES, RUNWAY_LENGTH, hubOf, modeWith, shipRoute, shipSample, trackY, travelZone, zoneAt, zoneOf, type Craft, type Hub, type TripMode, type Vec2, type ZoneId } from "@/lib/world/map";
import { bezier, clamp01, ease, hoverPath, hoverPoint, hoverSeconds } from "@/lib/world/hover";
import type { HatId, Look } from "@/lib/shop";
import { Airliner, Balloon, Helicopter } from "./Aircraft";
import { SEA_Y } from "./Islands";
import { resolveCollision } from "./layout";
import { RideCar, RideTrain } from "./GroundVehicles";
import { RideShip } from "./RideShip";

/**
 * Riding to another island: by train along the sea railway, by plane from runway to runway,
 * by ship from harbour to shore across the sea, or by helicopter or hot-air balloon from where you stand.
 * On the same island you go by car unless you pick a helicopter or balloon.
 * The ride ends at the station, runway, shore or landing spot, and a short fade then puts the player at `dest`.
 */
export type Trip = {
  mode: TripMode;
  from: Vec2;
  to: Vec2;
  /** Bezier handles, for aircraft. */
  bend?: [Vec2, Vec2];
  /** Open-sea waypoints, for ships. */
  path?: Vec2[];
  pathLen?: number;
  /** Where the player stands afterwards. */
  dest: Vec2;
  t0: number;
  dur: number;
};

export const trip: { current: Trip | null } = { current: null };
/** For the UI only. `cut` goes up at every jump in the ride, so the screen can fade over it. */
export const useTrip = create<{
  active: { mode: TripMode; name: string; ride?: string } | null;
  cut: number;
  /** The craft picked in the travel panel, also used for the way home. Null: whatever suits the distance. */
  craft: Craft | null;
}>(() => ({ active: null, cut: 0, craft: null }));

export const isFlight = (m: TripMode) => m === "plane" || m === "heli" || m === "balloon";
/** Chase camera for each vehicle: how far behind, how far above, the height it looks at, and how far to the right side. */
export const CHASE: Record<TripMode, [back: number, up: number, aim: number, side: number]> = {
  plane: [19, 7, 1.5, 7],
  heli: [13, 4.8, 2.4, 6.5],
  balloon: [19, 7, 4.5, 0],
  ship: [16, 6.2, 1.8, 6.5],
  train: [15, 6, 1.5, 9.5],
  car: [8.4, 3.4, 1.3, 2.6],
};

const dist = (a: Vec2, b: Vec2) => Math.hypot(b[0] - a[0], b[1] - a[1]);

/** Runway direction (either way along the strip) that points most toward `goal`. */
function strip(h: Hub, goal: Vec2): Vec2 {
  const d: Vec2 = [-h.out[1], h.out[0]];
  const s = d[0] * (goal[0] - h.runway[0]) + d[1] * (goal[1] - h.runway[1]) < 0 ? -1 : 1;
  return [d[0] * s, d[1] * s];
}

/** The closest open ground to a point, for taking off and landing upright. */
function clearSpot([x, z]: Vec2): Vec2 {
  for (let r = 0; r <= 18; r += 3) {
    for (let i = 0; i < (r ? 12 : 1); i++) {
      const a = (i / 12) * Math.PI * 2;
      const p: Vec2 = [x + Math.cos(a) * r, z + Math.sin(a) * r];
      if (dist(resolveCollision(p[0], p[1], 3.4), p) < 0.01) return p;
    }
  }
  return [x, z];
}

/** `face` is the way to look on arrival; `land` is where an aircraft that needs no runway sets down. */
function start(to: ZoneId, dest: Vec2, name: string, { face, land = dest }: { face?: Vec2; land?: Vec2 } = {}) {
  if (trip.current) return;
  const here: Vec2 = [myPos.x, myPos.z];
  const at = zoneAt(...here).id;
  const mode = modeWith(useTrip.getState().craft, at, to);
  if (mode === "car" && at !== to) {
    // over the footbridge: too short for a ride, so just a fade
    trip.current = { mode, from: here, to: dest, dest, t0: performance.now(), dur: 0 };
    useTrip.setState((s) => ({ cut: s.cut + 1 }));
    return;
  }
  const zone = travelZone(at);
  to = travelZone(to);
  const vehicle = mode === "car" || mode === "train" || mode === "ship" ? board(mode) : null;
  let ride: Pick<Trip, "from" | "to" | "bend" | "path" | "pathLen">;
  let sec: number;
  if (mode === "train") {
    const line = RAIL_LINES.find((l) => (l.a === zone && l.b === to) || (l.b === zone && l.a === to))!;
    ride = line.a === zone ? { from: line.from, to: line.to } : { from: line.to, to: line.from };
    sec = 5 + dist(ride.from, ride.to) / 140;
  } else if (mode === "ship") {
    const sea = shipRoute(zone, to);
    ride = { from: sea.path[0], to: sea.path[sea.path.length - 1], path: sea.path, pathLen: sea.length };
    const pace = vehicle?.id === "speedboat" ? 190 : 145;
    sec = 5.8 + sea.length / pace;
  } else if (mode === "plane") {
    const a = hubOf(zone, "airport")!;
    const b = hubOf(to, "airport")!;
    const up = strip(a, b.runway);
    const down = strip(b, [2 * b.runway[0] - a.runway[0], 2 * b.runway[1] - a.runway[1]]);
    const back = RUNWAY_LENGTH / 2 - 3;
    const from: Vec2 = [a.runway[0] - up[0] * back, a.runway[1] - up[1] * back];
    const end: Vec2 = [b.runway[0] + down[0] * back, b.runway[1] + down[1] * back];
    const k = dist(from, end) * 0.3;
    ride = { from, to: end, bend: [[from[0] + up[0] * k, from[1] + up[1] * k], [end[0] - down[0] * k, end[1] - down[1] * k]] };
    sec = 6.5 + dist(from, end) / 260;
  } else if (mode === "heli" || mode === "balloon") {
    ride = hoverPath(clearSpot(here), clearSpot(land), face);
    sec = hoverSeconds(mode, dist(ride.from, ride.to));
  } else {
    ride = { from: here, to: dest };
    sec = Math.min(6, 1.8 + dist(here, dest) / 22);
  }
  trip.current = { ...ride, mode, dest, t0: performance.now(), dur: sec * 1000 };
  useTrip.setState((s) => ({ active: { mode, name, ride: vehicle ? `${vehicle.emoji} ${vehicle.name}` : undefined }, cut: mode === "car" ? s.cut : s.cut + 1 }));
}

export const rideToLandmark = (l: Landmark) => start(l.region, viewPoint(l), l.name, { face: [-viewDir(l)[0], -viewDir(l)[1]] });
/** To the play island. From another continent you travel by way of the village. */
export const rideToPark = () => start("park", [0, 101], zoneOf("park").name);
/** To Dinosaur Island across the northeastern sea. */
export const rideToDino = () => start("dino", [308, -250], zoneOf("dino").name);
export function rideHome() {
  const from = zoneAt(myPos.x, myPos.z).id;
  if (from === "park") return start("village", [0, 62], zoneOf("village").name);
  const mode = modeWith(useTrip.getState().craft, from, "village");
  if (mode === "ship") return start("village", shipRoute(from, "village").drop, zoneOf("village").name);
  const hub = hubOf("village", mode === "train" ? "station" : "airport")!;
  start("village", hub.drop, zoneOf("village").name, { land: hubOf("village", "airport")!.runway });
}
export function skipTrip() {
  if (trip.current) trip.current.dur = 0;
}

export function endTrip() {
  const jump = trip.current && trip.current.mode !== "car";
  trip.current = null;
  useTrip.setState((s) => ({ active: null, cut: jump ? s.cut + 1 : s.cut }));
}

const CRUISE = 36;
const CLIMB = 85;

function place(t: Trip, u: number): [number, number, number] {
  const e = ease(clamp01(u));
  if (t.mode === "ship" && t.path) {
    const p = shipSample(t.path, (t.pathLen ?? 0) * e);
    return [p[0], SEA_Y, p[1]];
  }
  const d = dist(t.from, t.to);
  if (t.mode === "plane" && t.bend) {
    const p = bezier(t.from, t.bend, t.to, e);
    // climb by distance, not time, so that every flight is above the rooftops once it leaves the runway
    const height = (end: Vec2) => ease(clamp01((dist(p, end) - 18) / CLIMB));
    return [p[0], 0.9 + CRUISE * Math.min(height(t.from), height(t.to)), p[1]];
  }
  // the engine leads two coaches, which must still be on the rails at the start
  const s = t.mode === "train" ? 12 + (d - 13) * e : d * e;
  const k = d ? s / d : 0;
  return [t.from[0] + (t.to[0] - t.from[0]) * k, t.mode === "train" ? trackY(s - 4, d) + 0.1 : 0, t.from[1] + (t.to[1] - t.from[1]) * k];
}

/** Where the vehicle is at progress u (0..1), and which way it points. */
export function tripPoint(t: Trip, u: number) {
  if (t.bend && (t.mode === "heli" || t.mode === "balloon")) return hoverPoint(t.mode, t.from, t.bend, t.to, u);
  if (t.mode === "ship" && t.path) {
    const len = t.pathLen ?? 0;
    const s = len * ease(clamp01(u));
    const [x, z] = shipSample(t.path, s);
    const a = shipSample(t.path, Math.max(0, s - 3));
    const b = shipSample(t.path, Math.min(len, s + 3));
    return { x, y: SEA_Y, z, yaw: Math.atan2(b[0] - a[0], b[1] - a[1]), pitch: 0 };
  }
  const [x, y, z] = place(t, u);
  const a = place(t, Math.max(0, u - 0.004));
  const b = place(t, Math.min(1, u + 0.004));
  const run = Math.hypot(b[0] - a[0], b[2] - a[2]);
  // standing still at either end: keep the heading of the line
  const still = run < 1e-4;
  const yaw = still ? Math.atan2(t.to[0] - t.from[0], t.to[1] - t.from[1]) : Math.atan2(b[0] - a[0], b[2] - a[2]);
  return { x, y, z, yaw, pitch: still ? 0 : Math.atan2(b[1] - a[1], run) };
}

/** The vehicle being ridden. */
export function TripVehicle({ color, hat, look }: { color: string; hat: HatId; look: Look }) {
  const paint = look.ride || undefined;
  const active = useTrip((s) => s.active?.mode);
  const root = useRef<Group>(null);
  const flyer = useRef<Group>(null);
  const train = useRef<Group>(null);
  const car = useRef<Group>(null);
  const ship = useRef<Group>(null);

  useFrame(({ clock }) => {
    const t = trip.current;
    const r = root.current;
    if (!r) return;
    r.visible = !!t;
    if (!t) return;
    const u = Math.min(1, (performance.now() - t.t0) / (t.dur || 1));
    const p = tripPoint(t, u);
    if (train.current) train.current.visible = t.mode === "train";
    if (car.current) car.current.visible = t.mode === "car";
    if (ship.current) ship.current.visible = t.mode === "ship";
    // the train's cars place themselves
    const body = isFlight(t.mode) ? flyer.current : t.mode === "car" ? car.current : t.mode === "ship" ? ship.current : null;
    if (body) {
      body.position.set(p.x, p.y, p.z);
      body.rotation.set(0, p.yaw, 0);
      body.rotateX(-p.pitch);
      if (t.mode === "plane") body.rotateZ(Math.sin(u * Math.PI * 2) * 0.12 * Math.min(1, p.y / 10)); // gentle bank
      if (t.mode === "car") body.position.y = Math.abs(Math.sin(clock.elapsedTime * 18)) * 0.05;
    }
  });

  return (
    <group ref={root} visible={false}>
      {active === "plane" && <Airliner ref={flyer} paint={paint} />}
      {active === "heli" && <Helicopter ref={flyer} color={color} hat={hat} look={look} />}
      {active === "balloon" && <Balloon ref={flyer} color={color} hat={hat} look={look} />}

      {/* 🚆 train: its cars find their own place on the track */}
      <group ref={train}>
        <RideTrain color={color} hat={hat} look={look} paint={paint} />
      </group>

      {/* 🚗 car */}
      <group ref={car}>
        <RideCar color={color} hat={hat} look={look} paint={paint} />
      </group>

      {/* 🚢 ship */}
      <group ref={ship}>
        <RideShip color={color} hat={hat} look={look} paint={paint} />
      </group>
    </group>
  );
}
