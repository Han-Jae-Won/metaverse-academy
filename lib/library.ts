"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { guideOf } from "./bookGuide";
import { BOOKS } from "./bookStories";
import { useBooks } from "./books";
import { starsOf } from "./cookRecipes";
import type { DeskId } from "./librarian";
import { STORIES, storyOf } from "./libraryStories";
import { useRetention } from "./retention";
import { payoutWithDailyCap } from "./reward";
import { STORAGE_KEYS } from "./storageKeys";
import { today, useStore } from "./store";

/** The librarian's games, and guessing books from their introductions. */
export type LibraryGame = DeskId | "guess";

/** The library: stories read, lines underlined, the librarian's games and a diary of real books. */
export const LIBRARY_STATUS = "📚 도서관에서 책 보는 중";
/** Stories and librarian rounds that pay coins each day. */
export const PAID_ROUNDS = 5;
export const COINS_PER_STAR = 4;
/** Once per story, the first time it is read. */
export const NEW_STORY_BONUS = 10;
/** Once, when every story has been read. */
export const ALL_STORIES_BONUS = 60;
/** For the first book written in the diary each day. */
export const DIARY_COINS = 5;
/** Limits of the diary, so it always fits in the account's save (MAX_SAVE_BYTES). */
export const DIARY_MAX = 40;
export const TITLE_MAX = 40;
export const NOTE_MAX = 60;

export type DiaryEntry = { id: string; day: string; title: string; note: string; stars: number };
export type LibraryResult = { score: number; stars: number; coins: number; isNew: boolean; all: boolean };
type State = {
  /** Best score per story. A story that is here has been read. */
  best: Record<string, number>;
  desk: Partial<Record<LibraryGame, number>>;
  /** The underlined sentence of a story, as "page.sentence". */
  lines: Record<string, string>;
  /** Books of the guide to read some day. */
  wish: string[];
  diary: DiaryEntry[];
  /** Last day the diary paid coins. */
  diaryDay: string;
  paid: { date: string; count: number };
  finishStory: (id: string, score: number) => LibraryResult;
  finishDesk: (id: LibraryGame, score: number) => LibraryResult;
  underline: (id: string, at: string) => void;
  toggleWish: (id: string) => void;
  /** Returns the coins it paid, or null when nothing was written down. */
  write: (entry: Pick<DiaryEntry, "title" | "note" | "stars">) => number | null;
  erase: (id: string) => void;
};

export const useLibrary = create<State>()(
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
        desk: {},
        lines: {},
        wish: [],
        diary: [],
        diaryDay: "",
        paid: { date: "", count: 0 },
        finishStory: (id, score) => {
          const { best } = get();
          const isNew = !(id in best);
          set({ best: { ...best, [id]: Math.max(best[id] ?? 0, score) } });
          const all = isNew && storiesRead(get()) === STORIES.length;
          const result = pay(score, (isNew ? NEW_STORY_BONUS : 0) + (all ? ALL_STORIES_BONUS : 0));
          useRetention.getState().track("library");
          return { ...result, isNew, all };
        },
        finishDesk: (id, score) => {
          const { desk } = get();
          set({ desk: { ...desk, [id]: Math.max(desk[id] ?? 0, score) } });
          return { ...pay(score, 0), isNew: false, all: false };
        },
        // the same sentence again takes the line away; "" rather than a missing key, so other devices learn of it
        underline: (id, at) => set(({ lines }) => ({ lines: { ...lines, [id]: lines[id] === at ? "" : at } })),
        toggleWish: (id) => set(({ wish }) => ({ wish: wish.includes(id) ? wish.filter((x) => x !== id) : [...wish, id] })),
        write: ({ title, note, stars }) => {
          const { diary, diaryDay, wish } = get();
          const name = title.trim().slice(0, TITLE_MAX);
          if (!name || diary.length >= DIARY_MAX) return null;
          const day = today();
          const entry = { id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`, day, title: name, note: note.trim().slice(0, NOTE_MAX), stars };
          const coins = diaryDay === day ? 0 : DIARY_COINS;
          // a book that has been read is no longer one to read some day
          set({ diary: [entry, ...diary], diaryDay: day, wish: wish.filter((id) => guideOf(id)?.title !== name) });
          if (coins) useStore.getState().addCoins(coins);
          return coins;
        },
        erase: (id) => set(({ diary }) => ({ diary: diary.filter((e) => e.id !== id) })),
      };
    },
    { name: STORAGE_KEYS.library, partialize: (s) => ({ best: s.best, desk: s.desk, lines: s.lines, wish: s.wish, diary: s.diary, diaryDay: s.diaryDay, paid: s.paid }) },
  ),
);

export const storiesRead = (s: Pick<State, "best">) => Object.keys(s.best).filter(storyOf).length;
export const roundsLeft = (s: Pick<State, "paid">) => (s.paid.date === today() ? Math.max(0, PAID_ROUNDS - s.paid.count) : PAID_ROUNDS);

/** Everything there is to read on the site: the stories here and the picture books of the reading tree. */
export const READS = STORIES.length + BOOKS.length;
export function useReads() {
  const stories = useLibrary(storiesRead);
  const picture = useBooks((s) => BOOKS.filter((b) => b.id in s.best).length);
  return stories + picture;
}
