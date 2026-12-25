import type { Course, CourseId, Lesson } from "./courses/types";

/**
 * "오늘은 이것 하나": the single thing the entrance page suggests to someone who has been here before.
 * No other imports, so scripts/today.test.mjs can run it.
 */
export type NextLesson = { courseId: CourseId; lesson: Lesson };
export type TodayPick = { kind: "monster"; count: number } | ({ kind: "lesson" } & NextLesson) | { kind: "plant" } | { kind: "treasure"; left: number };

type Done = Record<string, true>;

/** The lesson to hear next in a hall: finish a course already begun before opening another. */
export function nextLesson(courses: Record<CourseId, Course>, ids: CourseId[], done: Done): NextLesson | null {
  const open = ids.map((id) => courses[id]).filter((c) => c?.lessons.some((l) => !done[l.id]));
  const course = open.find((c) => c.lessons.some((l) => done[l.id])) ?? open[0];
  return course ? { courseId: course.id, lesson: course.lessons.find((l) => !done[l.id])! } : null;
}

/** Mistakes due for review come first, then one lesson a day, then the plant in the science lab, then a walk to find treasure. */
export function pickToday(s: { monsters: number; lesson: NextLesson | null; heardToday: boolean; plantWaits: boolean; treasuresLeft: number }): TodayPick | null {
  if (s.monsters > 0) return { kind: "monster", count: s.monsters };
  if (s.lesson && !s.heardToday) return { kind: "lesson", ...s.lesson };
  if (s.plantWaits) return { kind: "plant" };
  if (s.treasuresLeft > 0) return { kind: "treasure", left: s.treasuresLeft };
  return s.lesson && { kind: "lesson", ...s.lesson };
}
