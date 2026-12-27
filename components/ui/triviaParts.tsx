"use client";

import { COINS_PER_STAR, roundsLeft, useTrivia, type TriviaResult } from "@/lib/trivia";
import { fieldOf } from "@/lib/triviaCards";
import { Stars } from "./cookParts";
import { Button } from "./Modal";

/** One game to pick, with how it went so far. */
export function GameRow({ id, emoji, name, line, note, onClick }: { id: string; emoji: string; name: string; line: string; note?: React.ReactNode; onClick: () => void }) {
  return (
    <button data-trivia={id} onClick={onClick} className="flex min-h-[4.5rem] items-center gap-3.5 rounded-2xl bg-slate-100 px-4 py-2.5 text-left transition hover:bg-slate-200">
      <span className="text-3xl leading-none">{emoji}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-[17px] font-bold text-ink">{name}</span>
        <span className="mt-0.5 block break-keep text-sm text-slate-600">{line}</span>
      </span>
      {note}
    </button>
  );
}

export function CoinsLeft() {
  const left = useTrivia(roundsLeft);
  return <p className="mt-4 text-sm font-semibold text-slate-600">{left > 0 ? `별 하나에 코인 ${COINS_PER_STAR}개 · 오늘 ${left}번 남음` : "오늘 별 코인은 다 받았어요"}</p>;
}

export function TriviaScore({ result, best }: { result: TriviaResult; best: number }) {
  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-3xl font-bold tabular-nums text-ink">{result.score}점</div>
          <div className="text-sm text-slate-600">최고 {best}점</div>
        </div>
        <div className="text-right">
          <Stars n={result.stars} size={30} className="justify-end" />
          <div className="mt-1 text-sm font-semibold text-amber-800">{result.coins > 0 ? `코인 +${result.coins}` : "오늘 코인은 다 받았어요"}</div>
        </div>
      </div>
      {result.newCards > 0 && <p className="mt-3 rounded-xl bg-amber-50 px-4 py-2.5 font-semibold text-amber-900">상식 카드 {result.newCards}장이 수첩에 들어갔어요</p>}
      {result.fields.map((f) => (
        <p key={f} className="mt-2 rounded-xl bg-emerald-50 px-4 py-2.5 font-semibold text-emerald-900">
          {fieldOf(f).emoji} {fieldOf(f).name} 카드를 다 모았어요!
        </p>
      ))}
      {result.all && <p className="mt-2 rounded-xl bg-emerald-50 px-4 py-2.5 font-semibold text-emerald-900">상식 카드를 모두 모았어요. 척척박사!</p>}
    </>
  );
}

export function EndButtons({ onExit, onAgain }: { onExit: () => void; onAgain?: () => void }) {
  return (
    <div className={`mt-5 grid gap-2 ${onAgain ? "grid-cols-2" : ""}`}>
      <Button variant="ghost" onClick={onExit} className="min-h-14">
        다른 문제 고르기
      </Button>
      {onAgain && (
        <Button onClick={onAgain} className="min-h-14 text-lg">
          한 번 더
        </Button>
      )}
    </div>
  );
}
