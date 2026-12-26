import { create } from "zustand";
import type { CourseId } from "./courses/types";
import type { NextLesson } from "./today";

const CARRY_KEY = "metaverse-academy-arrival";

/** Walking into another hall loads a new page, so what to do there travels in this tab's storage. */
export function goToHall(hall: string, arrival: Arrival) {
  try {
    sessionStorage.setItem(CARRY_KEY, JSON.stringify(arrival));
  } catch {
    // storage is off: they still arrive in the right hall
  }
  window.location.href = `/campus/${hall}`;
}

export function takeCarried(): Arrival | null {
  try {
    const saved = sessionStorage.getItem(CARRY_KEY);
    sessionStorage.removeItem(CARRY_KEY);
    return JSON.parse(saved ?? "null");
  } catch {
    return null;
  }
}

/** What someone picked on the entrance page, carried out once the campus has opened. */
export type Arrival =
  | { kind: "course"; start: NextLesson | null }
  | { kind: "exam"; courseId: CourseId }
  | { kind: "monster" }
  | { kind: "plant" }
  | { kind: "treasure" }
  | { kind: "landmark"; id: string };

export const useArrival = create<{
  waiting: Arrival | null;
  /** This visit began with a pick, so the daily window waits until that is over. */
  guided: boolean;
  /** Lesson the course window opens with. */
  start: NextLesson | null;
}>(() => ({ waiting: null, guided: false, start: null }));
