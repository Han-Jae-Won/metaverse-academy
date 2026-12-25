"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CourseId } from "./courses";
import type { EmoteId, HatId, Look, LookSlot } from "./shop";
import type { HallId } from "./halls";
import type { RoomLayout, RoomStyle } from "./room";
import { useContent } from "./content-client";

const SERIAL_CODE: Partial<Record<CourseId, string>> = { english: "EN", "english-talk": "ET", python: "PY", "python-play": "PP" };

export type Certificate = { courseId: CourseId; issuedAt: string; serial: string; score: number };

/**
 * Which window is open, or which spot you stand next to. Buildings use their panel name
 * ("course", "games", "breath", "feed:news-top"), plus "plaza", "travel", "station", "airport", "landmark:<id>", "animal:<id>".
 */
export type PanelId = string | null;
/** "fish", "golf", "surf" and "band" are poses held while you play, never picked from the emote bar. */
export type Emote = EmoteId | "fish" | "golf" | "surf" | "band" | null;

type Persisted = {
  name: string;
  isGuest: boolean;
  bodyColor: string;
  hat: HatId;
  /** Outfit, accessory, pet and ride paint from the shop. */
  look: Look;
  coins: number;
  owned: string[]; // shop item ids
  roomItems: string[]; // things standing in "내 방" (e.g. "plant", "lamp"); see lib/room.ts
  roomLayout: RoomLayout;
  roomStyle: RoomStyle;
  completedLessons: Record<string, true>;
  finalScores: Partial<Record<CourseId, number>>; // best score (0..1)
  certificates: Partial<Record<CourseId, Certificate>>;
  bestScores: Record<string, number>;
  lastHall: HallId | null;
  stamps: string[];
  /** Animals recorded in the zoo guide. */
  animals: string[];
  /** Days (YYYY-MM-DD) with a finished meditation, and total minutes. */
  meditation: { days: string[]; minutes: number };
  journal: JournalEntry[];
  studyMinutes: number;
  studySessions: number;
  oxWins: number;
  guestbookDay: string | null;
};

export type JournalEntry = { date: string; items: string[] };

type Ui = {
  hallId: HallId;
  panel: PanelId;
  nearby: PanelId;
  emote: Emote;
  toast: string | null;
};

type Actions = {
  setProfile: (name: string, bodyColor: string) => void;
  ensureGuestName: () => string;
  rename: (name: string) => void;
  setHat: (hat: HatId) => void;
  setLook: (slot: LookSlot, value: string) => void;
  editRoom: (change: Partial<Pick<Persisted, "roomItems" | "roomLayout" | "roomStyle">>) => void;
  setBodyColor: (c: string) => void;
  addCoins: (n: number, reason?: string) => void;
  buy: (id: string, price: number) => boolean;
  completeLesson: (lessonId: string) => void;
  recordFinal: (courseId: CourseId, ratio: number) => void;
  recordGame: (game: string, score: number) => void;
  setLastHall: (h: HallId) => void;
  stamp: (landmarkId: string, reward: number) => boolean;
  collectAnimal: (id: string, reward: number, total: number, bonus: number) => boolean;
  logMeditation: (minutes: number) => void;
  addJournal: (items: string[]) => void;
  completeStudy: (minutes: number, reward: number) => void;
  recordOxWin: (reward: number) => void;
  rewardGuestbook: () => boolean;
  setPanel: (p: PanelId) => void;
  setNearby: (p: PanelId) => void;
  playEmote: (e: Emote) => void;
  showToast: (msg: string) => void;
  resetAll: () => void;
};

const initial: Persisted = {
  name: "",
  isGuest: false,
  bodyColor: "#60a5fa",
  hat: "none",
  look: {},
  coins: 0,
  owned: [],
  roomItems: [],
  roomLayout: {},
  roomStyle: {},
  completedLessons: {},
  finalScores: {},
  certificates: {},
  bestScores: {},
  lastHall: null,
  stamps: [],
  animals: [],
  meditation: { days: [], minutes: 0 },
  journal: [],
  studyMinutes: 0,
  studySessions: 0,
  oxWins: 0,
  guestbookDay: null,
};

export function today(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Consecutive days up to today (or yesterday) found in a sorted-or-not list of YYYY-MM-DD. */
export function streak(days: string[]): number {
  const set = new Set(days);
  const d = new Date();
  if (!set.has(today())) d.setDate(d.getDate() - 1);
  let n = 0;
  for (;;) {
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    if (!set.has(key)) return n;
    n++;
    d.setDate(d.getDate() - 1);
  }
}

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

      setProfile: (name, bodyColor) => set({ name, bodyColor, isGuest: false }),
      ensureGuestName: () => {
        const cur = get().name;
        if (cur) return cur;
        const guest = `새싹_${Math.floor(100 + Math.random() * 900)}`;
        const palette = ["#60a5fa", "#f87171", "#fb923c", "#4ade80"];
        const color = palette[Math.floor(Math.random() * palette.length)];
        set({ name: guest, bodyColor: color, isGuest: true });
        return guest;
      },
      rename: (name) => {
        const clean = name.trim().slice(0, 12);
        if (!clean) return;
        set({ name: clean, isGuest: false });
        get().showToast(`닉네임을 "${clean}"(으)로 바꿨어요 ✨`);
      },
      setHat: (hat) => set({ hat }),
      setLook: (slot, value) => set({ look: { ...get().look, [slot]: value } }),
      editRoom: (change) => set(change),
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
      collectAnimal: (id, reward, total, bonus) => {
        const s = get();
        if (s.animals.includes(id)) return false;
        const animals = [...s.animals, id];
        set({ animals });
        s.addCoins(reward, "도감 등록! 📖");
        if (animals.length === total) setTimeout(() => get().addCoins(bonus, "동물 도감 완성! 🏆"), 1200);
        return true;
      },
      logMeditation: (minutes) => {
        const s = get();
        const t = today();
        const first = !s.meditation.days.includes(t);
        set({ meditation: { days: first ? [...s.meditation.days, t] : s.meditation.days, minutes: s.meditation.minutes + minutes } });
        if (first) s.addCoins(10, "오늘의 명상 완료 🧘");
        else s.showToast("🧘 잘했어요. 마음이 편안해졌나요?");
      },
      addJournal: (items) => {
        const s = get();
        const t = today();
        const first = !s.journal.some((j) => j.date === t);
        set({ journal: [{ date: t, items }, ...s.journal].slice(0, 60) });
        if (first) s.addCoins(5, "감사 일기 작성 📝");
        else s.showToast("📝 일기를 저장했어요");
      },
      completeStudy: (minutes, reward) => {
        const s = get();
        set({ studyMinutes: s.studyMinutes + minutes, studySessions: s.studySessions + 1 });
        get().addCoins(reward, `${minutes}분 뽀모도로 집중 완료! 📖`);
      },
      recordOxWin: (reward) => {
        set({ oxWins: get().oxWins + 1 });
        get().addCoins(reward, "정시 OX 퀴즈 정답! ⭕");
      },
      rewardGuestbook: () => {
        const t = today();
        if (get().guestbookDay === t) return false;
        set({ guestbookDay: t });
        get().addCoins(10, "오늘의 방명록 작성! ✍️");
        return true;
      },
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
        isGuest: s.isGuest,
        bodyColor: s.bodyColor,
        hat: s.hat,
        look: s.look,
        coins: s.coins,
        owned: s.owned,
        roomItems: s.roomItems,
        roomLayout: s.roomLayout,
        roomStyle: s.roomStyle,
        completedLessons: s.completedLessons,
        finalScores: s.finalScores,
        certificates: s.certificates,
        bestScores: s.bestScores,
        lastHall: s.lastHall,
        stamps: s.stamps,
        animals: s.animals,
        meditation: s.meditation,
        journal: s.journal,
        studyMinutes: s.studyMinutes,
        studySessions: s.studySessions,
        oxWins: s.oxWins,
        guestbookDay: s.guestbookDay,
      }),
    },
  ),
);

export function progressOf(courseId: CourseId, completed: Record<string, true>): number {
  const lessons = useContent.getState().content.courses[courseId].lessons;
  return lessons.filter((l) => completed[l.id]).length / lessons.length;
}
