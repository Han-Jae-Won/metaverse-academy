"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { create } from "zustand";
import type { Group } from "three";
import { viewPoint, type Landmark } from "@/lib/landmarks";
import { myPos } from "@/lib/multiplayer";
import { RAIL_LINES, RUNWAY_LENGTH, hubOf, modeBetween, trackY, travelZone, zoneAt, zoneOf, type Hub, type TripMode, type Vec2, type ZoneId } from "@/lib/world/map";

/**
 * Riding to another island: by train along the sea railway, or by plane from runway to runway.
 * On the same island you go by car. The ride ends at the station or runway, and a short fade
 * then puts the player at `dest`.
 */
export type Trip = {
  mode: TripMode;
  from: Vec2;
  to: Vec2;
  /** Bezier handles, for planes. */
  bend?: [Vec2, Vec2];
  /** Where the player stands afterwards. */
  dest: Vec2;
  t0: number;
  dur: number;
};

export const trip: { current: Trip | null } = { current: null };
/** For the UI only. `cut` goes up at every jump in the ride, so the screen can fade over it. */
export const useTrip = create<{ active: { mode: TripMode; name: string } | null; cut: number }>(() => ({ active: null, cut: 0 }));

const dist = (a: Vec2, b: Vec2) => Math.hypot(b[0] - a[0], b[1] - a[1]);

/** Runway direction (either way along the strip) that points most toward `goal`. */
function strip(h: Hub, goal: Vec2): Vec2 {
  const d: Vec2 = [-h.out[1], h.out[0]];
  const s = d[0] * (goal[0] - h.runway[0]) + d[1] * (goal[1] - h.runway[1]) < 0 ? -1 : 1;
  return [d[0] * s, d[1] * s];
}

function start(to: ZoneId, dest: Vec2, name: string) {
  if (trip.current) return;
  const here: Vec2 = [myPos.x, myPos.z];
  const at = zoneAt(...here).id;
  const mode = modeBetween(at, to);
  if (mode === "car" && at !== to) {
    // over the footbridge: too short for a ride, so just a fade
    trip.current = { mode, from: here, to: dest, dest, t0: performance.now(), dur: 0 };
    useTrip.setState((s) => ({ cut: s.cut + 1 }));
    return;
  }
  const zone = travelZone(at);
  to = travelZone(to);
  let ride: Pick<Trip, "from" | "to" | "bend">;
  let sec: number;
  if (mode === "train") {
    const line = RAIL_LINES.find((l) => (l.a === zone && l.b === to) || (l.b === zone && l.a === to))!;
    ride = line.a === zone ? { from: line.from, to: line.to } : { from: line.to, to: line.from };
    sec = 5 + dist(ride.from, ride.to) / 140;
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
  } else {
    ride = { from: here, to: dest };
    sec = Math.min(6, 1.8 + dist(here, dest) / 22);
  }
  trip.current = { ...ride, mode, dest, t0: performance.now(), dur: sec * 1000 };
  useTrip.setState((s) => ({ active: { mode, name }, cut: mode === "car" ? s.cut : s.cut + 1 }));
}

export const rideToLandmark = (l: Landmark) => start(l.region, viewPoint(l), l.name);
/** To the play island. From another continent you travel by way of the village. */
export const rideToPark = () => start("park", [0, 101], zoneOf("park").name);
export function rideHome() {
  const from = zoneAt(myPos.x, myPos.z).id;
  if (from === "park") return start("village", [0, 62], zoneOf("village").name);
  const hub = hubOf("village", modeBetween(from, "village") === "train" ? "station" : "airport")!;
  start("village", hub.drop, zoneOf("village").name);
}
export function skipTrip() {
  if (trip.current) trip.current.dur = 0;
}

export function endTrip() {
  const jump = trip.current && trip.current.mode !== "car";
  trip.current = null;
  useTrip.setState((s) => ({ active: null, cut: jump ? s.cut + 1 : s.cut }));
}

const ease = (u: number) => u * u * (3 - 2 * u);
const clamp01 = (u: number) => Math.max(0, Math.min(1, u));
const CRUISE = 36;
const CLIMB = 85;

function place(t: Trip, u: number): [number, number, number] {
  const e = ease(clamp01(u));
  const d = dist(t.from, t.to);
  if (t.mode === "plane" && t.bend) {
    const [b, c] = t.bend;
    const v = 1 - e;
    const at = (i: 0 | 1) => v * v * v * t.from[i] + 3 * v * v * e * b[i] + 3 * v * e * e * c[i] + e * e * e * t.to[i];
    const p: Vec2 = [at(0), at(1)];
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
  const [x, y, z] = place(t, u);
  const a = place(t, Math.max(0, u - 0.004));
  const b = place(t, Math.min(1, u + 0.004));
  const run = Math.hypot(b[0] - a[0], b[2] - a[2]);
  // standing still at either end: keep the heading of the line
  const still = run < 1e-4;
  const yaw = still ? Math.atan2(t.to[0] - t.from[0], t.to[1] - t.from[1]) : Math.atan2(b[0] - a[0], b[2] - a[2]);
  return { x, y, z, yaw, pitch: still ? 0 : Math.atan2(b[1] - a[1], run) };
}

/** The plane, train or car being ridden. */
export function TripVehicle({ color, paint }: { color: string; paint?: string }) {
  const root = useRef<Group>(null);
  const plane = useRef<Group>(null);
  const train = useRef<Group>(null);
  const car = useRef<Group>(null);
  const prop = useRef<Group>(null);
  const wheels = useRef<Group>(null);

  useFrame(({ clock }) => {
    const t = trip.current;
    const r = root.current;
    if (!r) return;
    r.visible = !!t;
    if (!t) return;
    const u = Math.min(1, (performance.now() - t.t0) / (t.dur || 1));
    const p = tripPoint(t, u);
    if (plane.current) plane.current.visible = t.mode === "plane";
    if (train.current) train.current.visible = t.mode === "train";
    if (car.current) car.current.visible = t.mode === "car";
    const body = t.mode === "plane" ? plane.current : t.mode === "train" ? train.current : car.current;
    if (body) {
      body.position.set(p.x, p.y, p.z);
      body.rotation.set(0, p.yaw, 0);
      body.rotateX(-p.pitch);
      if (t.mode === "plane") body.rotateZ(Math.sin(u * Math.PI * 2) * 0.12 * Math.min(1, p.y / 10)); // gentle bank
      if (t.mode === "car") body.position.y = Math.abs(Math.sin(clock.elapsedTime * 18)) * 0.05;
    }
    if (prop.current) prop.current.rotation.z = clock.elapsedTime * 40;
    if (wheels.current) wheels.current.children.forEach((w) => (w.rotation.x = clock.elapsedTime * 12));
  });

  return (
    <group ref={root} visible={false}>
      {/* ✈️ plane */}
      <group ref={plane}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <capsuleGeometry args={[0.75, 5, 6, 14]} />
          <meshStandardMaterial color="#f8fafc" metalness={0.3} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.05, 0.3]} castShadow>
          <boxGeometry args={[9, 0.14, 1.5]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.3} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.1, -2.6]} castShadow>
          <boxGeometry args={[3.4, 0.12, 0.9]} />
          <meshStandardMaterial color="#e2e8f0" />
        </mesh>
        <mesh position={[0, 0.9, -2.7]} castShadow>
          <boxGeometry args={[0.12, 1.6, 1.1]} />
          <meshStandardMaterial color={paint ?? "#2563eb"} />
        </mesh>
        {/* windows stripe and cockpit */}
        <mesh position={[0, 0.25, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.77, 0.77, 4.2, 14, 1, true, -0.5, 1]} />
          <meshStandardMaterial color="#1e3a8a" />
        </mesh>
        {[-2.6, 2.6].map((x) => (
          <mesh key={x} position={[x, -0.35, 0.6]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.32, 0.32, 1.4, 12]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.5} roughness={0.3} />
          </mesh>
        ))}
        <group ref={prop} position={[0, 0, 3.3]}>
          <mesh>
            <boxGeometry args={[2.4, 0.18, 0.06]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
        </group>
        {/* the rider */}
        <mesh position={[0, 0.85, 1.2]}>
          <sphereGeometry args={[0.38, 14, 10]} />
          <meshStandardMaterial color="#f1d3b3" />
        </mesh>
        <mesh position={[0, 0.65, 1.2]}>
          <sphereGeometry args={[0.45, 14, 10]} />
          <meshStandardMaterial color={color} />
        </mesh>
      </group>

      {/* 🚆 train: engine + two coaches */}
      <group ref={train}>
        {[0, -4.4, -8.8].map((z, i) => (
          <group key={z} position={[0, 0.25, z]}>
            <mesh position={[0, 1.15, 0]} castShadow>
              <boxGeometry args={[2, 2, 4]} />
              <meshStandardMaterial color={i === 0 ? (paint ?? "#dc2626") : "#f1f5f9"} metalness={0.2} roughness={0.5} />
            </mesh>
            <mesh position={[0, 1.45, 0]}>
              <boxGeometry args={[2.04, 0.6, 3.4]} />
              <meshStandardMaterial color="#1e293b" roughness={0.2} metalness={0.4} />
            </mesh>
            <mesh position={[0, 0.25, 0]}>
              <boxGeometry args={[2.06, 0.18, 4.02]} />
              <meshStandardMaterial color={i === 0 ? "#991b1b" : "#2563eb"} />
            </mesh>
            {i === 0 && (
              <mesh position={[0, 1, 2.2]} rotation={[0.5, 0, 0]} castShadow>
                <boxGeometry args={[1.9, 1.4, 0.8]} />
                <meshStandardMaterial color={paint ?? "#dc2626"} />
              </mesh>
            )}
          </group>
        ))}
        {/* the rider waving from the engine */}
        <mesh position={[0.6, 3.2, 0.5]}>
          <sphereGeometry args={[0.35, 12, 10]} />
          <meshStandardMaterial color="#f1d3b3" />
        </mesh>
        <mesh position={[0.6, 2.75, 0.5]}>
          <sphereGeometry args={[0.42, 12, 10]} />
          <meshStandardMaterial color={color} />
        </mesh>
      </group>

      {/* 🚗 car */}
      <group ref={car}>
        <mesh position={[0, 0.7, 0]} castShadow>
          <boxGeometry args={[1.9, 0.75, 3.8]} />
          <meshStandardMaterial color={paint ?? "#f59e0b"} metalness={0.45} roughness={0.3} />
        </mesh>
        <mesh position={[0, 1.35, -0.3]} castShadow>
          <boxGeometry args={[1.7, 0.65, 2]} />
          <meshStandardMaterial color={paint ?? "#fbbf24"} metalness={0.4} roughness={0.3} />
        </mesh>
        <mesh position={[0, 1.35, -0.3]}>
          <boxGeometry args={[1.74, 0.45, 1.8]} />
          <meshStandardMaterial color="#0f172a" metalness={0.5} roughness={0.15} />
        </mesh>
        {[-0.85, 0.85].map((x) => (
          <mesh key={x} position={[x * 0.7, 0.75, 1.92]}>
            <boxGeometry args={[0.4, 0.2, 0.05]} />
            <meshStandardMaterial color="#fef9c3" emissive="#fde68a" emissiveIntensity={1.5} />
          </mesh>
        ))}
        <group ref={wheels}>
          {[
            [-1, 1.2],
            [1, 1.2],
            [-1, -1.25],
            [1, -1.25],
          ].map(([x, z]) => (
            <mesh key={`${x},${z}`} position={[x, 0.38, z]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.38, 0.38, 0.3, 14]} />
              <meshStandardMaterial color="#111827" roughness={0.9} />
            </mesh>
          ))}
        </group>
        {/* the rider, head out of the sunroof */}
        <mesh position={[0, 2.05, -0.1]}>
          <sphereGeometry args={[0.35, 12, 10]} />
          <meshStandardMaterial color="#f1d3b3" />
        </mesh>
        <mesh position={[0, 1.7, -0.1]}>
          <sphereGeometry args={[0.4, 12, 10]} />
          <meshStandardMaterial color={color} />
        </mesh>
      </group>
    </group>
  );
}
