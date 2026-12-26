"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { CUSTOMERS, pizzaStars, type LevelId } from "./pizzaMath";
import { trackGame, useRetention } from "./retention";
import { payoutWithDailyCap } from "./reward";
import { STORAGE_KEYS } from "./storageKeys";
import { today, useStore } from "./store";

/** The pizza shop: fractions and change, as a game. Orders and answers are in pizzaMath.ts. */
export const PIZZA_STATUS = "🍕 피자 가게 여는 중";
/** Shifts that pay coins each day. */
export const PAID_SHIFTS = 5;
export const COINS_PER_STAR = 4;
/** Once per level, for the first three-star shift. */
export const MASTER_BONUS = 20;

export const LEVELS: { id: LevelId; name: string; line: string; example: string }[] = [
  { id: "sprout", name: "새싹 사장님", line: "피자를 똑같이 나누고 천 원 단위로 거슬러 줘요.", example: "1/2 2/3 3/4" },
  { id: "chef", name: "솜씨 사장님", line: "크기가 같은 분수를 찾고, 음료 값도 더해요.", example: "1/3 5/6 7/8" },
  { id: "master", name: "달인 사장님", line: "토핑 두 가지를 나눠 올리고, 조각만큼만 값을 받아요.", example: "1/2 + 1/3" },
];

export type ShiftResult = { score: number; stars: number; coins: number; record: boolean; mastered: boolean };
type State = {
  best: Partial<Record<LevelId, number>>;
  /** Customers served, ever. */
  served: number;
  paid: { date: string; n: number };
  finish: (id: LevelId, score: number) => ShiftResult;
};

export const usePizza = create<State>()(
  persist(
    (set, get) => ({
      best: {},
      served: 0,
      paid: { date: "", n: 0 },
      finish: (id, score) => {
        const { best, served } = get();
        const before = best[id] ?? 0;
        const stars = pizzaStars(score);
        const n = shiftsToday(get());
        const day = today();
        const mastered = stars === 3 && pizzaStars(before) < 3;
        const capResult = payoutWithDailyCap({
          paid: { date: get().paid.date, count: get().paid.n },
          today: day,
          cap: PAID_SHIFTS,
          amount: stars * COINS_PER_STAR,
          reason: "",
          pay: () => {},
        });
        const coins = (capResult.rewarded ? stars * COINS_PER_STAR : 0) + (mastered ? MASTER_BONUS : 0);
        set({
          best: { ...best, [id]: Math.max(before, score) },
          served: served + CUSTOMERS,
          ...(stars > 0 ? { paid: { date: day, n: n + 1 } } : {}),
        });
        if (coins > 0) useStore.getState().addCoins(coins);
        trackGame(score);
        useRetention.getState().track("pizza");
        return { score, stars, coins, record: before > 0 && score > before, mastered };
      },
    }),
    { name: STORAGE_KEYS.pizza, partialize: (s) => ({ best: s.best, served: s.served, paid: s.paid }) },
  ),
);

export function shiftsToday(s: Pick<State, "paid">) {
  return s.paid.date === today() ? s.paid.n : 0;
}
