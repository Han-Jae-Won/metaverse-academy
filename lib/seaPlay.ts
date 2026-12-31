"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { splash, tap } from "./ambient";
import {
  FIRST_REEF_BONUS,
  PAID_SNORKELS,
  REEF_BOOK_BONUS,
  REEF_CREATURES,
  newSnorkel,
  reefBookCount,
  type ReefCreature,
  type ReefModelKind,
  type SnorkelSwimmer,
} from "./reef";
import { DEEP_BOOK_BONUS, DIVE_ANIMALS, FIRST_DIVE_BONUS, PAID_DIVES, deepBookCount, newSub, type DiveAnimal, type DiveId, type Sub } from "./dive";
import { useRetention } from "./retention";
import {
  BERTH,
  BOTTLE_COUNT,
  DEBRIS_COUNT,
  SHELL_COUNT,
  SHELL_KINDS,
  WHALE_COUNT,
  bottlesOf,
  debrisOf,
  shellBookCount,
  shellsOf,
  whalesOf,
  type Boat,
  type Bottle,
} from "./sea";
import { speakEn } from "./speech";
import { today, useStore } from "./store";
import { CATCH, SWELL, newRide, stepRide, surfStars, type Ride } from "./surf";
import { newSwim, stepSwim, strokeSwim, swimStars, type SwimRace } from "./swim";
import type { Vec2 } from "./world/map";

/** Sailing, surfing, snorkeling, sea swimming, whale watching and ocean cleanup: saved progress and active state. */
export const BOTTLE_COINS = 4;
export const ALL_BOTTLES_BONUS = 20;
export const SURF_COINS = 4;
/** Rides that pay coins each day. */
export const PAID_RIDES = 5;

export const WHALE_COINS = 6;
export const ALL_WHALES_BONUS = 25;
export const DEBRIS_COINS = 4;
export const ALL_DEBRIS_BONUS = 20;
export const SHELL_COINS = 3;
export const ALL_SHELLS_BONUS = 15;
export const SHELL_BOOK_BONUS = 40;
export const SWIM_COINS = 4;
export const PAID_SWIMS = 5;

/** Shown over your head to everyone else. */
export const SAIL_STATUS = "⛵ 항해 중";
export const SURF_STATUS = "🏄 서핑 중";
export const SNORKEL_STATUS = "🤿 스노클링 중";
export const DIVE_STATUS = "🌊 잠수함 탐험 중";
export const SWIM_STATUS = "🏊 바다 수영 중";
export const CLEANUP_STATUS = "🐚 바다 도감 보는 중";

/** ready: before the first wave. paddle: a wave is coming, press when it lifts you. ride: on the wave. done: the score. */
export type SurfPhase = "ready" | "paddle" | "ride" | "done";
export type SurfResult = { score: number; stars: number; coins: number; best: boolean; fell: boolean };

export type SeaFocus = "all" | "bottle" | "whale" | "debris";
export type SeaCard = { badge: string; en: string; ko: string; sub?: string };

export type SnorkelDiscovery = { creature: ReefCreature; first: boolean; coins: number };

export type DeepDiscovery = { animal: DiveAnimal; first: boolean; coins: number };

export type SwimPhase = "ready" | "race" | "done";
export type SwimResult = {
  score: number;
  stars: number;
  coins: number;
  best: boolean;
  time: number;
  gatesPassed: number;
  finished: boolean;
};

type State = {
  bottles: { date: string; got: number[] };
  whales: { date: string; got: number[] };
  debris: { date: string; got: number[] };
  shellsToday: { date: string; got: number[] };
  shells: Record<string, number>;
  shellsDone: boolean;
  reef: Record<string, number>;
  reefDone: boolean;
  paidSnorkels: { date: string; n: number };
  /** Animals photographed from the submarine, and how often. */
  deep: Record<string, number>;
  deepDone: boolean;
  paidDives: { date: string; n: number };

  bestSurf: number;
  paidRides: { date: string; n: number };
  bestSwim: number;
  paidSwims: { date: string; n: number };
  knowsBoat: boolean;

  sailing: boolean;
  /** Where you left the boat on another shore. Null while it lies at the jetty. */
  moored: { boat: Boat; spot: Vec2 } | null;
  letter: Bottle["letter"] | null;
  seaCard: SeaCard | null;
  seaFocus: SeaFocus;

  phase: SurfPhase;
  note: "early" | "late" | null;
  result: SurfResult | null;

  snorkelDiscovery: SnorkelDiscovery | null;
  deepDiscovery: DeepDiscovery | null;

  swimPhase: SwimPhase;
  swimResult: SwimResult | null;

  collect: (i: number) => void;
  spotWhale: (i: number) => void;
  cleanDebris: (i: number) => void;
  pickShell: (i: number) => void;
  observeReef: (id: ReefModelKind) => void;
  photographDeep: (id: DiveId) => void;
};

/** These change every frame, so they live outside the store. */
export const boat: Boat = { ...BERTH };
export const surf: { ride: Ride; swell: number; hold: boolean; /** Seconds since the last splash. */ since: number } = {
  ride: newRide(),
  swell: 0,
  hold: false,
  since: 9,
};
export const snorkeler: SnorkelSwimmer = newSnorkel();
export const sub: Sub = newSub();
export const swimmer: { race: SwimRace; steer: number; since: number } = { race: newSwim(), steer: 0, since: 9 };

let cardTimer: ReturnType<typeof setTimeout> | undefined;
function showSeaCard(set: (partial: Partial<State>) => void, seaCard: SeaCard, letter: Bottle["letter"] | null = null) {
  set({ seaCard, letter });
  clearTimeout(cardTimer);
  cardTimer = setTimeout(() => set({ seaCard: null, letter: null }), 9500);
}

export const useSea = create<State>()(
  persist(
    (set, get) => ({
      bottles: { date: "", got: [] },
      whales: { date: "", got: [] },
      debris: { date: "", got: [] },
      shellsToday: { date: "", got: [] },
      shells: {},
      shellsDone: false,
      reef: {},
      reefDone: false,
      paidSnorkels: { date: "", n: 0 },
      deep: {},
      deepDone: false,
      paidDives: { date: "", n: 0 },

      bestSurf: 0,
      paidRides: { date: "", n: 0 },
      bestSwim: 0,
      paidSwims: { date: "", n: 0 },
      knowsBoat: false,

      sailing: false,
      moored: null,
      letter: null,
      seaCard: null,
      seaFocus: "all",

      phase: "ready",
      note: null,
      result: null,

      snorkelDiscovery: null,
      deepDiscovery: null,

      swimPhase: "ready",
      swimResult: null,

      collect: (i) => {
        const d = today();
        const got = bottlesGotToday(get());
        if (got.includes(i)) return;
        const all = [...got, i];
        const { letter } = bottlesOf(d)[i];
        set({ bottles: { date: d, got: all } });
        showSeaCard(set, { badge: `🍾 유리병 편지 (${all.length}/${BOTTLE_COUNT})`, en: letter.en, ko: letter.ko }, letter);
        splash(0.25);
        useStore.getState().addCoins(BOTTLE_COINS, `유리병 편지 발견! 🍾 (${all.length}/${BOTTLE_COUNT})`);
        useRetention.getState().track("bottle");
        if (all.length === BOTTLE_COUNT) {
          setTimeout(() => useStore.getState().addCoins(ALL_BOTTLES_BONUS, "오늘의 유리병을 모두 찾았어요! 🏆"), 1300);
        }
      },

      spotWhale: (i) => {
        const d = today();
        const got = whalesGotToday(get());
        if (got.includes(i)) return;
        const all = [...got, i];
        const { species } = whalesOf(d)[i];
        set({ whales: { date: d, got: all } });
        showSeaCard(set, {
          badge: `${species.emoji} ${species.name} 관찰 (${all.length}/${WHALE_COUNT})`,
          en: species.sentence.en,
          ko: species.sentence.ko,
          sub: species.fact,
        });
        splash(0.32);
        tap(660, 0.14);
        useStore.getState().addCoins(WHALE_COINS, `${species.emoji} ${species.name} 발견! (${all.length}/${WHALE_COUNT})`);
        useRetention.getState().track("whale");
        if (all.length === WHALE_COUNT) {
          setTimeout(() => useStore.getState().addCoins(ALL_WHALES_BONUS, "오늘의 바다 동물을 모두 만났어요! 🐋"), 1300);
        }
      },

      cleanDebris: (i) => {
        const d = today();
        const got = debrisGotToday(get());
        if (got.includes(i)) return;
        const all = [...got, i];
        const { item } = debrisOf(d)[i];
        set({ debris: { date: d, got: all } });
        showSeaCard(set, {
          badge: `♻️ 바다 정화 · ${item.name} (${all.length}/${DEBRIS_COUNT})`,
          en: item.sentence.en,
          ko: item.sentence.ko,
        });
        splash(0.2);
        tap(784, 0.12);
        useStore.getState().addCoins(DEBRIS_COINS, `♻️ ${item.name} 수거 완료! (${all.length}/${DEBRIS_COUNT})`);
        useRetention.getState().track("cleanup");
        if (all.length === DEBRIS_COUNT) {
          setTimeout(() => useStore.getState().addCoins(ALL_DEBRIS_BONUS, "오늘의 바다 표류물을 모두 치웠어요! 🌊"), 1300);
        }
      },

      pickShell: (i) => {
        const d = today();
        const s = get();
        const got = shellsGotToday(s);
        if (got.includes(i)) return;
        const all = [...got, i];
        const { kind } = shellsOf(d)[i];
        const prevCount = s.shells[kind.id] ?? 0;
        const nextShells = { ...s.shells, [kind.id]: prevCount + 1 };
        const completeNow = !s.shellsDone && shellBookCount(nextShells) === SHELL_KINDS.length;
        set({
          shellsToday: { date: d, got: all },
          shells: nextShells,
          ...(completeNow ? { shellsDone: true } : {}),
        });
        tap(988, 0.12);
        tap(1318, 0.12, 0.08);
        useStore.getState().addCoins(SHELL_COINS, `${kind.emoji} ${kind.name} (${kind.en}) 발견! (${all.length}/${SHELL_COUNT})`);
        useRetention.getState().track("cleanup");
        if (all.length === SHELL_COUNT) {
          setTimeout(() => useStore.getState().addCoins(ALL_SHELLS_BONUS, "오늘의 해변 조개를 모두 모았어요! 🐚"), 1200);
        }
        if (completeNow) {
          setTimeout(() => useStore.getState().addCoins(SHELL_BOOK_BONUS, "조개 보물 도감 6종 완성! 🏆"), 2400);
        }
      },

      observeReef: (id) => {
        const creature = REEF_CREATURES.find((c) => c.id === id);
        if (!creature) return;
        const d = today();
        const s = get();
        const first = (s.reef[id] ?? 0) === 0;
        const nextReef = { ...s.reef, [id]: (s.reef[id] ?? 0) + 1 };
        const paid = paidSnorkelsToday(s);
        const baseCoins = paid < PAID_SNORKELS ? creature.coins : 0;
        const coins = baseCoins + (first ? FIRST_REEF_BONUS : 0);
        const completeNow = !s.reefDone && reefBookCount(nextReef) === REEF_CREATURES.length;
        set({
          reef: nextReef,
          ...(completeNow ? { reefDone: true } : {}),
          paidSnorkels: { date: d, n: paid + (baseCoins > 0 ? 1 : 0) },
          snorkelDiscovery: { creature, first, coins },
        });
        splash(0.16);
        tap(880, 0.12);
        if (first) tap(1175, 0.14, 0.1);
        speakEn(`${creature.en}. ${creature.sentence.en}`);
        if (coins > 0) {
          useStore
            .getState()
            .addCoins(coins, first ? `${creature.emoji} 새 바다 생물 발견: ${creature.name}!` : `${creature.emoji} ${creature.name} 관찰!`);
        }
        useRetention.getState().track("snorkel");
        if (completeNow) {
          setTimeout(() => useStore.getState().addCoins(REEF_BOOK_BONUS, "산호초 바다 생물 도감 10종 완성! 🤿"), 1600);
        }
      },

      photographDeep: (id) => {
        const animal = DIVE_ANIMALS.find((a) => a.id === id);
        if (!animal) return;
        const s = get();
        const first = !s.deep[id];
        const deep = { ...s.deep, [id]: (s.deep[id] ?? 0) + 1 };
        const paid = paidDivesToday(s);
        const base = paid < PAID_DIVES ? animal.coins : 0;
        const coins = base + (first ? FIRST_DIVE_BONUS : 0);
        const completeNow = !s.deepDone && deepBookCount(deep) === DIVE_ANIMALS.length;
        set({
          deep,
          ...(completeNow ? { deepDone: true } : {}),
          paidDives: { date: today(), n: paid + (base ? 1 : 0) },
          deepDiscovery: { animal, first, coins },
        });
        tap(1320, 0.1);
        tap(880, 0.12, 0.07);
        if (first) tap(1175, 0.14, 0.2);
        speakEn(`${animal.en}. ${animal.sentence.en}`);
        if (coins) useStore.getState().addCoins(coins, first ? `${animal.emoji} 새 바다 생물 발견: ${animal.name}!` : `${animal.emoji} ${animal.name} 사진 찍기!`);
        useRetention.getState().track("dive");
        if (completeNow) setTimeout(() => useStore.getState().addCoins(DEEP_BOOK_BONUS, `잠수함 바다 도감 ${DIVE_ANIMALS.length}종 완성! 🏆`), 1600);
      },
    }),
    {
      name: "metaverse-academy-sea-v1",
      partialize: (s) => ({
        bottles: s.bottles,
        whales: s.whales,
        debris: s.debris,
        shellsToday: s.shellsToday,
        shells: s.shells,
        shellsDone: s.shellsDone,
        reef: s.reef,
        reefDone: s.reefDone,
        paidSnorkels: s.paidSnorkels,
        deep: s.deep,
        deepDone: s.deepDone,
        paidDives: s.paidDives,
        bestSurf: s.bestSurf,
        paidRides: s.paidRides,
        bestSwim: s.bestSwim,
        paidSwims: s.paidSwims,
        knowsBoat: s.knowsBoat,
      }),
    },
  ),
);

const NONE: number[] = [];
export const bottlesGotToday = (s: Pick<State, "bottles">) => (s.bottles.date === today() ? s.bottles.got : NONE);
export const whalesGotToday = (s: Pick<State, "whales">) => (s.whales?.date === today() ? s.whales.got : NONE);
export const debrisGotToday = (s: Pick<State, "debris">) => (s.debris?.date === today() ? s.debris.got : NONE);
export const shellsGotToday = (s: Pick<State, "shellsToday">) => (s.shellsToday?.date === today() ? s.shellsToday.got : NONE);
export const paidRidesToday = (s: Pick<State, "paidRides">) => (s.paidRides.date === today() ? s.paidRides.n : 0);
export const paidSnorkelsToday = (s: Pick<State, "paidSnorkels">) => (s.paidSnorkels?.date === today() ? s.paidSnorkels.n : 0);
export const paidDivesToday = (s: Pick<State, "paidDives">) => (s.paidDives?.date === today() ? s.paidDives.n : 0);
export const paidSwimsToday = (s: Pick<State, "paidSwims">) => (s.paidSwims?.date === today() ? s.paidSwims.n : 0);

// ── snorkeling ───────────────────────────────────────────────────────────
export function resetSnorkel() {
  Object.assign(snorkeler, newSnorkel());
  useSea.setState({ snorkelDiscovery: null });
}

// ── submarine ────────────────────────────────────────────────────────────
export function resetSub() {
  Object.assign(sub, newSub());
  useSea.setState({ deepDiscovery: null });
}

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

// ── open-water buoy swim race ────────────────────────────────────────────
let swimEndedAt = 0;

export function resetSwim() {
  swimmer.race = newSwim();
  swimmer.steer = 0;
  swimmer.since = 9;
  useSea.setState({ swimPhase: "ready", swimResult: null });
}

export function pressSwim() {
  const { swimPhase } = useSea.getState();
  if (swimPhase === "done" && performance.now() - swimEndedAt < 700) return;
  if (swimPhase === "ready" || swimPhase === "done") {
    swimmer.race = newSwim();
    swimmer.steer = 0;
    swimmer.since = 0;
    splash(0.24);
    useSea.setState({ swimPhase: "race", swimResult: null });
    return;
  }
  const ev = strokeSwim(swimmer.race);
  swimmer.since = 0;
  if (ev === "perfect") {
    splash(0.26);
    tap(784, 0.1);
  } else if (ev === "stroke") {
    splash(0.14);
  }
}

function finishSwim() {
  swimEndedAt = performance.now();
  const s = useSea.getState();
  const r = swimmer.race;
  const stars = swimStars(r.score);
  const n = paidSwimsToday(s);
  const coins = n < PAID_SWIMS ? stars * SWIM_COINS : 0;
  const best = r.score > (s.bestSwim ?? 0);
  useSea.setState({
    swimPhase: "done",
    swimResult: {
      score: r.score,
      stars,
      coins,
      best,
      time: Math.round(r.t * 10) / 10,
      gatesPassed: r.gatesPassed,
      finished: r.finished,
    },
    bestSwim: Math.max(r.score, s.bestSwim ?? 0),
    paidSwims: { date: today(), n: n + (stars ? 1 : 0) },
  });
  if (coins > 0) useStore.getState().addCoins(coins, `🏊 바다 수영 완주! (+${coins}코인)`);
  useRetention.getState().track("swim");
}

export function stepSwimFrame(dt: number) {
  const { swimPhase } = useSea.getState();
  swimmer.since += dt;
  if (swimPhase !== "race") return;
  for (let left = dt; left > 0 && !swimmer.race.over; left -= 1 / 60) {
    for (const e of stepSwim(swimmer.race, swimmer.steer, Math.min(left, 1 / 60))) {
      if (e === "gate") {
        tap(880, 0.12);
        tap(1175, 0.12, 0.08);
      } else if (e === "current") {
        splash(0.2);
        tap(1046, 0.1);
      } else if (e === "jelly") {
        splash(0.22);
        navigator.vibrate?.(50);
      } else if (e === "finish") {
        finishSwim();
      }
    }
  }
}
