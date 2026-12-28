"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useRetention } from "../retention";
import { payoutWithDailyCap } from "../reward";
import { STORAGE_KEYS } from "../storageKeys";
import { today, useStore } from "../store";
import { extraOf, type ExtraId } from "./list";

/** The hands-on yard: stars per activity and today's paid rounds. */
export const EXTRA_STATUS = "🪁 체험 마당에서 노는 중";
/** Rounds that pay coins each day, in all halls together. */
export const PAID_ROUNDS = 5;
export const COINS_PER_STAR = 4;
/** Once for each activity. */
export const FIRST_BONUS = 10;

export type ExtraResult = { stars: number; coins: number; first: boolean };
type State = {
  /** Most stars so far. A calm activity is kept as 1 once it was done. */
  best: Partial<Record<ExtraId, number>>;
  paid: { date: string; count: number };
  finish: (id: ExtraId, stars: number) => ExtraResult;
};

export const useExtras = create<State>()(
  persist(
    (set, get) => ({
      best: {},
      paid: { date: "", count: 0 },
      finish: (id, stars) => {
        const { best, paid: before } = get();
        const calm = !!extraOf(id)?.calm;
        const first = best[id] === undefined;
        let coins = first ? FIRST_BONUS : 0;
        const { paid } = payoutWithDailyCap({ paid: before, today: today(), cap: PAID_ROUNDS, amount: calm ? 0 : stars * COINS_PER_STAR, reason: "", pay: (n) => (coins += n) });
        set({ paid, best: { ...best, [id]: Math.max(best[id] ?? 0, calm ? 1 : stars) } });
        if (coins > 0) useStore.getState().addCoins(coins);
        // resting is not studying
        if (!calm) useRetention.getState().track("extra");
        return { stars, coins, first };
      },
    }),
    { name: STORAGE_KEYS.extras, partialize: (s) => ({ best: s.best, paid: s.paid }) },
  ),
);

export const roundsLeft = (s: Pick<State, "paid">) => (s.paid.date === today() ? Math.max(0, PAID_ROUNDS - s.paid.count) : PAID_ROUNDS);
