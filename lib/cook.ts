"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { RECIPES, recipeOf, starsOf } from "./cookRecipes";
import type { SenseId } from "./kitchenSense";
import { useRetention } from "./retention";
import { payoutWithDailyCap } from "./reward";
import { STORAGE_KEYS } from "./storageKeys";
import { today, useStore } from "./store";

/** The cooking hall: dishes made, kitchen sense, and what was cooked at home. Recipes are in cookRecipes.ts. */
export const COOK_STATUS = "🍳 요리하는 중";
/** Dishes and quiz rounds that pay coins each day. */
export const PAID_ROUNDS = 5;
export const COINS_PER_STAR = 4;
/** Once per dish, the first time it is made. */
export const NEW_DISH_BONUS = 10;
/** Once, when every dish has been made. */
export const ALL_DISHES_BONUS = 60;

export type CookResult = { score: number; stars: number; coins: number; isNew: boolean; all: boolean };
type State = {
  /** Best score per dish. A dish that is here has been made. */
  best: Record<string, number>;
  sense: Partial<Record<SenseId, number>>;
  /** Dishes the learner says they cooked in a real kitchen. */
  home: string[];
  paid: { date: string; count: number };
  finishDish: (id: string, score: number) => CookResult;
  finishSense: (id: SenseId, score: number) => CookResult;
  toggleHome: (id: string) => void;
};

export const useCook = create<State>()(
  persist(
    (set, get) => {
      /** Coins for the stars, up to the daily limit, plus a bonus outside it. */
      const pay = (score: number, bonus: number) => {
        const stars = starsOf(score);
        let coins = bonus;
        const { paid } = payoutWithDailyCap({ paid: get().paid, today: today(), cap: PAID_ROUNDS, amount: stars * COINS_PER_STAR, reason: "", pay: (n) => (coins += n) });
        set({ paid });
        if (coins > 0) useStore.getState().addCoins(coins);
        return { score, stars, coins };
      };
      return {
        best: {},
        sense: {},
        home: [],
        paid: { date: "", count: 0 },
        finishDish: (id, score) => {
          const { best } = get();
          const isNew = !(id in best);
          set({ best: { ...best, [id]: Math.max(best[id] ?? 0, score) } });
          const all = isNew && dishesMade(get()) === RECIPES.length;
          const result = pay(score, (isNew ? NEW_DISH_BONUS : 0) + (all ? ALL_DISHES_BONUS : 0));
          useRetention.getState().track("cook");
          return { ...result, isNew, all };
        },
        finishSense: (id, score) => {
          const { sense } = get();
          set({ sense: { ...sense, [id]: Math.max(sense[id] ?? 0, score) } });
          return { ...pay(score, 0), isNew: false, all: false };
        },
        toggleHome: (id) => set(({ home }) => ({ home: home.includes(id) ? home.filter((x) => x !== id) : [...home, id] })),
      };
    },
    { name: STORAGE_KEYS.cook, partialize: (s) => ({ best: s.best, sense: s.sense, home: s.home, paid: s.paid }) },
  ),
);

export const dishesMade = (s: Pick<State, "best">) => Object.keys(s.best).filter(recipeOf).length;
export const roundsLeft = (s: Pick<State, "paid">) => (s.paid.date === today() ? Math.max(0, PAID_ROUNDS - s.paid.count) : PAID_ROUNDS);
