"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { LANDMARKS, REGIONS, viewDir, viewPoint, type Region } from "./landmarks";
import { useStore, today } from "./store";
import { FIELD_REWARD } from "./fieldMissions";

/**
 * Exploration extras kept apart from the main store:
 * landmark quizzes, continent badges and the daily treasure hunt.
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
  treasure: { date: string; got: number[] };
  passQuiz: (landmarkId: string) => void;
  passField: (landmarkId: string) => void;
  checkRegion: (region: Region) => void;
  collectTreasure: (i: number) => void;
};

export const useAdventure = create<State>()(
  persist(
    (set, get) => ({
      quizDone: [],
      fieldDone: [],
      badges: [],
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
      checkRegion: (region) => {
        if (get().badges.includes(region)) return;
        const stamps = useStore.getState().stamps;
        const all = LANDMARKS.filter((l) => l.region === region);
        if (!all.every((l) => stamps.includes(l.id))) return;
        set({ badges: [...get().badges, region] });
        const r = REGIONS.find((x) => x.id === region)!;
        setTimeout(() => useStore.getState().addCoins(REGION_BONUS, `${r.emoji} ${r.name} 일주 완성! 🏅`), 1300);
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
    { name: "metaverse-academy-adventure-v1", partialize: (s) => ({ quizDone: s.quizDone, fieldDone: s.fieldDone, badges: s.badges, treasure: s.treasure }) },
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

/** Today's treasure spots: the same for everyone on the same day. Half on the ring roads, half beside landmarks. */
export function treasureSpots(date = today()): [number, number][] {
  const hit = spotCache.get(date);
  if (hit) return hit;
  let h = 0;
  for (const ch of date) h = (h * 31 + ch.charCodeAt(0)) | 0;
  const rnd = seeded(h);
  const out: [number, number][] = [];
  const roads = [58, 80, 100, 120];
  let guard = 0;
  while (out.length < TREASURE_COUNT / 2 && guard++ < 500) {
    const r = roads[Math.floor(rnd() * roads.length)];
    const a = rnd() * Math.PI * 2;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    // keep clear of monuments standing on the road
    if (LANDMARKS.some((l) => Math.hypot(l.pos[0] - x, l.pos[1] - z) < 10)) continue;
    out.push([x, z]);
  }
  const picks = new Set<number>();
  while (picks.size < TREASURE_COUNT / 2) picks.add(Math.floor(rnd() * LANDMARKS.length));
  for (const i of picks) {
    const l = LANDMARKS[i];
    const [vx, vz] = viewPoint(l);
    const [fx, fz] = viewDir(l);
    const side = rnd() < 0.5 ? -1 : 1;
    // a few steps to the side of where you stand to look at the landmark
    out.push([vx - fz * 3.2 * side + fx * 1.5, vz + fx * 3.2 * side + fz * 1.5]);
  }
  spotCache.set(date, out);
  return out;
}
