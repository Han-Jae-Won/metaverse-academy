"use client";

import { useState } from "react";
import type { CourseId, Lesson } from "@/lib/courses";
import { useContent } from "@/lib/content-client";
import { progressOf, useStore } from "@/lib/store";
import { Button, Modal, ProgressBar } from "./Modal";
import { Quiz } from "./Quiz";
import { PythonRunner } from "./PythonRunner";

export function CoursePanel({ courseId }: { courseId: CourseId }) {
  const course = useContent((s) => s.content.courses[courseId]);
  const passPct = useContent((s) => Math.round(s.content.settings.finalPassRatio * 100));
  const completed = useStore((s) => s.completedLessons);
  const setPanel = useStore((s) => s.setPanel);
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const progress = progressOf(courseId, completed);

  if (lesson) {
    return (
      <Modal title={`${course.emoji} ${lesson.title}`} wide>
        <LessonView
          lesson={lesson}
          courseId={courseId}
          onBack={() => setLesson(null)}
          onNext={() => {
            const idx = course.lessons.findIndex((l) => l.id === lesson.id);
            setLesson(course.lessons[idx + 1] ?? null);
          }}
        />
      </Modal>
    );
  }

  return (
    <Modal title={`${course.emoji} ${course.title}`}>
      <p className="text-slate-600">{course.description}</p>
      <div className="mt-4 rounded-2xl bg-slate-50 p-4">
        <div className="mb-2 flex justify-between text-sm font-semibold text-slate-600">
          <span>진도율</span>
          <span>{Math.round(progress * 100)}%</span>
        </div>
        <ProgressBar value={progress} color={courseId === "english" ? "bg-sky-500" : "bg-amber-500"} />
      </div>
      <ol className="mt-4 space-y-2">
        {course.lessons.map((l) => (
          <li key={l.id}>
            <button
              onClick={() => setLesson(l)}
              className="flex w-full items-center justify-between rounded-xl border-2 border-slate-100 px-4 py-3 text-left font-medium text-slate-700 transition hover:border-sky-300 hover:bg-sky-50"
            >
              <span>{l.title}</span>
              <span className="text-sm">{completed[l.id] ? "✅ 완료" : "▶ 듣기"}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="mt-5 rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-800">
        {progress === 1 ? (
          <div className="flex items-center justify-between gap-3">
            <span>모든 강의를 마쳤어요! 수료증 홀에서 기말 시험을 보세요.</span>
            <Button variant="success" onClick={() => setPanel(null)}>
              캠퍼스로
            </Button>
          </div>
        ) : (
          <>모든 강의를 완료하고 수료증 홀에서 기말 시험({passPct}점 이상)을 통과하면 수료증을 받아요.</>
        )}
      </div>
    </Modal>
  );
}

function speak(text: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-US";
  u.rate = 0.9;
  window.speechSynthesis.speak(u);
}

function LessonView({
  lesson,
  courseId,
  onBack,
  onNext,
}: {
  lesson: Lesson;
  courseId: CourseId;
  onBack: () => void;
  onNext: () => void;
}) {
  const done = useStore((s) => !!s.completedLessons[lesson.id]);
  const completeLesson = useStore((s) => s.completeLesson);
  const [mode, setMode] = useState<"learn" | "quiz" | "result">("learn");
  const [score, setScore] = useState(0);
  const content = useContent((s) => s.content);
  const PASS_LESSON_QUIZ = Math.min(content.settings.lessonPassCount, lesson.quiz.length);
  const isLast = content.courses[courseId].lessons.at(-1)?.id === lesson.id;

  if (mode === "quiz") {
    return (
      <Quiz
        key={lesson.id}
        title={`${lesson.title} 퀴즈`}
        questions={lesson.quiz}
        onFinish={(c) => {
          setScore(c);
          if (c >= PASS_LESSON_QUIZ) completeLesson(lesson.id);
          setMode("result");
        }}
      />
    );
  }

  if (mode === "result") {
    const passed = score >= PASS_LESSON_QUIZ;
    return (
      <div className="space-y-4 py-6 text-center">
        <div className="text-6xl">{passed ? "🎉" : "💪"}</div>
        <p className="text-2xl font-bold text-slate-800">
          {lesson.quiz.length}문제 중 {score}문제 정답
        </p>
        <p className="text-slate-600">{passed ? `강의 완료! 코인 ${content.settings.lessonReward}개를 받았어요.` : `${PASS_LESSON_QUIZ}문제 이상 맞히면 통과예요. 다시 도전해 볼까요?`}</p>
        <div className="flex justify-center gap-2">
          <Button variant="ghost" onClick={onBack}>
            강의 목록
          </Button>
          {passed ? (
            !isLast && (
              <Button
                onClick={() => {
                  setMode("learn");
                  onNext();
                }}
              >
                다음 강의 →
              </Button>
            )
          ) : (
            <Button onClick={() => setMode("quiz")}>다시 풀기</Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="space-y-3 text-[17px] leading-relaxed text-slate-700">
        {lesson.body.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>

      {lesson.examples && (
        <div className="rounded-2xl bg-sky-50 p-4">
          <h3 className="mb-2 font-bold text-sky-900">예문 (🔊 눌러서 듣기)</h3>
          <ul className="space-y-2">
            {lesson.examples.map((ex) => (
              <li key={ex.en} className="flex items-start gap-3">
                <button
                  onClick={() => speak(ex.en)}
                  className="mt-0.5 rounded-full bg-white px-2 py-1 text-sm shadow hover:bg-sky-100"
                  aria-label="발음 듣기"
                >
                  🔊
                </button>
                <div>
                  <div className="font-semibold text-slate-800">{ex.en}</div>
                  <div className="text-sm text-slate-500">{ex.ko}</div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {lesson.code && (
        <div>
          <h3 className="mb-2 font-bold text-slate-800">예제 코드 (직접 고쳐서 실행해 보세요)</h3>
          <PythonRunner key={lesson.id + "-ex"} initial={lesson.code} />
        </div>
      )}

      {lesson.practice && (
        <div>
          <h3 className="mb-1 font-bold text-slate-800">✏️ 실습 과제</h3>
          <p className="mb-2 text-slate-600">{lesson.practice.task}</p>
          <PythonRunner key={lesson.id + "-pr"} initial={lesson.practice.starter} expected={lesson.practice.expectedOutput} />
        </div>
      )}

      <div className="flex items-center justify-between border-t border-slate-100 pt-4">
        <Button variant="ghost" onClick={onBack}>
          ← 강의 목록
        </Button>
        <div className="flex items-center gap-3">
          {done && <span className="text-sm font-semibold text-emerald-600">✅ 완료한 강의</span>}
          <Button onClick={() => setMode("quiz")}>퀴즈 풀기 ({lesson.quiz.length}문제)</Button>
        </div>
      </div>
    </div>
  );
}
