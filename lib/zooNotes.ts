"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { ANIMALS, type AnimalKind } from "./animals";
import { useStore } from "./store";
import { CARDS_BONUS, CARD_REWARD } from "./zooCards";

type State = {
  /** Animals whose observation card is finished. */
  done: AnimalKind[];
  finish: (id: AnimalKind) => void;
};

export const useZooNotes = create<State>()(
  persist(
    (set, get) => ({
      done: [],
      finish: (id) => {
        if (get().done.includes(id)) return;
        const done = [...get().done, id];
        set({ done });
        const all = ANIMALS.every((a) => done.includes(a.id));
        useStore.getState().addCoins(CARD_REWARD + (all ? CARDS_BONUS : 0), all ? "관찰 카드 10장 완성! 🏆" : "관찰 카드 완성! 🔍");
      },
    }),
    { name: "metaverse-academy-zoo-notes-v1", partialize: (s) => ({ done: s.done }) },
  ),
);
