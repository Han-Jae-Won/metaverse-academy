"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { splash, tap } from "./ambient";
import {
  HOLES,
  MAX_STROKES,
  OB_PENALTY,
  TOTAL_PAR,
  WATER_PENALTY,
  aimPoint,
  dropPoint,
  hit,
  holeCoins,
  newBall,
  rangeFrom,
  stepBall,
  swing,
  teeOf,
  yawTo,
  type Ball,
  type P,
} from "./golf";
import { PARK } from "./park";
import { useRetention } from "./retention";
import { today, useStore } from "./store";

/** Play on the island south of the village: the park golf round, football goals and the maze. */
export const ROUND_BONUS = 30;
export const GOAL_COINS = 3;
export const PAID_GOALS = 5;
export const MAZE_COINS = 10;
/** Shown over your head to everyone else while you play golf. */
export const GOLF_STATUS = "⛳ 파크 골프 중";
export const isGolf = (panel: string | null) => panel === "golf" || !!panel?.startsWith("golf:");

/** aim: turn. charge: the button is held and the gauge swings. roll: the ball is moving. walk: on the way to it. done: hole finished. */
export type GolfPhase = "aim" | "charge" | "roll" | "walk" | "done";
export type GolfNote = "ob" | "water" | "tree" | null;
export type HoleResult = { strokes: number; coins: number; practice: boolean; holed: boolean; round: { total: number; best: boolean } | null };

type State = {
  /** The round being played: strokes per hole number (0..8). */
  card: { date: string; strokes: Record<string, number> };
  /** Best results as strokes under par, so that higher is better everywhere (saves from two devices keep the higher number). */
  bestUnder: number | null;
  holeBest: Record<string, number>;
  rounds: number;
  aces: number;
  paidHoles: { date: string; got: number[] };
  paidRound: string;
  knowsGolf: boolean;
  goals: number;
  paidGoals: { date: string; n: number };
  /** Fastest way through the maze in seconds, stored below zero so that higher is better. */
  mazeBest: number | null;
  paidMaze: string;

  hole: number;
  phase: GolfPhase;
  strokes: number;
  note: GolfNote;
  result: HoleResult | null;

  startHole: (hole: number) => void;
  setPhase: (phase: GolfPhase) => void;
  goal: () => void;
  mazeDone: (seconds: number) => void;
};

/** Changes every frame, so it lives outside the store. Ball positions are measured from the island centre. */
export const golf = {
  ball: newBall([0, 0]) as Ball,
  /** Where you are aiming, as an angle for atan2(x, z). */
  yaw: 0,
  /** 0..1 on the gauge, and the shot length at 1. */
  power: 0,
  range: 1,
  target: [0, 0] as P,
  held: 0,
  /** Seconds since the club hit the ball. */
  since: 9,
  /** Power of the last shot, for the swing. */
  hitWith: 0,
};

/** The gauge goes up and down for as long as you hold. */
const GAUGE_SECONDS = 1.35;

export const useLeisure = create<State>()(
  persist(
    (set, get) => ({
      card: { date: "", strokes: {} },
      bestUnder: null,
      holeBest: {},
      rounds: 0,
      aces: 0,
      paidHoles: { date: "", got: [] },
      paidRound: "",
      knowsGolf: false,
      goals: 0,
      paidGoals: { date: "", n: 0 },
      mazeBest: null,
      paidMaze: "",
      hole: 0,
      phase: "aim",
      strokes: 0,
      note: null,
      result: null,

      startHole: (hole) => {
        const card = get().card;
        if (!card.date || Object.keys(card.strokes).length >= HOLES.length) set({ card: { date: new Date().toISOString(), strokes: {} } });
        golf.ball = newBall(teeOf(HOLES[hole]));
        golf.since = 9;
        lineUp(hole);
        set({ hole, strokes: 0, note: null, result: null, phase: "walk" });
      },
      setPhase: (phase) => set({ phase }),
      goal: () => {
        const s = get();
        const d = today();
        const n = s.paidGoals.date === d ? s.paidGoals.n : 0;
        set({ goals: s.goals + 1, paidGoals: { date: d, n: n + 1 } });
        if (n < PAID_GOALS) useStore.getState().addCoins(GOAL_COINS, `골인! ⚽ (${n + 1}/${PAID_GOALS})`);
        else useStore.getState().showToast(`⚽ 골인! 지금까지 ${s.goals + 1}골`);
      },
      mazeDone: (seconds) => {
        const s = get();
        const sec = Math.round(seconds * 10) / 10;
        const record = s.mazeBest === null || -sec > s.mazeBest;
        const first = s.paidMaze !== today();
        set({ mazeBest: record ? -sec : s.mazeBest, paidMaze: today() });
        const text = `미로 탈출 ${sec}초${record ? ", 내 최고 기록!" : ""} 🌿`;
        if (first) useStore.getState().addCoins(MAZE_COINS, text);
        else useStore.getState().showToast(text);
      },
    }),
    {
      name: "metaverse-academy-leisure-v1",
      partialize: (s) => ({
        card: s.card,
        bestUnder: s.bestUnder,
        holeBest: s.holeBest,
        rounds: s.rounds,
        aces: s.aces,
        paidHoles: s.paidHoles,
        paidRound: s.paidRound,
        knowsGolf: s.knowsGolf,
        goals: s.goals,
        paidGoals: s.paidGoals,
        mazeBest: s.mazeBest,
        paidMaze: s.paidMaze,
      }),
    },
  ),
);

export const cardTotal = (strokes: Record<string, number>) => Object.values(strokes).reduce((a, b) => a + b, 0);
/** The hole to play when you come back: the first one not on the card yet. */
export function nextHole(from = 0) {
  const done = useLeisure.getState().card.strokes;
  for (let i = 0; i < HOLES.length; i++) {
    const h = (from + i) % HOLES.length;
    if (!(h in done)) return h;
  }
  return 0;
}

/** Face the target, not quite exactly: the last bit of aiming is yours. */
function lineUp(hole: number) {
  const at: P = [golf.ball.x, golf.ball.z];
  golf.target = aimPoint(HOLES[hole], at);
  golf.yaw = yawTo(at, golf.target) + (Math.random() < 0.5 ? -1 : 1) * (0.03 + Math.random() * 0.05);
  golf.range = rangeFrom(at, golf.target);
  golf.power = 0;
}

export function pressClub() {
  if (useLeisure.getState().phase !== "aim") return;
  golf.held = 0;
  golf.power = 0;
  useLeisure.setState({ phase: "charge", note: null });
}
export function releaseClub() {
  const s = useLeisure.getState();
  if (s.phase !== "charge") return;
  // a tap is not a shot
  if (golf.held < 0.08) {
    golf.power = 0;
    return s.setPhase("aim");
  }
  hit(golf.ball, ...swing(golf.yaw, golf.power * golf.range));
  golf.since = 0;
  golf.hitWith = golf.power;
  tap(520, 0.2 + golf.power * 0.25);
  useLeisure.setState({ phase: "roll", strokes: s.strokes + 1 });
}

function finish(holed: boolean) {
  const s = useLeisure.getState();
  const h = HOLES[s.hole];
  const key = String(s.hole);
  const practice = key in s.card.strokes;
  const strokes = holed ? s.strokes : Math.max(s.strokes, MAX_STROKES);
  const d = today();
  const got = s.paidHoles.date === d ? s.paidHoles.got : [];
  let coins = holed && !got.includes(s.hole) ? holeCoins(strokes, h.par) : 0;
  const card = practice ? s.card : { ...s.card, strokes: { ...s.card.strokes, [key]: strokes } };
  let round: HoleResult["round"] = null;
  if (!practice && Object.keys(card.strokes).length === HOLES.length) {
    const under = TOTAL_PAR - cardTotal(card.strokes);
    round = { total: TOTAL_PAR - under, best: s.bestUnder === null || under > s.bestUnder };
    if (s.paidRound !== d) coins += ROUND_BONUS;
  }
  useLeisure.setState({
    card,
    phase: "done",
    result: { strokes, coins, practice, holed, round },
    holeBest: holed ? { ...s.holeBest, [key]: Math.max(h.par - strokes, s.holeBest[key] ?? -99) } : s.holeBest,
    aces: s.aces + (holed && strokes === 1 ? 1 : 0),
    paidHoles: { date: d, got: got.includes(s.hole) || !holed ? got : [...got, s.hole] },
    ...(round ? { rounds: s.rounds + 1, bestUnder: round.best ? TOTAL_PAR - round.total : s.bestUnder, paidRound: d } : {}),
  });
  if (coins) useStore.getState().addCoins(coins);
  useRetention.getState().track("golf");
}

/** One frame of golf. `arrived` tells whether the player stands beside the ball. */
export function stepGolf(dt: number, arrived: boolean) {
  const s = useLeisure.getState();
  golf.since += dt;
  if (s.phase === "charge") {
    golf.held += dt;
    const k = (golf.held / GAUGE_SECONDS) % 2;
    golf.power = k < 1 ? k : 2 - k;
  } else if (s.phase === "walk") {
    if (arrived) s.setPhase("aim");
  } else if (s.phase === "roll") {
    const b = golf.ball;
    const h = HOLES[s.hole];
    for (let left = dt; left > 0 && b.state === "rolling"; left -= 1 / 120) {
      if (stepBall(b, h, Math.min(left, 1 / 120)) === "tree") tap(260, 0.3);
    }
    if (b.state === "rolling") return;
    if (b.state === "in") {
      tap(880, 0.25);
      tap(1320, 0.2, 0.12);
      return finish(true);
    }
    // let the swing end before walking off
    if (golf.since < 0.7) return;
    let strokes = s.strokes;
    let note: GolfNote = null;
    if (b.state === "ob" || b.state === "water") {
      note = b.state;
      strokes += note === "ob" ? OB_PENALTY : WATER_PENALTY;
      if (note === "water") splash(0.3);
      golf.ball = newBall(dropPoint(h, b));
    }
    useLeisure.setState({ strokes, note });
    if (strokes >= MAX_STROKES) return finish(false);
    lineUp(s.hole);
    s.setPhase("walk");
  }
}

/** Where you step in at each tee, in the world: a little behind the mat. */
export const TEE_RINGS: P[] = HOLES.map((h) => {
  const [t, n] = h.line;
  const d = Math.hypot(n[0] - t[0], n[1] - t[1]);
  return [PARK[0] + t[0] - ((n[0] - t[0]) / d) * 2.4, PARK[1] + t[1] - ((n[1] - t[1]) / d) * 2.4];
});
/** Ball position in the world. */
export const ballAt = (): P => [golf.ball.x + PARK[0], golf.ball.z + PARK[1]];
/** Where you stand to hit it: beside the ball, with the target on your left. */
export function stance(): { pos: P; heading: number } {
  const [x, z] = ballAt();
  return { pos: [x + Math.cos(golf.yaw) * 0.95, z - Math.sin(golf.yaw) * 0.95], heading: golf.yaw - Math.PI / 2 };
}
/** Angle of the club: back while you hold, through the ball, and slowly down again. */
export function clubAngle(): number {
  const phase = useLeisure.getState().phase;
  if (phase === "charge") return -0.25 - golf.power * 1.3;
  const t = golf.since;
  const back = -0.25 - golf.hitWith * 1.3;
  const through = 0.4 + golf.hitWith * 1.4;
  if (t < 0.14) return back + ((through - back) * t) / 0.14;
  return through * Math.max(0, 1 - Math.max(0, t - 0.45) * 2.5);
}
