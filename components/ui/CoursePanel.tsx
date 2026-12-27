"use client";

import { useEffect, useState } from "react";
import { useArrival } from "@/lib/arrival";
import { firstLessonStep } from "@/lib/first-visit";
import { useRetention } from "@/lib/retention";
import { courseKind, courseLanguage, type CourseId, type Lesson } from "@/lib/courses";
import { useContent } from "@/lib/content-client";
import { PhraseList } from "./Listen";
import { progressOf, useStore } from "@/lib/store";
import { Button, Modal, ProgressBar } from "./Modal";
import { Quiz } from "./Quiz";
import { TrainPlay, TrainPlayCard } from "./TrainPlayCard";
import { PythonRunner } from "./PythonRunner";
import { SqlRunner, ZooTables } from "./SqlRunner";

/** The course building: pick one of the hall's courses (if it has several), then its lessons. */
export function CoursePanel({ courseIds }: { courseIds: CourseId[] }) {
  // picked on the entrance page: open that lesson right away, this once
  const [start] = useState(() => useArrival.getState().start);
  useEffect(() => useArrival.setState({ start: null }), []);
  const [picked, setPicked] = useState<CourseId | null>(start?.courseId ?? (courseIds.length === 1 ? courseIds[0] : null));
  if (picked) return <CourseView courseId={picked} first={start?.courseId === picked ? start.lesson : undefined} onBack={courseIds.length > 1 ? () => setPicked(null) : undefined} />;
  return <CoursePicker courseIds={courseIds} onPick={setPicked} />;
}

function CoursePicker({ courseIds, onPick }: { courseIds: CourseId[]; onPick: (id: CourseId) => void }) {
  const courses = useContent((s) => s.content.courses);
  const completed = useStore((s) => s.completedLessons);
  const certs = useStore((s) => s.certificates);
  return (
    <Modal title="📚 어떤 과정을 들을까요?">
      <p className="mb-4 text-slate-600">이 강의동에서는 {courseIds.length}개 과정을 들을 수 있어요. 순서는 자유예요.</p>
      <div className="grid gap-3">
        {courseIds.map((id) => {
          const c = courses[id];
          if (!c) return null;
          const p = progressOf(id, completed);
          return (
            <button
              key={id}
              onClick={() => onPick(id)}
              className="rounded-2xl border-2 border-slate-100 p-4 text-left transition hover:border-sky-300 hover:bg-sky-50"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-lg font-bold text-slate-800">
                  {c.emoji} {c.title}
                </span>
                <span className="shrink-0 text-sm font-semibold text-slate-500">{certs[id] ? "🎓 수료" : `${c.lessons.length}강 · ${Math.round(p * 100)}%`}</span>
              </div>
              <p className="mt-1 text-sm text-slate-600">{c.description}</p>
              <div className="mt-3">
                <ProgressBar value={p} color={courseKind(id) === "english" ? "bg-sky-500" : "bg-amber-500"} />
              </div>
            </button>
          );
        })}
      </div>
    </Modal>
  );
}

/** Something to play with that goes with a course. */
const EXTRAS: Partial<Record<CourseId, { panel: string; emoji: string; title: string; line: string }>> = {
  "python-play": { panel: "code:turtle", emoji: "🐢", title: "거북이 그림 공방", line: "반복문과 함수로 별, 꽃, 눈꽃을 그려요" },
  algorithm: { panel: "code:algo", emoji: "📊", title: "눈으로 보는 알고리즘", line: "막대가 정렬되고 길을 찾아가는 모습을 봐요" },
};

function CourseView({ courseId, first, onBack }: { courseId: CourseId; first?: Lesson; onBack?: () => void }) {
  const course = useContent((s) => s.content.courses[courseId]);
  const passPct = useContent((s) => Math.round(s.content.settings.finalPassRatio * 100));
  const completed = useStore((s) => s.completedLessons);
  const setPanel = useStore((s) => s.setPanel);
  const [lesson, setLesson] = useState<Lesson | null>(first ?? null);
  const progress = progressOf(courseId, completed);
  const [driving, setDriving] = useState(false);

  if (driving) return <TrainPlay onBack={() => setDriving(false)} />;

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
        <ProgressBar value={progress} color={courseKind(courseId) === "english" ? "bg-sky-500" : "bg-amber-500"} />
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
      {courseId === "python" && (
        <div className="mt-4">
          <TrainPlayCard onStart={() => setDriving(true)} />
        </div>
      )}
      {EXTRAS[courseId] && (
        <button onClick={() => setPanel(EXTRAS[courseId]!.panel)} className="mt-4 flex min-h-14 w-full items-center gap-3 rounded-2xl bg-slate-100 px-4 py-3 text-left transition hover:bg-slate-200">
          <span className="text-2xl">{EXTRAS[courseId]!.emoji}</span>
          <span className="min-w-0">
            <span className="block font-bold text-ink">{EXTRAS[courseId]!.title}</span>
            <span className="block break-keep text-sm text-slate-600">{EXTRAS[courseId]!.line}</span>
          </span>
        </button>
      )}
      {onBack && (
        <div className="mt-4">
          <Button variant="ghost" onClick={onBack}>
            ← 다른 과정 보기
          </Button>
        </div>
      )}
    </Modal>
  );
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
  const sql = courseLanguage(courseId) === "sql";
  const isLast = content.courses[courseId].lessons.at(-1)?.id === lesson.id;

  useEffect(() => {
    if (mode !== "result") firstLessonStep(mode === "quiz" ? "quiz" : "lesson");
  }, [mode]);

  if (mode === "quiz") {
    return (
      <Quiz
        key={lesson.id}
        title={`${lesson.title} 퀴즈`}
        questions={lesson.quiz}
        onFinish={(c) => {
          setScore(c);
          if (c >= PASS_LESSON_QUIZ) {
            completeLesson(lesson.id);
            firstLessonStep("done");
            useRetention.getState().learn();
          }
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

      {lesson.keyPoints && lesson.keyPoints.length > 0 && (
        <div className="rounded-2xl border-2 border-violet-100 bg-violet-50 p-4">
          <h3 className="mb-2 font-bold text-violet-900">📌 핵심 정리</h3>
          <ul className="list-disc space-y-1 pl-5 text-slate-700">
            {lesson.keyPoints.map((k) => (
              <li key={k}>{k}</li>
            ))}
          </ul>
        </div>
      )}

      {lesson.examples && (
        <div className="rounded-2xl bg-sky-50 p-4">
          <h3 className="mb-2 font-bold text-sky-900">예문 (🔊 눌러서 듣기)</h3>
          <PhraseList items={lesson.examples} />
        </div>
      )}

      {sql && <ZooTables />}

      {lesson.code && (
        <div>
          <h3 className="mb-2 font-bold text-slate-800">예제 코드 (직접 고쳐서 실행해 보세요)</h3>
          {sql ? <SqlRunner key={lesson.id + "-ex"} initial={lesson.code} /> : <PythonRunner key={lesson.id + "-ex"} initial={lesson.code} />}
        </div>
      )}

      {lesson.practice && (
        <div>
          <h3 className="mb-1 font-bold text-slate-800">✏️ 실습 과제</h3>
          <p className="mb-2 text-slate-600">{lesson.practice.task}</p>
          {sql ? (
            <SqlRunner key={lesson.id + "-pr"} initial={lesson.practice.starter} expected={lesson.practice.expectedOutput} />
          ) : (
            <PythonRunner key={lesson.id + "-pr"} initial={lesson.practice.starter} expected={lesson.practice.expectedOutput} />
          )}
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
