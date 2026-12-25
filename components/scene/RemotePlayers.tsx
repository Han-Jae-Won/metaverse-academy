"use client";

import { useEffect, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import type { Group } from "three";
import { onLand } from "@/lib/world/map";
import { peerPositions, usePeers } from "@/lib/multiplayer";
import type { Emote } from "@/lib/store";
import { FISHING_STATUS } from "@/lib/fishing";
import { GOLF_STATUS } from "@/lib/leisure";
import { bounce, onTrampoline } from "@/lib/park";
import { Avatar } from "./Avatar";
import { Pet } from "./Pet";
import { ChatBubble } from "./Player";

const BUBBLE_MS = 6000;
const EMOTE_MS = 1600;

export function RemotePlayers() {
  const ids = usePeers((s) => Object.keys(s.peers).join(","));
  return (
    <>
      {ids
        .split(",")
        .filter(Boolean)
        .map((id) => (
          <RemotePlayer key={id} id={id} />
        ))}
    </>
  );
}

function RemotePlayer({ id }: { id: string }) {
  const peer = usePeers((s) => s.peers[id]);
  const g = useRef<Group>(null);
  const speed = useRef(0);
  const air = useRef(0);
  const cur = useRef<{ x: number; z: number; h: number } | null>(null);
  const tag = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState(() => Date.now());

  // Re-render when a bubble or emote should disappear.
  useEffect(() => {
    if (!peer) return;
    const ends = [peer.bubbleAt + BUBBLE_MS, peer.emoteAt + EMOTE_MS].filter((t) => t > Date.now());
    if (!ends.length) return;
    const t = setTimeout(() => setNow(Date.now()), Math.min(...ends) - Date.now() + 20);
    return () => clearTimeout(t);
  }, [peer, now]);

  useFrame(({ camera }, rawDt) => {
    const dt = Math.min(rawDt, 0.1);
    const target = peerPositions.get(id);
    if (!target || !g.current) return;
    if (!cur.current) cur.current = { x: target.x, z: target.z, h: target.h };
    const c = cur.current;
    const k = Math.min(1, dt * 10);
    // Teleport if far behind (e.g. tab was in background).
    if (Math.hypot(target.x - c.x, target.z - c.z) > 8) {
      c.x = target.x;
      c.z = target.z;
    } else {
      c.x += (target.x - c.x) * k;
      c.z += (target.z - c.z) * k;
    }
    let dh = target.h - c.h;
    dh = Math.atan2(Math.sin(dh), Math.cos(dh));
    c.h += dh * k;
    speed.current += (target.m - speed.current) * k;
    air.current = onTrampoline(c.x, c.z) ? air.current + dt : 0;
    g.current.position.set(c.x, air.current ? bounce(air.current).y : 0, c.z);
    // hidden while riding over the sea, and when on another island
    const seen = onLand(c.x, c.z) && Math.hypot(c.x - camera.position.x, c.z - camera.position.z) < 170;
    g.current.visible = seen;
    if (tag.current) tag.current.style.display = seen ? "" : "none";
    g.current.rotation.y = c.h;
  });

  if (!peer) return null;
  const t = Date.now();
  const rawEmote: Emote = peer.emote && t - peer.emoteAt < EMOTE_MS ? peer.emote : null;
  const emote: Emote = rawEmote ?? (peer.status === FISHING_STATUS ? "fish" : peer.status === GOLF_STATUS ? "golf" : peer.status ? "sit" : null);
  const bubble = peer.bubble && t - peer.bubbleAt < BUBBLE_MS ? peer.bubble : null;

  return (
    <>
    {peer.look?.pet && <Pet kind={peer.look.pet} follow={g} />}
    <group ref={g} position={[0, -100, 0]}>
      <Avatar color={peer.color} hat={peer.hat} look={peer.look} emote={emote} speedRef={speed} idle="player" />
      <Html position={[0, 3.1, 0]} center distanceFactor={14} zIndexRange={[8, 0]} style={{ pointerEvents: "none" }}>
        <div ref={tag} className="flex flex-col items-center gap-1">
          {bubble && <ChatBubble text={bubble} />}
          {peer.status && (
            <div className="whitespace-nowrap rounded-full bg-amber-400/95 px-2.5 py-0.5 text-xs font-extrabold text-amber-950 shadow">
              {peer.status}
            </div>
          )}
          <div className="whitespace-nowrap rounded-full bg-indigo-600/80 px-3 py-1 text-sm font-semibold text-white">
            {peer.name || "학생"}
          </div>
        </div>
      </Html>
    </group>
    </>
  );
}
