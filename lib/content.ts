/**
 * Course content that admins can edit at /admin.
 * The defaults below ship with the site; once an admin saves, the saved copy (Vercel Blob) wins.
 */
import { english } from "./courses/english";
import { python } from "./courses/python";
import { englishTalk } from "./courses/english-talk";
import { englishGrammar } from "./courses/english-grammar";
import { englishToeic } from "./courses/english-toeic";
import { pythonPlay } from "./courses/python-play";
import { algorithm } from "./courses/algorithm";
import { sql } from "./courses/sql";
import type { Course, CourseId, QuizQuestion } from "./courses/types";

export type Settings = {
  /** Correct answers needed (out of each lesson quiz) to complete a lesson. */
  lessonPassCount: number;
  /** 0..1 share of final-exam questions needed for the certificate. */
  finalPassRatio: number;
  /** How many questions the final exam draws from the pool (0 = all). */
  finalQuestionCount: number;
  lessonReward: number;
  courseReward: number;
};

export type Content = {
  version: 1;
  updatedAt: string | null;
  settings: Settings;
  courses: Record<CourseId, Course>;
};

export const COURSE_IDS: CourseId[] = ["english", "english-talk", "english-grammar", "english-toeic", "python", "python-play", "algorithm", "sql"];
export const isCourseId = (v: unknown): v is CourseId => COURSE_IDS.includes(v as CourseId);

export const DEFAULT_CONTENT: Content = {
  version: 1,
  updatedAt: null,
  settings: { lessonPassCount: 3, finalPassRatio: 0.7, finalQuestionCount: 10, lessonReward: 20, courseReward: 100 },
  courses: { english, python, "english-talk": englishTalk, "english-grammar": englishGrammar, "english-toeic": englishToeic, "python-play": pythonPlay, algorithm, sql },
};

function checkQuestions(where: string, qs: unknown, errors: string[]) {
  if (!Array.isArray(qs)) return errors.push(`${where}: 문제 목록이 없어요.`);
  (qs as QuizQuestion[]).forEach((q, i) => {
    const w = `${where} ${i + 1}번`;
    if (!q || typeof q.q !== "string" || !q.q.trim()) errors.push(`${w}: 문제 내용이 비었어요.`);
    if (!Array.isArray(q?.choices) || q.choices.length < 2) errors.push(`${w}: 보기가 2개 이상 필요해요.`);
    else if (q.choices.some((c) => typeof c !== "string" || !c.trim())) errors.push(`${w}: 빈 보기가 있어요.`);
    if (typeof q?.answer !== "number" || q.answer < 0 || q.answer >= (q?.choices?.length ?? 0)) errors.push(`${w}: 정답을 골라 주세요.`);
    if ([q?.listen, q?.passage].some((t) => t !== undefined && typeof t !== "string")) errors.push(`${w}: 듣기나 지문 형식이 올바르지 않아요.`);
  });
}

/** Returns a list of human-readable problems; empty means the content is usable. */
export function validateContent(c: unknown): string[] {
  const errors: string[] = [];
  const x = c as Content;
  if (!x || typeof x !== "object" || !x.settings || !x.courses) return ["형식이 올바르지 않아요."];
  const s = x.settings;
  if (!(s.lessonPassCount >= 0)) errors.push("설정: 강의 통과 기준이 올바르지 않아요.");
  if (!(s.finalPassRatio > 0 && s.finalPassRatio <= 1)) errors.push("설정: 기말 합격 점수는 1~100점 사이여야 해요.");
  if (!(s.finalQuestionCount >= 0)) errors.push("설정: 기말 문항 수가 올바르지 않아요.");
  if (!(s.lessonReward >= 0) || !(s.courseReward >= 0)) errors.push("설정: 코인 보상이 올바르지 않아요.");
  for (const id of COURSE_IDS) {
    const course = x.courses[id];
    if (!course) {
      errors.push(`${id} 과정이 없어요.`);
      continue;
    }
    const name = course.title || id;
    if (!course.title?.trim()) errors.push(`${id}: 과정 이름이 비었어요.`);
    if (!Array.isArray(course.lessons) || course.lessons.length === 0) errors.push(`${name}: 강의가 1개 이상 필요해요.`);
    const ids = new Set<string>();
    (course.lessons ?? []).forEach((l, i) => {
      const w = `${name} ${i + 1}번째 강의`;
      if (!l.id || ids.has(l.id)) errors.push(`${w}: 강의 ID가 비었거나 겹쳐요.`);
      ids.add(l.id);
      if (!l.title?.trim()) errors.push(`${w}: 제목이 비었어요.`);
      if (!Array.isArray(l.body)) errors.push(`${w}: 본문 형식이 올바르지 않아요.`);
      checkQuestions(`${w} 퀴즈`, l.quiz, errors);
 if (Array.isArray(l.quiz) && l.quiz.length === 0) errors.push(`${w}: 퀴즈가 1문제 이상 필요해요.`);
      if (l.practice && (!l.practice.task?.trim() || typeof l.practice.expectedOutput !== "string"))
        errors.push(`${w}: 실습 과제의 설명과 기대 출력을 채워 주세요.`);
    });
    checkQuestions(`${name} 기말 시험`, course.finalExam, errors);
    if (Array.isArray(course.finalExam) && course.finalExam.length === 0) errors.push(`${name}: 기말 시험 문제가 1개 이상 필요해요.`);
  }
  return errors;
}

/** Fill in anything missing (e.g. settings added in a later version) from the defaults. */
export function normalizeContent(c: Partial<Content> | null | undefined): Content {
  if (!c || !c.courses) return DEFAULT_CONTENT;
  return {
    version: 1,
    updatedAt: c.updatedAt ?? null,
    settings: { ...DEFAULT_CONTENT.settings, ...(c.settings ?? {}) },
    courses: { ...DEFAULT_CONTENT.courses, ...c.courses },
  };
}
