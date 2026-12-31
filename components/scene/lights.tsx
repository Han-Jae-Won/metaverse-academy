"use client";

import { useEffect, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Color, Object3D, PointLight, Vector3 } from "three";
import { myPos } from "@/lib/multiplayer";
import { warmFor } from "./warmUp";

/**
 * Every pixel pays for every light in the scene, near or far, and a change in their number makes the graphics
 * card rebuild every material. So places only say where they glow (<LampLight>, or `lit` for street lamps),
 * and a few real lights move to the closest of them.
 */
export type Lit = { x: number; y: number; z: number; color: string; power: number; reach: number; /** Firelight is never still. */ flicker?: boolean };
const places = new Set<Lit>();

/** A warm light at a place of its own. Use this instead of <pointLight>. */
export function LampLight({ position, color, intensity, distance, flicker }: { position: [number, number, number]; color: string; intensity: number; distance: number; flicker?: boolean }) {
  const at = useRef<Object3D>(null);
  useEffect(() => {
    if (!at.current) return;
    at.current.updateWorldMatrix(true, false);
    const p = new Vector3().setFromMatrixPosition(at.current.matrixWorld);
    const l: Lit = { x: p.x, y: p.y, z: p.z, color, power: intensity, reach: distance, flicker };
    places.add(l);
    return () => void places.delete(l);
  }, [color, intensity, distance, flicker]);
  return <object3D ref={at} position={position} />;
}

const tone = new Color();

/** `count` real lights, on the places closest to the walker. One fades as it drops out of the closest few. */
export function LightPool({ count, lamps }: { count: number; lamps: Lit[] }) {
  const { scene, camera, gl } = useThree();
  const [shown, setShown] = useState(0);
  const lights = useRef<(PointLight | null)[]>([]);
  const best = useRef<{ l: Lit; d: number }[]>([]);
  useEffect(() => {
    if (count === shown) return;
    let live = true;
    // have every material ready for the new number of lights before it changes
    void warmFor(gl, scene, camera, count).then(() => live && setShown(count));
    return () => void (live = false);
  }, [count, shown, gl, scene, camera]);
  useFrame(({ clock }) => {
    if (!shown) return;
    const top = best.current;
    top.length = 0;
    const offer = (l: Lit) => {
      const d = Math.hypot(l.x - myPos.x, l.z - myPos.z);
      if (d > 40 || (top.length > shown && d >= top[shown].d)) return;
      let i = top.length;
      while (i > 0 && top[i - 1].d > d) i--;
      top.splice(i, 0, { l, d });
      if (top.length > shown + 1) top.pop();
    };
    lamps.forEach(offer);
    places.forEach(offer);
    const edge = top.length > shown ? top[shown].d : 40;
    for (let i = 0; i < shown; i++) {
      const light = lights.current[i];
      if (!light) continue;
      const t = top[i];
      light.intensity = t ? t.l.power * Math.min(1, (edge - t.d) / 5) : 0;
      if (!t) continue;
      if (t.l.flicker) light.intensity *= 1 + Math.sin(clock.elapsedTime * 14) * 0.12 + Math.cos(clock.elapsedTime * 23) * 0.07;
      light.position.set(t.l.x, t.l.y, t.l.z);
      light.color.copy(tone.set(t.l.color));
      light.distance = t.l.reach;
    }
  });
  return Array.from({ length: shown }, (_, i) => <pointLight key={i} ref={(el) => void (lights.current[i] = el)} intensity={0} decay={1.8} />);
}
