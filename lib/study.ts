"use client";

import { create } from "zustand";
import { bell, playAmbient, stopAmbient } from "./ambient";
import { useStore } from "./store";

/**
 * Ambient stay features:
 *  - 3D Pomodoro Study Zone (sit at desk, timer above avatar head, coins on completion)
 *  - Campfire ("불멍" relaxation mode with procedural wood crackling audio)
 */
export type StudyDuration = 5 | 25 | 50;

export const STUDY_REWARDS: Record<StudyDuration, number> = {
  5: 10,
  25: 35,
  50: 80,
};

type StudyState = {
  mode: "idle" | "study" | "campfire";
  seatId: string | null;
  subject: string;
  durationMin: StudyDuration;
  startedAt: number | null;
  endAt: number | null;
  campfireRewardedDay: string | null;
  startStudy: (seatId: string, durationMin: StudyDuration, subject?: string) => void;
  startCampfire: () => void;
  stop: () => void;
  finishStudy: () => void;
};

export const useStudy = create<StudyState>((set, get) => ({
  mode: "idle",
  seatId: null,
  subject: "자율 공부",
  durationMin: 25,
  startedAt: null,
  endAt: null,
  campfireRewardedDay: null,

  startStudy: (seatId, durationMin, subject) => {
    const now = Date.now();
    stopAmbient();
    set({
      mode: "study",
      seatId,
      durationMin,
      subject: subject?.trim().slice(0, 16) || "집중 공부",
      startedAt: now,
      endAt: now + durationMin * 60_000,
    });
    useStore.getState().showToast(`📖 ${durationMin}분 집중 타이머 시작! 끝까지 앉아 있으면 코인 ${STUDY_REWARDS[durationMin]}개!`);
  },

  startCampfire: () => {
    const now = Date.now();
    playAmbient("campfire", 0.55);
    set({
      mode: "campfire",
      seatId: "campfire",
      startedAt: now,
      endAt: null,
    });
    useStore.getState().showToast("🔥 모닥불 불멍 시작! 타닥타닥 장작 소리를 들으며 쉬어 가요.");
  },

  stop: () => {
    if (get().mode === "campfire") stopAmbient();
    set({ mode: "idle", seatId: null, startedAt: null, endAt: null });
  },

  finishStudy: () => {
    const s = get();
    if (s.mode !== "study") return;
    const reward = STUDY_REWARDS[s.durationMin];
    try {
      bell(0, 0.25);
    } catch {}
    useStore.getState().completeStudy(s.durationMin, reward);
    set({ mode: "idle", seatId: null, startedAt: null, endAt: null });
  },
}));

/** Format live overhead status badge shared with multiplayer peers. */
export function currentFocusStatus(s: StudyState, now = Date.now()): string | undefined {
  if (s.mode === "campfire") return "🔥 불멍 중";
  if (s.mode === "study" && s.endAt) {
    const left = Math.max(0, Math.ceil((s.endAt - now) / 1000));
    const m = Math.floor(left / 60);
    const sec = String(left % 60).padStart(2, "0");
    return `📖 ${s.subject} ${m}:${sec}`;
  }
  return undefined;
}
