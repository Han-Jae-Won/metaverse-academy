"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { HallId } from "./halls";
import type { EmoteId } from "./shop";
import { learningActions, type LearningActions } from "./store-parts/learning";
import { NEW_SAVE, savedPart, type Saved } from "./store-parts/saved";
import { styleActions, type StyleActions } from "./store-parts/style";
import { walletActions, type WalletActions } from "./store-parts/wallet";

export { streak, today } from "./store-parts/days";
export { progressOf } from "./store-parts/learning";
export type { Certificate, JournalEntry } from "./store-parts/saved";

/**
 * Which window is open, or which spot you stand next to. Buildings use their panel name
 * ("course", "games", "breath", "feed:news-top"), plus "plaza", "travel", "station", "airport", "landmark:<id>", "animal:<id>".
 */
export type PanelId = string | null;
/** "fish", "golf", "surf", "band" and "swim" are poses held while you play, never picked from the emote bar. */
export type Emote = EmoteId | "fish" | "golf" | "surf" | "band" | "swim" | null;

type Ui = {
  hallId: HallId;
  panel: PanelId;
  nearby: PanelId;
  emote: Emote;
  toast: string | null;
};

type UiActions = {
  setPanel: (p: PanelId) => void;
  setNearby: (p: PanelId) => void;
  playEmote: (e: Emote) => void;
  showToast: (msg: string) => void;
  resetAll: () => void;
};

let toastTimer: ReturnType<typeof setTimeout> | undefined;
let emoteTimer: ReturnType<typeof setTimeout> | undefined;

/**
 * The learner's progress on this device. Its three groups live in lib/store-parts/: learning, wallet (coins and
 * belongings) and style (looks and room). Each can only write its own fields; all are saved together under one key.
 */
export const useStore = create<Saved & Ui & LearningActions & WalletActions & StyleActions & UiActions>()(
  persist(
    (set, get) => ({
      ...NEW_SAVE,
      hallId: "conversation",
      panel: null,
      nearby: null,
      emote: null,
      toast: null,

      ...styleActions(set, get),
      ...walletActions(set, get),
      ...learningActions(set, get),

      setPanel: (panel) => set({ panel }),
      setNearby: (nearby) => {
        if (get().nearby !== nearby) set({ nearby });
      },
      playEmote: (emote) => {
        clearTimeout(emoteTimer);
        set({ emote });
        emoteTimer = setTimeout(() => set({ emote: null }), 1600);
      },
      showToast: (toast) => {
        clearTimeout(toastTimer);
        set({ toast });
        toastTimer = setTimeout(() => set({ toast: null }), 2500);
      },
      resetAll: () => set({ ...NEW_SAVE }),
    }),
    { name: "metaverse-academy-v1", partialize: (s) => savedPart(s) },
  ),
);
