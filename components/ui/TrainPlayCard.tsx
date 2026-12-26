"use client";

import dynamic from "next/dynamic";
import { useContent } from "@/lib/content-client";
import { progressOf, useStore } from "@/lib/store";
import { useTrainNotes } from "@/lib/trainNotes";
import { TRAIN_BONUS, TRAIN_MISSIONS, TRAIN_REWARD } from "@/lib/trainPlay";

export const TrainPlay = dynamic(() => import("./TrainPlay").then((m) => m.TrainPlay), { ssr: false });

/** Opens the train play. It waits until every lesson of the first Python course is done. */
export function TrainPlayCard({ onStart }: { onStart: () => void }) {
  const completed = useStore((s) => s.completedLessons);
  const course = useContent((s) => s.content.courses.python);
  const done = useTrainNotes((s) => s.done);
  const open = progressOf("python", completed) === 1;
  const heard = course.lessons.filter((l) => completed[l.id]).length;
  return (
    <button onClick={onStart} disabled={!open} className="flex min-h-16 w-full items-center gap-3 rounded-2xl border border-accent/40 bg-accent/5 px-4 py-3 text-left transition enabled:hover:border-accent disabled:border-slate-200 disabled:bg-slate-50">
      <span className={`text-3xl ${open ? "" : "opacity-50 grayscale"}`}>🚂</span>
      <span className="min-w-0 flex-1">
        <span className="block font-bold text-ink">기차 명령 놀이</span>
        <span className="block break-keep text-sm text-slate-600">{open ? "파이썬 한 줄로 기차를 출발시키고 멈춰 보세요" : `‘${course.title}’을 모두 들으면 열려요 (${heard} / ${course.lessons.length}강)`}</span>
      </span>
      {open && <span className="shrink-0 text-sm font-bold text-accent">{done.length ? `${done.length} / ${TRAIN_MISSIONS.length}` : `+${TRAIN_REWARD * TRAIN_MISSIONS.length + TRAIN_BONUS}`}</span>}
    </button>
  );
}
