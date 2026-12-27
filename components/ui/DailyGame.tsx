"use client";

import { today } from "@/lib/store";
import { Button } from "./Modal";

/** The way into a once-a-day game, at the top of a feed window. */
export function GameCard({ emoji, title, about, last, of, coins, onStart }: { emoji: string; title: string; about: string; last: { date: string; right: number }; of: number; coins: number; onStart: () => void }) {
  const done = last.date === today();
  return (
    <button onClick={onStart} className="flex min-h-16 w-full items-center gap-3 rounded-2xl border border-accent/40 bg-accent/5 px-4 py-3 text-left transition hover:border-accent">
      <span className="text-3xl">{emoji}</span>
      <span className="min-w-0 flex-1">
        <span className="block font-bold text-ink">{title}</span>
        <span className="block break-keep text-sm text-slate-600">{done ? "오늘은 했어요. 코인은 내일 다시 받을 수 있어요." : about}</span>
      </span>
      <span className="shrink-0 text-sm font-bold text-accent">{done ? `${last.right}개 맞힘` : `+${coins * of}`}</span>
    </button>
  );
}

export function GameEnd({ right, of, paid, tomorrow, onBack }: { right: number; of: number; paid: number; tomorrow: string; onBack: () => void }) {
  return (
    <div className="py-6 text-center">
      <div className="text-5xl">{right === of ? "🎉" : "👍"}</div>
      <p className="mt-3 text-xl font-bold text-ink">{right ? `${of}개 중 ${right}개를 한 번에 맞혔어요` : `${of}개를 끝까지 풀었어요`}</p>
      <p className="mb-5 mt-1 break-keep text-slate-600">
        {paid ? `코인 ${paid}개를 받았어요. ` : right ? "오늘 코인은 이미 받았어요. " : ""}
        {tomorrow}
      </p>
      <Button onClick={onBack}>돌아가기</Button>
    </div>
  );
}
