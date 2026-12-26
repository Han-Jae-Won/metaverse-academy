"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { LANDMARKS, LANDMARK_REWARD, REGIONS, viewDir, viewPoint, type Landmark, type Region } from "./landmarks";
import { PROMENADE_GAP, PROMENADE_R, clearOfTransit } from "./world/map";
import { useStore, today } from "./store";
import { FIELD_REWARD } from "./fieldMissions";
import { WALK_REWARD, walkComplete, type Walk } from "./walks";

/**
 * Exploration extras kept apart from the main store:
 * landmark quizzes, stamp dates, continent badges and the daily treasure hunt.
 */
export const QUIZ_REWARD = 10;
export const REGION_BONUS = 50;
export const TREASURE_COUNT = 12;
export const TREASURE_REWARD = 3;
export const TREASURE_ALL_BONUS = 20;

type State = {
  quizDone: string[];
  /** Landmarks whose field mission is finished. */
  fieldDone: string[];
  badges: Region[];
  /** Day (YYYY-MM-DD) each passport stamp was given. Stamps from before dates were kept have none. */
  stampDays: Record<string, string>;
  /** Landmarks with a postcard in the album at least once. */
  postcards: string[];
  /** Day each themed walk got its stamp, by walk id. */
  walkDays: Record<string, string>;
  treasure: { date: string; got: number[] };
  passQuiz: (landmarkId: string) => void;
  passField: (landmarkId: string) => void;
  /** Stamps the passport. Earned by passing the quiz of the place. */
  stampPassport: (l: Landmark) => void;
  checkRegion: (region: Region) => void;
  /** Stamps a walk whose three places all have a passport stamp. */
  stampWalk: (w: Walk) => void;
  collectTreasure: (i: number) => void;
};

export const useAdventure = create<State>()(
  persist(
    (set, get) => ({
      quizDone: [],
      fieldDone: [],
      badges: [],
      stampDays: {},
      postcards: [],
      walkDays: {},
      treasure: { date: "", got: [] },
      passQuiz: (id) => {
        if (get().quizDone.includes(id)) return;
        set({ quizDone: [...get().quizDone, id] });
        useStore.getState().addCoins(QUIZ_REWARD, "명소 퀴즈 통과! 🧠");
      },
      passField: (id) => {
        if (get().fieldDone.includes(id)) return;
        set({ fieldDone: [...get().fieldDone, id] });
        useStore.getState().addCoins(FIELD_REWARD, "현장 미션 성공! 🎒");
      },
      stampPassport: (l) => {
        if (!get().quizDone.includes(l.id) || useStore.getState().stamps.includes(l.id)) return;
        set({ stampDays: { ...get().stampDays, [l.id]: today() } });
        useStore.getState().stamp(l.id, LANDMARK_REWARD);
        get().checkRegion(l.region);
      },
      checkRegion: (region) => {
        if (get().badges.includes(region)) return;
        const stamps = useStore.getState().stamps;
        const all = LANDMARKS.filter((l) => l.region === region);
        if (!all.every((l) => stamps.includes(l.id))) return;
        set({ badges: [...get().badges, region] });
        const r = REGIONS.find((x) => x.id === region)!;
        setTimeout(() => useStore.getState().addCoins(REGION_BONUS, `${r.emoji} ${r.name} 일주 완성! 🏅`), 1300);
      },
      stampWalk: (w) => {
        if (get().walkDays[w.id] || !walkComplete(w, useStore.getState().stamps)) return;
        set({ walkDays: { ...get().walkDays, [w.id]: today() } });
        useStore.getState().addCoins(WALK_REWARD, `${w.name} 완주! ${w.emoji}`);
      },
      collectTreasure: (i) => {
        const d = today();
        const cur = get().treasure.date === d ? get().treasure.got : [];
        if (cur.includes(i)) return;
        const got = [...cur, i];
        set({ treasure: { date: d, got } });
        useStore.getState().addCoins(TREASURE_REWARD, `보물 발견! 💰 (${got.length}/${TREASURE_COUNT})`);
        if (got.length === TREASURE_COUNT) setTimeout(() => useStore.getState().addCoins(TREASURE_ALL_BONUS, "오늘의 보물 전부 찾았어요! 🏆"), 1300);
      },
    }),
    { name: "metaverse-academy-adventure-v1", partialize: (s) => ({ quizDone: s.quizDone, fieldDone: s.fieldDone, badges: s.badges, stampDays: s.stampDays, postcards: s.postcards, walkDays: s.walkDays, treasure: s.treasure }) },
  ),
);

const NONE: number[] = [];
export function treasureGotToday(s: Pick<State, "treasure">) {
  return s.treasure.date === today() ? s.treasure.got : NONE;
}

function seeded(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

const spotCache = new Map<string, [number, number][]>();

const dayRandom = (date: string) => {
  let h = 0;
  for (const ch of date) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return seeded(h);
};

/** The continent that hides half of the day's treasure. */
export const treasureRegion = (date = today()) => REGIONS[Math.floor(dayRandom(date)() * REGIONS.length)];

/**
 * Today's treasure spots: the same for everyone on the same day.
 * Half lie along the village promenade, half beside landmarks on one continent.
 */
export function treasureSpots(date = today()): [number, number][] {
  const hit = spotCache.get(date);
  if (hit) return hit;
  const region = treasureRegion(date).id;
  const rnd = dayRandom(date);
  rnd(); // spent on the region
  const out: [number, number][] = [];
  const [gapFrom, gapTo] = PROMENADE_GAP;
  for (let guard = 0; out.length < TREASURE_COUNT / 2 && guard < 500; guard++) {
    const a = ((gapTo + 6 + rnd() * (348 - gapTo + gapFrom)) * Math.PI) / 180;
    const x = Math.cos(a) * PROMENADE_R;
    const z = Math.sin(a) * PROMENADE_R;
    // apart from each other, and off the glowing circles of the station and airport
    if (out.some(([px, pz]) => Math.hypot(px - x, pz - z) < 16) || !clearOfTransit(x, z, 1)) continue;
    out.push([x, z]);
  }
  const sites = LANDMARKS.filter((l) => l.region === region);
  while (out.length < TREASURE_COUNT) {
    const l = sites.splice(Math.floor(rnd() * sites.length), 1)[0];
    const [vx, vz] = viewPoint(l);
    const [fx, fz] = viewDir(l);
    const side = rnd() < 0.5 ? -1 : 1;
    // a few steps to the side of where you stand to look at the landmark
    out.push([vx - fz * 3.2 * side - fx * 0.5, vz + fx * 3.2 * side - fz * 0.5]);
  }
  spotCache.set(date, out);
  return out;
}
