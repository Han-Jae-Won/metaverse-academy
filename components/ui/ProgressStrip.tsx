"use client";

import { Map } from "lucide-react";
import { courseList, useContent } from "@/lib/content-client";
import { useStore } from "@/lib/store";
import { LearnStreak } from "./LearnStreak";

/** Entrance page, for someone who has been here before: the learning streak and the way to the progress map. */
export function ProgressStrip() {
  const content = useContent((s) => s.content);
  const completed = useStore((s) => s.completedLessons);
  const all = courseList(content).flatMap((c) => c.lessons);
  return (
    <div className="mt-3 rounded-2xl bg-ink/55 p-3 backdrop-blur">
      <LearnStreak />
      <button
        onClick={() => useStore.getState().setPanel("roadmap")}
        className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-white/15 font-semibold transition hover:bg-white/25"
      >
        <Map size={18} /> 진도 지도 보기 <span className="font-normal opacity-85">{all.filter((l) => completed[l.id]).length} / {all.length}강</span>
      </button>
    </div>
  );
}
