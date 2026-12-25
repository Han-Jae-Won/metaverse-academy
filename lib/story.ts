"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { FISHING_ENTRY } from "@/components/scene/layout";
import { isRestoring } from "./account/restoring";
import { tap } from "./ambient";
import { ANIMAL_HOMES } from "./animalNpcs";
import { launchFireworks } from "./fireworks";
import { useLeisure } from "./leisure";
import { PITCH } from "./park";
import { useRetention } from "./retention";
import { BOARD, BOTTLE_COUNT } from "./sea";
import { bottlesGotToday, useSea } from "./seaPlay";
import { SHOP_ITEMS } from "./shop";
import { useStore } from "./store";
import { CHAPTERS, CHAPTER_REWARD, LIGHT_CHAPTER, STORY_BONUS, storyNow, villagerOf, type ErrandKind, type StorySave } from "./storyChapters";

/** Progress through the village story. Chapters, words and puzzles are in storyChapters.ts. */
type State = StorySave & {
  /** Puzzle you were at in each chapter, so closing the window does not send you back. Not saved. */
  at: Record<string, number>;
  setAt: (id: string, step: number) => void;
  solve: (id: string) => void;
  /** The errand of the current chapter is done. */
  fetch: () => void;
  finish: (id: string) => void;
};

const add = (list: string[], id: string) => (list.includes(id) ? list : [...list, id]);
/** The captain's hat, or its price if you already bought one. */
const HAT = SHOP_ITEMS.find((i) => i.id === "hat-pirate")!;

export const useStory = create<State>()(
  persist(
    (set, get) => ({
      done: [],
      solved: [],
      fetched: [],
      at: {},
      setAt: (id, step) => set({ at: { ...get().at, [id]: step } }),
      solve: (id) => {
        set({ solved: add(get().solved, id) });
        // with every bottle of today already found there is none left to look for
        if (storyNow(get())?.chapter.errand?.kind === "bottle" && bottlesGotToday(useSea.getState()).length >= BOTTLE_COUNT) get().fetch();
      },
      fetch: () => {
        const now = storyNow(get());
        if (now?.phase !== "errand") return;
        set({ fetched: add(get().fetched, now.chapter.id) });
        tap(660, 0.2);
        tap(990, 0.2, 0.12);
        // after the message about coins from the game itself
        setTimeout(() => useStore.getState().showToast(`📖 ${now.chapter.errand!.found}`), 2600);
      },
      finish: (id) => {
        if (get().done.includes(id)) return;
        set({ done: add(get().done, id) });
        const s = useStore.getState();
        const last = CHAPTERS.every((c) => get().done.includes(c.id));
        if (last && !s.owned.includes(HAT.id)) useStore.setState({ owned: [...s.owned, HAT.id] });
        else if (last) s.addCoins(HAT.price);
        s.addCoins(CHAPTER_REWARD + (last ? STORY_BONUS : 0), last ? "이야기를 끝까지 마쳤어요! 📖" : "이야기 한 장 완성! 📖");
        useRetention.getState().track("story");
        if (id === LIGHT_CHAPTER) launchFireworks();
      },
    }),
    { name: "metaverse-academy-story-v1", partialize: (s) => ({ done: s.done, solved: s.solved, fetched: s.fetched }) },
  ),
);

/** Tell the story that you just did one of the things villagers ask for. */
export function storyEvent(kind: ErrandKind) {
  const now = storyNow(useStory.getState());
  if (now?.phase === "errand" && now.chapter.errand?.kind === kind) useStory.getState().fetch();
}

const COUNTED = { fish: "fish", bottle: "bottle", golf: "play" } as const;
if (typeof window !== "undefined") {
  useRetention.subscribe((s, prev) => {
    if (s.counters === prev.counters || isRestoring()) return;
    for (const [counter, kind] of Object.entries(COUNTED) as [keyof typeof COUNTED, ErrandKind][])
      if ((s.counters[counter] ?? 0) > (prev.counters[counter] ?? 0)) storyEvent(kind);
  });
  useLeisure.subscribe((s, prev) => {
    if (s.goals > prev.goals && !isRestoring()) storyEvent("play");
  });
}

const sheep = ANIMAL_HOMES.find((a) => a.kind === "sheep")!.home;
/** Where each errand is done. */
const PLACES: Record<ErrandKind, [number, number]> = {
  fish: FISHING_ENTRY,
  sheep: [sheep[0], sheep[1] + 1],
  play: [PITCH.pos[0] + PITCH.halfX + 1.5, PITCH.pos[1]],
  bottle: [BOARD[0], BOARD[1] + 1],
};

/** Where the story goes on: the villager to see, or the place of the errand. */
export function storyTarget(s: StorySave): { at: [number, number]; todo: string } | null {
  const now = storyNow(s);
  if (!now) return null;
  const { chapter, phase } = now;
  if (phase === "errand") return { at: PLACES[chapter.errand!.kind], todo: chapter.errand!.todo };
  const v = villagerOf(chapter.giver);
  return { at: v.spot, todo: phase === "return" ? `${v.name}에게 돌아가기` : `${v.name} 만나기` };
}
