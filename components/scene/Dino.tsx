"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Vector3 } from "three";
import type { DinoId } from "@/lib/dinosaurs";
import { reducedMotion } from "@/lib/motion";
import { useActor } from "./actor";
import { still } from "./creature";

/** Puts its head down to eat now and then. The others look about. */
const GRAZERS = new Set<DinoId>(["triceratops", "styraco", "ankylo", "stego", "parasauro", "diplodocus", "gallimimus"]);
/** Beyond this it holds still. */
const SEEN = 110;
const { sin, max, min } = Math;
const swell = (v: number, from: number) => {
  const u = min(1, max(0, (v - from) / (1 - from)));
  return u * u * (3 - 2 * u);
};

/**
 * One dinosaur, standing at the origin of its parent and facing +z. Its legs follow the ground it really covers, so the
 * feet do not slide. `movingRef` (0..1) says how fully it walks; when it stops, it breathes, looks around, grazes or calls.
 * `young`: bigger head for its size.
 */
export function Dino({ kind, movingRef, seed = 1, young = false }: { kind: DinoId; movingRef?: { current: number }; seed?: number; young?: boolean }) {
  const actor = useActor(kind);
  const st = useRef({ at: new Vector3(), was: new Vector3(NaN), size: new Vector3(), stride: seed * 0.37 });

  useFrame(({ clock, camera }) => {
    const s = st.current;
    actor.group.getWorldPosition(s.at);
    const dist = s.at.distanceTo(camera.position);
    const rig = actor.at(dist);
    if (!rig) return;
    actor.group.scale.setScalar(rig.model.head.scale);
    if (dist > SEEN) return void s.was.copy(s.at);

    const calm = reducedMotion();
    const t = calm ? seed : clock.elapsedTime + seed * 3.7;
    const mv = movingRef?.current ?? 0;
    const gone = s.was.distanceTo(s.at);
    if (gone < 2) s.stride = (s.stride + gone / (rig.strideLength * actor.group.getWorldScale(s.size).y)) % 1;
    s.was.copy(s.at);

    const p = still();
    p.stride = s.stride;
    p.walk = min(1, mv * 1.15);
    const rest = 1 - p.walk;
    const eats = GRAZERS.has(kind) ? swell(sin(t * 0.31), 0.1) * rest : 0;
    const call = swell(sin(t * 0.6 + 2), 0.8) * (1 - eats);
    p.headX = eats * (rig.graze + sin(t * 4) * 0.03) + (1 - eats) * (sin(t * 0.7 + 1) * 0.05 - call * 0.14 * rest);
    p.headY = sin(t * 0.45) * (0.1 + 0.32 * rest) * (1 - eats);
    p.mouth = max(call, eats * swell(sin(t * 6), 0) * 0.35);
    p.tail = sin(t * 0.8) * (0.1 + 0.08 * rest);
    if (kind === "pteranodon") {
      // some wingbeats, then a long glide
      const beat = 0.12 + 0.88 * swell(sin(t * 0.45), -0.35);
      p.wing = calm ? 0.05 : sin(t * 3.4) * 0.46 * beat + (1 - beat) * 0.1;
      p.tip = calm ? 0 : sin(t * 3.4 - 0.8) * 0.34 * beat - (1 - beat) * 0.05;
      p.up = -sin(t * 3.4) * 0.05 * beat;
    }
    rig.pose(p, t, young ? 1.35 : 1);
  });

  return <primitive object={actor.group} />;
}
