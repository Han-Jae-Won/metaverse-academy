"use client";

import { useState } from "react";
import type { QuizQuestion } from "@/lib/courses";
import { shuffle } from "@/lib/games";
import { REVIEW_DAYS, useReview } from "@/lib/review";
import { Button, ProgressBar } from "./Modal";
import { QuestionText } from "./QuestionText";

/** Same question with its choices in random order, so the right answer isn't always in the same spot. */
export function mixChoices(q: QuizQuestion): QuizQuestion {
  const order = shuffle(q.choices.map((_, i) => i));
  return { ...q, choices: order.map((i) => q.choices[i]), answer: order.indexOf(q.answer) };
}

/** The answer buttons. Once one is picked, they show which was right. */
export function Choices({ q, picked, onPick }: { q: QuizQuestion; picked: number | null; onPick: (i: number) => void }) {
  return (
    <div className="grid gap-2">
      {q.choices.map((c, ci) => {
        let style = "border-slate-200 hover:border-sky-400 hover:bg-sky-50";
        if (picked !== null) {
          if (ci === q.answer) style = "border-emerald-500 bg-emerald-50";
          else if (ci === picked) style = "border-rose-400 bg-rose-50";
          else style = "border-slate-200 opacity-60";
        }
        return (
          <button
            key={ci}
            disabled={picked !== null}
            onClick={() => onPick(ci)}
            className={`rounded-xl border-2 px-4 py-3 text-left font-medium text-slate-700 transition ${style}`}
          >
            <span className="mr-2 font-bold text-slate-400">{String.fromCharCode(65 + ci)}.</span>
            <span className="font-mono-ish">{c}</span>
          </button>
        );
      })}
    </div>
  );
}

/** One question at a time with instant feedback. Calls onFinish with the number of correct answers. */
export function Quiz({
  questions: source,
  onFinish,
  title,
}: {
  questions: QuizQuestion[];
  onFinish: (correct: number) => void;
  title?: string;
}) {
  const [questions] = useState(() => source.map(mixChoices));
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);
  const miss = useReview((s) => s.miss);
  const q = questions[i];
  const isRight = picked !== null && picked === q.answer;

  const next = () => {
    const c = correct + (isRight ? 1 : 0);
    if (i + 1 >= questions.length) {
      onFinish(c);
      return;
    }
    setCorrect(c);
    setI(i + 1);
    setPicked(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-sm text-slate-500">
        <span>{title ?? "퀴즈"}</span>
        <span>
          {i + 1} / {questions.length}
        </span>
      </div>
      <ProgressBar value={i / questions.length} color="bg-violet-500" />
      <QuestionText key={i} q={q} answered={picked !== null} />
      <Choices
        q={q}
        picked={picked}
        onPick={(ci) => {
          setPicked(ci);
          if (ci !== q.answer) miss(q);
        }}
      />
      {picked !== null && (
        <div className={`rounded-xl p-3 ${isRight ? "bg-emerald-50 text-emerald-800" : "bg-rose-50 text-rose-800"}`}>
          {isRight ? "정답이에요! 🎉" : `아쉬워요. 정답은 ${String.fromCharCode(65 + q.answer)}예요.`}
          {q.explain && <div className="mt-1 text-sm">{q.explain}</div>}
          {!isRight && <div className="mt-1 text-sm">👾 {REVIEW_DAYS[0]}일 뒤 캠퍼스에 복습 몬스터로 나타나요. 이기면 코인을 받아요!</div>}
        </div>
      )}
      <div className="flex justify-end">
        <Button onClick={next} disabled={picked === null}>
          {i + 1 >= questions.length ? "결과 보기" : "다음 문제"}
        </Button>
      </div>
    </div>
  );
}
