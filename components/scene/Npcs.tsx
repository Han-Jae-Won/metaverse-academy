"use client";

import { useRef } from "react";
import type { Hall } from "@/lib/halls";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import type { Group } from "three";
import type { HatId } from "@/lib/shop";
import { Avatar } from "./Avatar";
import { BUILDINGS, doorPoint, resolveCollision } from "./layout";

type NpcDef = { name: string; color: string; hat: HatId; line: string };

/** Live NPC positions for the minimap. */
let WAYPOINTS: [number, number][] = [];

export const npcPositions = new Map<string, { x: number; z: number; color: string }>();


/** Simulated classmates that stroll between buildings so the campus feels alive. */
export function Npcs({ hall }: { hall: Hall }) {
  // Each hall is its own page load, so the layout is fixed by the time we render.
  WAYPOINTS = [...BUILDINGS.map(doorPoint), [5, 5], [-5, 5], [-5, -5], [5, -5]];
  return (
    <>
      {hall.npcs.map((n, i) => (
        <Npc key={n.name} index={i} {...n} />
      ))}
    </>
  );
}

function Npc({ index, name, color, hat, line }: NpcDef & { index: number }) {
  const g = useRef<Group>(null);
  const speed = useRef(0);
  const pos = useRef<[number, number]>(WAYPOINTS[(index * 3) % WAYPOINTS.length]);
  const target = useRef(WAYPOINTS[(index * 3 + 1) % WAYPOINTS.length]);
  const pause = useRef(index * 1.5);
  const heading = useRef(0);
  const bubble = useRef<HTMLDivElement>(null);
  const talkT = useRef(index * 4);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    talkT.current += dt;
    if (bubble.current) bubble.current.style.opacity = talkT.current % 16 < 4 ? "1" : "0";
    if (pause.current > 0) {
      pause.current -= dt;
      speed.current *= 0.85;
    } else {
      const dx = target.current[0] - pos.current[0];
      const dz = target.current[1] - pos.current[1];
      const d = Math.hypot(dx, dz);
      if (d < 0.4) {
        pause.current = 2 + Math.random() * 4;
        target.current = WAYPOINTS[Math.floor(Math.random() * WAYPOINTS.length)];
      } else {
        const v = 3;
        pos.current = resolveCollision(pos.current[0] + (dx / d) * v * dt, pos.current[1] + (dz / d) * v * dt);
        heading.current = Math.atan2(dx, dz);
        speed.current += (0.6 - speed.current) * Math.min(1, dt * 8);
      }
    }
    npcPositions.set(name, { x: pos.current[0], z: pos.current[1], color });
    if (g.current) {
      g.current.position.set(pos.current[0], 0, pos.current[1]);
      g.current.rotation.y = heading.current;
    }
  });

  return (
    <group ref={g}>
      <Avatar color={color} hat={hat} speedRef={speed} idle="npc" />
      <Html position={[0, 3.0, 0]} center distanceFactor={14} zIndexRange={[4, 0]} style={{ pointerEvents: "none" }}>
        <div className="flex flex-col items-center gap-1">
          <div
            ref={bubble}
            className="whitespace-nowrap rounded-xl bg-white px-3 py-1 text-sm text-slate-700 shadow transition-opacity duration-500"
            style={{ opacity: 0 }}
          >
            {line}
          </div>
          <div className="whitespace-nowrap rounded-full bg-slate-700/60 px-2 py-0.5 text-xs text-white">{name}</div>
        </div>
      </Html>
    </group>
  );
}
