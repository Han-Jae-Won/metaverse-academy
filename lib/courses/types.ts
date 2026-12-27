export type QuizQuestion = {
  q: string;
  choices: string[];
  answer: number; // index into choices
  explain?: string;
  /** English to be heard before answering; its text stays covered until then. A conversation has one "W: ..." or "M: ..." per line. */
  listen?: string;
  /** English to read with the question: a notice, an email, or a sentence with a blank. */
  passage?: string;
};

export type Practice = {
  task: string;
  starter: string;
  expectedOutput: string; // compared after trimming each line
};

export type Lesson = {
  id: string;
  title: string;
  /** Short paragraphs of explanation. */
  body: string[];
  /** "핵심 정리": one-line takeaways shown in a box under the explanation. */
  keyPoints?: string[];
  /** English: example sentences (en / ko). */
  examples?: { en: string; ko: string }[];
  /** Python: runnable example code. */
  code?: string;
  practice?: Practice;
  quiz: QuizQuestion[];
};

export type CourseId = "english" | "python" | "english-talk" | "english-grammar" | "english-toeic" | "python-play" | "algorithm" | "sql";

/** English-style courses show example sentences; Python-style courses show runnable code. */
export type CourseKind = "english" | "python";

export function courseKind(id: CourseId): CourseKind {
  return id.startsWith("english") ? "english" : "python";
}

/** What the examples and practices of a "python" course are written in. */
export const courseLanguage = (id: CourseId): "python" | "sql" => (id === "sql" ? "sql" : "python");

export type Course = {
  id: CourseId;
  title: string;
  emoji: string;
  description: string;
  lessons: Lesson[];
  finalExam: QuizQuestion[];
};
