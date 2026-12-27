"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { isRestoring } from "./account/restoring";
import { COUNTRIES } from "./countries";
import { packingStars } from "./packing";
import { useRetention } from "./retention";
import { canPayToday, nextDailyPaid } from "./reward";
import { STORAGE_KEYS } from "./storageKeys";
import { today, useStore } from "./store";

/** The travel information hall: country stickers, packed bags and a trip of your own. */
export const TOUR_STATUS = "🧭 여행 준비 중";
export const STICKER_REWARD = 5;
export const ALL_STICKERS_BONUS = 100;
export const PACK_COINS_PER_STAR = 4;
export const PAID_BAGS = 3;
export const TRIP_REWARD = 20;
export const TRIP_MIN = 3;
export const TRIP_MAX = 5;

type State = {
  /** Countries whose question was answered. */
  stickers: string[];
  bags: { date: string; count: number };
  /** Landmark ids of your trip in order, and those reached since it was planned. */
  trip: string[];
  been: string[];
  /** Day a finished trip last paid, and trips finished in all. */
  tripDay: string;
  trips: number;
  addSticker: (id: string) => void;
  /** Returns the stars and coins earned. */
  packed: (mistakes: number) => { stars: number; coins: number };
  setTrip: (ids: string[]) => void;
  arrive: (landmarkId: string) => void;
};

export const useTour = create<State>()(
  persist(
    (set, get) => ({
      stickers: [],
      bags: { date: "", count: 0 },
      trip: [],
      been: [],
      tripDay: "",
      trips: 0,
      addSticker: (id) => {
        if (get().stickers.includes(id)) return;
        const stickers = [...get().stickers, id];
        set({ stickers });
        const all = COUNTRIES.every((c) => stickers.includes(c.id));
        useStore.getState().addCoins(STICKER_REWARD + (all ? ALL_STICKERS_BONUS : 0), all ? "세계 나라 스티커 완성! 🏆" : "나라 스티커를 받았어요! 🏳️");
        useRetention.getState().learn();
      },
      packed: (mistakes) => {
        const stars = packingStars(mistakes);
        const pays = canPayToday(get().bags, today(), PAID_BAGS);
        const coins = pays ? stars * PACK_COINS_PER_STAR : 0;
        if (pays) set({ bags: nextDailyPaid(get().bags, today()) });
        if (coins) useStore.getState().addCoins(coins);
        useRetention.getState().learn();
        return { stars, coins };
      },
      setTrip: (ids) => {
        const trip = [...new Set(ids)].slice(0, TRIP_MAX);
        // a finished trip starts over once it is changed
        set({ trip, been: tripDone(get()) ? [] : get().been.filter((id) => trip.includes(id)) });
      },
      arrive: (id) => {
        const s = get();
        if (!s.trip.includes(id) || s.been.includes(id) || s.trip.length < TRIP_MIN) return;
        const been = [...s.been, id];
        set({ been });
        if (!tripDone({ trip: s.trip, been })) return;
        const pays = s.tripDay !== today();
        set({ trips: s.trips + 1, tripDay: today() });
        if (pays) useStore.getState().addCoins(TRIP_REWARD, "내가 짠 여행 완주! 🧳");
        else useStore.getState().showToast("내가 짠 여행을 완주했어요! 🧳");
      },
    }),
    { name: STORAGE_KEYS.tour, partialize: (s) => ({ stickers: s.stickers, bags: s.bags, trip: s.trip, been: s.been, tripDay: s.tripDay, trips: s.trips }) },
  ),
);

export const tripDone = (s: Pick<State, "trip" | "been">) => s.trip.length >= TRIP_MIN && s.trip.every((id) => s.been.includes(id));
/** The next place of the trip, or null when there is none left or it is too short to start. */
export const nextOnTrip = (s: Pick<State, "trip" | "been">) => (s.trip.length < TRIP_MIN ? null : (s.trip.find((id) => !s.been.includes(id)) ?? null));

// standing in front of a landmark counts as having reached it
useStore.subscribe((s, prev) => {
  if (s.nearby !== prev.nearby && s.nearby?.startsWith("landmark:") && !isRestoring()) useTour.getState().arrive(s.nearby.slice("landmark:".length));
});
