"use client";

import { useStore } from "@/lib/store";
import { shortBy } from "@/lib/purchase";
import { useLab, plantWaits } from "@/lib/lab";
import { useContent } from "@/lib/content-client";
import { COURSE_IDS } from "@/lib/content";
import { Button } from "./Modal";

export type EarnTarget = { label: string; go: () => void };

/** Pick one activity that can still earn coins today, and return a button target to go straight there. */
export function pickEarnTarget(): EarnTarget {
  const s = useStore.getState();
  const { content } = useContent.getState();
  const hasLesson = COURSE_IDS.some((c) => content.courses[c].lessons.some((l) => !s.completedLessons[l.id]));
  if (hasLesson) {
    return {
      label: "강의 듣고 코인 받기",
      go: () => s.setPanel("course"),
    };
  }
  if (plantWaits(useLab.getState())) {
    return {
      label: "화분에 물 주고 코인 받기",
      go: () => s.setPanel("lab:plant"),
    };
  }
  return {
    label: "미니게임 하고 코인 받기",
    go: () => s.setPanel("games"),
  };
}

/**
 * Toss-style confirmation card before spending coins.
 * Shows price, current coins, and remaining (or missing) coins in large text,
 * with clearly separated Cancel and Buy buttons.
 */
export function BuyConfirm({
  emoji,
  name,
  price,
  coins,
  onCancel,
  onBuy,
}: {
  emoji: string;
  name: string;
  price: number;
  coins: number;
  onCancel: () => void;
  onBuy: () => void;
}) {
  const short = shortBy(coins, price);
  const after = coins - price;
  const earn = short > 0 ? pickEarnTarget() : null;

  return (
    <div
      role="dialog"
      aria-label={`${name} 구매 확인`}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-sm rounded-3xl bg-white p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center gap-3">
          <span className="text-4xl">{emoji}</span>
          <div>
            <div className="text-lg font-extrabold text-ink">{name}</div>
            <div className="text-sm text-slate-500">
              {short > 0 ? "코인이 조금 모자라요" : "정말 살까요?"}
            </div>
          </div>
        </div>

        <div className="space-y-2 rounded-2xl bg-slate-50 p-4">
          <div className="flex items-baseline justify-between">
            <span className="text-sm font-medium text-slate-600">가격</span>
            <span className="text-2xl font-extrabold tabular-nums text-amber-600">🪙 {price.toLocaleString()}</span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-sm font-medium text-slate-600">지금 코인</span>
            <span className="text-xl font-bold tabular-nums text-slate-800">🪙 {coins.toLocaleString()}</span>
          </div>
          <div className="border-t border-slate-200 pt-2">
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-semibold text-slate-700">
                {short > 0 ? "모자란 코인" : "사고 남을 코인"}
              </span>
              <span className={`text-2xl font-extrabold tabular-nums ${short > 0 ? "text-rose-600" : "text-emerald-600"}`}>
                🪙 {(short > 0 ? short : after).toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {earn ? (
          <div className="mt-4 grid grid-cols-1 gap-2">
            <Button
              onClick={() => {
                onCancel();
                earn.go();
              }}
              className="w-full justify-center"
            >
              {earn.label}
            </Button>
            <Button variant="ghost" onClick={onCancel} className="w-full justify-center">
              취소
            </Button>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Button variant="ghost" onClick={onCancel} className="w-full justify-center">
              취소
            </Button>
            <Button onClick={onBuy} className="w-full justify-center">
              사기
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
