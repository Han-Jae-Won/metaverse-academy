"use client";

import { PIECES, festivalOn } from "@/lib/festival";
import { foundToday, stampedToday, useFestival } from "@/lib/festivalNotes";
import { today, useStore } from "@/lib/store";
import { ProgressBar } from "./Modal";

/** In the profile card while a festival is on: today's pieces. Opens the festival window. */
export function FestivalLine() {
  const f = festivalOn(today());
  const got = useFestival(foundToday).length;
  const stamped = useFestival(stampedToday);
  if (!f) return null;
  return (
    <button onClick={() => useStore.getState().setPanel("festival")} className="block w-full rounded text-left hover:opacity-80">
      <span className="flex justify-between text-xs font-semibold text-slate-600">
        <span>
          {f.emoji} {f.name}
        </span>
        <span>{stamped ? "오늘 도장 받음" : got === PIECES ? "퀴즈 풀기 →" : `${got} / ${PIECES}`}</span>
      </span>
      <ProgressBar value={got / PIECES} color="bg-accent" />
    </button>
  );
}
