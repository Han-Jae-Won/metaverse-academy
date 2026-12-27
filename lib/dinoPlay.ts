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
import {
  BABIES,
  HATCH_COMPLETE_REWARD,
  HATCH_FIRST_BONUS,
  HATCH_REWARD,
  TRACKS_A_DAY,
  TRACK_COMPLETE_REWARD,
  TRACK_REWARD,
} from "./dinoNest";
import { useRetention } from "./retention";
import { STORAGE_KEYS } from "./storageKeys";
import { today, useStore } from "./store";

export const DINO_STATUS = "🦖 공룡 관찰 중";
export const FOSSIL_STATUS = "🦴 화석 발굴 중";
export const NEST_STATUS = "🥚 공룡 알 돌보는 중";
export const TRACK_STATUS = "🐾 공룡 발자국 추적 중";

type DinoState = {
  /** Dinosaur species recorded in the field guide. */
  met: DinoId[];
  /** Species whose paleontology quiz was answered right. */
  quizzed: DinoId[];
  /** Fossil specimens excavated at least once. */
  fossils: FossilId[];
  /** Daily paid fossil dig counter. */
  digDay: { date: string; count: number };
  /** Baby dinosaurs hatched, by species. */
  babies: DinoId[];
  /** Day the last egg hatched: one egg a day. */
  hatchDay: string;
  /** Footprints solved today, by their place in the day's list. */
  tracks: { date: string; got: number[] };
  meetDino: (id: DinoId) => void;
  passDinoQuiz: (id: DinoId) => void;
  recordFossil: (id: FossilId) => { coins: number; first: boolean; allDone: boolean };
  hatch: (id: DinoId) => { coins: number; first: boolean; allDone: boolean } | null;
  solveTrack: (i: number) => number;
};

const NO_TRACKS: number[] = [];
export const tracksToday = (s: Pick<DinoState, "tracks">, d = today()) => (s.tracks.date === d ? s.tracks.got : NO_TRACKS);

export const paidDigsToday = (s: Pick<DinoState, "digDay">, d = today()) => (s.digDay.date === d ? s.digDay.count : 0);

export const useDino = create<DinoState>()(
  persist(
    (set, get) => ({
      met: [],
      quizzed: [],
      fossils: [],
      digDay: { date: "", count: 0 },
      babies: [],
      hatchDay: "",
      tracks: { date: "", got: [] },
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
              ? `🦕 공룡 도감 ${DINOSAURS.length}종 완성! +${coins} 코인`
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
      hatch: (id) => {
        const s = get();
        const d = today();
        if (s.hatchDay === d) return null;
        const first = !s.babies.includes(id);
        const babies = first ? [...s.babies, id] : s.babies;
        const allDone = first && babies.length === BABIES.length;
        const coins = HATCH_REWARD + (first ? HATCH_FIRST_BONUS : 0) + (allDone ? HATCH_COMPLETE_REWARD : 0);
        set({ babies, hatchDay: d });
        useStore.getState().addCoins(coins);
        useRetention.getState().learn();
        return { coins, first, allDone };
      },
      solveTrack: (i) => {
        const d = today();
        const got = tracksToday(get(), d);
        if (got.includes(i)) return 0;
        const next = [...got, i];
        const coins = TRACK_REWARD + (next.length === TRACKS_A_DAY ? TRACK_COMPLETE_REWARD : 0);
        set({ tracks: { date: d, got: next } });
        useStore.getState().addCoins(coins);
        useRetention.getState().learn();
        return coins;
      },
    }),
    {
      name: STORAGE_KEYS.dino,
      partialize: (s) => ({ met: s.met, quizzed: s.quizzed, fossils: s.fossils, digDay: s.digDay, babies: s.babies, hatchDay: s.hatchDay, tracks: s.tracks }),
    },
  ),
);
