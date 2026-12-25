"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { BackSide, BufferAttribute, Color, SphereGeometry, type Mesh } from "three";

/** Painted sky: the horizon matches the fog exactly (fog is not tone mapped, so neither is this), so the far lawn melts into it. */
export function SkyDome({ horizon, zenith }: { horizon: string; zenith: string }) {
  const geo = useMemo(() => {
    const g = new SphereGeometry(260, 32, 24);
    const pos = g.getAttribute("position");
    const col = new Float32Array(pos.count * 3);
    const lo = new Color(horizon);
    const hi = new Color(zenith);
    const c = new Color();
    for (let i = 0; i < pos.count; i++) {
      const up = Math.max(0, pos.getY(i) / 260);
      c.copy(lo).lerp(hi, Math.min(1, Math.pow(up * 1.7, 0.75))).toArray(col, i * 3);
    }
    g.setAttribute("color", new BufferAttribute(col, 3));
    return g;
  }, [horizon, zenith]);
  // the world is far bigger than the dome, so it travels with the camera
  const dome = useRef<Mesh>(null);
  useFrame(({ camera }) => dome.current?.position.set(camera.position.x, 0, camera.position.z));
  return (
    <mesh ref={dome} geometry={geo} renderOrder={-10} frustumCulled={false} raycast={() => null}>
      <meshBasicMaterial vertexColors side={BackSide} fog={false} depthWrite={false} toneMapped={false} />
    </mesh>
  );
}
