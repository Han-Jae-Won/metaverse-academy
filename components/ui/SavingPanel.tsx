"use client";

import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { useEcon } from "@/lib/econ";
import { starsOf } from "@/lib/cookRecipes";
import { Stars } from "./cookParts";
import { DecadePanel } from "./DecadePanel";
import { CoinsLeft } from "./econParts";
import { Modal } from "./Modal";
import { MonthPanel } from "./MonthPanel";

const GAMES = [
  { id: "month", emoji: "✉️", ko: "한 달 살림", line: "월급을 봉투 세 개에 나누고, 한 달 동안 생기는 일을 겪어요" },
  { id: "decade", emoji: "🌱", ko: "10년 모으기", line: "예금과 투자에 나누어 담고 10년을 지내 봐요" },
] as const;

/** The practice house: one month first, then ten years. */
export function SavingPanel() {
  const [game, setGame] = useState<"month" | "decade" | null>(null);
  const best = useEcon((s) => s.best);
  if (game === "month") return <MonthPanel onBack={() => setGame(null)} />;
  if (game === "decade") return <DecadePanel onBack={() => setGame(null)} />;
  return (
    <Modal title="살림·모으기 연습실">
      <div className="grid gap-2.5">
        {GAMES.map((g) => (
          <button key={g.id} data-econ={g.id} onClick={() => setGame(g.id)} className="flex min-h-20 w-full items-center gap-4 rounded-2xl bg-slate-100 px-4 py-3 text-left transition hover:bg-slate-200">
            <span className="text-4xl leading-none" aria-hidden>
              {g.emoji}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-lg font-bold text-ink">{g.ko}</span>
              <span className="block break-keep text-[15px] text-slate-600">{g.line}</span>
              {best[g.id] !== undefined && <Stars n={starsOf(best[g.id]!)} className="mt-1" />}
            </span>
            <ChevronRight className="shrink-0 text-slate-400" />
          </button>
        ))}
      </div>
      <CoinsLeft />
    </Modal>
  );
}
