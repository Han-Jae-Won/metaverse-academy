"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  DINOSAURS,
  DINO_COMPLETE_REWARD,
  DINO_REWARD,
  FOSSILS,
  FOSSIL_COMPLETE_REWARD,
  FOSSIL_FIRST_BONUS,
  FOSSIL_REWARD,
  PAID_FOSSIL_DIGS,
  type DinoId,
  type FossilId,
} from "./dinosaurs";
import { useRetention } from "./retention";
import { STORAGE_KEYS } from "./storageKeys";
import { today, useStore } from "./store";

export const DINO_STATUS = "🦖 공룡 관찰 중";
export const FOSSIL_STATUS = "🦴 화석 발굴 중";

type DinoState = {
  /** Dinosaur species recorded in the field guide. */
  met: DinoId[];
  /** Species whose paleontology quiz was answered right. */
  quizzed: DinoId[];
  /** Fossil specimens excavated at least once. */
  fossils: FossilId[];
  /** Daily paid fossil dig counter. */
  digDay: { date: string; count: number };
  meetDino: (id: DinoId) => void;
  passDinoQuiz: (id: DinoId) => void;
  recordFossil: (id: FossilId) => { coins: number; first: boolean; allDone: boolean };
};

export const paidDigsToday = (s: Pick<DinoState, "digDay">, d = today()) => (s.digDay.date === d ? s.digDay.count : 0);

export const useDino = create<DinoState>()(
  persist(
    (set, get) => ({
      met: [],
      quizzed: [],
      fossils: [],
      digDay: { date: "", count: 0 },
      meetDino: (id) => {
        const s = get();
        if (s.met.includes(id)) return;
        const met = [...s.met, id];
        const allDone = met.length === DINOSAURS.length;
        const coins = DINO_REWARD + (allDone ? DINO_COMPLETE_REWARD : 0);
        set({ met });
        useStore.getState().addCoins(coins);
        useRetention.getState().learn();
        const d = DINOSAURS.find((x) => x.id === id);
        useStore
          .getState()
          .showToast(
            allDone
              ? `🦕 공룡 도감 8종 완성! +${coins} 코인`
              : `${d?.emoji ?? "🦖"} ${d?.name ?? "공룡"} 도감 등록! +${DINO_REWARD} 코인`,
          );
      },
      passDinoQuiz: (id) => {
        const s = get();
        if (s.quizzed.includes(id)) return;
        set({ quizzed: [...s.quizzed, id] });
        useRetention.getState().learn();
      },
      recordFossil: (id) => {
        const s = get();
        const d = today();
        const used = paidDigsToday(s, d);
        const first = !s.fossils.includes(id);
        const fossils = first ? [...s.fossils, id] : s.fossils;
        const allDone = first && fossils.length === FOSSILS.length;
        let coins = used < PAID_FOSSIL_DIGS ? FOSSIL_REWARD : 0;
        if (first) coins += FOSSIL_FIRST_BONUS;
        if (allDone) coins += FOSSIL_COMPLETE_REWARD;
        set({ fossils, digDay: { date: d, count: used + 1 } });
        if (coins > 0) useStore.getState().addCoins(coins);
        const spec = FOSSILS.find((f) => f.id === id);
        if (allDone) useStore.getState().showToast(`🏛️ 화석 전시관 6종 완성! +${coins} 코인`);
        else if (coins > 0) useStore.getState().showToast(`🦴 ${spec?.name ?? "화석"} 발굴 성공! +${coins} 코인`);
        return { coins, first, allDone };
      },
    }),
    {
      name: STORAGE_KEYS.dino,
      partialize: (s) => ({ met: s.met, quizzed: s.quizzed, fossils: s.fossils, digDay: s.digDay }),
    },
  ),
);
