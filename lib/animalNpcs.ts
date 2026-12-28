import type { EmoteId } from "./shop";

/**
 * Animals that roam freely and react when you meet them. Models and movements are in components/scene/AnimalNpcs.tsx.
 * Nothing here depends on three.js.
 */
export type NpcAnimalKind = "dog" | "cat" | "rabbit" | "duck" | "squirrel" | "deer" | "sheep" | "turtle";

/** Where the animals live. To move one, change `home`; it strolls within `roam` of that point. */
export type AnimalHome = { id: string; zone: string; kind: NpcAnimalKind; home: [number, number]; roam: number };
export const ANIMAL_HOMES: AnimalHome[] = [
  { id: "dog", zone: "village", kind: "dog", home: [0, 6], roam: 8 }, // plaza
  { id: "cat", zone: "village", kind: "cat", home: [7, 20], roam: 3 }, // campfire
  { id: "rabbit", zone: "village", kind: "rabbit", home: [-11, 7.5], roam: 3 }, // start of the west lane, south of the hands-on yard
  { id: "squirrel", zone: "village", kind: "squirrel", home: [-4, -14], roam: 2.5 }, // lawn behind the plaza
  { id: "duck", zone: "village", kind: "duck", home: [26.5, 14], roam: 3.5 }, // on the way to the fishing pond
  { id: "deer", zone: "village", kind: "deer", home: [-13, -34], roam: 6 }, // north lane
  { id: "sheep-1", zone: "village", kind: "sheep", home: [-29, 12], roam: 5 }, // west lane
  { id: "sheep-2", zone: "village", kind: "sheep", home: [-36, 11], roam: 4 },
  { id: "turtle", zone: "village", kind: "turtle", home: [3, -64], roam: 4 }, // north beach
];

export type AnimalTraits = {
  name: string;
  en: string;
  /** What it says, in Korean and in English: animals sound different in each language. */
  says: [ko: string, en: string];
  emoji: string;
  /** Symbols that float up during the meeting. */
  pops: string[];
  walk: number;
  run: number;
  /** How close you must be before it comes over, and how close it comes. */
  notice: number;
  gap: number;
  /** Seconds the meeting lasts, and seconds it then tags along. */
  meet: number;
  follow: number;
  /** Runs rings around you instead of standing in front. */
  circles?: boolean;
  /** What your own character does. */
  emote: EmoteId;
};
export const ANIMAL_TRAITS: Record<NpcAnimalKind, AnimalTraits> = {
  dog: { name: "강아지", en: "puppy", says: ["멍멍!", "Woof!"], emoji: "🐶", pops: ["❤️", "🐾", "❤️"], walk: 1.8, run: 8, notice: 6, gap: 1.7, meet: 3.4, follow: 12, circles: true, emote: "cheer" },
  cat: { name: "고양이", en: "cat", says: ["야옹~", "Meow!"], emoji: "🐱", pops: ["💕", "🎵", "💕"], walk: 1.3, run: 4, notice: 5, gap: 1.6, meet: 3.8, follow: 0, emote: "heart" },
  rabbit: { name: "토끼", en: "rabbit", says: ["깡충깡충!", "Hop, hop!"], emoji: "🐰", pops: ["✨", "🥕", "✨"], walk: 2, run: 5, notice: 5, gap: 1.9, meet: 3.3, follow: 0, emote: "jump" },
  squirrel: { name: "다람쥐", en: "squirrel", says: ["도토리 받아!", "Squeak!"], emoji: "🐿️", pops: ["🌰", "✨", "🌰"], walk: 2.4, run: 6, notice: 5, gap: 2.3, meet: 3.2, follow: 0, emote: "clap" },
  duck: { name: "오리 가족", en: "ducks", says: ["꽥꽥!", "Quack!"], emoji: "🦆", pops: ["🎵", "💧", "🎵"], walk: 1.2, run: 3.5, notice: 5.5, gap: 1.8, meet: 2.8, follow: 14, emote: "wave" },
  deer: { name: "사슴", en: "deer", says: ["꾸벅", "Hello!"], emoji: "🦌", pops: ["🌿", "✨", "🌸"], walk: 1.4, run: 4, notice: 6, gap: 3.4, meet: 3.4, follow: 0, emote: "bow" },
  sheep: { name: "양", en: "sheep", says: ["메에~", "Baa!"], emoji: "🐑", pops: ["☁️", "💤", "☁️"], walk: 1, run: 3, notice: 5, gap: 2.2, meet: 3.8, follow: 0, emote: "dance" },
  turtle: { name: "거북이", en: "turtle", says: ["쏙!", "Peekaboo!"], emoji: "🐢", pops: ["💫", "🐚", "💫"], walk: 0.5, run: 1, notice: 3.6, gap: 2, meet: 4, follow: 0, emote: "spin" },
};

/** Before the same animal reacts again: seconds of rest, and how far you must have walked away. */
export const REST = 15;
export const AWAY = 7;

export type AnimalState = {
  x: number;
  z: number;
  h: number;
  tx: number;
  tz: number;
  wait: number;
  mode: "roam" | "come" | "meet" | "follow";
  /** Seconds in the current mode. */
  t: number;
  rest: number;
  /** Where you stood when the last meeting ended, until you have walked away from there. */
  metAt: [number, number] | null;
  /** Ground speed right now. */
  v: number;
};
export const newAnimal = ({ home }: AnimalHome, rnd = Math.random): AnimalState => ({
  x: home[0], z: home[1], h: rnd() * Math.PI * 2, tx: home[0], tz: home[1], wait: rnd() * 2, mode: "roam", t: 0, rest: 0, metAt: null, v: 0,
});

type World = {
  /** Where you are. */
  me: { x: number; z: number };
  /** You are free to be greeted: no window open, not travelling, no other animal at it. */
  free: boolean;
  /** Keeps a step out of walls, ponds and the sea. */
  block: (x: number, z: number) => [number, number];
  rnd?: () => number;
};

/** Advance one animal. Returns true on the frame a meeting starts. */
export function stepAnimal(s: AnimalState, spec: AnimalHome, dt: number, { me, free, block, rnd = Math.random }: World): boolean {
  const k = ANIMAL_TRAITS[spec.kind];
  const dist = Math.hypot(me.x - s.x, me.z - s.z);
  s.t += dt;
  s.rest = Math.max(0, s.rest - dt);
  if (s.metAt && Math.hypot(me.x - s.metAt[0], me.z - s.metAt[1]) > AWAY) s.metAt = null;
  s.v = 0;

  const enter = (mode: AnimalState["mode"]) => {
    s.mode = mode;
    s.t = 0;
  };
  const turn = (x: number, z: number, rate: number) => {
    const d = Math.atan2(x - s.x, z - s.z) - s.h;
    s.h += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * rate);
  };
  /** Walk toward a point; false when something is in the way. */
  const go = (x: number, z: number, speed: number) => {
    const d = Math.hypot(x - s.x, z - s.z);
    if (d < 0.02) return true;
    const step = Math.min(d, speed * dt);
    const [nx, nz] = block(s.x + ((x - s.x) / d) * step, s.z + ((z - s.z) / d) * step);
    turn(x, z, 9);
    const moved = Math.hypot(nx - s.x, nz - s.z);
    s.x = nx;
    s.z = nz;
    s.v = dt > 0 ? moved / dt : 0;
    return moved > step * 0.35;
  };
  const goHome = () => {
    enter("roam");
    s.rest = REST;
    s.metAt = [me.x, me.z];
    [s.tx, s.tz] = spec.home;
    s.wait = 1;
  };

  switch (s.mode) {
    case "roam": {
      if (free && !s.metAt && s.rest === 0 && dist < k.notice) {
        enter("come");
        break;
      }
      if (s.wait > 0) {
        s.wait -= dt;
        if (dist < k.notice + 2) turn(me.x, me.z, 3); // watches you go by
        break;
      }
      const far = Math.hypot(s.x - spec.home[0], s.z - spec.home[1]) > spec.roam + 1;
      const clear = go(s.tx, s.tz, far ? k.run * 0.6 : k.walk);
      if (!clear || Math.hypot(s.tx - s.x, s.tz - s.z) < 0.15) {
        const a = rnd() * Math.PI * 2;
        const r = Math.sqrt(rnd()) * spec.roam;
        s.tx = spec.home[0] + Math.cos(a) * r;
        s.tz = spec.home[1] + Math.sin(a) * r;
        s.wait = far ? 0 : 1 + rnd() * 3.5;
      }
      break;
    }
    case "come": {
      if (!free || dist > k.notice + 4 || s.t > 4) {
        // you walked on, or it could not get through: try again later
        enter("roam");
        s.rest = 3;
        break;
      }
      // beside you and a little to the north: the camera looks north, so straight ahead it would be hidden behind you
      const x = me.x + (s.x < me.x ? -1 : 1) * k.gap * 0.94;
      const z = me.z - k.gap * 0.34;
      go(x, z, k.run);
      if (Math.hypot(x - s.x, z - s.z) < 0.3 || (s.t > 1.6 && dist < k.gap + 0.5)) {
        enter("meet");
        return true;
      }
      break;
    }
    case "meet": {
      if (k.circles) {
        const a = Math.atan2(s.z - me.z, s.x - me.x) + 0.7;
        go(me.x + Math.cos(a) * k.gap, me.z + Math.sin(a) * k.gap, k.run);
      } else {
        turn(me.x, me.z, 8);
        // step back when you walk into it
        if (dist < k.gap * 0.6 && dist > 0.01) [s.x, s.z] = block(s.x + ((s.x - me.x) / dist) * dt * 3, s.z + ((s.z - me.z) / dist) * dt * 3);
      }
      if (s.t >= k.meet) {
        if (k.follow) enter("follow");
        else goHome();
      }
      break;
    }
    case "follow": {
      if (s.t > k.follow || dist > 16) goHome();
      else if (dist > k.gap + 0.3) go(me.x, me.z, Math.min(9.5, 1.5 + (dist - k.gap) * 3));
      else turn(me.x, me.z, 4);
      break;
    }
  }
  return false;
}

/** Little ones walk in a line: each keeps `gap` behind the one before it. */
export function stepLine(line: { x: number; z: number; h: number }[], head: { x: number; z: number }, gap: number) {
  let lead = head;
  for (const c of line) {
    const dx = lead.x - c.x;
    const dz = lead.z - c.z;
    const d = Math.hypot(dx, dz);
    if (d > gap) {
      c.x += (dx / d) * (d - gap);
      c.z += (dz / d) * (d - gap);
      c.h = Math.atan2(dx, dz);
    }
    lead = c;
  }
}
