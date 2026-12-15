"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import type { Group } from "three";
import type { HatId } from "@/lib/shop";
import { Avatar } from "./Avatar";
import { BUILDINGS, doorPoint, resolveCollision } from "./layout";

/** Simulated classmates that stroll between buildings so the campus feels alive. */
const NPCS: { name: string; color: string; hat: HatId; line: string }[] = [
  { name: "지우", color: "#f87171", hat: "cap", line: "영어 3강 퀴즈 어려워 😵" },
  { name: "Leo", color: "#34d399", hat: "beanie", line: "Hello! Nice to meet you!" },
  { name: "하린", color: "#fbbf24", hat: "grad", line: "파이썬 수료증 받았다 🎓" },
  { name: "도윤", color: "#a78bfa", hat: "none", line: "풍선 게임 최고점 갱신!" },
];

/** Live NPC positions for the minimap. */
export const npcPositions = new Map<string, { x: number; z: number; color: string }>();

const WAYPOINTS: [number, number][] = [...BUILDINGS.map(doorPoint), [5, 5], [-5, 5], [-5, -5], [5, -5]];

export function Npcs() {
  return (
    <>
      {NPCS.map((n, i) => (
        <Npc key={n.name} index={i} {...n} />
      ))}
    </>
  );
}

function Npc({ index, name, color, hat, line }: (typeof NPCS)[number] & { index: number }) {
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
      <Avatar color={color} hat={hat} speedRef={speed} />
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
