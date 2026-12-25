"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { splash, tap } from "./ambient";
import { useRetention } from "./retention";
import { BERTH, BOTTLE_COUNT, bottlesOf, type Boat, type Bottle } from "./sea";
import { today, useStore } from "./store";
import { CATCH, SWELL, newRide, stepRide, surfStars, type Ride } from "./surf";
import type { Vec2 } from "./world/map";

/** Sailing and surfing: what is saved, what pays coins, and the state of the current outing. */
export const BOTTLE_COINS = 4;
export const ALL_BOTTLES_BONUS = 20;
export const SURF_COINS = 4;
/** Rides that pay coins each day. */
export const PAID_RIDES = 5;
/** Shown over your head to everyone else. */
export const SAIL_STATUS = "⛵ 항해 중";
export const SURF_STATUS = "🏄 서핑 중";

/** ready: before the first wave. paddle: a wave is coming, press when it lifts you. ride: on the wave. done: the score. */
export type SurfPhase = "ready" | "paddle" | "ride" | "done";
export type SurfResult = { score: number; stars: number; coins: number; best: boolean; fell: boolean };

type State = {
  bottles: { date: string; got: number[] };
  bestSurf: number;
  paidRides: { date: string; n: number };
  knowsBoat: boolean;

  sailing: boolean;
  /** Where you left the boat on another shore. Null while it lies at the jetty. */
  moored: { boat: Boat; spot: Vec2 } | null;
  letter: Bottle["letter"] | null;

  phase: SurfPhase;
  note: "early" | "late" | null;
  result: SurfResult | null;

  collect: (i: number) => void;
};

/** These change every frame, so they live outside the store. */
export const boat: Boat = { ...BERTH };
export const surf: { ride: Ride; swell: number; hold: boolean; /** Seconds since the last splash. */ since: number } = { ride: newRide(), swell: 0, hold: false, since: 9 };

let letterTimer: ReturnType<typeof setTimeout> | undefined;

export const useSea = create<State>()(
  persist(
    (set, get) => ({
      bottles: { date: "", got: [] },
      bestSurf: 0,
      paidRides: { date: "", n: 0 },
      knowsBoat: false,
      sailing: false,
      moored: null,
      letter: null,
      phase: "ready",
      note: null,
      result: null,

      collect: (i) => {
        const d = today();
        const got = bottlesGotToday(get());
        if (got.includes(i)) return;
        const all = [...got, i];
        const { letter } = bottlesOf(d)[i];
        set({ bottles: { date: d, got: all }, letter });
        clearTimeout(letterTimer);
        letterTimer = setTimeout(() => set({ letter: null }), 9000);
        splash(0.25);
        useStore.getState().addCoins(BOTTLE_COINS, `유리병 편지 발견! 🍾 (${all.length}/${BOTTLE_COUNT})`);
        useRetention.getState().track("bottle");
        if (all.length === BOTTLE_COUNT) setTimeout(() => useStore.getState().addCoins(ALL_BOTTLES_BONUS, "오늘의 유리병을 모두 찾았어요! 🏆"), 1300);
      },
    }),
    {
      name: "metaverse-academy-sea-v1",
      partialize: (s) => ({ bottles: s.bottles, bestSurf: s.bestSurf, paidRides: s.paidRides, knowsBoat: s.knowsBoat }),
    },
  ),
);

const NONE: number[] = [];
export const bottlesGotToday = (s: Pick<State, "bottles">) => (s.bottles.date === today() ? s.bottles.got : NONE);
export const paidRidesToday = (s: Pick<State, "paidRides">) => (s.paidRides.date === today() ? s.paidRides.n : 0);

// ── surfing ──────────────────────────────────────────────────────────────
export function resetSurf() {
  surf.ride = newRide();
  surf.swell = 0;
  surf.hold = false;
  surf.since = 9;
  useSea.setState({ phase: "ready", note: null, result: null });
}

export function pressSurf() {
  const { phase } = useSea.getState();
  // a press meant for the last wave must not skip the score
  if (phase === "done" && performance.now() - endedAt < 700) return;
  if (phase === "ready" || phase === "done") {
    surf.ride = newRide();
    surf.swell = 0;
    splash(0.12);
    useSea.setState({ phase: "paddle", note: null, result: null });
  } else if (phase === "paddle") {
    if (surf.swell < SWELL - CATCH) return useSea.setState({ note: "early" });
    surf.hold = true;
    surf.since = 0;
    splash(0.3);
    useSea.setState({ phase: "ride", note: null });
  } else surf.hold = true;
}

let endedAt = 0;
function finishRide() {
  endedAt = performance.now();
  const s = useSea.getState();
  const { score, hearts } = surf.ride;
  const stars = surfStars(score);
  const n = paidRidesToday(s);
  const coins = n < PAID_RIDES ? stars * SURF_COINS : 0;
  const best = score > s.bestSurf;
  useSea.setState({
    phase: "done",
    result: { score, stars, coins, best, fell: hearts <= 0 },
    bestSurf: Math.max(score, s.bestSurf),
    // a ride without stars does not use up one that pays
    paidRides: { date: today(), n: n + (stars ? 1 : 0) },
  });
  if (coins) useStore.getState().addCoins(coins);
  useRetention.getState().track("surf");
}

/** One frame of surfing. */
export function stepSurf(dt: number) {
  const { phase } = useSea.getState();
  surf.since += dt;
  if (phase === "paddle") {
    surf.swell += dt;
    if (surf.swell > SWELL + CATCH) {
      surf.swell = 0;
      useSea.setState({ note: "late" });
    }
    return;
  }
  if (phase !== "ride") return;
  // small steps, so a slow phone plays the same game
  for (let left = dt; left > 0 && !surf.ride.over; left -= 1 / 60) {
    for (const e of stepRide(surf.ride, surf.hold, Math.min(left, 1 / 60))) {
      if (e === "star") tap(880, 0.12);
      else if (e === "big") {
        tap(880, 0.16);
        tap(1320, 0.14, 0.1);
      } else if (e === "buoy") {
        surf.since = 0;
        splash(0.35);
        navigator.vibrate?.(80);
      } else if (e === "land") {
        surf.since = 0;
        splash(0.18);
      } else if (e === "over") finishRide();
    }
  }
}
