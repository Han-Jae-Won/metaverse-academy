import { PEN_RADIUS, type AnimalKind } from "./animals";

/**
 * How a zoo animal moves inside its pen. Everything is in the pen's own frame: +z is the side where you stand.
 * No Three.js here; components/scene/Zoo.tsx turns the state into a pose.
 */
export type Act = "look" | "graze" | "nap" | "sit" | "call";
export type Mover = {
  x: number;
  z: number;
  h: number;
  tx: number;
  tz: number;
  /** Ground speed right now. */
  v: number;
  mode: "roam" | "rest" | "greet" | "eat";
  act: Act;
  /** Seconds in the current mode, and how long it lasts. */
  t: number;
  dur: number;
  /** Already said hello since you walked up. */
  greeted: boolean;
};

export type Habits = { walk: number; acts: Act[]; /** Nose to middle, scaled: how far from the fence it must stop. */ nose: number };
export const HABITS: Record<AnimalKind, { walk: number; acts: Act[] }> = {
  lion: { walk: 0.8, acts: ["nap", "look", "call"] },
  elephant: { walk: 0.6, acts: ["graze", "look", "call"] },
  giraffe: { walk: 0.7, acts: ["look", "graze", "look"] },
  panda: { walk: 0.5, acts: ["sit", "sit", "look"] },
  penguin: { walk: 0.6, acts: ["look", "call", "look"] },
  monkey: { walk: 1.3, acts: ["sit", "look", "call"] },
  zebra: { walk: 0.9, acts: ["graze", "graze", "look"] },
  rabbit: { walk: 1.1, acts: ["graze", "look", "sit"] },
  bear: { walk: 0.7, acts: ["sit", "look", "nap"] },
  flamingo: { walk: 0.5, acts: ["graze", "look", "call"] },
  tiger: { walk: 0.9, acts: ["look", "nap", "call"] },
  hippo: { walk: 0.5, acts: ["look", "call", "nap"] },
  kangaroo: { walk: 1.6, acts: ["look", "graze", "look"] },
  koala: { walk: 0.35, acts: ["nap", "nap", "look"] },
  crocodile: { walk: 0.4, acts: ["nap", "call", "look"] },
  seal: { walk: 0.6, acts: ["nap", "call", "look"] },
  cheetah: { walk: 1.1, acts: ["look", "sit", "nap"] },
  rhino: { walk: 0.55, acts: ["graze", "graze", "look"] },
  gorilla: { walk: 0.6, acts: ["sit", "sit", "look"] },
  wolf: { walk: 1, acts: ["look", "call", "nap"] },
};

/** Tall plants and rocks stand at the back, so animals keep to this box in front of them. */
export const ROAM = { x: 1.5, zMin: -1.3, zMax: 1.5 };
export const GREET_SECONDS = 3.2;
export const EAT_SECONDS = 6;

export const newMover = (rnd = Math.random): Mover => ({ x: 0, z: 0, h: rnd() * 1.5 - 0.75, tx: 0, tz: 0, v: 0, mode: "rest", act: "look", t: 0, dur: 1 + rnd() * 3, greeted: false });

/** Where it stands to greet you or eat: nose just inside the fence, or over the tray. */
export const frontZ = (nose: number) => Math.max(-0.9, PEN_RADIUS - 0.85 - nose);

const turn = (h: number, to: number, k: number) => {
  const d = Math.atan2(Math.sin(to - h), Math.cos(to - h));
  return h + d * Math.min(1, k);
};
const start = (s: Mover, mode: Mover["mode"], dur: number, act: Act = s.act) => {
  s.mode = mode;
  s.t = 0;
  s.dur = dur;
  s.act = act;
};

/** Walks toward a point. True once there. */
function walkTo(s: Mover, x: number, z: number, speed: number, dt: number): boolean {
  const [dx, dz] = [x - s.x, z - s.z];
  const d = Math.hypot(dx, dz);
  if (d < 0.08) {
    s.v = 0;
    return true;
  }
  s.h = turn(s.h, Math.atan2(dx, dz), dt * 5);
  s.v = speed;
  const step = Math.min(d, speed * dt);
  s.x += (dx / d) * step;
  s.z += (dz / d) * step;
  return false;
}

/** One step. `near`: you stand at the pen. `meal`: it has just been fed. */
export function stepMover(s: Mover, k: Habits, dt: number, near: boolean, meal: boolean, rnd = Math.random) {
  if (!near) s.greeted = false;
  if (meal) start(s, "eat", EAT_SECONDS);
  else if (near && !s.greeted && s.mode !== "eat") {
    s.greeted = true;
    start(s, "greet", GREET_SECONDS, "call");
  }

  if (s.mode === "roam") {
    if (walkTo(s, s.tx, s.tz, k.walk, dt)) start(s, "rest", 3 + rnd() * 5, k.acts[Math.floor(rnd() * k.acts.length)]);
    return;
  }
  if (s.mode === "rest") {
    s.v = 0;
    s.t += dt;
    if (s.t > s.dur) {
      s.tx = (rnd() * 2 - 1) * ROAM.x;
      s.tz = ROAM.zMin + rnd() * (ROAM.zMax - ROAM.zMin);
      start(s, "roam", 0);
    }
    return;
  }
  // comes to the front first; the clock starts once it is there
  if (walkTo(s, 0, frontZ(k.nose), k.walk * 2.2, dt)) {
    s.h = turn(s.h, 0, dt * 6);
    s.t += dt;
    if (s.t > s.dur) start(s, "rest", 2 + rnd() * 3, "look");
  }
}

/** A baby trots after its parent, beside it rather than underfoot. */
export function stepBaby(b: { x: number; z: number; h: number; v: number }, p: { x: number; z: number; h: number }, side: number, walk: number, dt: number) {
  const x = Math.max(-2.3, Math.min(2.3, p.x + Math.cos(p.h) * side - Math.sin(p.h) * 0.35));
  const z = Math.max(-1.6, Math.min(1.9, p.z - Math.sin(p.h) * side - Math.cos(p.h) * 0.35));
  const d = Math.hypot(x - b.x, z - b.z);
  if (d < (b.v ? 0.1 : 0.5)) {
    b.v = 0;
    b.h = turn(b.h, p.h, dt * 3);
    return;
  }
  b.v = walk * (d > 1.2 ? 2.4 : 1.3);
  b.h = turn(b.h, Math.atan2(x - b.x, z - b.z), dt * 6);
  const step = Math.min(d, b.v * dt);
  b.x += ((x - b.x) / d) * step;
  b.z += ((z - b.z) / d) * step;
}
