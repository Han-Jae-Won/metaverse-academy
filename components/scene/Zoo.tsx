"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { CircleGeometry, MeshStandardMaterial, type BufferGeometry, type Group, type Mesh } from "three";
import { ANIMALS, penViewPoint, type Animal, type AnimalKind } from "@/lib/animals";
import { reducedMotion } from "@/lib/motion";
import { myPos } from "@/lib/multiplayer";
import { today, useStore } from "@/lib/store";
import { FOODS, hasBaby, hungryOn } from "@/lib/zooKeeper";
import { HABITS, newMover, stepBaby, stepMover, type Mover } from "@/lib/zooMoves";
import { fedToday, useMeal, useZooNotes } from "@/lib/zooNotes";
import { fur } from "./animalKit";
import { ZOO_PENS, fenceGeometry, penGeometry, zooModel, type Pen as PenSpec, type ZooModel } from "./zooModels";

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
type Parts = { root: Group | null; body: Group | null; head: Group | null; tail: Mesh | null; mouth: Mesh | null; legs: (Mesh | null)[] };
const noParts = (): Parts => ({ root: null, body: null, head: null, tail: null, mouth: null, legs: [] });

function Body({ model, parts, headScale = 1 }: { model: ZooModel; parts: Parts; headScale?: number }) {
  return (
    <group ref={(g) => void (parts.root = g)}>
      <group ref={(g) => void (parts.body = g)}>
        <mesh geometry={model.body} material={fur} castShadow />
        <group ref={(g) => void (parts.head = g)} position={model.head.at} scale={headScale}>
          <mesh geometry={model.head.geo} material={fur} castShadow />
          {model.mouth && <mesh ref={(m) => void (parts.mouth = m)} geometry={model.mouth.geo} material={fur} position={model.mouth.at} castShadow />}
        </group>
        {model.tail && <mesh ref={(m) => void (parts.tail = m)} geometry={model.tail.geo} material={fur} position={model.tail.at} castShadow />}
        {model.leg?.hips.map((p, i) => (
          <mesh key={i} ref={(m) => void (parts.legs[i] = m)} geometry={model.leg!.geo} material={fur} position={p} castShadow />
        ))}
      </group>
    </group>
  );
}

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

type Pose = { y: number; pitch: number; roll: number; headX: number; headY: number; mouth: number; tail: number; legs: number; fold: number };
const { sin, abs, min, max } = Math;
const ease = (u: number) => {
  const c = min(1, max(0, u));
  return c * c * (3 - 2 * c);
};
/** 0 → 1 → 0 over `dur`, `edge` seconds at each end. */
const hold = (t: number, dur: number, edge: number) => ease(t / edge) * ease((dur - t) / edge);

/** How far the head goes down to reach the ground: long necks bend more. */
const REACH: Partial<Record<AnimalKind, number>> = { giraffe: 1.75, flamingo: 1.95, zebra: 1.05, penguin: 0.35, koala: 0.3, crocodile: 0.05, seal: 0.45, hippo: 0.4, kangaroo: 0.7 };
/** Moves by hopping, both legs together. */
const HOPS = new Set<AnimalKind>(["kangaroo", "rabbit"]);
/** Walks with a side-to-side roll. */
const WADDLES = new Set<AnimalKind>(["penguin", "seal"]);
/** Never folds its legs: it has none to fold, or sleeps standing. */
const STANDS = new Set<AnimalKind>(["penguin", "seal", "flamingo", "koala", "giraffe"]);

function poseOf(kind: AnimalKind, s: Pick<Mover, "mode" | "act" | "t" | "dur" | "v">, stride: number, t: number, calm: boolean): Pose {
  const p: Pose = { y: 0, pitch: 0, roll: 0, headX: 0, headY: 0, mouth: 0, tail: sin(t * 2.4) * 0.2, legs: 0, fold: 0 };
  if (calm) return p;
  if (s.v > 0) {
    if (HOPS.has(kind)) {
      const up = abs(sin(stride * 1.4));
      p.y = up * (kind === "kangaroo" ? 0.42 : 0.22);
      p.pitch = 0.18 - up * 0.2;
      p.legs = up * 0.7;
    } else {
      p.y = abs(sin(stride)) * 0.035;
      p.legs = sin(stride) * (kind === "crocodile" ? 0.7 : 0.45);
      p.headX = sin(stride * 2) * 0.03;
    }
    if (WADDLES.has(kind)) p.roll = sin(stride) * (kind === "penguin" ? 0.16 : 0.06);
    return p;
  }
  const reach = REACH[kind] ?? 0.75;
  if (s.mode === "eat") {
    const down = hold(s.t, s.dur, 0.5);
    p.headX = down * (reach + sin(t * 7) * 0.07);
    p.mouth = down * abs(sin(t * 7)) * (kind === "elephant" ? -0.25 : 0.35);
    p.tail = sin(t * 9) * 0.45;
    return p;
  }
  const on = hold(s.t, s.dur, 0.5);
  if (s.act === "graze") p.headX = on * (reach + sin(t * 4) * 0.05);
  else if (s.act === "look") p.headY = on * sin(t * 0.9) * 0.6;
  else if (s.act === "nap") {
    p.fold = STANDS.has(kind) ? 0 : on;
    p.headX = on * (0.28 + sin(t * 1.3) * 0.03);
    p.tail = sin(t * 0.8) * 0.08;
  } else if (s.act === "sit") {
    p.pitch = -on * 0.62;
    p.headX = on * 0.55;
    p.headY = on * sin(t * 0.7) * 0.3;
  } else {
    // calls: head up, mouth or trunk wide open
    p.headX = -on * (kind === "giraffe" || kind === "flamingo" ? 0.12 : 0.32) + on * sin(t * 26) * 0.012;
    p.mouth = on;
    p.tail = sin(t * 8) * 0.4;
    if (kind === "monkey" || kind === "penguin" || kind === "rabbit") p.y = abs(sin(t * 7)) * 0.2 * on;
    if (kind === "kangaroo") p.y = abs(sin(t * 5)) * 0.35 * on;
    if (kind === "panda" || kind === "bear") p.pitch = -on * 0.35;
  }
  return p;
}

function place(parts: Parts, model: ZooModel, kind: AnimalKind, at: { x: number; z: number; h: number }, y: number, p: Pose, size: number) {
  const { root, body, head, tail, mouth, legs } = parts;
  if (!root || !body || !head) return;
  const hip = model.leg?.hips[0][1] ?? 0;
  root.position.set(at.x, y, at.z);
  root.rotation.y = at.h;
  root.scale.setScalar(size);
  // leaning back, it sits down on its hind end instead of hanging in the air
  const back = model.leg ? (model.leg.hips[2]?.[2] ?? 0) : 0;
  body.position.y = p.y - p.fold * hip * 0.72 + sin(p.pitch) * back * 0.9;
  body.rotation.set(p.pitch, 0, p.roll);
  head.rotation.set(p.headX, p.headY, 0);
  if (tail) tail.rotation.y = p.tail;
  if (mouth && model.mouth) mouth.rotation.x = p.mouth * model.mouth.open;
  legs.forEach((l, i) => {
    if (!l) return;
    // diagonal pairs step together
    const swing = HOPS.has(kind) || i === 0 || i === 3 ? p.legs : -p.legs;
    l.rotation.x = swing + (i > 1 ? -p.pitch * 1.6 : 0) - p.fold * 1.25;
    l.scale.y = 1 - p.fold * 0.45;
  });
}

/** The animal of a pen with its name, what it says, and its baby once you are friends. */
function Resident({ a, near }: { a: Animal; near: boolean }) {
  const model = zooModel(a.id);
  const pen = ZOO_PENS[a.id];
  const got = useStore((s) => s.animals.includes(a.id));
  const hungry = useZooNotes((s) => hungryOn(today()).includes(a.id) && !fedToday(s).includes(a.id));
  const baby = useZooNotes((s) => hasBaby(s.feeds, a.id));
  const child = zooModel(a.id, true);
  const mine = useRef<Parts>(noParts());
  const young = useRef<Parts>(noParts());
  const tag = useRef<Group>(null);
  const mover = useRef<Mover | null>(null);
  const kid = useRef({ x: 0.9, z: 0.4, h: 0, v: 0 });
  const stride = useRef(0);
  const eaten = useRef(useMeal.getState().meal?.n ?? 0);
  const [label, setLabel] = useState(false);
  const [mood, setMood] = useState<"" | "call" | "eat" | "nap">("");
  const [left, setLeft] = useState(0);

  useFrame(({ clock }, rawDt) => {
    const { root } = mine.current;
    if (!root) return;
    const dist = Math.hypot(myPos.x - a.pen[0], myPos.z - a.pen[1]);
    const seen = dist < SEEN;
    root.visible = seen;
    if (young.current.root) young.current.root.visible = seen;
    if (label !== dist < LABEL) setLabel(dist < LABEL);
    if (!seen) return;

    const s = (mover.current ??= newMover());
    const dt = min(rawDt, 0.05);
    const { meal } = useMeal.getState();
    const served = !!meal && meal.id === a.id && meal.n !== eaten.current;
    if (served) eaten.current = meal.n;
    const k = HABITS[a.id];
    stepMover(s, { ...k, nose: model.nose * model.scale }, dt, near, served);
    const calm = reducedMotion();
    const t = clock.elapsedTime + a.pen[0];
    stride.current += dt * (3 + s.v * 5);

    const pose = poseOf(a.id, s, stride.current, t, calm);
    place(mine.current, model, a.id, s, heightAt(s.x, s.z, pen), pose, model.scale);
    if (tag.current) tag.current.position.set(s.x, heightAt(s.x, s.z, pen) + model.top * model.scale, s.z);
    if (baby) {
      const b = kid.current;
      stepBaby(b, s, model.nose > 1.3 ? 1.15 : 0.9, max(0.6, k.walk), dt);
      const same = b.v ? { ...s, mode: "roam" as const, v: b.v } : { ...s, v: 0, mode: s.mode === "roam" ? ("rest" as const) : s.mode };
      place(young.current, child, a.id, b, heightAt(b.x, b.z, pen) * 0.55, poseOf(a.id, same, stride.current * 1.5, t + 1, calm), child.scale * 0.5);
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
      <Body model={model} parts={mine.current} />
      {baby && <Body model={child} parts={young.current} headScale={a.id === "giraffe" || a.id === "flamingo" ? 1 : 1.22} />}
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

/** Stone lanterns, a lotus pond and cushions for the meditation garden. */
export function MeditationGarden() {
  const lotus = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (lotus.current) lotus.current.position.y = Math.sin(clock.elapsedTime * 0.8) * 0.02;
  });
  return (
    <group>
      {/* pond between the two halls */}
      <mesh position={[0, 0.03, 26]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow raycast={() => null}>
        <circleGeometry args={[5, 48]} />
        <meshStandardMaterial color="#5eaed1" roughness={0.1} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0.05, 26]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
        <ringGeometry args={[5, 5.6, 48]} />
        <meshStandardMaterial color="#a8a29e" roughness={1} />
      </mesh>
      <group ref={lotus}>
        {[
          [-2, 25],
          [1.5, 27.5],
          [2.2, 24.2],
          [-1, 28.3],
        ].map(([x, z], i) => (
          <group key={i} position={[x, 0.08, z]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.55, 16]} />
              <meshStandardMaterial color="#4d7c0f" />
            </mesh>
            {Array.from({ length: 6 }).map((_, k) => (
              <mesh key={k} position={[Math.cos((k / 6) * Math.PI * 2) * 0.12, 0.15, Math.sin((k / 6) * Math.PI * 2) * 0.12]} rotation={[0.5 * Math.cos((k / 6) * Math.PI * 2), 0, -0.5 * Math.sin((k / 6) * Math.PI * 2)]}>
                <coneGeometry args={[0.09, 0.3, 6]} />
                <meshStandardMaterial color="#fbcfe8" emissive="#f9a8d4" emissiveIntensity={0.2} />
              </mesh>
            ))}
          </group>
        ))}
      </group>
      {/* stone lanterns */}
      {[
        [-7, 4],
        [7, 4],
        [-7, -6],
        [7, -6],
      ].map(([x, z]) => (
        <group key={`${x}${z}`} position={[x, 0, z]}>
          <mesh position={[0, 0.5, 0]} castShadow>
            <cylinderGeometry args={[0.15, 0.25, 1, 8]} />
            <meshStandardMaterial color="#a8a29e" roughness={1} />
          </mesh>
          <mesh position={[0, 1.15, 0]}>
            <boxGeometry args={[0.55, 0.4, 0.55]} />
            <meshStandardMaterial color="#d6d3d1" emissive="#fde68a" emissiveIntensity={0.6} />
          </mesh>
          <mesh position={[0, 1.5, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[0.55, 0.35, 4]} />
            <meshStandardMaterial color="#78716c" roughness={1} />
          </mesh>
        </group>
      ))}
      {/* cushions around the plaza */}
      {Array.from({ length: 6 }).map((_, i) => {
        const a = (i / 6) * Math.PI * 2 + 0.3;
        return (
          <mesh key={i} position={[Math.cos(a) * 5.2, 0.12, Math.sin(a) * 5.2]} castShadow>
            <cylinderGeometry args={[0.45, 0.5, 0.22, 16]} />
            <meshStandardMaterial color={["#c4b5fd", "#a5b4fc", "#f9a8d4"][i % 3]} roughness={1} />
          </mesh>
        );
      })}
    </group>
  );
}
