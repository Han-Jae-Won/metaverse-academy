"use client";

import { ALL_BONUS, COINS_PER_STAR, PAID_ROUNDS, roundsLeft, useHistory, type HistoryResult } from "@/lib/history";
import { Stars } from "./cookParts";
import { Button } from "./Modal";

/** Pieces shared by the windows of the history hall. */
export function StarCoins() {
  const left = useHistory(roundsLeft);
  return <p className="mt-5 text-sm font-semibold text-slate-600">{left > 0 ? `별 하나에 코인 ${COINS_PER_STAR}개 · 오늘 ${left}번 남음 (하루 ${PAID_ROUNDS}번)` : "오늘 별 코인은 다 받았어요"}</p>;
}

export function ResultLine({ result, children }: { result: HistoryResult; children: string }) {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <p className="grow basis-36 break-keep text-lg font-bold text-ink">{children}</p>
        <div className="shrink-0 text-right">
          <Stars n={result.stars} size={30} className="justify-end" />
          <p className="mt-1 text-sm font-semibold text-amber-800">{result.coins > 0 ? `코인 +${result.coins}${result.isNew ? " (첫 완성 보너스)" : ""}` : "오늘 코인은 다 받았어요"}</p>
        </div>
      </div>
      {result.all && <p className="mt-3 break-keep rounded-2xl bg-amber-50 px-4 py-3 font-semibold text-amber-900">🏆 시간 여행과 유물 복원을 모두 마쳤어요! 보너스 {ALL_BONUS}코인이 들어 있어요.</p>}
    </>
  );
}

export function EndButtons({ back, onBack, onAgain }: { back: string; onBack: () => void; onAgain: () => void }) {
  return (
    <div className="mt-4 grid grid-cols-2 gap-2">
      <Button variant="ghost" onClick={onAgain} className="min-h-14">
        한 번 더
      </Button>
      <Button onClick={onBack} className="min-h-14 text-lg">
        {back}
      </Button>
    </div>
  );
}
