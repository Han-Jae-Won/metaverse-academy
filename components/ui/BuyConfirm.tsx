"use client";

import { useState, type ReactNode } from "react";
import { CircleAlert, CircleCheck } from "lucide-react";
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
 * Asks before spending coins. Price, coins and the button stay in one block, and the line right under the
 * button always says how it stands: what you would have left, how many coins are missing, or that it is yours.
 * `onBuy` pays and returns whether it worked; `done` is what to say about the thing afterwards.
 */
export function BuyConfirm({ emoji, name, price, done, onClose, onBuy }: { emoji: string; name: string; price: number; done: string; onClose: () => void; onBuy: () => boolean }) {
  // the numbers stay as they were before paying, so nothing jumps when the answer comes
  const [coins] = useState(() => useStore.getState().coins);
  const [bought, setBought] = useState(false);
  const short = shortBy(coins, price);
  const earn = short > 0 ? pickEarnTarget() : null;

  return (
    <div role="dialog" aria-modal="true" aria-label={`${name} 사기`} className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center" onClick={onClose}>
      <div className="max-h-full w-full max-w-sm overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl short:p-3" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3">
          <span className="text-4xl">{emoji}</span>
          <div className="min-w-0 break-keep text-xl font-bold text-ink">{name}</div>
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-2 text-center short:mt-2">
          {[
            ["내 코인", coins],
            ["값", price],
          ].map(([label, n]) => (
            <div key={label} className="rounded-2xl bg-slate-100 px-2 py-2.5 short:py-1">
              <dt className="text-sm font-semibold text-slate-600">{label}</dt>
              <dd className="whitespace-nowrap text-2xl font-bold tabular-nums text-ink">🪙 {n.toLocaleString()}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-3 grid grid-cols-[auto_1fr] gap-3">
          <Button variant="ghost" onClick={onClose} className="min-h-14 short:min-h-12">
            {bought ? "닫기" : "취소"}
          </Button>
          <Button disabled={short > 0 || bought} onClick={() => setBought(onBuy())} className="min-h-14 text-lg short:min-h-12">
            {bought ? "샀어요" : `🪙 ${price.toLocaleString()} 사기`}
          </Button>
        </div>
        <BuyResult ok={short > 0 ? false : bought ? true : null}>
          {short > 0 ? `코인이 ${short.toLocaleString()}개 모자라서 아직 살 수 없어요.` : bought ? `${done} 남은 코인은 ${(coins - price).toLocaleString()}개예요.` : `사고 나면 코인이 ${(coins - price).toLocaleString()}개 남아요.`}
        </BuyResult>
        {earn && (
          <Button
            onClick={() => {
              onClose();
              earn.go();
            }}
            className="mt-3 min-h-12 w-full"
          >
            {earn.label}
          </Button>
        )}
      </div>
    </div>
  );
}

/** The line under a buy button. `ok`: true for bought, false for not enough coins, null while nothing has happened. */
export function BuyResult({ ok, children }: { ok: boolean | null; children: ReactNode }) {
  return (
    <p
      role="status"
      data-buy-result={ok === null ? "ready" : ok ? "bought" : "short"}
      className={`mt-3 flex min-h-11 items-center gap-2 break-keep rounded-xl px-3 py-2 text-[15px] font-semibold leading-snug ${ok === null ? "bg-slate-50 text-slate-700" : ok ? "bg-emerald-50 text-emerald-900" : "bg-amber-50 text-amber-950"}`}
    >
      {ok !== null && (ok ? <CircleCheck size={20} className="shrink-0" aria-hidden /> : <CircleAlert size={20} className="shrink-0" aria-hidden />)}
      <span>{children}</span>
    </p>
  );
}

/** Price and "사기" side by side at the foot of a card. The whole card is the button, so this only looks like one. */
export function PriceButton({ price, coins }: { price: number; coins: number }) {
  const short = shortBy(coins, price);
  return (
    <span className="block">
      <span className="flex items-center justify-between gap-1">
        <b className="whitespace-nowrap text-[17px] tabular-nums text-ink">🪙 {price}</b>
        <span className={`rounded-lg px-3 py-1.5 text-sm font-bold ${short ? "bg-slate-200 text-slate-700" : "bg-accent text-white"}`}>사기</span>
      </span>
      {short > 0 && <span className="mt-1 block text-[13px] font-semibold text-slate-700">{short}개 모자라요</span>}
    </span>
  );
}
