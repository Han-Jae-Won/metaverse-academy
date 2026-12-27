"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { starsOf } from "./cookRecipes";
import { WORDS, wordOf } from "./econWords";
import { PLAIN_SHOP, partsBetween, type ShopSlot, type ShopStyle } from "./myShop";
import { useRetention } from "./retention";
import { payoutWithDailyCap } from "./reward";
import { STORAGE_KEYS } from "./storageKeys";
import { today, useStore } from "./store";

/** The economy hall: best scores, words collected and what the learner is saving up for in real life. */
export const ECON_STATUS = "🪙 경제 배우는 중";
/** Rounds of any of its games that pay coins each day. */
export const PAID_ROUNDS = 5;
export const COINS_PER_STAR = 4;
/** Once per game, the first time it is finished. */
export const FIRST_BONUS = 10;
/** Once, when every word has been collected. */
export const ALL_WORDS_BONUS = 60;
/** Limits of the savings goal. */
export const GOAL_NAME_MAX = 20;
export const GOAL_MAX = 100_000_000;

export type EconGame = "stall" | "decade" | "words" | "safe" | "port" | "month" | "news";
export const ECON_GAMES: EconGame[] = ["stall", "decade", "words", "safe", "port", "month", "news"];
/** `opened`: names of the parts for the learner's own cart that this round opened. */
export type EconResult = { score: number; stars: number; coins: number; first: boolean; all: boolean; opened: string[] };
/** `price` 0 means no goal. Kept as one object, so clearing it reaches other devices too. */
export type Goal = { name: string; price: number; weekly: number; saved: number };
export const NO_GOAL: Goal = { name: "", price: 0, weekly: 0, saved: 0 };

type State = {
  best: Partial<Record<EconGame, number>>;
  /** Most profit of one week at the lemonade stand, in won. */
  profit: number;
  words: string[];
  goal: Goal;
  /** How the cart in the plaza looks. */
  shop: ShopStyle;
  paid: { date: string; count: number };
  finish: (game: EconGame, score: number, more?: { profit?: number; words?: string[] }) => EconResult;
  setGoal: (goal: Goal) => void;
  dress: (slot: ShopSlot, id: string) => void;
  /** Write down money put aside. */
  put: (won: number) => void;
};

export const useEcon = create<State>()(
  persist(
    (set, get) => ({
      best: {},
      profit: 0,
      words: [],
      goal: NO_GOAL,
      shop: PLAIN_SHOP,
      paid: { date: "", count: 0 },
      finish: (game, score, more = {}) => {
        const { best, words, profit } = get();
        const first = !(game in best);
        const got = [...new Set([...words, ...(more.words ?? [])])];
        const all = got.length === WORDS.length && words.length < WORDS.length;
        const stars = starsOf(score);
        let coins = (first ? FIRST_BONUS : 0) + (all ? ALL_WORDS_BONUS : 0);
        const { paid } = payoutWithDailyCap({ paid: get().paid, today: today(), cap: PAID_ROUNDS, amount: stars * COINS_PER_STAR, reason: "", pay: (n) => (coins += n) });
        const next = { ...best, [game]: Math.max(best[game] ?? 0, score) };
        set({ best: next, words: got, profit: Math.max(profit, more.profit ?? 0), paid });
        if (coins > 0) useStore.getState().addCoins(coins);
        useRetention.getState().track("econ");
        return { score, stars, coins, first, all, opened: partsBetween(starsAll({ best }), starsAll({ best: next })).map((p) => p.name) };
      },
      setGoal: (goal) => set({ goal }),
      dress: (slot, id) => set(({ shop }) => ({ shop: { ...shop, [slot]: id } })),
      put: (won) => set(({ goal }) => ({ goal: { ...goal, saved: Math.min(goal.price, goal.saved + won) } })),
    }),
    { name: STORAGE_KEYS.econ, partialize: (s) => ({ best: s.best, profit: s.profit, words: s.words, goal: s.goal, shop: s.shop, paid: s.paid }) },
  ),
);

/** Best stars of every game added up. */
export const starsAll = (s: Pick<State, "best">) => ECON_GAMES.reduce((n, g) => n + (g in s.best ? starsOf(s.best[g]!) : 0), 0);
export const wordsGot = (s: Pick<State, "words">) => s.words.filter(wordOf).length;
export const roundsLeft = (s: Pick<State, "paid">) => (s.paid.date === today() ? Math.max(0, PAID_ROUNDS - s.paid.count) : PAID_ROUNDS);
export const won = (n: number) => `${Math.round(n).toLocaleString("ko-KR")}원`;
