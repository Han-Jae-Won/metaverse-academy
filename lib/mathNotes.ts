"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { GAMES, LEVELS, starsOf, type GameId, type LevelId } from "./mathGames";
import { useRetention } from "./retention";
import { payoutWithDailyCap } from "./reward";
import { STORAGE_KEYS } from "./storageKeys";
import { today, useStore } from "./store";

/** The math hall: best score per game and level. Questions and answers are in mathGames.ts. */
export const MATH_STATUS = "🧮 수학 놀이 중";
/** Rounds that pay coins each day. */
export const PAID_ROUNDS = 5;
export const COINS_PER_STAR = 4;
/** Once per game and level, for the first three stars. */
export const MASTER_BONUS = 10;
/** Once, when every level of every game has three stars. */
export const ALL_BONUS = 100;
export const ALL_STARS = GAMES.length * LEVELS.length * 3;

export type MathResult = { score: number; stars: number; coins: number; mastered: boolean; all: boolean };
type State = {
  best: Record<string, number>;
  paid: { date: string; count: number };
  finish: (game: GameId, level: LevelId, score: number) => MathResult;
};

export const slot = (game: GameId, level: LevelId) => `${game}-${level}`;

export const useMath = create<State>()(
  persist(
    (set, get) => ({
      best: {},
      paid: { date: "", count: 0 },
      finish: (game, level, score) => {
        const id = slot(game, level);
        const before = get().best[id] ?? 0;
        const stars = starsOf(score);
        const mastered = stars === 3 && starsOf(before) < 3;
        const best = { ...get().best, [id]: Math.max(before, score) };
        const all = mastered && mathStars({ best }) === ALL_STARS;
        let coins = (mastered ? MASTER_BONUS : 0) + (all ? ALL_BONUS : 0);
        const { paid } = payoutWithDailyCap({ paid: get().paid, today: today(), cap: PAID_ROUNDS, amount: stars * COINS_PER_STAR, reason: "", pay: (n) => (coins += n) });
        set({ best, paid });
        if (coins > 0) useStore.getState().addCoins(coins);
        useRetention.getState().track("math");
        return { score, stars, coins, mastered, all };
      },
    }),
    { name: STORAGE_KEYS.math, partialize: (s) => ({ best: s.best, paid: s.paid }) },
  ),
);

/** Stars collected in the whole hall. */
export const mathStars = (s: Pick<State, "best">) => GAMES.reduce((sum, g) => sum + LEVELS.reduce((n, l) => n + starsOf(s.best[slot(g.id, l.id)] ?? 0), 0), 0);
export const roundsLeft = (s: Pick<State, "paid">) => (s.paid.date === today() ? Math.max(0, PAID_ROUNDS - s.paid.count) : PAID_ROUNDS);
