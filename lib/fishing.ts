"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { splash } from "./ambient";
import { FISH, RARITY, pickCatch, pickSize, startReel, type Fish, type Reel } from "./fish";
import { useRetention } from "./retention";
import { today, useStore } from "./store";
import { kstPhase, useTimeOfDay, type TimePhase } from "./timeOfDay";

/** Fishing at the pond: a quick break that fills a fish guide. */
export const NEW_FISH_BONUS = 5;
export const BOOK_BONUS = 100;
/** Catches that pay coins each day. After that the guide still fills up. */
export const PAID_CATCHES = 15;
/** Shown over your head to everyone else while you fish. */
export const FISHING_STATUS = "🎣 낚시 중";

/** ready: line is in. wait: until a bite. bite: press now. reel: the fight. */
export type FishingPhase = "ready" | "wait" | "bite" | "reel" | "caught" | "missed";
export type Miss = "early" | "late" | "fight";
export type Catch = { fish: Fish; cm: number; coins: number; isNew: boolean; record: boolean };

type State = {
  /** How many of each fish, and the biggest one in cm. */
  caught: Record<string, number>;
  best: Record<string, number>;
  bookDone: boolean;
  paid: { date: string; n: number };

  phase: FishingPhase;
  hooked: Fish | null;
  miss: Miss | null;
  last: Catch | null;

  cast: () => void;
  bite: () => void;
  hook: () => void;
  land: () => void;
  lose: (why: Miss) => void;
  /** Take the line in, for example when you walk away. */
  reset: () => void;
};

/** The fight right now. Changes every frame, so it lives outside the store. */
export const reel: { current: Reel } = { current: startReel("common") };

/** The time of day on screen, which decides what bites. */
export function waterPhase(): TimePhase {
  const mode = useTimeOfDay.getState().mode;
  return mode === "auto" ? kstPhase() : mode;
}

export const useFishing = create<State>()(
  persist(
    (set, get) => ({
      caught: {},
      best: {},
      bookDone: false,
      paid: { date: "", n: 0 },
      phase: "ready",
      hooked: null,
      miss: null,
      last: null,

      cast: () => {
        splash(0.12);
        set({ phase: "wait", hooked: null, miss: null, last: null });
      },
      bite: () => {
        splash(0.3);
        set({ phase: "bite", hooked: pickCatch(waterPhase()) });
      },
      hook: () => {
        const f = get().hooked;
        if (!f) return;
        reel.current = startReel(f.rarity);
        set({ phase: "reel" });
      },
      land: () => {
        const { hooked: fish, caught, best, phase } = get();
        if (!fish || phase !== "reel") return;
        splash(0.4);
        const cm = pickSize(fish);
        const inBook = fish.rarity !== "junk";
        const isNew = inBook && !caught[fish.id];
        const record = inBook && !isNew && cm > (best[fish.id] ?? 0);
        const n = paidToday(get());
        const coins = (n < PAID_CATCHES ? RARITY[fish.rarity].coins : 0) + (isNew ? NEW_FISH_BONUS : 0);
        set({
          phase: "caught",
          hooked: null,
          last: { fish, cm, coins, isNew, record },
          paid: { date: today(), n: n + 1 },
          ...(inBook
            ? { caught: { ...caught, [fish.id]: (caught[fish.id] ?? 0) + 1 }, best: { ...best, [fish.id]: Math.max(cm, best[fish.id] ?? 0) } }
            : {}),
        });
        if (coins > 0) useStore.getState().addCoins(coins);
        useRetention.getState().track("fish");
        if (!get().bookDone && bookCount(get().caught) === FISH.length) {
          set({ bookDone: true });
          setTimeout(() => useStore.getState().addCoins(BOOK_BONUS, "물고기 도감 완성! 🏆"), 1200);
        }
      },
      lose: (miss) => set({ phase: "missed", miss, hooked: null }),
      reset: () => set({ phase: "ready", hooked: null, miss: null, last: null }),
    }),
    {
      name: "metaverse-academy-fishing-v1",
      partialize: (s) => ({ caught: s.caught, best: s.best, bookDone: s.bookDone, paid: s.paid }),
    },
  ),
);

export function paidToday(s: Pick<State, "paid">) {
  return s.paid.date === today() ? s.paid.n : 0;
}

export function bookCount(caught: Record<string, number>) {
  return FISH.filter((f) => caught[f.id]).length;
}
