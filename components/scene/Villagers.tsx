"use client";

import { useEffect, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, CapsuleGeometry, CylinderGeometry, DoubleSide, Float32BufferAttribute, MeshBasicMaterial, SphereGeometry, type Group } from "three";
import type { HatId, Look } from "@/lib/shop";
import { useStore, type Emote } from "@/lib/store";
import { useStory } from "@/lib/story";
import { LIGHT_CHAPTER, VILLAGERS, isAshore, storyNow, type Villager, type VillagerId } from "@/lib/storyChapters";
import { reducedMotion } from "@/lib/motion";
import { myPos } from "@/lib/multiplayer";
import { Avatar } from "./Avatar";
import { bake } from "./bake";
import { PlaceLabel, SpotRing } from "./Plaza";
import { LIGHTHOUSE } from "./villagePlan";

const SEEN = 70;
const LABEL = 24;
const CLOTHES: Record<VillagerId, { color: string; hat: HatId; look?: Look }> = {
  bori: { color: "#e0604c", hat: "cap", look: { acc: "backpack" } },
  haesol: { color: "#3f5f7a", hat: "beanie", look: { outfit: "scarf" } },
  finn: { color: "#5f9a57", hat: "cowboy" },
  daon: { color: "#e9b44c", hat: "flower", look: { outfit: "belt" } },
  olivia: { color: "#4fb8b0", hat: "headphones", look: { outfit: "medal" } },
  nora: { color: "#34507c", hat: "pirate", look: { outfit: "scarf" } },
};

/** The people of the story who live on this island. */
export function Villagers({ zone }: { zone: Villager["zone"] }) {
  const done = useStory((s) => s.done);
  return VILLAGERS.filter((v) => v.zone === zone && isAshore(v.id, { done })).map((v) => <VillagerModel key={v.id} v={v} />);
}

function VillagerModel({ v }: { v: Villager }) {
  const near = useStore((s) => s.nearby === `villager:${v.id}`);
  // they wait for you with something to ask, or to hear how it went
  const wanted = useStory((s) => {
    const now = storyNow(s);
    return now?.chapter.giver === v.id && now.phase !== "errand" ? now.phase : null;
  });
  const root = useRef<Group>(null);
  const mark = useRef<Group>(null);
  const [emote, setEmote] = useState<Emote>(null);
  const [label, setLabel] = useState(false);
  const home = v.zone === "park" ? Math.PI : 0; // toward the camera

  useEffect(() => {
    if (!near) return;
    setEmote("wave");
    const t = setTimeout(() => setEmote(null), 1500);
    return () => clearTimeout(t);
  }, [near]);

  useFrame(({ clock }, dt) => {
    const g = root.current;
    if (!g) return;
    const dx = myPos.x - v.at[0];
    const dz = myPos.z - v.at[1];
    const d = Math.hypot(dx, dz);
    g.visible = d < SEEN;
    if (d < LABEL !== label) setLabel(d < LABEL);
    if (!g.visible) return;
    const turn = (d < 8 ? Math.atan2(dx, dz) : home) - g.rotation.y;
    g.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 5);
    if (mark.current) {
      const t = reducedMotion() ? 0 : clock.elapsedTime;
      mark.current.position.y = 3.75 + Math.sin(t * 3) * 0.14;
      mark.current.rotation.y = t * 1.6;
    }
  });

  return (
    <>
      <group ref={root} position={[v.at[0], 0, v.at[1]]} rotation={[0, home, 0]}>
        <Avatar {...CLOTHES[v.id]} emote={emote} idle="npc" />
        {v.id === "haesol" && <mesh geometry={beardGeo} castShadow><meshStandardMaterial color="#f6f3ec" roughness={0.9} /></mesh>}
        {wanted && (
          <group ref={mark} position={[0, 3.75, 0]}>
            <mesh geometry={markGeo} raycast={() => null}>
              <meshBasicMaterial color={wanted === "return" ? "#4ade80" : "#ffc53d"} toneMapped={false} />
            </mesh>
          </group>
        )}
      </group>
      {label && (
        <PlaceLabel position={[v.at[0], 2.95, v.at[1]]} scale={16}>
          <span>{v.emoji}</span> {v.name}
        </PlaceLabel>
      )}
      <SpotRing at={v.spot} r={0.95} near={near} />
    </>
  );
}

const beardGeo = new SphereGeometry(0.3, 14, 10).scale(0.95, 0.75, 0.6).translate(0, 1.72, 0.2);
const markGeo = bake([
  { geo: new CapsuleGeometry(0.13, 0.42, 4, 10), color: "#ffffff", at: [0, 0.5, 0] },
  { geo: new SphereGeometry(0.14, 12, 10), color: "#ffffff", at: [0, 0, 0] },
]);

const LAMP_Y = 9.4;
const REACH = 62;
const beamGeo = new CylinderGeometry(5.5, 0.35, REACH, 20, 12, true).rotateX(Math.PI / 2).translate(0, 0, REACH / 2);
{
  // drawn by adding light, so fading to black fades it out with distance
  const at = beamGeo.getAttribute("position");
  const c: number[] = [];
  for (let i = 0; i < at.count; i++) c.push(...new Array(3).fill((1 - at.getZ(i) / REACH) ** 2));
  beamGeo.setAttribute("color", new Float32BufferAttribute(c, 3));
}
const beamMat = new MeshBasicMaterial({ color: "#ffe0a0", vertexColors: true, transparent: true, opacity: 0.15, blending: AdditiveBlending, depthWrite: false, side: DoubleSide, fog: false });

/** Two beams sweep the sea at night, once the story has lit the lighthouse. */
export function LighthouseBeam({ lampsOn }: { lampsOn: boolean }) {
  const lit = useStory((s) => s.done.includes(LIGHT_CHAPTER));
  const g = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (g.current && !reducedMotion()) g.current.rotation.y = clock.elapsedTime * 0.35;
  });
  if (!lit || !lampsOn) return null;
  return (
    <group ref={g} position={[LIGHTHOUSE[0], LAMP_Y, LIGHTHOUSE[1]]}>
      {[0, Math.PI].map((a) => (
        <mesh key={a} geometry={beamGeo} material={beamMat} rotation={[0, a, 0]} raycast={() => null} />
      ))}
    </group>
  );
}
