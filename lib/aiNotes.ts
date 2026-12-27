"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { AI_MISSIONS, type AiMissionId } from "./aiLessons";
import { PLAIN_ROBOT, type RobotStyle } from "./myRobot";
import { useRetention } from "./retention";
import { useStore } from "./store";

/** The AI hall: which activities are finished, and how the robot in the plaza looks. */
export const AI_STATUS = "🤖 AI를 배우는 중";
export const AI_REWARD = 15;
export const AI_ALL_BONUS = 50;

type State = {
  done: AiMissionId[];
  /** Records a finished activity. Returns the coins paid; only the first time pays. */
  finish: (id: AiMissionId) => number;
  robot: RobotStyle;
  dress: (change: Partial<RobotStyle>) => void;
};

export const useAiNotes = create<State>()(
  persist(
    (set, get) => ({
      done: [],
      finish: (id) => {
        useRetention.getState().track("ai");
        if (get().done.includes(id)) return 0;
        const done = [...get().done, id];
        set({ done });
        const coins = AI_REWARD + (AI_MISSIONS.every((m) => done.includes(m.id)) ? AI_ALL_BONUS : 0);
        useStore.getState().addCoins(coins);
        return coins;
      },
      robot: PLAIN_ROBOT,
      dress: (change) => set({ robot: { ...get().robot, ...change } }),
    }),
    { name: "metaverse-academy-ai-v1", partialize: (s) => ({ done: s.done, robot: s.robot }) },
  ),
);
