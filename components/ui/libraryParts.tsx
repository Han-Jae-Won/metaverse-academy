"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import type { LibraryResult } from "@/lib/library";
import type { Verdict } from "@/lib/cookRecipes";
import { Stars, tock } from "./cookParts";

/** Put things in order by tapping them one after another. `right` is the right order, `shown` how they are laid out. */
export function Sequence({ right, shown, done, onDone, answer, wide, wrongSay, rightSay }: {
  right: readonly string[];
  shown: readonly string[];
  done: boolean;
  onDone?: () => void;
  answer: (v: Verdict) => void;
  /** One below the other, for whole sentences. */
  wide?: boolean;
  wrongSay: string;
  rightSay: string;
}) {
  const [placed, setPlaced] = useState(0);
  const [wrong, setWrong] = useState<string | null>(null);
  const tap = (item: string) => {
    if (item !== right[placed]) {
      setWrong(item);
      return answer({ ok: false, say: wrongSay });
    }
    setWrong(null);
    setPlaced(placed + 1);
    if (placed + 1 < right.length) return tock(420 + placed * 90);
    answer({ ok: true, say: rightSay });
    onDone?.();
  };
  return (
    <div className={`mt-3 grid gap-2 short:mt-1.5 ${wide ? "short:grid-cols-2" : "grid-cols-2 sm:grid-cols-4 short:grid-cols-4"}`} role="group" aria-label="순서대로 누르기">
      {shown.map((item) => {
        const at = right.indexOf(item);
        const set = at < placed;
        return (
          <button
            key={item}
            data-item={at}
            disabled={done || set}
            onClick={() => tap(item)}
            className={`flex items-center gap-3 rounded-xl px-4 text-left font-semibold transition ${wide ? "min-h-12 break-keep py-2" : "min-h-20 flex-col justify-center gap-1.5 py-3 text-center text-lg tabular-nums"} ${set ? "bg-emerald-700 text-white" : wrong === item ? "bg-amber-100 text-amber-950" : "bg-slate-100 text-ink hover:bg-slate-200"}`}
          >
            <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold ${set ? "bg-white text-emerald-800" : "border-2 border-dashed border-slate-400 text-transparent"}`}>{set ? at + 1 : <Check size={14} aria-hidden />}</span>
            {item}
          </button>
        );
      })}
    </div>
  );
}

export function LibraryScore({ result, best }: { result: LibraryResult; best: number }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div>
        <div className="text-3xl font-bold tabular-nums text-ink">{result.score}점</div>
        <div className="text-sm text-slate-600">최고 {best}점</div>
      </div>
      <div className="text-right">
        <Stars n={result.stars} size={30} className="justify-end" />
        <div className="mt-1 text-sm font-semibold text-amber-800">
          {result.coins > 0 ? `코인 +${result.coins}${result.all ? " (12편 모두 읽기 보너스)" : result.isNew ? " (새 이야기 보너스)" : ""}` : "오늘 코인은 다 받았어요"}
        </div>
      </div>
    </div>
  );
}
