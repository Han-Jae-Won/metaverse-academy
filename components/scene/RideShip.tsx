"use client";

import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { CircleGeometry, Object3D, type Group, type InstancedMesh } from "three";
import { useGraphics } from "@/lib/graphics";
import { riding } from "@/lib/rides";
import { rock } from "./Boat";
import { Rider, type Who } from "./Rider";
import { shipModel } from "./shipModels";
import { Smoke } from "./Smoke";
import { trip } from "./Trip";
import { cleanMat } from "./vehicleKit";
import { lace } from "./water";

const foamGeo = new CircleGeometry(1, 14).rotateX(-Math.PI / 2);
const foamMat = lace(0.9);
const o = new Object3D();

/** White water: a V thrown aside by the bow, and the churned track behind the stern. */
function ShipWake({ stern, beam }: { stern: number; beam: number }) {
  const n = useGraphics((s) => s.quality) === "high" ? 40 : 24;
  const m = useRef<InstancedMesh>(null);
  useFrame(({ clock }) => {
    if (!m.current) return;
    for (let i = 0; i < n; i++) {
      const side = i % 2 ? 1 : -1;
      const u = (clock.elapsedTime * 0.5 + Math.floor(i / 2) / (n / 2)) % 1;
      const bow = i % 4 < 2;
      if (bow) o.position.set(side * (beam * 0.35 + u * beam * 2.1), 0, -stern * 0.8 - u * 9);
      else o.position.set(side * beam * (0.25 + u * 0.45), 0, stern + 0.4 - u * 12);
      o.position.y = 0.04 + i * 0.0008;
      const s = (bow ? 0.3 + u * 0.9 : 0.6 + u * 1.3) * Math.min(1, (1 - u) * 2.5);
      o.scale.set(s * (bow ? 0.6 : 1), 1, s * 1.5);
      o.updateMatrix();
      m.current.setMatrixAt(i, o.matrix);
    }
    m.current.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh key={n} ref={m} args={[foamGeo, foamMat, n]} frustumCulled={false} raycast={() => null} />;
}

/** The ship currently being ridden across the sea. */
export function RideShip({ paint, ...who }: Who & { paint?: string }) {
  const [kind, setKind] = useState(() => riding.ship);
  const hull = useRef<Group>(null);
  // out on the water hardly anything catches its shadow
  const shadows = useGraphics((s) => s.quality) === "high";
  useFrame(({ clock }) => {
    if (riding.ship !== kind) setKind(riding.ship);
    if (trip.current?.mode !== "ship" || !hull.current) return;
    const sway = rock(clock.elapsedTime * 1.25);
    const sporty = riding.ship === "speedboat" ? -0.065 : 0;
    hull.current.position.y = sway.y;
    hull.current.rotation.set(sway.pitch + sporty, 0, sway.roll);
  });
  if (!kind) return null;
  const m = shipModel(kind, paint, !shadows);
  return (
    <group>
      <ShipWake stern={m.stern} beam={m.beam} />
      <group ref={hull}>
        <mesh geometry={m.body} material={cleanMat} castShadow={shadows} raycast={() => null} />
        {m.funnel && <Smoke at={m.funnel} />}
        <Rider {...who} at={m.seat} scale={m.scale} sits={m.sits} eye={m.eye} tilt={-0.12} />
      </group>
    </group>
  );
}
