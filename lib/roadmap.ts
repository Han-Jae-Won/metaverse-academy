import type { Course, CourseId, Lesson } from "./courses/types";

/**
 * The progress map: every lesson of every course as a stop, with the final exam as the last stop.
 * No other imports, so scripts/roadmap.test.mjs can run it.
 */
export type Stop = { courseId: CourseId; done: boolean } & ({ kind: "lesson"; lesson: Lesson } | { kind: "exam"; open: boolean });
export type Road = { course: Course; stops: Stop[]; lessonsDone: number };

type Done = Record<string, true>;
type Certs = Partial<Record<CourseId, unknown>>;

export const stopKey = (s: Stop) => `${s.courseId}/${s.kind === "lesson" ? s.lesson.id : "exam"}`;

export function roadOf(course: Course, done: Done, certs: Certs): Road {
  const lessonsDone = course.lessons.filter((l) => done[l.id]).length;
  return {
    course,
    lessonsDone,
    stops: [
      ...course.lessons.map((lesson): Stop => ({ kind: "lesson", courseId: course.id, lesson, done: !!done[lesson.id] })),
      { kind: "exam", courseId: course.id, done: !!certs[course.id], open: lessonsDone === course.lessons.length },
    ],
  };
}

/** Where to go next: finish a course already begun, exam included, before opening another. `roads` come in order of preference. */
export function nextStop(roads: Road[]): Stop | null {
  const open = roads.filter((r) => r.stops.some((s) => !s.done));
  const road = open.find((r) => r.lessonsDone > 0) ?? open[0];
  return road?.stops.find((s) => !s.done) ?? null;
}
