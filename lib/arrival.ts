import { create } from "zustand";
import type { CourseId } from "./courses/types";
import { STORAGE_KEYS } from "./storageKeys";
import type { NextLesson } from "./today";

const CARRY_KEY = STORAGE_KEYS.arrival;

/** Walking into another hall loads a new page, so what to do there travels in this tab's storage. */
export function goToHall(hall: string, arrival: Arrival | null) {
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
  | { kind: "festival" }
  | { kind: "treasure" }
  | { kind: "landmark"; id: string };

/** Bottom-pinned active destination card (Google Maps style). */
export type ActiveDestination = {
  label: string;
  kind: Arrival["kind"];
  id?: string;
  actionLabel?: string;
};

export const useArrival = create<{
  waiting: Arrival | null;
  /** This visit began with a pick, so the daily window waits until that is over. */
  guided: boolean;
  /** Lesson the course window opens with. */
  start: NextLesson | null;
  /** Currently pinned destination card at the bottom of the screen. */
  destination: ActiveDestination | null;
  setDestination: (d: ActiveDestination | null) => void;
}>((set) => ({
  waiting: null,
  guided: false,
  start: null,
  destination: null,
  setDestination: (destination) => set({ destination }),
}));
