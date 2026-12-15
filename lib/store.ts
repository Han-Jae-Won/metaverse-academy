"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CourseId } from "./courses";
import type { HatId } from "./shop";
import type { HallId } from "./halls";
import { useContent } from "./content-client";

const SERIAL_CODE: Partial<Record<CourseId, string>> = { english: "EN", "english-talk": "ET", python: "PY", "python-play": "PP" };

export type Certificate = { courseId: CourseId; issuedAt: string; serial: string; score: number };

export type PanelId = "course" | "daily" | "games" | "shop" | "hall" | "plaza" | "portal" | "travel" | `landmark:${string}` | null;
export type Emote = "wave" | "jump" | "spin" | "clap" | null;

type Persisted = {
  name: string;
  bodyColor: string;
  hat: HatId;
  coins: number;
  owned: string[]; // shop item ids
  completedLessons: Record<string, true>;
  finalScores: Partial<Record<CourseId, number>>; // best score (0..1)
  certificates: Partial<Record<CourseId, Certificate>>;
  bestScores: Record<string, number>;
  lastHall: HallId | null;
  stamps: string[];
};

type Ui = {
  hallId: HallId;
  panel: PanelId;
  nearby: PanelId;
  emote: Emote;
  toast: string | null;
};

type Actions = {
  setProfile: (name: string, bodyColor: string) => void;
  setHat: (hat: HatId) => void;
  setBodyColor: (c: string) => void;
  addCoins: (n: number, reason?: string) => void;
  buy: (id: string, price: number) => boolean;
  completeLesson: (lessonId: string) => void;
  recordFinal: (courseId: CourseId, ratio: number) => void;
  recordGame: (game: string, score: number) => void;
  setLastHall: (h: HallId) => void;
  stamp: (landmarkId: string, reward: number) => boolean;
  setPanel: (p: PanelId) => void;
  setNearby: (p: PanelId) => void;
  playEmote: (e: Emote) => void;
  showToast: (msg: string) => void;
  resetAll: () => void;
};

const initial: Persisted = {
  name: "",
  bodyColor: "#60a5fa",
  hat: "none",
  coins: 0,
  owned: [],
  completedLessons: {},
  finalScores: {},
  certificates: {},
  bestScores: {},
  lastHall: null,
  stamps: [],
};

let toastTimer: ReturnType<typeof setTimeout> | undefined;
let emoteTimer: ReturnType<typeof setTimeout> | undefined;

export const useStore = create<Persisted & Ui & Actions>()(
  persist(
    (set, get) => ({
      ...initial,
      hallId: "conversation",
      panel: null,
      nearby: null,
      emote: null,
      toast: null,

      setProfile: (name, bodyColor) => set({ name, bodyColor }),
      setHat: (hat) => set({ hat }),
      setBodyColor: (bodyColor) => set({ bodyColor }),
      addCoins: (n, reason) => {
        set({ coins: get().coins + n });
        if (reason) get().showToast(`🪙 +${n} ${reason}`);
      },
      buy: (id, price) => {
        const s = get();
        if (s.owned.includes(id) || s.coins < price) return false;
        set({ coins: s.coins - price, owned: [...s.owned, id] });
        return true;
      },
      completeLesson: (lessonId) => {
        if (get().completedLessons[lessonId]) return;
        set({ completedLessons: { ...get().completedLessons, [lessonId]: true } });
        get().addCoins(useContent.getState().content.settings.lessonReward, "강의 완료!");
      },
      recordFinal: (courseId, ratio) => {
        const s = get();
        const best = Math.max(ratio, s.finalScores[courseId] ?? 0);
        set({ finalScores: { ...s.finalScores, [courseId]: best } });
        const settings = useContent.getState().content.settings;
        if (ratio >= settings.finalPassRatio && !s.certificates[courseId] && progressOf(courseId, s.completedLessons) === 1) {
          const serial = `MA-${SERIAL_CODE[courseId] ?? "XX"}-${Date.now().toString(36).toUpperCase()}`;
          set({
            certificates: {
              ...get().certificates,
              [courseId]: { courseId, issuedAt: new Date().toISOString(), serial, score: Math.round(ratio * 100) },
            },
          });
          get().addCoins(settings.courseReward, "수료 축하해요! 🎓");
        }
      },
      recordGame: (game, score) => {
        const b = get().bestScores;
        if (score > (b[game] ?? 0)) set({ bestScores: { ...b, [game]: score } });
      },
      setLastHall: (lastHall) => set({ lastHall }),
      stamp: (id, reward) => {
        if (get().stamps.includes(id)) return false;
        set({ stamps: [...get().stamps, id] });
        get().addCoins(reward, "여권 도장 획득! 🛂");
        return true;
      },
      setPanel: (panel) => set({ panel }),
      setNearby: (nearby) => {
        if (get().nearby !== nearby) set({ nearby });
      },
      playEmote: (emote) => {
        clearTimeout(emoteTimer);
        set({ emote });
        emoteTimer = setTimeout(() => set({ emote: null }), 1600);
      },
      showToast: (toast) => {
        clearTimeout(toastTimer);
        set({ toast });
        toastTimer = setTimeout(() => set({ toast: null }), 2500);
      },
      resetAll: () => set({ ...initial }),
    }),
    {
      name: "metaverse-academy-v1",
      partialize: (s) => ({
        name: s.name,
        bodyColor: s.bodyColor,
        hat: s.hat,
        coins: s.coins,
        owned: s.owned,
        completedLessons: s.completedLessons,
        finalScores: s.finalScores,
        certificates: s.certificates,
        bestScores: s.bestScores,
        lastHall: s.lastHall,
        stamps: s.stamps,
      }),
    },
  ),
);

export function progressOf(courseId: CourseId, completed: Record<string, true>): number {
  const lessons = useContent.getState().content.courses[courseId].lessons;
  return lessons.filter((l) => completed[l.id]).length / lessons.length;
}
