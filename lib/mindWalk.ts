"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { MIND_CARDS, mindToday } from "./mindCards";
import { today, useStore } from "./store";

/** For the seventh card of each round. */
export const MIND_BONUS = 30;

type State = {
  /** Days a card of this round was finished. The thankful lines themselves are only in the journal, which never leaves the device. */
  days: string[];
  rounds: number;
  finish: (line: string) => void;
  again: () => void;
};

export const useMindWalk = create<State>()(
  persist(
    (set, get) => ({
      days: [],
      rounds: 0,
      finish: (line) => {
        const { days, rounds } = get();
        const now = mindToday(days, today());
        if (now.doneToday || now.finished) return;
        useStore.getState().addJournal([line]);
        const last = days.length + 1 === MIND_CARDS.length;
        set({ days: [...days, today()], rounds: rounds + (last ? 1 : 0) });
        // after the journal's own message
        if (last) setTimeout(() => useStore.getState().addCoins(MIND_BONUS, "7일 마음 산책 완주! 🌿"), 1300);
      },
      again: () => set({ days: [] }),
    }),
    { name: "metaverse-academy-mind-v1", partialize: (s) => ({ days: s.days, rounds: s.rounds }) },
  ),
);
