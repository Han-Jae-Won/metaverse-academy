import { learnStreak } from "../streak";

export function today(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Days in a row up to today, or yesterday while today isn't over. Counted the same way for visits and for learning. */
export const streak = (days: string[]): number => learnStreak(days, today());
