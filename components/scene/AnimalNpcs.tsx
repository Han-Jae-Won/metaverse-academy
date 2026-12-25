"use client";

import { useEffect, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { ConeGeometry, CylinderGeometry, MeshStandardMaterial, SphereGeometry, type BufferGeometry, type Group, type Mesh } from "three";
import { ANIMAL_HOMES, ANIMAL_TRAITS, newAnimal, stepAnimal, stepLine, type AnimalHome, type AnimalState, type NpcAnimalKind } from "@/lib/animalNpcs";
import { reducedMotion } from "@/lib/motion";
import { myPos } from "@/lib/multiplayer";
import { useStore } from "@/lib/store";
import { storyEvent } from "@/lib/story";
import { useStudy } from "@/lib/study";
import { bake, type Part } from "./bake";
import { resolveCollision } from "./layout";
import { faceRequest } from "./Player";
import { trip } from "./Trip";

/** Live positions, for the minimap. */
export const animalSpots = new Map<string, { x: number; z: number; emoji: string }>();
/** Only one animal greets you at a time. */
let greeter: string | null = null;

const SEEN = 75; // beyond this they are too small to see, so they are not drawn
const LABEL = 9;
const SIZE = 1.25;

/** Animals living on one island, strolling about and reacting when you meet them. */
export function AnimalNpcs({ zone }: { zone: string }) {
  return (
    <>
      {ANIMAL_HOMES.filter((a) => a.zone === zone).map((a) => (
        <AnimalNpc key={a.id} spec={a} />
      ))}
    </>
  );
}

function AnimalNpc({ spec }: { spec: AnimalHome }) {
  const k = ANIMAL_TRAITS[spec.kind];
  const model = MODELS[spec.kind];
  const root = useRef<Group>(null);
  const body = useRef<Group>(null);
  const head = useRef<Mesh>(null);
  const tail = useRef<Mesh>(null);
  const front = useRef<Mesh>(null);
  const back = useRef<Mesh>(null);
  const acorn = useRef<Mesh>(null);
  const brood = useRef<Group>(null);
  const state = useRef<AnimalState | null>(null);
  const line = useRef<{ x: number; z: number; h: number }[]>([]);
  const stride = useRef(0);
  const [label, setLabel] = useState<"none" | "name" | "talk">("none");

  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("debug")) {
      const all = ((window as unknown as { __animals?: Record<string, unknown> }).__animals ??= {});
      all[spec.id] = state;
    }
    return () => {
      animalSpots.delete(spec.id);
      if (greeter === spec.id) {
        greeter = null;
        faceRequest.current = null;
      }
    };
  }, [spec]);

  useFrame(({ clock }, rawDt) => {
    const g = root.current;
    const b = body.current;
    if (!g || !b) return;
    const s = (state.current ??= newAnimal(spec));
    const dt = Math.min(rawDt, 0.05);
    const st = useStore.getState();
    const free = !st.panel && !st.emote && !trip.current && useStudy.getState().mode === "idle" && (greeter === null || greeter === spec.id);
    const met = stepAnimal(s, spec, dt, { me: myPos, free, block: resolveCollision });
    if (met) {
      st.playEmote(k.emote);
      if (spec.kind === "sheep") storyEvent("sheep");
    }
    const busy = s.mode === "come" || s.mode === "meet";
    if (busy) {
      greeter = spec.id;
      if (s.mode === "meet") faceRequest.current = [s.x, s.z];
    } else if (greeter === spec.id) {
      greeter = null;
      faceRequest.current = null;
    }

    animalSpots.set(spec.id, { x: s.x, z: s.z, emoji: k.emoji });
    const dist = Math.hypot(myPos.x - s.x, myPos.z - s.z);
    const next = trip.current ? "none" : s.mode === "meet" ? "talk" : dist < LABEL ? "name" : "none";
    if (next !== label) setLabel(next);

    if (model.brood && line.current.length === 0) line.current = [1, 2, 3].map((i) => ({ x: s.x, z: s.z - i * 0.7, h: s.h }));
    stepLine(line.current, s, 0.95);

    g.visible = dist < SEEN;
    if (brood.current) brood.current.visible = g.visible;
    if (!g.visible) return;

    const calm = reducedMotion();
    const t = clock.elapsedTime + spec.home[0];
    stride.current += dt * (4 + s.v * 2.4);
    const pace = Math.min(1, s.v / 2);
    const p: Pose = { y: 0, pitch: 0, yaw: 0, roll: 0, wide: 1, tall: 1, headX: 0, headY: 0, headIn: 0, tail: Math.sin(t * 3) * 0.15, legs: 0 };
    p.y = Math.abs(Math.sin(stride.current)) * pace * model.hop;
    p.legs = Math.sin(stride.current * 2) * 0.6 * pace;
    p.headY = s.v < 0.1 ? Math.sin(t * 0.7) * 0.35 : 0;
    if (s.mode === "meet" && !calm) REACTIONS[spec.kind](p, s.t, k.meet);
    else if (s.mode === "follow") p.tail = Math.sin(t * 16) * 0.6;

    g.position.set(s.x, 0, s.z);
    g.rotation.y = s.h;
    b.position.y = p.y;
    b.rotation.set(p.pitch, p.yaw, p.roll);
    b.scale.set(p.wide, p.tall, p.wide);
    if (head.current) {
      head.current.rotation.set(p.headX, p.headY, 0);
      head.current.position.z = model.head.at[2] * (1 - p.headIn);
      head.current.scale.setScalar(1 - p.headIn * 0.6);
    }
    if (tail.current) tail.current.rotation.y = p.tail;
    if (front.current && back.current) {
      front.current.rotation.x = p.legs;
      back.current.rotation.x = -p.legs;
      front.current.scale.y = back.current.scale.y = Math.max(0.05, 1 - p.headIn);
    }
    if (acorn.current) {
      // thrown from its paws to your hands
      const u = (s.t - 1.1) / 0.8;
      acorn.current.visible = s.mode === "meet" && u > 0 && u < 1.6;
      const v = Math.min(1, u);
      acorn.current.position.set(0, 0.7 + v * 0.6 + Math.sin(v * Math.PI) * 0.45, 0.4 + v * (dist / SIZE - 0.8));
      acorn.current.rotation.x = u * 9;
    }
    brood.current?.children.forEach((c, i) => {
      const d = line.current[i];
      const cheer = s.mode === "meet" && !calm;
      c.position.set(d.x, Math.abs(Math.sin(t * (cheer ? 11 : 7) + i)) * (cheer ? 0.35 : pace * 0.08), d.z);
      c.rotation.y = d.h;
    });
  });

  return (
    <>
      <group ref={root} scale={SIZE}>
        <group ref={body}>
          <mesh geometry={model.body} material={fur} castShadow />
          <mesh ref={head} geometry={model.head.geo} material={fur} position={model.head.at} castShadow />
          {model.tail && <mesh ref={tail} geometry={model.tail.geo} material={fur} position={model.tail.at} castShadow />}
          {model.legs && (
            <>
              <mesh ref={front} geometry={model.legs.front} material={fur} position={[0, model.legs.y, model.legs.z]} castShadow />
              <mesh ref={back} geometry={model.legs.back} material={fur} position={[0, model.legs.y, -model.legs.z]} castShadow />
            </>
          )}
        </group>
        {spec.kind === "squirrel" && <mesh ref={acorn} geometry={acornGeo} material={fur} visible={false} scale={1.4} />}
        {label !== "none" && (
          <Html position={[0, model.top + (label === "talk" ? (model.leap ?? 0) : 0), 0]} center distanceFactor={14} zIndexRange={[4, 0]} style={{ pointerEvents: "none" }}>
            <div className="relative flex -translate-y-1/2 flex-col items-center gap-1">
              {label === "talk" && (
                <>
                  {k.pops.map((e, i) => (
                    <span key={i} className="animal-pop" style={{ left: `${10 + i * 38}%`, animationDelay: `${0.25 + i * 0.45}s` }}>
                      {e}
                    </span>
                  ))}
                  <div className="rise whitespace-nowrap rounded-2xl bg-white px-3 py-1.5 text-base font-bold text-slate-800 shadow-md">
                    {k.says[0]} <span className="font-semibold text-accent">{k.says[1]}</span>
                  </div>
                </>
              )}
              <div className="whitespace-nowrap rounded-full bg-emerald-900/70 px-2.5 py-0.5 text-xs font-semibold text-white">
                {k.name} · {k.en}
              </div>
            </div>
          </Html>
        )}
      </group>
      {model.brood && (
        <group ref={brood}>
          {[0, 1, 2].map((i) => (
            <mesh key={i} scale={SIZE} geometry={model.brood} material={fur} castShadow />
          ))}
        </group>
      )}
    </>
  );
}

// ── what each animal does when you meet ──────────────────────────────────
type Pose = {
  y: number;
  pitch: number;
  yaw: number;
  roll: number;
  wide: number;
  tall: number;
  headX: number;
  headY: number;
  /** 1 = head and feet pulled in (turtle). */
  headIn: number;
  tail: number;
  legs: number;
};
const { sin, abs, PI, min, max } = Math;
const ease = (u: number) => {
  const c = min(1, max(0, u));
  return c * c * (3 - 2 * c);
};
/** 0 → 1 → 0 over a meeting, `edge` seconds at each end. */
const hold = (t: number, dur: number, edge: number) => ease(t / edge) * ease((dur - t) / edge);

const REACTIONS: Record<NpcAnimalKind, (p: Pose, t: number, dur: number) => void> = {
  // runs rings around you, bouncing
  dog: (p, t) => {
    p.tail = sin(t * 26) * 0.9;
    p.y = abs(sin(t * 7)) * 0.4;
    p.headX = -0.15;
    p.headY = 0;
  },
  // flops over and shows its belly
  cat: (p, t, dur) => {
    const over = hold(t, dur, 0.6);
    p.roll = over * PI * 0.92 + over * sin(t * 5) * 0.22;
    p.y = over * 0.95;
    p.legs = over * sin(t * 9) * 0.5;
    p.tail = sin(t * 6) * 0.6;
    p.headY = over * 0.3;
  },
  // three twisting jumps for joy
  rabbit: (p, t, dur) => {
    const u = (t / dur) * 3;
    const f = u % 1;
    const dir = Math.floor(u) % 2 ? -1 : 1;
    p.y = sin(f * PI) * 1.5;
    p.yaw = dir * ease(f) * PI * 2;
    p.roll = sin(f * PI * 2) * 0.3;
    p.legs = sin(f * PI) * 0.9;
  },
  // sits up and throws you an acorn
  squirrel: (p, t, dur) => {
    const up = hold(t, dur, 0.4);
    const toss = max(0, 1 - abs(t - 1.1) / 0.25);
    p.pitch = -up * 0.75 + toss * 0.45;
    p.y = up * 0.2 + toss * 0.15 + (t > 2 ? abs(sin(t * 9)) * 0.2 * up : 0);
    p.headX = up * 0.6;
    p.tail = sin(t * 12) * 0.4;
    p.legs = -toss * 0.8;
  },
  // mum shakes and stretches up while the ducklings hop
  duck: (p, t) => {
    p.y = abs(sin(t * 9)) * 0.22;
    p.roll = sin(t * 18) * 0.12;
    p.headX = -0.25 + sin(t * 9) * 0.2;
    p.tail = sin(t * 24) * 0.7;
  },
  // two polite bows
  deer: (p, t, dur) => {
    const bow = max(0, sin((t / dur) * PI * 4 - 0.4));
    p.headX = bow * 1.05;
    p.pitch = bow * 0.16;
    p.headY = 0;
    p.tail = sin(t * 14) * 0.4;
  },
  // puffs up like a cloud, floats, then plops down
  sheep: (p, t, dur) => {
    const u = t / dur;
    const puff = ease(u / 0.35) * ease((0.85 - u) / 0.12);
    p.wide = 1 + puff * 0.55 + (u > 0.85 ? sin((u - 0.85) * 60) * 0.1 : 0);
    p.tall = 1 + puff * 0.4 - (u > 0.85 ? sin((u - 0.85) * 60) * 0.12 : 0);
    p.y = puff * (1.5 + sin(t * 4) * 0.15);
    p.roll = puff * sin(t * 3) * 0.15;
    p.legs = puff * sin(t * 12) * 0.5;
  },
  // hides in its shell, spins, and peeks out
  turtle: (p, t, dur) => {
    const u = t / dur;
    p.headIn = ease(t / 0.3) * ease((0.86 - u) / 0.08);
    p.yaw = ease((u - 0.1) / 0.6) * PI * 6;
    p.y = p.headIn * 0.04;
    p.headX = u > 0.86 ? -0.3 : 0;
    p.headY = 0;
  },
};

// ── models: a few baked meshes each, facing +z ───────────────────────────
const fur = new MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
type V3 = [number, number, number];
const ball = (color: string, size: V3, at: V3, rot?: V3, detail = 14): Part => ({ geo: new SphereGeometry(0.5, detail, Math.ceil(detail * 0.7)).scale(...size), color, at, rot });
const rod = (color: string, top: number, bottom: number, h: number, at: V3, rot?: V3): Part => ({ geo: new CylinderGeometry(top, bottom, h, 8), color, at, rot });
const spike = (color: string, r: number, h: number, at: V3, rot?: V3, seg = 8): Part => ({ geo: new ConeGeometry(r, h, seg), color, at, rot });
const both = (f: (s: 1 | -1) => Part[]): Part[] => [...f(1), ...f(-1)];
/** Shiny dark eyes with a highlight, big enough to read from the camera. */
const eyes = (x: number, y: number, z: number, r = 0.1): Part[] =>
  both((s) => [ball("#1b1f27", [r, r * 1.15, r * 0.7], [s * x, y, z], undefined, 8), ball("#ffffff", [r * 0.35, r * 0.35, r * 0.3], [s * x + r * 0.15, y + r * 0.25, z + r * 0.32], undefined, 6)]);
/** A pair of legs hanging from the hip at the origin. */
const legs = (color: string, foot: string, x: number, h: number, r: number): BufferGeometry =>
  bake(both((s) => [rod(color, r, r * 0.85, h, [s * x, -h / 2, 0]), ball(foot, [r * 2.4, r * 1.6, r * 3], [s * x, -h + r * 0.6, r * 0.4], undefined, 8)]));

type Model = {
  body: BufferGeometry;
  head: { geo: BufferGeometry; at: V3 };
  tail?: { geo: BufferGeometry; at: V3 };
  legs?: { front: BufferGeometry; back: BufferGeometry; y: number; z: number };
  /** One baby, drawn three times in a line behind. */
  brood?: BufferGeometry;
  /** Bounce while walking. */
  hop: number;
  /** Height of the name tag, and how much higher it must go while the animal jumps or floats. */
  top: number;
  leap?: number;
};

const pair = (color: string, foot: string, x: number, h: number, r: number, z: number): Model["legs"] => {
  const g = legs(color, foot, x, h, r);
  return { front: g, back: g, y: h, z };
};

const MODELS: Record<NpcAnimalKind, Model> = {
  dog: {
    body: bake([
      ball("#d9964a", [0.62, 0.6, 1.1], [0, 0.68, 0]),
      ball("#fff3de", [0.48, 0.46, 0.6], [0, 0.6, 0.28]),
      rod("#d8453e", 0.25, 0.27, 0.09, [0, 0.9, 0.4], [0.7, 0, 0]),
      ball("#f5c542", [0.12, 0.12, 0.08], [0, 0.76, 0.62], undefined, 8),
    ]),
    head: {
      geo: bake([
        ball("#d9964a", [0.68, 0.62, 0.6], [0, 0.16, 0.08]),
        ball("#fff3de", [0.36, 0.3, 0.36], [0, 0.05, 0.34]),
        ball("#2a2023", [0.13, 0.1, 0.1], [0, 0.12, 0.52], undefined, 8),
        ball("#f08a92", [0.12, 0.16, 0.05], [0, -0.09, 0.46], [0.5, 0, 0], 8),
        ...eyes(0.17, 0.24, 0.34, 0.11),
        ...both((s) => [ball("#8d5524", [0.16, 0.42, 0.26], [s * 0.35, 0.14, 0.04], [0, 0, s * 0.25])]),
      ]),
      at: [0, 1.02, 0.5],
    },
    tail: { geo: bake([ball("#d9964a", [0.15, 0.48, 0.15], [0, 0.2, -0.1], [-0.5, 0, 0]), ball("#fff3de", [0.12, 0.16, 0.12], [0, 0.4, -0.2], undefined, 8)]), at: [0, 0.82, -0.48] },
    legs: pair("#d9964a", "#fff3de", 0.18, 0.46, 0.085, 0.32),
    hop: 0.12,
    top: 1.7,
    leap: 0.3,
  },
  cat: {
    body: bake([
      ball("#f0a04b", [0.5, 0.5, 1.02], [0, 0.6, 0]),
      ball("#fff6e8", [0.38, 0.38, 0.8], [0, 0.52, 0.1]),
      ...[-0.26, -0.06, 0.14].map((z) => ball("#cf7426", [0.44, 0.4, 0.09], [0, 0.67, z])),
    ]),
    head: {
      geo: bake([
        ball("#f0a04b", [0.62, 0.54, 0.52], [0, 0.12, 0.06]),
        ball("#fff6e8", [0.32, 0.2, 0.2], [0, 0.01, 0.26]),
        ball("#e8788a", [0.07, 0.05, 0.05], [0, 0.06, 0.36], undefined, 8),
        ball("#cf7426", [0.08, 0.05, 0.2], [0, 0.36, 0.12], undefined, 8),
        ...eyes(0.15, 0.15, 0.29, 0.11),
        ...both((s) => [spike("#f0a04b", 0.13, 0.26, [s * 0.2, 0.42, 0.02], [0, 0, -s * 0.2], 4), spike("#f7b8b8", 0.07, 0.16, [s * 0.2, 0.4, 0.07], [0, 0, -s * 0.2], 4)]),
      ]),
      at: [0, 0.86, 0.48],
    },
    tail: { geo: bake([ball("#f0a04b", [0.12, 0.62, 0.12], [0, 0.26, -0.12], [-0.45, 0, 0]), ball("#cf7426", [0.13, 0.2, 0.13], [0, 0.52, -0.25], [-0.45, 0, 0], 8)]), at: [0, 0.68, -0.46] },
    legs: pair("#f0a04b", "#fff6e8", 0.14, 0.4, 0.065, 0.3),
    hop: 0.05,
    top: 1.5,
  },
  rabbit: {
    body: bake([ball("#f7f2ea", [0.56, 0.58, 0.8], [0, 0.42, -0.04]), ball("#f7f2ea", [0.6, 0.46, 0.44], [0, 0.32, -0.22])]),
    head: {
      geo: bake([
        ball("#f7f2ea", [0.52, 0.48, 0.48], [0, 0.1, 0.06]),
        ball("#f39aa8", [0.07, 0.05, 0.05], [0, 0.08, 0.31], undefined, 8),
        ...eyes(0.15, 0.15, 0.25, 0.1),
        ...both((s) => [
          ball("#f7f2ea", [0.16, 0.66, 0.1], [s * 0.13, 0.58, -0.02], [-0.12, 0, -s * 0.14]),
          ball("#f8b9c2", [0.08, 0.5, 0.04], [s * 0.13, 0.57, 0.035], [-0.12, 0, -s * 0.14]),
          ball("#f9c6cc", [0.1, 0.06, 0.04], [s * 0.18, 0.04, 0.26], undefined, 8),
        ]),
      ]),
      at: [0, 0.72, 0.3],
    },
    tail: { geo: bake([ball("#ffffff", [0.24, 0.24, 0.24], [0, 0, 0])]), at: [0, 0.42, -0.48] },
    legs: pair("#f7f2ea", "#ffffff", 0.16, 0.2, 0.08, 0.24),
    hop: 0.32,
    top: 1.7,
    leap: 1.4,
  },
  squirrel: {
    body: bake([ball("#b5673a", [0.42, 0.5, 0.66], [0, 0.42, 0]), ball("#f6e3c5", [0.3, 0.4, 0.4], [0, 0.38, 0.14])]),
    head: {
      geo: bake([
        ball("#b5673a", [0.44, 0.4, 0.42], [0, 0.08, 0.04]),
        ball("#f6e3c5", [0.3, 0.2, 0.2], [0, 0, 0.16]),
        ball("#2a2023", [0.06, 0.05, 0.05], [0, 0.05, 0.27], undefined, 8),
        ...eyes(0.13, 0.12, 0.2, 0.1),
        ...both((s) => [ball("#b5673a", [0.12, 0.2, 0.07], [s * 0.15, 0.31, -0.02], [0, 0, -s * 0.2])]),
      ]),
      at: [0, 0.68, 0.26],
    },
    tail: {
      geo: bake([ball("#a3552a", [0.3, 0.6, 0.34], [0, 0.26, -0.16], [-0.3, 0, 0]), ball("#c77f4c", [0.34, 0.42, 0.4], [0, 0.6, -0.16]), ball("#c77f4c", [0.26, 0.26, 0.28], [0, 0.72, -0.32])]),
      at: [0, 0.4, -0.28],
    },
    legs: pair("#b5673a", "#8b4a26", 0.13, 0.22, 0.06, 0.18),
    hop: 0.2,
    top: 1.4,
    leap: 0.4,
  },
  duck: {
    body: bake([
      ball("#fbfaf4", [0.66, 0.54, 0.98], [0, 0.48, 0]),
      ...both((s) => [ball("#ebe8dc", [0.14, 0.34, 0.6], [s * 0.32, 0.54, -0.06], [0.15, 0, 0]), ball("#ef8f2f", [0.2, 0.07, 0.28], [s * 0.15, 0.05, 0.06], undefined, 8), rod("#ef8f2f", 0.035, 0.035, 0.24, [s * 0.15, 0.16, 0])]),
    ]),
    head: {
      geo: bake([
        rod("#fbfaf4", 0.13, 0.18, 0.4, [0, 0.02, 0]),
        ball("#fbfaf4", [0.42, 0.4, 0.42], [0, 0.32, 0.04]),
        ball("#ef8f2f", [0.24, 0.1, 0.34], [0, 0.27, 0.3], undefined, 10),
        ...eyes(0.13, 0.38, 0.18, 0.09),
      ]),
      at: [0, 0.76, 0.36],
    },
    tail: { geo: bake([spike("#fbfaf4", 0.16, 0.34, [0, 0.08, -0.1], [-1.1, 0, 0])]), at: [0, 0.56, -0.44] },
    brood: bake([
      ball("#f9d34c", [0.34, 0.3, 0.46], [0, 0.24, 0]),
      ball("#f9d34c", [0.27, 0.26, 0.27], [0, 0.48, 0.16]),
      ball("#ef8f2f", [0.12, 0.05, 0.14], [0, 0.45, 0.31], undefined, 8),
      ...eyes(0.08, 0.52, 0.25, 0.06),
      ...both((s) => [ball("#ef8f2f", [0.1, 0.04, 0.14], [s * 0.08, 0.03, 0.04], undefined, 8)]),
    ]),
    hop: 0.07,
    top: 1.5,
    leap: 0.2,
  },
  deer: {
    body: bake([
      ball("#c0824a", [0.62, 0.62, 1.3], [0, 1.12, 0]),
      ball("#f3e2c6", [0.44, 0.36, 0.9], [0, 0.98, 0.02]),
      ...both((s) => [[0.12, -0.34], [0.2, -0.06], [0.1, 0.18], [0.22, 0.3], [0.04, -0.14]].map(([h, z]) => ball("#fbeed6", [0.1, 0.1, 0.1], [s * (0.27 - h * 0.35), 1.2 + h * 0.7, z], undefined, 6))),
    ]),
    head: {
      geo: bake([
        rod("#c0824a", 0.13, 0.2, 0.72, [0, 0.26, 0.1], [0.35, 0, 0]),
        ball("#c0824a", [0.42, 0.42, 0.5], [0, 0.68, 0.28]),
        ball("#f3e2c6", [0.25, 0.22, 0.32], [0, 0.6, 0.48]),
        ball("#2a2023", [0.1, 0.08, 0.07], [0, 0.65, 0.63], undefined, 8),
        ...eyes(0.17, 0.74, 0.42, 0.1),
        ...both((s) => [
          ball("#c0824a", [0.36, 0.17, 0.08], [s * 0.32, 0.84, 0.18], [0, 0, s * 0.35]),
          rod("#8a6239", 0.025, 0.04, 0.5, [s * 0.16, 1.1, 0.16], [-0.15, 0, -s * 0.35]),
          rod("#8a6239", 0.02, 0.028, 0.26, [s * 0.3, 1.24, 0.2], [0.3, 0, -s * 0.95]),
          rod("#8a6239", 0.018, 0.025, 0.24, [s * 0.23, 1.4, 0.12], [-0.3, 0, s * 0.1]),
        ]),
      ]),
      at: [0, 1.24, 0.5],
    },
    tail: { geo: bake([ball("#fbeed6", [0.16, 0.28, 0.14], [0, 0, -0.04], [-0.4, 0, 0], 8)]), at: [0, 1.28, -0.62] },
    legs: pair("#b07340", "#5b3f28", 0.18, 0.9, 0.06, 0.42),
    hop: 0.1,
    top: 2.9,
  },
  sheep: {
    body: bake([
      ball("#fbf7ee", [0.9, 0.84, 1.16], [0, 0.88, 0]),
      ...[[0.3, 1.1, 0.3], [-0.3, 1.1, 0.3], [0.32, 1.12, -0.25], [-0.32, 1.12, -0.25], [0, 1.26, 0.05], [0.4, 0.8, 0.05], [-0.4, 0.8, 0.05], [0, 1.02, -0.5], [0.3, 0.72, 0.36], [-0.3, 0.72, 0.36], [0.3, 0.74, -0.38], [-0.3, 0.74, -0.38]].map(
        ([x, y, z]) => ball("#fffdf6", [0.46, 0.44, 0.48], [x, y, z], undefined, 10),
      ),
    ]),
    head: {
      geo: bake([
        ball("#4a4340", [0.4, 0.46, 0.44], [0, 0, 0.1]),
        ball("#fffdf6", [0.46, 0.28, 0.36], [0, 0.24, 0.02], undefined, 10),
        // light eyes, so they show on the dark face
        ...both((s) => [ball("#ffffff", [0.13, 0.14, 0.07], [s * 0.11, 0.05, 0.28], undefined, 8), ball("#1b1f27", [0.07, 0.08, 0.05], [s * 0.1, 0.05, 0.32], undefined, 8), ball("#4a4340", [0.3, 0.13, 0.1], [s * 0.29, 0.08, 0.04], [0, 0, -s * 0.4])]),
      ]),
      at: [0, 1.08, 0.64],
    },
    legs: pair("#4a4340", "#2f2a28", 0.22, 0.48, 0.08, 0.32),
    hop: 0.07,
    top: 1.7,
    leap: 2.1,
  },
  turtle: {
    body: bake([
      { geo: new SphereGeometry(0.5, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.12, 1.05, 1.3), color: "#5b8a3c", at: [0, 0.2, 0] },
      ball("#d9c98c", [1.16, 0.2, 1.34], [0, 0.2, 0]),
      ...[[0, 0.66, 0], [0.3, 0.55, 0.22], [-0.3, 0.55, 0.22], [0.3, 0.55, -0.24], [-0.3, 0.55, -0.24], [0, 0.53, 0.38], [0, 0.53, -0.4]].map(([x, y, z]) => ball("#83b257", [0.26, 0.13, 0.28], [x, y, z], [z * 0.9, 0, -x * 1.2], 6)),
    ]),
    head: { geo: bake([ball("#9cc46a", [0.34, 0.32, 0.42], [0, 0.08, 0.1]), ...eyes(0.12, 0.15, 0.22, 0.09)]), at: [0, 0.28, 0.66] },
    tail: { geo: bake([spike("#9cc46a", 0.07, 0.2, [0, 0, -0.08], [-1.5, 0, 0])]), at: [0, 0.18, -0.64] },
    legs: pair("#9cc46a", "#86ad57", 0.46, 0.2, 0.1, 0.38),
    hop: 0.01,
    top: 1,
  },
};

const acornGeo = bake([ball("#c98a45", [0.2, 0.26, 0.2], [0, 0, 0], undefined, 10), ball("#7a4e28", [0.24, 0.14, 0.24], [0, 0.09, 0], undefined, 10), rod("#7a4e28", 0.015, 0.02, 0.1, [0, 0.19, 0])]);
