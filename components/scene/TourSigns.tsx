"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { SphereGeometry, TorusGeometry, type Group } from "three";
import { COUNTRIES } from "@/lib/countries";
import { Kit } from "./kit";
import { LOTS } from "./layout";
import { furnitureMat } from "./Plaza";

const R = 2.1;
/** Size of the globe on the roof, small enough to be seen whole from the plaza. */
const S = 0.78;

/** The earth with a pin on every country of the hall, and rough continents made of dots. */
function globe() {
  const k = new Kit();
  k.add(new SphereGeometry(R, 40, 24), "#3f8fc4");
  const dot = (lat: number, lon: number, size: number, color: string, out = 0) => {
    const [a, b] = [(lat * Math.PI) / 180, (lon * Math.PI) / 180];
    const r = R + out;
    k.add(new SphereGeometry(size, 10, 8), color, Math.cos(a) * Math.sin(b) * r, Math.sin(a) * r, Math.cos(a) * Math.cos(b) * r);
  };
  for (const [lat, lon, size] of LAND) dot(lat, lon, size, "#7fb069", -size * 0.72);
  for (const c of COUNTRIES) dot(c.at[0], c.at[1], 0.075, "#e4572e", 0.1);
  return k.bake();
}
/** Latitude, longitude and size of the lumps that make up the continents. */
const LAND: [number, number, number][] = [
  [62, -110, 0.75], [50, -100, 0.8], [40, -98, 0.7], [58, -75, 0.55], [38, -84, 0.45], [25, -102, 0.45], [15, -90, 0.28], [72, -42, 0.5], [64, -150, 0.45],
  [2, -70, 0.55], [-8, -55, 0.75], [-20, -58, 0.6], [-34, -65, 0.42], [-46, -70, 0.28],
  [20, 0, 0.75], [22, 22, 0.75], [6, 20, 0.7], [-10, 24, 0.6], [-24, 24, 0.5], [8, 40, 0.45], [12, -8, 0.5], [-19, 47, 0.2],
  [48, 8, 0.45], [52, 26, 0.55], [40, -4, 0.28], [62, 15, 0.4], [54, -2, 0.2], [64, -19, 0.17], [42, 14, 0.24], [39, 34, 0.35],
  [60, 50, 0.75], [62, 80, 0.85], [62, 110, 0.85], [62, 140, 0.7], [45, 70, 0.7], [42, 95, 0.75], [34, 108, 0.7], [47, 122, 0.5], [22, 78, 0.55], [26, 48, 0.5], [32, 62, 0.45], [16, 102, 0.35], [36, 128, 0.17], [37, 139, 0.2],
  [0, 113, 0.32], [-2, 102, 0.24], [-5, 142, 0.27], [-24, 134, 0.75], [-28, 120, 0.42], [-28, 148, 0.42], [-42, 173, 0.2],
];

const [NX, NZ] = LOTS.north.pos;
const ND = LOTS.north.size[2];
/** Top of the dome of the north building (Architecture.tsx), which stands a little behind its centre. */
const DOME: [number, number, number] = [NX, 8.55, NZ - 0.7];

/** A turning globe on the roof of the trip desk and a signpost beside its door. */
export function TourSigns() {
  const ball = useRef<Group>(null);
  const earth = useMemo(globe, []);
  const stand = useMemo(() => {
    const k = new Kit().frame([DOME[0], DOME[2]], 0, DOME[1]);
    k.pole(0.7, 0.95, 0.3, "#c79a4b", 0, -0.1, 0, 24);
    k.pole(0.16, 0.3, 1.1, "#c79a4b", 0, 0.1);
    k.add(new TorusGeometry(R * S + 0.25, 0.07, 8, 48).rotateZ(-0.41), "#c79a4b", 0, R * S + 1, 0);
    // signpost, off the path to the door
    k.frame([NX - 4.2, NZ + ND / 2 + 2.4]);
    k.pole(0.08, 0.1, 3.4, "#5e524e");
    k.add(new SphereGeometry(0.14, 10, 8), "#c79a4b", 0, 3.45, 0);
    ["#c2410c", "#1e6fa8", "#3d7f38", "#b8860b"].forEach((color, i) => {
      const side = i % 2 ? -1 : 1;
      k.box(1.35, 0.32, 0.07, color, side * 0.62, 3 - i * 0.46, 0.09);
      k.box(0.23, 0.23, 0.07, color, side * 1.3, 3 - i * 0.46, 0.09);
      k.box(0.85, 0.05, 0.02, "#fff6e5", side * 0.6, 3 - i * 0.46, 0.14);
    });
    return k.bake();
  }, []);
  useFrame((_, dt) => {
    if (ball.current) ball.current.rotation.y += Math.min(dt, 0.1) * 0.25;
  });
  return (
    <>
      <mesh geometry={stand} material={furnitureMat} castShadow raycast={() => null} />
      <group position={[DOME[0], DOME[1] + R * S + 1, DOME[2]]} rotation={[0, 0, -0.41]}>
        <group ref={ball} scale={S}>
          <mesh geometry={earth} material={furnitureMat} castShadow raycast={() => null} />
        </group>
      </group>
    </>
  );
}
