"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { FESTIVALS, PIECES, PIECE_REWARD, QUIZ_COINS, STAMPS_FOR_GIFT, editionOf, festivalOn, type Festival, type FestivalId } from "./festival";
import { useRetention } from "./retention";
import { SHOP_ITEMS, type ShopItem } from "./shop";
import { STORAGE_KEYS } from "./storageKeys";
import { today, useStore } from "./store";

export const FESTIVAL_STATUS = "🎪 축제 구경 중";

type State = {
  /** Pieces found today. */
  found: { date: string; got: number[] };
  /** Days a stamp was given, by edition ("snow-2026"). */
  stamps: Record<string, string[]>;
  collect: (i: number) => void;
  /** The word quiz is passed: coins and a stamp once a day, and the gift with the last stamp. */
  passQuiz: () => void;
};

export const useFestival = create<State>()(
  persist(
    (set, get) => ({
      found: { date: "", got: [] },
      stamps: {},
      collect: (i) => {
        const day = today();
        const f = festivalOn(day);
        const cur = foundToday(get());
        if (!f || cur.includes(i)) return;
        const got = [...cur, i];
        set({ found: { date: day, got } });
        const word = f.words[i];
        useStore.getState().addCoins(PIECE_REWARD, `${word.emoji} ${word.en} = ${word.ko} (${got.length}/${PIECES})`);
        if (got.length === PIECES)
          setTimeout(() => useStore.getState().showToast(`${f.emoji} ${f.piece}을 모두 찾았어요! 축제 마당에서 낱말 퀴즈를 풀어 보세요`), 2200);
      },
      passQuiz: () => {
        const day = today();
        const f = festivalOn(day);
        if (!f || foundToday(get()).length < PIECES || stampedToday(get())) return;
        const id = editionOf(f, day);
        const days = [...(get().stamps[id] ?? []), day];
        set({ stamps: { ...get().stamps, [id]: days } });
        useStore.getState().addCoins(QUIZ_COINS, `${f.name} 도장을 받았어요! ${f.emoji}`);
        useRetention.getState().learn();
        const gift = giftOf(f.id);
        if (days.length >= STAMPS_FOR_GIFT && !useStore.getState().owned.includes(gift.id)) {
          useStore.getState().buy(gift.id, 0);
          setTimeout(() => useStore.getState().showToast(`🎁 도장 ${STAMPS_FOR_GIFT}개 선물: ${gift.emoji} ${gift.name}`), 2200);
        }
      },
    }),
    { name: STORAGE_KEYS.festival, partialize: (s) => ({ found: s.found, stamps: s.stamps }) },
  ),
);

const NONE: number[] = [];
const NO_DAYS: string[] = [];
export const foundToday = (s: Pick<State, "found">) => (s.found.date === today() ? s.found.got : NONE);
export function stampsNow(s: Pick<State, "stamps">, day = today()): string[] {
  const f = festivalOn(day);
  return (f && s.stamps[editionOf(f, day)]) ?? NO_DAYS;
}
export const stampedToday = (s: Pick<State, "stamps">) => stampsNow(s).includes(today());

/* ---------------- limited costumes ---------------- */

export const costumesOf = (id: FestivalId) => SHOP_ITEMS.filter((i) => i.festival === id);
export const giftOf = (id: FestivalId): ShopItem => costumesOf(id).find((i) => i.gift)!;

/** Limited things are for sale only while their festival is on, and gifts never. */
export const onSale = (item: ShopItem, day = today()) => !item.festival || (!item.gift && festivalOn(day)?.id === item.festival);

/* ---------------- what the village looks like ---------------- */

let shown: Festival | null | undefined;
/** The festival the village is dressed for. `?debug=1&festival=halloween` dresses it for another one, to look at only. */
export function shownFestival(): Festival | null {
  if (typeof window === "undefined") return null;
  if (shown === undefined) {
    const q = new URLSearchParams(window.location.search);
    shown = (q.has("debug") && FESTIVALS.find((f) => f.id === q.get("festival"))) || festivalOn(today());
  }
  return shown;
}
