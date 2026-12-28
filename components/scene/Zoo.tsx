"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { CircleGeometry, MathUtils, MeshStandardMaterial, type BufferGeometry, type Group, type Mesh } from "three";
import { ANIMALS, penViewPoint, type Animal, type AnimalKind } from "@/lib/animals";
import { reducedMotion } from "@/lib/motion";
import { myPos } from "@/lib/multiplayer";
import { today, useStore } from "@/lib/store";
import { FOODS, hasBaby, hungryOn } from "@/lib/zooKeeper";
import { HABITS, newMover, stepBaby, stepMover, type Mover } from "@/lib/zooMoves";
import { fedToday, useMeal, useZooNotes } from "@/lib/zooNotes";
import { useActor, type Actor } from "./actor";
import { still, type Pose, type Rig } from "./creature";
import { ZOO_PENS, fenceGeometry, penGeometry, type Pen as PenSpec } from "./zooPens";

/** Beyond these distances the name is hidden, and the animal stands still and is not drawn. */
const LABEL = 26;
const SEEN = 62;

const waterGeo = new CircleGeometry(1, 36).rotateX(-Math.PI / 2);
const waterMat = new MeshStandardMaterial({ color: "#5fb4cf", roughness: 0.12, metalness: 0.1 });
const groundMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.95 });

/** Animal pens around the zoo plaza. */
export function Zoo() {
  const fence = useMemo(() => fenceGeometry(), []);
  useEffect(() => () => fence.dispose(), [fence]);
  return (
    <>
      {ANIMALS.map((a) => (
        <Pen key={a.id} a={a} fence={fence} />
      ))}
    </>
  );
}

function Pen({ a, fence }: { a: Animal; fence: BufferGeometry }) {
  const near = useStore((s) => s.nearby === `animal:${a.id}`);
  const ring = useRef<Mesh>(null);
  const ground = useMemo(() => penGeometry(a.id), [a.id]);
  useEffect(() => () => ground.dispose(), [ground]);
  const [vx, vz] = penViewPoint(a);
  const { pond } = ZOO_PENS[a.id];
  useFrame(({ clock }) => {
    if (ring.current) ring.current.scale.setScalar(1 + Math.sin(clock.elapsedTime * 3) * 0.08);
  });
  return (
    <group>
      <group position={[a.pen[0], 0, a.pen[1]]} rotation={[0, Math.atan2(-a.pen[0], -a.pen[1]), 0]}>
        <mesh geometry={ground} material={groundMat} castShadow receiveShadow />
        <mesh geometry={fence} material={groundMat} castShadow />
        {pond && <mesh geometry={waterGeo} material={waterMat} position={[pond.at[0], 0.045, pond.at[1]]} scale={pond.r} receiveShadow />}
        <Resident a={a} near={near} />
      </group>
      <mesh ref={ring} position={[vx, 0.03, vz]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
        <ringGeometry args={[0.8, 1.05, 32]} />
        <meshBasicMaterial color={near ? "#facc15" : "#fde68a"} transparent opacity={near ? 0.95 : 0.7} />
      </mesh>
    </group>
  );
}

// ── animals ──────────────────────────────────────────────────────────────
/** Young that wear another coat than their parents; the others look the same, only smaller and with a bigger head. */
const OWN_COAT = new Set<AnimalKind>(["penguin", "flamingo", "seal"]);
const YOUNG = 0.5;

/** How high it stands here: down in the pond, or up on its perch. */
function heightAt(x: number, z: number, pen: PenSpec): number {
  const edge = (d: number, r: number) => {
    const u = Math.max(0, Math.min(1, (r - d) / 0.55));
    return u * u * (3 - 2 * u);
  };
  if (pen.pond) return -edge(Math.hypot(x - pen.pond.at[0], z - pen.pond.at[1]), pen.pond.r) * pen.pond.deep;
  if (pen.perch) return edge(Math.hypot(x - pen.perch.at[0], z - pen.perch.at[1]), 0.95) * pen.perch.y;
  return 0;
}

const { sin, abs, min, max, PI } = Math;
const ease = (u: number) => {
  const c = min(1, max(0, u));
  return c * c * (3 - 2 * c);
};
/** 0 → 1 → 0 over `dur`, `edge` seconds at each end. */
const hold = (t: number, dur: number, edge: number) => ease(t / edge) * ease((dur - t) / edge);

/** Moves by hopping, both legs together: how high. */
const HOPS: Partial<Record<AnimalKind, number>> = { kangaroo: 0.3, rabbit: 0.1 };
/** Walks with a side-to-side roll. */
const WADDLES: Partial<Record<AnimalKind, number>> = { penguin: 0.13, seal: 0.05 };
/** Never folds its legs: it has none to fold, or sleeps standing. */
const STANDS = new Set<AnimalKind>(["penguin", "seal", "flamingo", "koala", "giraffe"]);

/** Where it is in its stride, and how fully it walks: 0 standing, 1 walking. */
type Gait = { x: number; z: number; stride: number; walk: number };
const newGait = (): Gait => ({ x: NaN, z: NaN, stride: 0, walk: 0 });

function poseOf(kind: AnimalKind, s: Pick<Mover, "mode" | "act" | "t" | "dur" | "v">, g: Gait, rig: Rig, t: number, calm: boolean): Pose {
  const p = still();
  if (calm) return p;
  p.tail = sin(t * 2.1) * 0.14;
  p.stride = g.stride;
  p.walk = g.walk;
  const hop = HOPS[kind];
  if (hop) {
    // in the air for the part of the stride in which the feet swing forward
    const u = ((g.stride % 1) - 0.62) / 0.38;
    const air = u > 0 ? sin(u * PI) * g.walk : 0;
    p.up = air * hop;
    p.pitch = g.walk * 0.06 - air * 0.12;
  }
  p.roll = (WADDLES[kind] ?? 0) * sin(g.stride * PI * 2) * g.walk;
  p.headX = sin(g.stride * PI * 4) * 0.03 * g.walk;
  if (s.v > 0) return p;

  const reach = rig.graze;
  if (s.mode === "eat") {
    const down = hold(s.t, s.dur, 0.7);
    p.headX += down * (reach + sin(t * 7) * 0.04);
    p.mouth = down * abs(sin(t * 7)) * (kind === "elephant" ? 0.3 : 0.4);
    p.tail = sin(t * 7) * 0.3;
    return p;
  }
  const on = hold(s.t, s.dur, 0.7);
  if (s.act === "graze") {
    p.headX += on * (reach + sin(t * 4) * 0.03);
    p.mouth = on * abs(sin(t * 4)) * 0.2;
  } else if (s.act === "look") p.headY = on * sin(t * 0.9) * 0.5;
  else if (s.act === "nap") {
    p.fold = STANDS.has(kind) ? 0 : on;
    if (kind === "koala") p.sit = on; // dozes sitting up in its tree
    p.headX += on * (0.24 + sin(t * 1.3) * 0.02);
    p.tail = sin(t * 0.8) * 0.06;
  } else if (s.act === "sit") {
    p.sit = on;
    p.headX += on * 0.4;
    p.headY = on * sin(t * 0.7) * 0.3;
  } else {
    // calls: head up, mouth or trunk wide open
    p.headX += -on * (kind === "giraffe" || kind === "flamingo" ? 0.1 : 0.26) + on * sin(t * 26) * 0.01;
    p.mouth = on;
    p.tail = sin(t * 7) * 0.3;
    if (kind === "monkey" || kind === "penguin" || kind === "rabbit") p.up = abs(sin(t * 7)) * 0.1 * on;
    if (kind === "kangaroo") p.up = abs(sin(t * 5)) * 0.2 * on;
    if (kind === "gorilla") p.sit = on * 0.6;
  }
  return p;
}

/** Puts it on the spot, and moves its legs on by as much ground as it has covered. */
function place(actor: Actor, rig: Rig, kind: AnimalKind, s: Pick<Mover, "mode" | "act" | "t" | "dur" | "v" | "x" | "z" | "h">, y: number, g: Gait, size: number, t: number, dt: number, calm: boolean, headSize = 1) {
  const gone = Math.hypot(s.x - g.x, s.z - g.z) || 0;
  g.stride = (g.stride + gone / (rig.strideLength * size)) % 1;
  g.walk = MathUtils.damp(g.walk, s.v > 0 ? 1 : 0, 7, dt);
  [g.x, g.z] = [s.x, s.z];
  actor.group.position.set(s.x, y, s.z);
  actor.group.rotation.y = s.h;
  actor.group.scale.setScalar(size);
  rig.pose(poseOf(kind, s, g, rig, t, calm), t, headSize);
}

/** The animal of a pen with its name, what it says, and its baby once you are friends. */
function Resident({ a, near }: { a: Animal; near: boolean }) {
  const pen = ZOO_PENS[a.id];
  const got = useStore((s) => s.animals.includes(a.id));
  const hungry = useZooNotes((s) => hungryOn(today()).includes(a.id) && !fedToday(s).includes(a.id));
  const baby = useZooNotes((s) => hasBaby(s.feeds, a.id));
  const mine = useActor(a.id);
  const young = useActor(OWN_COAT.has(a.id) ? `${a.id}-baby` : a.id);
  const tag = useRef<Group>(null);
  const mover = useRef<Mover | null>(null);
  const kid = useRef({ x: 0.9, z: 0.4, h: 0, v: 0 });
  const gait = useRef(newGait());
  const kidGait = useRef(newGait());
  const eaten = useRef(useMeal.getState().meal?.n ?? 0);
  const [label, setLabel] = useState(false);
  const [mood, setMood] = useState<"" | "call" | "eat" | "nap">("");
  const [left, setLeft] = useState(0);

  useFrame(({ clock, camera }, rawDt) => {
    const dist = Math.hypot(myPos.x - a.pen[0], myPos.z - a.pen[1]);
    const seen = dist < SEEN;
    mine.group.visible = young.group.visible = seen;
    if (label !== dist < LABEL) setLabel(dist < LABEL);
    if (!seen) return;
    const away = Math.hypot(camera.position.x - a.pen[0], camera.position.y, camera.position.z - a.pen[1]);
    const rig = mine.at(away);
    if (!rig) return;
    const { nose, top, scale } = rig.model.head;

    const s = (mover.current ??= newMover());
    const dt = min(rawDt, 0.05);
    const { meal } = useMeal.getState();
    const served = !!meal && meal.id === a.id && meal.n !== eaten.current;
    if (served) eaten.current = meal.n;
    const k = HABITS[a.id];
    stepMover(s, { ...k, nose: nose * scale }, dt, near, served);
    const calm = reducedMotion();
    const t = clock.elapsedTime + a.pen[0];
    place(mine, rig, a.id, s, heightAt(s.x, s.z, pen), gait.current, scale, t, dt, calm);
    if (tag.current) tag.current.position.set(s.x, heightAt(s.x, s.z, pen) + top * scale, s.z);
    const small = baby && young.at(away);
    if (small) {
      const b = kid.current;
      stepBaby(b, s, nose * scale > 1.3 ? 1.15 : 0.9, max(0.6, k.walk), dt);
      const same = b.v ? { ...s, mode: "roam" as const, v: b.v } : { ...s, v: 0, mode: s.mode === "roam" ? ("rest" as const) : s.mode };
      const head = a.id === "giraffe" || a.id === "flamingo" ? 1 : 1.22;
      place(young, small, a.id, { ...same, x: b.x, z: b.z, h: b.h }, heightAt(b.x, b.z, pen) * 0.55, kidGait.current, small.model.head.scale * YOUNG, t + 1, dt, calm, head);
    }

    const arrived = s.v === 0;
    const now = s.mode === "eat" ? "eat" : s.act === "call" && arrived && s.mode !== "roam" ? "call" : s.act === "nap" && s.mode === "rest" ? "nap" : "";
    if (now !== mood) setMood(now);
    const rest = s.mode === "eat" && meal ? max(0, Math.ceil(meal.count * (1 - s.t / (s.dur - 1.2)))) : 0;
    if (rest !== left) setLeft(rest);
  });

  const meal = useMeal((s) => (s.meal?.id === a.id ? s.meal : null));
  return (
    <>
      <primitive object={mine.group} />
      {baby && <primitive object={young.group} />}
      {left > 0 && meal && (
        <Html position={[0, 0.45, 2.75]} center distanceFactor={10} zIndexRange={[3, 0]} style={{ pointerEvents: "none" }}>
          <div className="whitespace-nowrap text-2xl">{FOODS[meal.food].emoji.repeat(left)}</div>
        </Html>
      )}
      <group ref={tag}>
        {label && (
          <Html center distanceFactor={16} zIndexRange={[4, 0]} style={{ pointerEvents: "none" }}>
            <div className="relative flex -translate-y-1/2 flex-col items-center gap-1">
              {mood === "eat" &&
                ["💚", "😋", "💚"].map((e, i) => (
                  <span key={i} className="animal-pop" style={{ left: `${10 + i * 38}%`, animationDelay: `${1 + i * 0.6}s` }}>
                    {e}
                  </span>
                ))}
              {(near || mood === "eat") && (mood === "call" || mood === "eat") && (
                <div className="rise whitespace-nowrap rounded-2xl bg-white px-3 py-1.5 text-base font-bold text-slate-800 shadow-md">
                  {mood === "eat" ? "냠냠" : a.sound.ko} <span className="font-semibold text-accent">{mood === "eat" ? "Yum! Thank you!" : a.sound.en}</span>
                </div>
              )}
              {mood === "nap" && <div className="text-xl font-bold text-white drop-shadow">Zzz</div>}
              <div className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-sm font-semibold text-white ${hungry ? "bg-amber-700" : "bg-emerald-900/80"}`}>
                {hungry ? "🍽️ 배고파요 · " : ""}
                {a.name} · {a.en} {got && "📖"}
              </div>
            </div>
          </Html>
        )}
      </group>
    </>
  );
}
