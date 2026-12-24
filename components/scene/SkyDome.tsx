"use client";

import { useMemo } from "react";
import { BackSide, BufferAttribute, Color, SphereGeometry } from "three";

/** Painted sky: the horizon matches the fog exactly, so the far lawn melts into it. */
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
  return (
    <mesh geometry={geo} renderOrder={-10} frustumCulled={false} raycast={() => null}>
      <meshBasicMaterial vertexColors side={BackSide} fog={false} depthWrite={false} />
    </mesh>
  );
}
