"use client";

import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { CircleGeometry, MeshBasicMaterial, MeshStandardMaterial, SphereGeometry, type Group } from "three";
import { riding } from "@/lib/rides";
import { rock } from "./Boat";
import { shipMat, shipModel } from "./shipModels";
import { trip } from "./Trip";
import { glowMat } from "./vehicleModels";

const smokeGeo = new SphereGeometry(1, 10, 8);
const smokeMat = new MeshStandardMaterial({
  color: "#f3f1ec",
  roughness: 1,
  transparent: true,
  opacity: 0.58,
  depthWrite: false,
});
const foamGeo = new CircleGeometry(1, 12).rotateX(-Math.PI / 2);
const foamMat = new MeshBasicMaterial({
  color: "#f8fafc",
  transparent: true,
  opacity: 0.62,
  depthWrite: false,
});
const PUFFS = 6;
const WAKE = 10;

function ShipSmoke({ at }: { at: [number, number, number] }) {
  const g = useRef<Group>(null);
  useFrame(({ clock }) =>
    g.current?.children.forEach((p, i) => {
      const u = (clock.elapsedTime * 0.5 + i / PUFFS) % 1;
      p.position.set(Math.sin(i * 2.1) * 0.28 * u, u * 2.3, -u * u * 4.2);
      p.scale.setScalar(u > 0.85 ? (1 - u) * 4.6 : 0.18 + u * 0.65);
    }),
  );
  return (
    <group ref={g} position={at}>
      {Array.from({ length: PUFFS }, (_, i) => (
        <mesh key={i} geometry={smokeGeo} material={smokeMat} raycast={() => null} />
      ))}
    </group>
  );
}

function ShipWake({ stern, beam }: { stern: number; beam: number }) {
  const g = useRef<Group>(null);
  useFrame(({ clock }) =>
    g.current?.children.forEach((p, i) => {
      const side = i % 2 === 0 ? 1 : -1;
      const lane = Math.floor(i / 2) / (WAKE / 2);
      const u = (clock.elapsedTime * 0.95 + lane) % 1;
      p.position.set(side * (beam * 0.45 + u * beam * 1.35), 0.04, stern - u * 7.5);
      const s = (0.35 + u * 0.85) * (1 - u * 0.45);
      p.scale.set(s * 0.85, 1, s * 1.35);
    }),
  );
  return (
    <group ref={g}>
      {Array.from({ length: WAKE }, (_, i) => (
        <mesh key={i} geometry={foamGeo} material={foamMat} raycast={() => null} />
      ))}
    </group>
  );
}

/** The ship currently being ridden across the sea. */
export function RideShip({ color, paint }: { color: string; paint?: string }) {
  const [kind, setKind] = useState(() => riding.ship);
  const hull = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (riding.ship !== kind) setKind(riding.ship);
    if (trip.current?.mode !== "ship" || !hull.current) return;
    const sway = rock(clock.elapsedTime * 1.25);
    const sporty = riding.ship === "speedboat" ? -0.065 : 0;
    hull.current.position.y = sway.y;
    hull.current.rotation.set(sway.pitch + sporty, 0, sway.roll);
  });
  if (!kind) return null;
  const m = shipModel(kind, paint);
  return (
    <group>
      <ShipWake stern={m.stern} beam={m.beam} />
      <group ref={hull}>
        <mesh geometry={m.body} material={shipMat} castShadow raycast={() => null} />
        <mesh geometry={m.glow} material={glowMat} raycast={() => null} />
        {m.funnel && <ShipSmoke at={m.funnel} />}
        <group position={m.head}>
          <mesh raycast={() => null}>
            <sphereGeometry args={[0.35, 14, 10]} />
            <meshStandardMaterial color="#f1d3b3" />
          </mesh>
          <mesh position={[0, -0.4, 0]} raycast={() => null}>
            <sphereGeometry args={[0.4, 14, 10]} />
            <meshStandardMaterial color={color} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
