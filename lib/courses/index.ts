import { english } from "./english";
import { python } from "./python";
import type { Course, CourseId } from "./types";

export const COURSES: Record<CourseId, Course> = { english, python };
export const COURSE_LIST: Course[] = [english, python];

export const PASS_LESSON_QUIZ = 2; // of 3
export const PASS_FINAL_RATIO = 0.7;

export type { Course, CourseId, Lesson, QuizQuestion, Practice } from "./types";
