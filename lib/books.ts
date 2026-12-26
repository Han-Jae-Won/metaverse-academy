"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { bookStars, type Book } from "./bookStories";
import { trackGame, useRetention } from "./retention";
import { payoutWithDailyCap } from "./reward";
import { STORAGE_KEYS } from "./storageKeys";
import { today, useStore } from "./store";

/** The reading tree: English picture books to listen to. Stories and questions are in bookStories.ts. */
export const BOOK_STATUS = "📖 그림책 읽는 중";
/** Books that pay coins each day. */
export const PAID_BOOKS = 5;
export const COINS_PER_STAR = 4;
/** Once per book, for the first three stars. */
export const MASTER_BONUS = 20;

export type BookResult = { right: number; stars: number; coins: number; mastered: boolean };
type State = {
  /** Most stars got from each book. */
  best: Record<string, number>;
  paid: { date: string; n: number };
  finish: (book: Book, right: number) => BookResult;
};

export const useBooks = create<State>()(
  persist(
    (set, get) => ({
      best: {},
      paid: { date: "", n: 0 },
      finish: (book, right) => {
        const { best } = get();
        const before = best[book.id] ?? 0;
        const stars = bookStars(right, book.picks.length);
        const n = booksToday(get());
        const day = today();
        const mastered = stars === 3 && before < 3;
        const capResult = payoutWithDailyCap({
          paid: { date: get().paid.date, count: get().paid.n },
          today: day,
          cap: PAID_BOOKS,
          amount: stars * COINS_PER_STAR,
          reason: "",
          pay: () => {},
        });
        const coins = (capResult.rewarded ? stars * COINS_PER_STAR : 0) + (mastered ? MASTER_BONUS : 0);
        set({ best: { ...best, [book.id]: Math.max(before, stars) }, paid: { date: day, n: n + 1 } });
        if (coins > 0) useStore.getState().addCoins(coins);
        trackGame(Math.round((right / book.picks.length) * 100));
        useRetention.getState().track("book");
        return { right, stars, coins, mastered };
      },
    }),
    { name: STORAGE_KEYS.books, partialize: (s) => ({ best: s.best, paid: s.paid }) },
  ),
);

export function booksToday(s: Pick<State, "paid">) {
  return s.paid.date === today() ? s.paid.n : 0;
}
