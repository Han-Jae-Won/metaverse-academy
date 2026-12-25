"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { QUESTIONS, daysBetween, seedOf, type Question, type SeedId } from "./labScience";
import { useRetention } from "./retention";
import { today, useStore } from "./store";

/** The science lab: questions answered by experiment, and a plant to water every day. */
export const LAB_STATUS = "🧪 과학 실험하는 중";
/** For answering a question the first time. */
export const FOUND_REWARD = 15;
export const ALL_FOUND_BONUS = 40;
export const WATER_REWARD = 3;

/** `date` is the moment it was planted, which also tells two plants apart when saves are merged. */
type Plant = { date: string; seed: SeedId; watered: string[] };
type State = {
  /** Questions answered from the learner's own results. */
  found: string[];
  plant: Plant | null;
  /** Finished plants per seed. */
  grown: Partial<Record<SeedId, number>>;
  /** Records a conclusion. Returns the coins paid. */
  conclude: (q: Question) => number;
  sow: (id: SeedId) => boolean;
  water: () => boolean;
  /** Takes the finished plant out of the pot. Returns the coins paid. */
  harvest: () => number;
};

export const useLab = create<State>()(
  persist(
    (set, get) => ({
      found: [],
      plant: null,
      grown: {},
      conclude: (q) => {
        useRetention.getState().track("lab");
        if (get().found.includes(q.id)) return 0;
        const found = [...get().found, q.id];
        set({ found });
        const coins = FOUND_REWARD + (QUESTIONS.every((x) => found.includes(x.id)) ? ALL_FOUND_BONUS : 0);
        useStore.getState().addCoins(coins);
        return coins;
      },
      sow: (id) => {
        const { price } = seedOf(id);
        const s = useStore.getState();
        if (get().plant || s.coins < price) return false;
        if (price) s.addCoins(-price);
        set({ plant: { date: new Date().toISOString(), seed: id, watered: [] } });
        return true;
      },
      water: () => {
        const { plant } = get();
        if (!plant || !canWater(plant)) return false;
        set({ plant: { ...plant, watered: [...plant.watered, today()] } });
        useStore.getState().addCoins(WATER_REWARD);
        useRetention.getState().track("water");
        return true;
      },
      harvest: () => {
        const { plant, grown } = get();
        if (!plant || !isGrown(plant)) return 0;
        const { reward } = seedOf(plant.seed);
        set({ plant: null, grown: { ...grown, [plant.seed]: (grown[plant.seed] ?? 0) + 1 } });
        useStore.getState().addCoins(reward);
        return reward;
      },
    }),
    { name: "metaverse-academy-lab-v1", partialize: (s) => ({ found: s.found, plant: s.plant, grown: s.grown }) },
  ),
);

export const isGrown = (p: Plant) => p.watered.length >= seedOf(p.seed).days.length;
export const canWater = (p: Plant) => !isGrown(p) && !p.watered.includes(today());
/** Days without water, counted from the day it was last due. */
export const thirstyDays = (p: Plant) => (p.watered.length && canWater(p) ? Math.max(0, daysBetween([...p.watered].sort().at(-1)!, today()) - 1) : 0);
/** Something to do for the plant today. */
export const plantWaits = (s: Pick<State, "plant">) => !!s.plant && (canWater(s.plant) || isGrown(s.plant));
