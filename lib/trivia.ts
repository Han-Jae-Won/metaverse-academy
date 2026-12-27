"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { scoreOf, starsOf } from "./cookRecipes";
import { useRetention } from "./retention";
import { payoutWithDailyCap } from "./reward";
import { STORAGE_KEYS } from "./storageKeys";
import { today, useStore } from "./store";
import { CARDS, FIELDS, cardOf, cardsIn, knownIn, noteRound, type Card, type FieldId } from "./triviaCards";

/** The general knowledge hall: which cards are known, which to look at again, and best scores. Questions are in triviaCards.ts and triviaGuess.ts. */
export const TRIVIA_STATUS = "💡 상식 쌓는 중";
/** Rounds that pay coins each day. */
export const PAID_ROUNDS = 5;
export const COINS_PER_STAR = 4;
/** Once per field, when all its cards are in the notebook. */
export const FIELD_BONUS = 20;
/** Once, when every card is. */
export const ALL_BONUS = 60;

export type GameId = FieldId | "again" | "guess" | "line";
export type TriviaResult = { score: number; stars: number; coins: number; newCards: number; fields: FieldId[]; all: boolean };
type State = {
  known: string[];
  /** Cards missed last time. A card can be known and still be here. */
  again: string[];
  best: Partial<Record<GameId, number>>;
  paid: { date: string; count: number };
  /** `cards` is left out for the guessing games, which have no cards. */
  finish: (id: GameId, misses: number[], cards?: Card[]) => TriviaResult;
};

export const useTrivia = create<State>()(
  persist(
    (set, get) => ({
      known: [],
      again: [],
      best: {},
      paid: { date: "", count: 0 },
      finish: (id, misses, cards = []) => {
        const before = get();
        const score = scoreOf(misses);
        const stars = starsOf(score);
        const notes = noteRound(before, cards, misses);
        const fields = FIELDS.filter((f) => {
          const all = cardsIn(f.id).length;
          return knownIn(f.id, before.known) < all && knownIn(f.id, notes.known) === all;
        }).map((f) => f.id);
        const all = cardsKnown(before) < CARDS.length && cardsKnown(notes) === CARDS.length;
        let coins = fields.length * FIELD_BONUS + (all ? ALL_BONUS : 0);
        const { paid } = payoutWithDailyCap({ paid: before.paid, today: today(), cap: PAID_ROUNDS, amount: stars * COINS_PER_STAR, reason: "", pay: (n) => (coins += n) });
        set({ ...notes, paid, best: { ...before.best, [id]: Math.max(before.best[id] ?? 0, score) } });
        if (coins > 0) useStore.getState().addCoins(coins);
        useRetention.getState().track("trivia");
        return { score, stars, coins, newCards: cardsKnown(notes) - cardsKnown(before), fields, all };
      },
    }),
    { name: STORAGE_KEYS.trivia, partialize: (s) => ({ known: s.known, again: s.again, best: s.best, paid: s.paid }) },
  ),
);

export const cardsKnown = (s: Pick<State, "known">) => s.known.filter(cardOf).length;
export const roundsLeft = (s: Pick<State, "paid">) => (s.paid.date === today() ? Math.max(0, PAID_ROUNDS - s.paid.count) : PAID_ROUNDS);
