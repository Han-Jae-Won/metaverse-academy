"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { today, useStore } from "./store";

/** The daily three questions in the information and news halls. The questions are made in lifeQuestions.ts. */
export const LIFE_COINS = 5;

type State = {
  /** The last day it was finished, and how many were right at the first try. */
  last: { date: string; right: number };
  /** Days finished in all. */
  days: number;
  /** Returns the coins paid: once a day. */
  finish: (right: number) => number;
};

export const useLifeQuiz = create<State>()(
  persist(
    (set, get) => ({
      last: { date: "", right: 0 },
      days: 0,
      finish: (right) => {
        if (get().last.date === today()) return 0;
        set({ last: { date: today(), right }, days: get().days + 1 });
        const coins = right * LIFE_COINS;
        if (coins) useStore.getState().addCoins(coins);
        return coins;
      },
    }),
    { name: "metaverse-academy-life-v1", partialize: (s) => ({ last: s.last, days: s.days }) },
  ),
);
