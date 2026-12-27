"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { ANIMALS, animalOf, type AnimalKind } from "./animals";
import { josa } from "./labScience";
import { useRetention } from "./retention";
import { today, useStore } from "./store";
import { CARDS_BONUS, CARD_REWARD } from "./zooCards";
import { feedAnimal, orderOf, type Fed, type FeedResult, type FoodId } from "./zooKeeper";

type State = Fed & {
  /** Animals whose observation card is finished. */
  done: AnimalKind[];
  finish: (id: AnimalKind) => void;
  /** Hand over the bucket. Null when it has already eaten today. */
  feed: (id: AnimalKind) => FeedResult | null;
};

export const KEEPER_STATUS = "🪣 동물 돌보는 중";

/** The meal the 3D scene is showing: the animal walks up to the tray and eats. */
export type Meal = { id: AnimalKind; food: FoodId; count: number; n: number };
export const useMeal = create<{ meal: Meal | null }>(() => ({ meal: null }));

const NONE: AnimalKind[] = [];
export const fedToday = (s: Fed, d = today()) => (s.fedOn.date === d ? s.fedOn.got : NONE);

export const useZooNotes = create<State>()(
  persist(
    (set, get) => ({
      done: [],
      feeds: {},
      fedOn: { date: "", got: [] },
      finish: (id) => {
        if (get().done.includes(id)) return;
        const done = [...get().done, id];
        set({ done });
        const all = ANIMALS.every((a) => done.includes(a.id));
        useStore.getState().addCoins(CARD_REWARD + (all ? CARDS_BONUS : 0), all ? `관찰 카드 ${ANIMALS.length}장 완성! 🏆` : "관찰 카드 완성! 🔍");
      },
      feed: (id) => {
        const day = today();
        const fed = feedAnimal(get(), id, day);
        if (!fed) return null;
        set(fed.next);
        const { food, count } = orderOf(id, day);
        useMeal.setState((s) => ({ meal: { id, food, count, n: (s.meal?.n ?? 0) + 1 } }));
        const { coins, baby, allFed, allBabies } = fed.result;
        const name = animalOf(id)!.name;
        const why = allBabies ? "아기 동물을 모두 만났어요! 🏆" : baby ? `${josa(animalOf(id)!.baby.ko, "을", "를")} 만났어요! 🍼` : allFed ? "오늘 배고픈 동물을 모두 돌봤어요! 🪣" : `${name} 먹이 주기`;
        if (coins) useStore.getState().addCoins(coins, why);
        else useStore.getState().showToast(`💚 ${josa(name, "과", "와")} 더 친해졌어요`);
        useRetention.getState().learn();
        return fed.result;
      },
    }),
    { name: "metaverse-academy-zoo-notes-v1", partialize: (s) => ({ done: s.done, feeds: s.feeds, fedOn: s.fedOn }) },
  ),
);
