"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { BAND_POS, BUNDLE_MS, INSTRUMENTS, KEY_COLORS, SONGS, canPlay, instrumentOf, isJam, itemId, keysOf, loudness, rateLimit, readNotes, toBeat, type Instrument, type InstrumentId, type NoteBundle } from "./bandNotes";
import { canHear, playNote } from "./bandSound";
import { friendNotes, myPos, peerPositions, sendNotes, usePeers } from "./multiplayer";
import { useRetention } from "./retention";
import { today, useStore } from "./store";

/** Playing together on the plaza stage. Instruments, tunes and timing are in bandNotes.ts, the sounds in bandSound.ts. */
/** Coins: the first turn each day, playing with a friend once a day, and each tune finished for the first time. */
export const DAY_COINS = 5;
export const JAM_COINS = 15;
export const SONG_COINS = 10;
/** Notes that count as having played. */
const TURN_NOTES = 16;

type Day = { date: string; played: boolean; jam: boolean };
type State = {
  inst: InstrumentId;
  /** Tunes finished at least once. */
  songs: string[];
  day: Day;
  /** Hear other people on the stage. */
  friends: boolean;
  /** Hear the backing band. */
  backing: boolean;

  /** The tune being followed, and the next key in it. */
  song: string | null;
  step: number;
  pick: (inst: Instrument) => boolean;
  follow: (song: string | null) => void;
};

export const useBand = create<State>()(
  persist(
    (set, get) => ({
      inst: "xylophone",
      songs: [],
      day: { date: "", played: false, jam: false },
      friends: true,
      backing: true,
      song: null,
      step: 0,
      /** Takes up an instrument, buying it if need be. False when there are not enough coins. */
      pick: (i) => {
        const st = useStore.getState();
        if (!canPlay(i, st.owned) && !st.buy(itemId(i.id), i.price)) return false;
        set({ inst: i.id, ...(i.id === "drum" ? { song: null, step: 0 } : {}) });
        return true;
      },
      follow: (song) => set({ song, step: 0, ...(song && get().inst === "drum" ? { inst: "xylophone" } : {}) }),
    }),
    {
      name: "metaverse-academy-band-v1",
      partialize: (s) => ({ inst: s.inst, songs: s.songs, day: s.day, friends: s.friends, backing: s.backing }),
    },
  ),
);

/** The instrument in hand; the free one if the chosen one is not (or no longer) yours. */
export function heldInstrument(s: Pick<State, "inst">, owned: string[]): InstrumentId {
  const i = instrumentOf(s.inst);
  return i && canPlay(i, owned) ? i.id : INSTRUMENTS[0].id;
}
const todays = (d: Day): Day => (d.date === today() ? d : { date: today(), played: false, jam: false });

/** Last hit per player ("me" for you): moves the arms. `n` counts up, so hands take turns. */
export const hits = new Map<string, { at: number; n: number }>();
/** Notes floating up over the stage, newest last. Read every frame by the scene. */
export const floating: { x: number; z: number; color: string; at: number }[] = [];
const recent = new Map<string, number[]>();
const flood = new Map<string, number[]>();

function show(who: string, x: number, z: number, key: number, delay = 0) {
  const at = performance.now() + delay;
  hits.set(who, { at, n: (hits.get(who)?.n ?? 0) + 1 });
  floating.push({ x, z, color: KEY_COLORS[key], at });
  if (floating.length > 48) floating.shift();
  const list = recent.get(who) ?? [];
  list.push(Date.now());
  recent.set(who, list.slice(-24));
}

/** Pose for the avatar: how hard the right (above zero) or left (below zero) hand is striking right now. */
export function strike(who: string) {
  const h = hits.get(who);
  if (!h) return 0;
  const age = performance.now() - h.at;
  return age < 0 || age > 220 ? 0 : (1 - age / 220) * (h.n % 2 ? 1 : -1);
}

// ── my notes ─────────────────────────────────────────────────────────────
let bundle: NoteBundle = [];
let bundleInst: InstrumentId = "xylophone";
let bundleAt = 0;
let sentAt = 0;
let timer: ReturnType<typeof setTimeout> | undefined;
let turn = 0;

/** Call when stepping onto the stage. */
export const newTurn = () => (turn = 0);

function flush() {
  clearTimeout(timer);
  timer = undefined;
  if (bundle.length) sendNotes(bundleInst, bundle);
  bundle = [];
  sentAt = performance.now();
}

/** I press a key. */
export function hitKey(key: number) {
  const s = useBand.getState();
  const inst = heldInstrument(s, useStore.getState().owned);
  playNote(inst, key);
  show("me", myPos.x, myPos.z, key);

  if (Object.keys(usePeers.getState().peers).length) {
    const now = performance.now();
    if (inst !== bundleInst) flush();
    if (!bundle.length) {
      bundleAt = now;
      bundleInst = inst;
    }
    if (bundle.length < 12) bundle.push([key, Math.round(now - bundleAt)]);
    // the first note goes at once; a fast run is gathered into a few messages
    if (now - sentAt > BUNDLE_MS) flush();
    else timer ??= setTimeout(flush, BUNDLE_MS);
  }

  if (++turn === TURN_NOTES) {
    useRetention.getState().track("band");
    const day = todays(s.day);
    if (!day.played) {
      useBand.setState({ day: { ...day, played: true } });
      useStore.getState().addCoins(DAY_COINS, "오늘 첫 연주!");
    }
  }
  checkJam();

  const song = SONGS.find((x) => x.id === s.song);
  if (!song) return;
  const keys = keysOf(song);
  if (s.step < keys.length && keys[s.step] === key) {
    const step = s.step + 1;
    useBand.setState({ step });
    if (step === keys.length && !s.songs.includes(song.id)) {
      useBand.setState({ songs: [...s.songs, song.id] });
      useStore.getState().addCoins(SONG_COINS, `"${song.name}" 완성!`);
    }
  }
}

// ── friends' notes ───────────────────────────────────────────────────────
friendNotes.current = (id, rawInst, rawNotes) => {
  const inst = instrumentOf(String(rawInst))?.id;
  const at = peerPositions.get(id);
  if (!inst || !at) return;
  const list = flood.get(id) ?? [];
  flood.set(id, list);
  const all = readNotes(rawNotes);
  const notes = all.slice(0, rateLimit(list, Date.now(), all.length));
  const s = useBand.getState();
  const onStage = useStore.getState().panel === "band";
  const volume = s.friends && canHear() ? 0.8 * (onStage ? 1 : loudness(Math.hypot(BAND_POS[0] - myPos.x, BAND_POS[1] - myPos.z))) : 0;
  const wait = onStage && s.backing ? toBeat(Date.now()) : 0;
  for (const [key, t] of notes) {
    playNote(inst, key, volume, (wait + t) / 1000);
    show(id, at.x, at.z, key, wait + t);
  }
  checkJam();
};

/** Once a day, coins for playing at the same time as someone else on the stage. */
function checkJam() {
  if (useStore.getState().panel !== "band") return;
  const day = todays(useBand.getState().day);
  if (day.jam) return;
  const mine = recent.get("me") ?? [];
  const friend = Object.entries(usePeers.getState().peers).find(([id]) => isJam(mine, recent.get(id) ?? [], Date.now()))?.[1];
  if (!friend) return;
  useBand.setState({ day: { ...day, jam: true } });
  useRetention.getState().track("jam");
  useStore.getState().addCoins(JAM_COINS, `${friend.name}님과 합주했어요!`);
}

usePeers.subscribe((s, prev) => {
  if (s.peers === prev.peers) return;
  for (const id of Object.keys(prev.peers)) if (!s.peers[id]) for (const m of [hits, recent, flood]) m.delete(id);
});
