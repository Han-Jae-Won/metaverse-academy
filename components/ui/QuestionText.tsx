"use client";

import { useEffect, useState } from "react";
import { Eye, Turtle, Volume2 } from "lucide-react";
import type { QuizQuestion } from "@/lib/courses";
import { scriptLines } from "@/lib/script";
import { speakScript, stopSpeaking } from "@/lib/speech";
import { SLOW_RATE } from "./Listen";

/** What a question asks, with the English to hear or read for it. Give it a `key` per question. */
export function QuestionText({ q, answered }: { q: QuizQuestion; answered: boolean }) {
  return (
    <div className="space-y-3">
      {q.listen && <Listening script={q.listen} answered={answered} />}
      {q.passage && (
        <div lang="en" className="whitespace-pre-line rounded-2xl border border-slate-200 bg-slate-50 p-4 text-[17px] leading-relaxed text-slate-800">
          {q.passage}
        </div>
      )}
      <p className="whitespace-pre-line text-lg font-semibold text-slate-800">{q.q}</p>
    </div>
  );
}

const SMALL = "inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-full border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50";

/** The words stay covered until the answer is picked. "글로 보기" is there for devices without an English voice and for people who can't hear it. */
function Listening({ script, answered }: { script: string; answered: boolean }) {
  const [playing, setPlaying] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => stopSpeaking, []);
  const play = (rate?: number) => {
    setPlaying(true);
    speakScript(script, rate, () => setPlaying(false));
  };
  const shown = open || answered;
  return (
    <div className="rounded-2xl bg-sky-50 p-4">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => play()} data-listen="play" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-4 font-semibold text-white hover:brightness-110">
          <Volume2 size={20} className={playing ? "animate-pulse" : ""} /> {playing ? "처음부터 다시" : "소리 듣기"}
        </button>
        <button type="button" onClick={() => play(SLOW_RATE)} data-listen="slow" className={SMALL}>
          <Turtle size={17} className="shrink-0 text-accent" /> 천천히 듣기
        </button>
        {!shown && (
          <button type="button" onClick={() => setOpen(true)} data-listen="text" className={SMALL}>
            <Eye size={17} className="shrink-0 text-accent" /> 글로 보기
          </button>
        )}
      </div>
      {shown && (
        <div lang="en" className="mt-3 space-y-1 text-slate-800">
          {scriptLines(script).map((l, i) => (
            <p key={i}>
              {l.who && <b className="mr-1.5 text-sky-800">{l.who}:</b>}
              {l.text}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}
