"use client";

import { useEffect, useMemo, useState } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { ANIMALS, type AnimalKind } from "./animals";
import { BOOKS, asQuiz } from "./bookStories";
import type { Content } from "./content";
import { courseList, useContent } from "./content-client";
import { courseKind, type CourseKind, type QuizQuestion } from "./courses";
import { useRetention } from "./retention";
import { today, useStore } from "./store";
import { zooQuiz } from "./zooCards";

/**
 * Review monsters: a quiz question you got wrong comes back on campus a few days later.
 * Beat it and it returns after a longer break; beat it at every step and it is learned for good.
 */
export const REVIEW_DAYS = [2, 4, 7];
export const MONSTER_REWARD = 10;
export const MASTER_BONUS = 20;
/** Monsters on campus at the same time; the rest wait their turn. */
export const MAX_MONSTERS = 5;

/** `date`: the day it appears (YYYY-MM-DD). `step`: how many times it was beaten in a row. */
export type ReviewCard = { date: string; step: number };

type State = {
  cards: Record<string, ReviewCard>;
  /** Questions beaten at every step. */
  mastered: number;
  miss: (q: QuizQuestion) => void;
  beat: (q: QuizQuestion) => void;
};

/** Same key whatever order the choices are shown in. Editing the question in /admin makes it a new one. */
export function questionKey(q: QuizQuestion) {
  let h = 2166136261;
  // only added when there is something to hear or read, so cards saved before that existed keep their keys
  const material = [q.listen, q.passage].filter(Boolean).map((t) => `\n${t}`).join("");
  for (const ch of `${q.q}\n${q.choices[q.answer]}${material}`) h = Math.imul(h ^ ch.codePointAt(0)!, 16777619);
  return (h >>> 0).toString(36);
}

function inDays(n: number) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return today(d);
}

const isLastStep = (step: number) => step >= REVIEW_DAYS.length - 1;

export const useReview = create<State>()(
  persist(
    (set, get) => ({
      cards: {},
      mastered: 0,
      miss: (q) => set({ cards: { ...get().cards, [questionKey(q)]: { date: inDays(REVIEW_DAYS[0]), step: 0 } } }),
      beat: (q) => {
        const key = questionKey(q);
        const { [key]: card, ...rest } = get().cards;
        if (!card || card.date > today()) return;
        useRetention.getState().learn();
        if (isLastStep(card.step)) {
          set({ cards: rest, mastered: get().mastered + 1 });
          useStore.getState().addCoins(MONSTER_REWARD + MASTER_BONUS, "복습 완전 정복! 🏆");
        } else {
          const step = card.step + 1;
          set({ cards: { ...rest, [key]: { date: inDays(REVIEW_DAYS[step]), step } } });
          useStore.getState().addCoins(MONSTER_REWARD, "복습 몬스터를 이겼어요! 👾");
        }
      },
    }),
    { name: "metaverse-academy-review-v1", partialize: (s) => ({ cards: s.cards, mastered: s.mastered }) },
  ),
);

/* ------------------------------------------------------------------ */
/* Which monsters are out today                                        */
/* ------------------------------------------------------------------ */

type Source = { q: QuizQuestion; kind: CourseKind; from: string };
export type Monster = Source & { key: string; step: number; last: boolean };

const animalName = (id: AnimalKind) => ANIMALS.find((a) => a.id === id)!.name;
const sources = new WeakMap<Content, Map<string, Source>>();
function sourcesOf(content: Content) {
  let map = sources.get(content);
  if (!map) {
    map = new Map();
    for (const c of courseList(content)) {
      const kind = courseKind(c.id);
      for (const q of c.finalExam) map.set(questionKey(q), { q, kind, from: `${c.title} 기말 시험` });
      for (const l of c.lessons) for (const q of l.quiz) map.set(questionKey(q), { q, kind, from: `${c.title} · ${l.title}` });
    }
    for (const b of BOOKS)
      for (const p of b.picks) {
        const q = asQuiz(p);
        map.set(questionKey(q), { q, kind: "english", from: `그림책 · ${b.ko}` });
      }
    for (const a of ANIMALS) {
      const q = zooQuiz(a.id, animalName);
      map.set(questionKey(q), { q, kind: "english", from: `동물 관찰 카드 · ${a.name}` });
    }
    sources.set(content, map);
  }
  return map;
}

/** `waiting`: every monster due today, longest-waiting first. `next`: the day the next one comes. */
export function useMonsters(): { waiting: Monster[]; next: string | null } {
  const cards = useReview((s) => s.cards);
  const content = useContent((s) => s.content);
  const [day, setDay] = useState(() => today());
  useEffect(() => {
    // a new day can start while the page is open
    const t = setInterval(() => setDay(today()), 30_000);
    return () => clearInterval(t);
  }, []);
  return useMemo(() => {
    const known = sourcesOf(content);
    // a question removed in /admin has no source, so its card just stays asleep
    const list = Object.entries(cards)
      .filter(([key]) => known.has(key))
      .sort(([a, x], [b, y]) => x.date.localeCompare(y.date) || a.localeCompare(b));
    return {
      waiting: list
        .filter(([, c]) => c.date <= day)
        .map(([key, c]) => ({ ...known.get(key)!, key, step: c.step, last: isLastStep(c.step) })),
      next: list.find(([, c]) => c.date > day)?.[1].date ?? null,
    };
  }, [cards, content, day]);
}

export function daysUntil(date: string) {
  const at = (s: string) => new Date(`${s}T12:00:00`).getTime();
  return Math.round((at(date) - at(today())) / 86_400_000);
}

export const monsterName = (kind: CourseKind) => (kind === "english" ? "헷갈몽" : "버그몽");
