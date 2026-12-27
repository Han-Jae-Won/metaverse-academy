"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { today, useStore } from "./store";

export const DETECTIVE_COINS = 5;
export const TREND_COINS = 3;
/** Kept small: scraps travel with the account's save, which has a size limit. */
export const SCRAP_MAX = 12;

export type Scrap = { title: string; sub?: string; link: string; day: string };
type Result = { date: string; right: number };

type State = {
  detective: Result;
  trend: Result;
  scraps: Scrap[];
  /** Show headlines about death and violence too. */
  showHeavy: boolean;
  /** Return the coins paid: once a day for each game. */
  finish: (game: "detective" | "trend", right: number) => number;
  toggleScrap: (s: Omit<Scrap, "day">) => void;
};

export const useNewsroom = create<State>()(
  persist(
    (set, get) => ({
      detective: { date: "", right: 0 },
      trend: { date: "", right: 0 },
      scraps: [],
      showHeavy: false,
      finish: (game, right) => {
        if (get()[game].date === today()) return 0;
        const done = { date: today(), right };
        set(game === "detective" ? { detective: done } : { trend: done });
        const coins = right * (game === "detective" ? DETECTIVE_COINS : TREND_COINS);
        if (coins) useStore.getState().addCoins(coins);
        return coins;
      },
      toggleScrap: ({ title, sub, link }) => {
        const { scraps } = get();
        const { showToast } = useStore.getState();
        if (scraps.some((s) => s.link === link)) return set({ scraps: scraps.filter((s) => s.link !== link) });
        if (scraps.length >= SCRAP_MAX) return showToast(`스크랩은 ${SCRAP_MAX}개까지예요. 내 스크랩에서 하나를 빼 주세요`);
        if (link.length > 900) return showToast("이 기사는 주소가 너무 길어 담을 수 없어요");
        set({ scraps: [{ title: title.slice(0, 160), sub: sub?.slice(0, 40), link, day: today() }, ...scraps] });
        showToast("📌 내 스크랩에 담았어요");
      },
    }),
    { name: "metaverse-academy-newsroom-v1", partialize: ({ detective, trend, scraps, showHeavy }) => ({ detective, trend, scraps, showHeavy }) },
  ),
);
