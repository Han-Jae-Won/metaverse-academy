"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useStore } from "./store";
import { TRAIN_BONUS, TRAIN_MISSIONS, TRAIN_REWARD } from "./trainPlay";

type State = {
  /** Finished missions, by id. */
  done: string[];
  finish: (id: string) => void;
};

export const useTrainNotes = create<State>()(
  persist(
    (set, get) => ({
      done: [],
      finish: (id) => {
        if (get().done.includes(id)) return;
        const done = [...get().done, id];
        set({ done });
        const all = TRAIN_MISSIONS.every((m) => done.includes(m.id));
        useStore.getState().addCoins(TRAIN_REWARD + (all ? TRAIN_BONUS : 0), all ? "기차 명령 모두 성공! 🚂" : "기차 명령 성공! 🚂");
      },
    }),
    { name: "metaverse-academy-train-v1", partialize: (s) => ({ done: s.done }) },
  ),
);
