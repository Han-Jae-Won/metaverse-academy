"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { SHOWS, type ShowId } from "./algoShow";
import { useRetention } from "./retention";
import { useStore } from "./store";
import { TURTLE_BONUS, TURTLE_MISSIONS, TURTLE_REWARD, type Op } from "./turtle";

export const CODE_STATUS = "💻 코딩하는 중";
export const SHOW_REWARD = 10;

/** A drawing kept as its code. It is never changed afterwards, only added or thrown away. */
export type Work = { id: string; title: string; code: string };
export const MAX_WORKS = 6;
/** Keeps the account's save small (lib/account/sections.ts has the limit for everything together). */
export const MAX_WORK_CODE = 1200;

type State = {
  turtle: string[];
  shows: ShowId[];
  works: Work[];
  /** Both return the coins paid; only the first time pays. */
  finishTurtle: (id: string) => number;
  finishShow: (id: ShowId) => number;
  /** Null when it was kept, otherwise why not. */
  keep: (title: string, code: string) => string | null;
  drop: (id: string) => void;
};

export const useCodeNotes = create<State>()(
  persist(
    (set, get) => ({
      turtle: [],
      shows: [],
      works: [],
      finishTurtle: (id) => {
        useRetention.getState().track("code");
        if (get().turtle.includes(id)) return 0;
        const turtle = [...get().turtle, id];
        set({ turtle });
        const coins = TURTLE_REWARD + (TURTLE_MISSIONS.every((m) => turtle.includes(m.id)) ? TURTLE_BONUS : 0);
        useStore.getState().addCoins(coins, "거북이 그림 성공! 🐢");
        return coins;
      },
      finishShow: (id) => {
        useRetention.getState().track("code");
        if (get().shows.includes(id) || !SHOWS.some((s) => s.id === id)) return 0;
        set({ shows: [...get().shows, id] });
        useStore.getState().addCoins(SHOW_REWARD, "알고리즘 발견! 📊");
        return SHOW_REWARD;
      },
      keep: (title, code) => {
        const { works } = get();
        if (works.some((w) => w.code === code)) return "똑같은 작품이 이미 있어요.";
        if (works.length >= MAX_WORKS) return `작품은 ${MAX_WORKS}개까지 둘 수 있어요. 하나를 지우고 다시 저장해 주세요.`;
        if (code.length > MAX_WORK_CODE) return `코드가 ${MAX_WORK_CODE}자를 넘어서 저장할 수 없어요. 반복문으로 줄여 보세요.`;
        set({ works: [...works, { id: crypto.randomUUID().slice(0, 8), title: title.trim().slice(0, 16) || `작품 ${works.length + 1}`, code }] });
        return null;
      },
      drop: (id) => set({ works: get().works.filter((w) => w.id !== id) }),
    }),
    { name: "metaverse-academy-code-v1", partialize: (s) => ({ turtle: s.turtle, shows: s.shows, works: s.works }) },
  ),
);

/** The learner's own picture for the turtle in the plaza. On this device only: finished lines take more room than code. */
export const MAX_HUNG = 40_000;
type Hung = { title: string; ops: Op[] };
export const usePlazaDrawing = create<{ hung: Hung | null; hang: (h: Hung | null) => boolean }>()(
  persist(
    (set) => ({
      hung: null,
      hang: (hung) => {
        if (hung && JSON.stringify(hung.ops).length > MAX_HUNG) return false;
        set({ hung });
        return true;
      },
    }),
    { name: "metaverse-academy-plaza-drawing-v1", partialize: (s) => ({ hung: s.hung }) },
  ),
);
