"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { create } from "zustand";
import type { Group } from "three";

/**
 * Riding to a landmark: far away by plane, mid-distance by train on an
 * elevated track, close by car. The player rides along and is dropped at the
 * landmark's viewpoint when the trip ends.
 */
export type TripMode = "plane" | "train" | "car";
export type Trip = { mode: TripMode; from: [number, number]; to: [number, number]; t0: number; dur: number; name: string };

export const PLANE_FROM = 85;
export const TRAIN_FROM = 35;

export const trip: { current: Trip | null } = { current: null };
/** For the UI banner only. */
export const useTrip = create<{ active: { mode: TripMode; name: string } | null }>(() => ({ active: null }));

export function pickMode(distance: number): TripMode {
  return distance > PLANE_FROM ? "plane" : distance > TRAIN_FROM ? "train" : "car";
}

export function startTrip(from: [number, number], to: [number, number], name: string) {
  const d = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const mode = pickMode(d);
  const dur = mode === "plane" ? 4.5 + d / 80 : mode === "train" ? 3 + d / 30 : 1.8 + d / 18;
  trip.current = { mode, from, to, t0: performance.now(), dur: dur * 1000, name };
  useTrip.setState({ active: { mode, name } });
}

export function endTrip() {
  trip.current = null;
  useTrip.setState({ active: null });
}

const ease = (u: number) => u * u * (3 - 2 * u);
/** Train track height: climbs onto the viaduct, runs level, comes back down. */
const TRACK_Y = 5.5;
const ramp = (u: number) => (u < 0.18 ? ease(u / 0.18) : u > 0.82 ? ease((1 - u) / 0.18) : 1);

/** Where the vehicle is at progress u (0..1). */
export function tripPoint(t: Trip, u: number) {
  const e = t.mode === "plane" ? ease(u) : t.mode === "train" ? ease(u) : ease(u);
  const dx = t.to[0] - t.from[0];
  const dz = t.to[1] - t.from[1];
  const d = Math.hypot(dx, dz);
  const x = t.from[0] + dx * e;
  const z = t.from[1] + dz * e;
  let y = 0;
  if (t.mode === "plane") {
    // take off, cruise high, land
    const h = Math.min(34, 12 + d * 0.15);
    y = h * Math.sin(Math.PI * Math.min(1, Math.max(0, (u - 0.05) / 0.9))) ** 0.7;
  } else if (t.mode === "train") y = TRACK_Y * ramp(u);
  const yaw = Math.atan2(dx, dz);
  // nose up or down with the climb
  const du = 0.01;
  const u2 = Math.min(1, u + du);
  const y2 = t.mode === "plane" ? Math.min(34, 12 + d * 0.15) * Math.sin(Math.PI * Math.min(1, Math.max(0, (u2 - 0.05) / 0.9))) ** 0.7 : t.mode === "train" ? TRACK_Y * ramp(u2) : 0;
  const run = d * Math.max(1e-3, ease(u2) - e);
  const pitch = Math.atan2(y2 - y, run);
  return { x, y, z, yaw, pitch, d };
}

/** The vehicle (and, for trains, the track it runs on). */
export function TripVehicle({ color, paint }: { color: string; paint?: string }) {
  const root = useRef<Group>(null);
  const plane = useRef<Group>(null);
  const train = useRef<Group>(null);
  const car = useRef<Group>(null);
  const prop = useRef<Group>(null);
  const wheels = useRef<Group>(null);
  const track = useRef<Group>(null);
  const lastTrip = useRef<Trip | null>(null);

  useFrame(({ clock }) => {
    const t = trip.current;
    const r = root.current;
    if (!r) return;
    r.visible = !!t;
    if (!t) return;
    const u = Math.min(1, (performance.now() - t.t0) / t.dur);
    const p = tripPoint(t, u);
    if (plane.current) plane.current.visible = t.mode === "plane";
    if (train.current) train.current.visible = t.mode === "train";
    if (car.current) car.current.visible = t.mode === "car";
    const body = t.mode === "plane" ? plane.current : t.mode === "train" ? train.current : car.current;
    if (body) {
      body.position.set(p.x, p.y, p.z);
      body.rotation.set(0, p.yaw, 0);
      body.rotateX(-p.pitch);
      if (t.mode === "plane") body.rotateZ(Math.sin(u * Math.PI * 2) * 0.12); // gentle bank
      if (t.mode === "car") body.position.y = Math.abs(Math.sin(clock.elapsedTime * 18)) * 0.05;
    }
    if (prop.current) prop.current.rotation.z = clock.elapsedTime * 40;
    if (wheels.current) wheels.current.children.forEach((w) => (w.rotation.x = clock.elapsedTime * 12));
    // lay the train track once per trip
    if (track.current) {
      track.current.visible = t.mode === "train";
      if (t.mode === "train" && lastTrip.current !== t) {
        const dx = t.to[0] - t.from[0];
        const dz = t.to[1] - t.from[1];
        const d = Math.hypot(dx, dz);
        track.current.position.set(t.from[0], 0, t.from[1]);
        track.current.rotation.set(0, Math.atan2(dx, dz), 0);
        for (const m of track.current.children) {
          const di = m.userData.deck as number | undefined;
          const pi = m.userData.pillar as number | undefined;
          if (di !== undefined) {
            const sgm = trackParts[di];
            m.position.set(0, sgm.y, sgm.z * d);
            m.scale.set(2.6, 0.35, sgm.len * d * 1.03);
            m.rotation.set(-Math.atan2(sgm.pitch, sgm.len * d), 0, 0);
          } else if (pi !== undefined) {
            const sgm = trackParts[pi];
            m.visible = sgm.y > 1;
            m.position.set(0, sgm.y / 2, sgm.z * d);
            m.scale.set(0.7, Math.max(0.01, sgm.y), 0.7);
          }
        }
      }
    }
    lastTrip.current = t;
  });

  // Track pieces are laid along local +z from 0 to 1 and stretched to the trip length.
  const trackParts = useMemo(() => {
    const deck: { z: number; y: number; len: number; pitch: number }[] = [];
    const N = 40;
    for (let i = 0; i < N; i++) {
      const u0 = i / N;
      const u1 = (i + 1) / N;
      const y0 = TRACK_Y * ramp(u0);
      const y1 = TRACK_Y * ramp(u1);
      deck.push({ z: (u0 + u1) / 2, y: (y0 + y1) / 2, len: u1 - u0, pitch: y1 - y0 });
    }
    return deck;
  }, []);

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

      {/* 🛤️ elevated track, laid along the trip (pieces placed when a train trip starts) */}
      <group ref={track}>
        {trackParts.map((_, i) => (
          <mesh key={`d${i}`} userData={{ deck: i }} receiveShadow castShadow>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color="#9ca3af" roughness={0.9} />
          </mesh>
        ))}
        {trackParts.map((_, i) =>
          i % 3 === 1 ? (
            <mesh key={`p${i}`} userData={{ pillar: i }} castShadow>
              <boxGeometry args={[1, 1, 1]} />
              <meshStandardMaterial color="#a8a29e" roughness={1} />
            </mesh>
          ) : null,
        )}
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
