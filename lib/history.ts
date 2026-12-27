"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { starsOf } from "./cookRecipes";
import { lineStars, type LineId } from "./historyEvents";
import { RELICS, relicOf, relicStars } from "./historyRelics";
import { TRIPS, tripOf } from "./historyTrips";
import { useRetention } from "./retention";
import { payoutWithDailyCap } from "./reward";
import { STORAGE_KEYS } from "./storageKeys";
import { today, useStore } from "./store";

/** The history hall: trips to the past, relics put back together and timelines laid. */
export const HISTORY_STATUS = "🏺 시간 여행 중";
/** Trips, relics and timelines that pay star coins each day. */
export const PAID_ROUNDS = 5;
export const COINS_PER_STAR = 4;
/** Once per trip and per relic, the first time. */
export const NEW_BONUS = 10;
/** Once, when every trip and every relic is done. */
export const ALL_BONUS = 80;
export const HISTORY_TOTAL = TRIPS.length + RELICS.length;

export type HistoryResult = { stars: number; coins: number; isNew: boolean; all: boolean };
type State = {
  /** Best score (0 to 100) per trip, best stars per relic, and most cards placed right per timeline. What is here has been done. */
  trips: Record<string, number>;
  relics: Record<string, number>;
  lines: Partial<Record<LineId, number>>;
  paid: { date: string; count: number };
  finishTrip: (id: string, score: number) => HistoryResult;
  finishRelic: (id: string, slips: number) => HistoryResult;
  finishLine: (id: LineId, right: number) => HistoryResult;
};

export const useHistory = create<State>()(
  persist(
    (set, get) => {
      /** Star coins up to the daily limit, and the bonuses outside it. */
      const pay = (stars: number, isNew: boolean): HistoryResult => {
        const all = isNew && historyDone(get()) === HISTORY_TOTAL;
        let coins = (isNew ? NEW_BONUS : 0) + (all ? ALL_BONUS : 0);
        const { paid } = payoutWithDailyCap({ paid: get().paid, today: today(), cap: PAID_ROUNDS, amount: stars * COINS_PER_STAR, reason: "", pay: (n) => (coins += n) });
        set({ paid });
        if (coins > 0) useStore.getState().addCoins(coins);
        useRetention.getState().track("history");
        return { stars, coins, isNew, all };
      };
      return {
        trips: {},
        relics: {},
        lines: {},
        paid: { date: "", count: 0 },
        finishTrip: (id, score) => {
          const { trips } = get();
          set({ trips: { ...trips, [id]: Math.max(trips[id] ?? 0, score) } });
          return pay(starsOf(score), !(id in trips));
        },
        finishRelic: (id, slips) => {
          const { relics } = get();
          const stars = relicStars(slips, relicOf(id)!.n);
          set({ relics: { ...relics, [id]: Math.max(relics[id] ?? 0, stars) } });
          return pay(stars, !(id in relics));
        },
        finishLine: (id, right) => {
          const { lines } = get();
          set({ lines: { ...lines, [id]: Math.max(lines[id] ?? 0, right) } });
          return pay(lineStars(right), false);
        },
      };
    },
    { name: STORAGE_KEYS.history, partialize: (s) => ({ trips: s.trips, relics: s.relics, lines: s.lines, paid: s.paid }) },
  ),
);

/** Trips and relics done, out of HISTORY_TOTAL. */
export const historyDone = (s: Pick<State, "trips" | "relics">) => Object.keys(s.trips).filter(tripOf).length + Object.keys(s.relics).filter(relicOf).length;
export const roundsLeft = (s: Pick<State, "paid">) => (s.paid.date === today() ? Math.max(0, PAID_ROUNDS - s.paid.count) : PAID_ROUNDS);
