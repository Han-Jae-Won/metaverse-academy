"use client";

import { create } from "zustand";
import { audio } from "./ambient";
import { canHear } from "./bandSound";
import { bedOf, groundAt, placeOf, type Heard, type PlaceId } from "./soundPlaces";

/**
 * Plays the place you are in. One loop at a time: the old one fades out before the new one comes up.
 * Which place that is, and when it has to be quiet, is worked out in soundPlaces.ts.
 */
export type SoundLevel = "off" | "low" | "mid" | "high";
export const SOUND_LEVELS: Record<SoundLevel, { name: string; gain: number }> = {
  off: { name: "끄기", gain: 0 },
  low: { name: "작게", gain: 0.45 },
  mid: { name: "보통", gain: 1 },
  high: { name: "크게", gain: 1.7 },
};
const KEY = "metaverse-academy-sound";

function saved(): SoundLevel {
  if (typeof window === "undefined") return "mid";
  try {
    const v = window.localStorage.getItem(KEY);
    return v && v in SOUND_LEVELS ? (v as SoundLevel) : "mid";
  } catch {
    return "mid";
  }
}

export const useSound = create<{ level: SoundLevel; setLevel: (l: SoundLevel) => void }>((set) => ({
  level: saved(),
  setLevel: (level) => {
    try {
      window.localStorage.setItem(KEY, level);
    } catch {}
    set({ level });
  },
}));

/** Seconds. The new loop starts when the old one is nearly gone. */
const FADE_OUT = 0.9;
const GAP = 0.7;
const FADE_IN = 1.6;
/** You have to stay this long before a place takes over, so running past one does not start it.
 * No shorter than FADE_OUT, so never more than one place is on its way out. */
const SETTLE = 950;

// ── recordings ───────────────────────────────────────────────────────────
/** Decoded sound takes about 5 MB for half a minute, so only the last few places are kept. */
const KEPT = 8;
const clips = new Map<string, Promise<AudioBuffer | null>>();

/** A recording from public/sounds. `loop` joins its end to its beginning. */
export function loadClip(name: string, loop = false): Promise<AudioBuffer | null> {
  const old = clips.get(name);
  if (old) {
    clips.delete(name);
    clips.set(name, old);
    return old;
  }
  const clip = fetch(`/sounds/${name}.mp3`)
    .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
    .then((data) => audio().decodeAudioData(data))
    .then((b) => (loop ? seamless(b) : b))
    .catch(() => {
      // try again next time you come here
      clips.delete(name);
      return null;
    });
  clips.set(name, clip);
  if (clips.size > KEPT + 4) for (const k of [...clips.keys()].filter((k) => !k.startsWith("step-")).slice(0, clips.size - KEPT - 4)) clips.delete(k);
  return clip;
}

/** Folds the end of a recording over its beginning, so the loop has no seam. */
function seamless(b: AudioBuffer) {
  const cut = Math.round(b.sampleRate * 0.06); // silence that MP3 adds
  const d = b.getChannelData(0).subarray(cut, b.length - cut);
  const fold = Math.round(Math.min(1.2, b.duration / 5) * b.sampleRate);
  const n = d.length - fold;
  const out = audio().createBuffer(1, n, b.sampleRate);
  const o = out.getChannelData(0);
  o.set(d.subarray(0, n));
  for (let i = 0; i < fold; i++) {
    const a = ((i / fold) * Math.PI) / 2;
    o[i] = d[i] * Math.sin(a) + d[n + i] * Math.cos(a);
  }
  return out;
}

// ── playing ──────────────────────────────────────────────────────────────
/** The loop runs through `near` (how close you are) and then `fade` (coming and going); short sounds join at `fade`. */
type Deck = { bed: string; src: AudioBufferSourceNode; near: GainNode; fade: GainNode; pan: StereoPannerNode };
let master: GainNode | null = null;
let deck: Deck | null = null;
let loading: string | null = null;
/** Counts every change, so a recording that arrives late does not start over a newer one. */
let turn = 0;
let place: PlaceId | undefined;
let candidate: { id: PlaceId; since: number } | null = null;
let spotAt = 0;
let lastSpot = "";
let volume = 0;

function out() {
  const c = audio();
  if (master?.context !== c) {
    master = c.createGain();
    master.gain.value = 0;
    // evens out a gust or a passing train, so "크게" never crackles
    const limit = c.createDynamicsCompressor();
    limit.threshold.value = -12;
    limit.ratio.value = 8;
    master.connect(limit).connect(c.destination);
  }
  return master;
}

/** Turns the whole soundscape up or down. Down is quick, so the first word of a sentence is not covered. */
function setVolume(v: number) {
  if (v === volume && master) return;
  const g = out().gain;
  g.cancelScheduledValues(0);
  g.setTargetAtTime(v, audio().currentTime, v < volume ? 0.05 : 0.5);
  volume = v;
}

function release(d: Deck) {
  const t = audio().currentTime;
  const g = d.fade.gain;
  const at = g.value;
  g.cancelScheduledValues(t);
  g.setValueAtTime(at, t);
  g.linearRampToValueAtTime(0, t + FADE_OUT);
  d.src.stop(t + FADE_OUT + 0.05);
  setTimeout(() => d.pan.disconnect(), (FADE_OUT + 0.3) * 1000);
}

async function play(bed: string) {
  loading = bed;
  const mine = ++turn;
  if (deck) release(deck);
  const freeAt = audio().currentTime + (deck ? GAP : 0);
  deck = null;
  const buffer = await loadClip(bed, true);
  if (mine !== turn) return;
  loading = null;
  if (!buffer) return;
  const c = audio();
  const src = c.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const near = c.createGain();
  near.gain.value = 0.5;
  const fade = c.createGain();
  const pan = c.createStereoPanner();
  const t = Math.max(c.currentTime, freeAt);
  fade.gain.value = 0;
  fade.gain.setValueAtTime(0, t);
  fade.gain.linearRampToValueAtTime(1, t + FADE_IN);
  src.connect(near).connect(fade).connect(pan).connect(out());
  // not always from the same moment
  src.start(t, Math.random() * buffer.duration);
  deck = { bed, src, near, fade, pan };
}

/** A short sound of the place, somewhere to the left or right. It fades with the place when you leave. */
async function playSpot(clip: string, gain: number) {
  const d = deck;
  const buffer = await loadClip(clip);
  if (!buffer || !d || d !== deck) return;
  const c = audio();
  const src = c.createBufferSource();
  src.buffer = buffer;
  const g = c.createGain();
  g.gain.value = gain * (0.7 + Math.random() * 0.3);
  const pan = c.createStereoPanner();
  pan.pan.value = Math.random() * 1.2 - 0.6;
  src.connect(g).connect(pan).connect(d.fade);
  src.start();
}

const wait = ([a, b]: [number, number]) => (a + Math.random() * (b - a)) * 1000;

/** Call a few times a second with what should be heard. `room` is 0 to 1, see roomFor(). */
export function hear(heard: Heard, { night, room, loud = 0, flip = false }: { night: boolean; room: number; /** Least volume, for places you came to listen to. */ loud?: number; flip?: boolean }) {
  const level = Math.max(SOUND_LEVELS[useSound.getState().level].gain, loud);
  if (!canHear()) return;
  const now = performance.now();
  try {
    if (!level) return quiet();
    if (heard.id !== place) {
      if (candidate?.id !== heard.id) candidate = { id: heard.id, since: now };
      if (place && now - candidate.since < SETTLE) return setVolume(room * level);
      place = heard.id;
      spotAt = now + wait(placeOf(place).every ?? [9, 9]) * 0.4 + 2000;
    }
    candidate = null;
    setVolume(room * level);
    const p = placeOf(place);
    const bed = bedOf(place, night);
    // nothing to fetch while it would be silent anyway
    if (bed !== (loading ?? deck?.bed) && room > 0) void play(bed);
    if (!deck) return;
    const t = audio().currentTime;
    deck.pan.pan.setTargetAtTime(heard.side * 0.5 * (flip ? -1 : 1), t, 0.3);
    deck.near.gain.setTargetAtTime(p.gain * (0.45 + 0.55 * heard.near), t, 0.25);
    const spots = p.spots?.filter((s) => !(night && s.day));
    if (spots?.length && p.every && now > spotAt && room > 0.3) {
      const fresh = spots.length > 1 ? spots.filter((x) => x.clip !== lastSpot) : spots;
      const s = fresh[Math.floor(Math.random() * fresh.length)];
      lastSpot = s.clip;
      spotAt = now + wait(p.every) + 3000;
      void playSpot(s.clip, s.gain);
    }
  } catch {
    // no sound on this device
  }
}

/** Everything off: the setting is "끄기", or you left the campus. */
export function quiet() {
  if (master) setVolume(0);
  if (deck) release(deck);
  deck = null;
  loading = null;
  turn++;
  place = undefined;
  candidate = null;
}

/** The place that sounds now, so that its edge can reach a little farther. */
export const placeNow = () => place;

/** For automated checks (/campus?debug=1). */
export const soundState = () => ({ place, bed: deck?.bed ?? null, loading, volume, near: deck?.near.gain.value ?? 0, fade: deck?.fade.gain.value ?? 0, steps });

// ── footsteps ────────────────────────────────────────────────────────────
/** Each file holds four single steps, half a second apart. */
const STEPS = 4;
const STEP_GAIN = { grass: 0.13, stone: 0.12, sand: 0.12, wood: 0.17 };
let phase = 0;
let steps = 0;
let lastStep = -1;

/** Call every frame while walking. `speed` is the one that swings the avatar's legs, so feet and sound keep the same pace. */
export function walk(x: number, z: number, speed: number, dt: number) {
  const before = Math.floor(phase / Math.PI);
  phase += dt * (4 + speed * 8);
  // follows the same quiet moments as the place
  if (Math.floor(phase / Math.PI) === before || volume <= 0 || !place) return;
  const ground = groundAt(x, z);
  const pick = (lastStep + 1 + Math.floor(Math.random() * (STEPS - 1))) % STEPS;
  lastStep = pick;
  void loadClip(`step-${ground}`).then((buffer) => {
    if (!buffer) return;
    const c = audio();
    const src = c.createBufferSource();
    src.buffer = buffer;
    src.playbackRate.value = 0.93 + Math.random() * 0.14;
    const g = c.createGain();
    g.gain.value = STEP_GAIN[ground] * (0.8 + Math.random() * 0.4);
    src.connect(g).connect(out());
    src.start(0, pick * 0.5, 0.48);
    steps++;
  });
}
