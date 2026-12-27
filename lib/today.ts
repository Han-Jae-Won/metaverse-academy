import type { Course, CourseId, Lesson } from "./courses/types";
import type { Stop } from "./roadmap";

/**
 * "오늘은 이것 하나": the single thing the entrance page suggests to someone who has been here before.
 * No other imports, so scripts/today.test.mjs can run it.
 */
export type NextLesson = { courseId: CourseId; lesson: Lesson };
export type TodayPick = { kind: "monster"; count: number } | { kind: "study"; stop: Stop } | { kind: "plant" } | { kind: "festival" } | { kind: "treasure"; left: number };

type Done = Record<string, true>;

/** The lesson to hear next in a hall: finish a course already begun before opening another. */
export function nextLesson(courses: Record<CourseId, Course>, ids: CourseId[], done: Done): NextLesson | null {
  const open = ids.map((id) => courses[id]).filter((c) => c?.lessons.some((l) => !done[l.id]));
  const course = open.find((c) => c.lessons.some((l) => done[l.id])) ?? open[0];
  return course ? { courseId: course.id, lesson: course.lessons.find((l) => !done[l.id])! } : null;
}

/** Mistakes due for review come first, then one lesson (or the exam at the end of a course) a day, then the plant in the science lab, then the festival while one is on, then a walk to find treasure. */
export function pickToday(s: { monsters: number; stop: Stop | null; heardToday: boolean; plantWaits: boolean; festivalWaits: boolean; treasuresLeft: number }): TodayPick | null {
  if (s.monsters > 0) return { kind: "monster", count: s.monsters };
  if (s.stop && !s.heardToday) return { kind: "study", stop: s.stop };
  if (s.plantWaits) return { kind: "plant" };
  if (s.festivalWaits) return { kind: "festival" };
  if (s.treasuresLeft > 0) return { kind: "treasure", left: s.treasuresLeft };
  return s.stop && { kind: "study", stop: s.stop };
}
