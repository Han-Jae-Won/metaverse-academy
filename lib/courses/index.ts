import { english } from "./english";
import { python } from "./python";
import { englishTalk } from "./english-talk";
import { englishGrammar } from "./english-grammar";
import { englishToeic } from "./english-toeic";
import { pythonPlay } from "./python-play";
import { algorithm } from "./algorithm";
import { sql } from "./sql";
import type { Course, CourseId } from "./types";

export const COURSES: Record<CourseId, Course> = { english, python, "english-talk": englishTalk, "english-grammar": englishGrammar, "english-toeic": englishToeic, "python-play": pythonPlay, algorithm, sql };
export const COURSE_LIST: Course[] = [english, englishTalk, englishGrammar, englishToeic, python, pythonPlay, algorithm, sql];

export const PASS_LESSON_QUIZ = 2; // of 3
export const PASS_FINAL_RATIO = 0.7;

export type { Course, CourseId, CourseKind, Lesson, QuizQuestion, Practice } from "./types";
export { courseKind, courseLanguage } from "./types";
