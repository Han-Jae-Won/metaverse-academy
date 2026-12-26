/**
 * "연속 학습일": days in a row on which something was learned. Attendance only asks for a visit; this asks for
 * a lesson quiz, a review monster, a picture book, a maths, science or story task. See `learn` in retention.ts.
 * No imports, so scripts/streak.test.mjs can run it. Days are local, written YYYY-MM-DD.
 */
export const LEARN_REWARD = 5;
export const LEARN_WEEK_REWARD = 30;
/** Every seventh day in a row pays more. */
export const learnReward = (streak: number) => (streak % 7 === 0 ? LEARN_WEEK_REWARD : LEARN_REWARD);

/** Days kept in the save. Older ones are dropped so it stays small. */
const KEEP_DAYS = 400;

function shift(day: string, by: number) {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + by)).toISOString().slice(0, 10);
}

/** Days in a row up to `today`. A day that isn't over yet doesn't break the row. */
export function learnStreak(days: string[], today: string): number {
  const learned = new Set(days);
  let day = learned.has(today) ? today : shift(today, -1);
  let n = 0;
  while (learned.has(day)) {
    n++;
    day = shift(day, -1);
  }
  return n;
}

export function addLearnDay(days: string[], today: string): string[] {
  return days.includes(today) ? days : [...days, today].sort().slice(-KEEP_DAYS);
}

export type WeekDay = { name: string; learned: boolean; when: "past" | "today" | "later" };

/** This week, Monday to Sunday. */
export function learnWeek(days: string[], today: string): WeekDay[] {
  const monday = -((new Date(`${today}T00:00:00Z`).getUTCDay() + 6) % 7);
  return [..."월화수목금토일"].map((name, i) => {
    const day = shift(today, monday + i);
    return { name, learned: days.includes(day), when: day === today ? "today" : day < today ? "past" : "later" };
  });
}
