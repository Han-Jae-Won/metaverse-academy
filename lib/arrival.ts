import { create } from "zustand";
import type { NextLesson } from "./today";

/** What someone picked on the entrance page, carried out once the campus has opened. */
export type Arrival = { kind: "course"; start: NextLesson | null } | { kind: "monster" } | { kind: "plant" } | { kind: "treasure" } | { kind: "landmark"; id: string };

export const useArrival = create<{
  waiting: Arrival | null;
  /** This visit began with a pick, so the daily window waits until that is over. */
  guided: boolean;
  /** Lesson the course window opens with. */
  start: NextLesson | null;
}>(() => ({ waiting: null, guided: false, start: null }));
