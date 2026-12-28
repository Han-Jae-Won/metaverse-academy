"use client";

import { Minus, Plus } from "lucide-react";
import { COINS_PER_STAR, roundsLeft, useEcon, type EconResult } from "@/lib/econ";
import { useStore } from "@/lib/store";
import { Stars, tock } from "./cookParts";

/** Pieces shared by the windows of the economy hall. */
export function EconScore({ result, best }: { result: EconResult; best: number }) {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <div className="whitespace-nowrap">
          <div className="text-3xl font-bold tabular-nums text-ink">{result.score}점</div>
          <div className="text-sm text-slate-600">최고 {best}점</div>
        </div>
        <div className="text-right">
          <Stars n={result.stars} size={30} className="justify-end" />
          <div className="mt-1 text-sm font-semibold text-amber-800">
            {result.coins > 0 ? `코인 +${result.coins}${result.all ? " (낱말 24개 완성 보너스)" : result.first ? " (첫 도전 보너스)" : ""}` : "오늘 코인은 다 받았어요"}
          </div>
        </div>
      </div>
      {result.opened.length > 0 && (
        <button onClick={() => useStore.getState().setPanel("econ:shop")} className="mt-3 min-h-11 w-full break-keep rounded-xl bg-yellow-50 px-3.5 py-2 text-left text-[15px] font-semibold text-yellow-900 hover:bg-yellow-100">
          내 가게에 새 꾸미기가 열렸어요: {result.opened.join(", ")}. 눌러서 꾸며요.
        </button>
      )}
    </>
  );
}

/** How a score came about, with what to try next time where points were lost. */
export function Habits({ list }: { list: { ko: string; points: number; max: number; tip: string }[] }) {
  return (
    <ul className="mt-4 space-y-2">
      {list.map((h) => (
        <li key={h.ko} className="rounded-2xl bg-slate-100 px-4 py-2.5">
          <span className="flex justify-between gap-3 break-keep font-bold text-ink">
            {h.ko}
            <span className="shrink-0 tabular-nums">
              {h.points}/{h.max}
            </span>
          </span>
          {h.points < h.max && <span className="block break-keep text-[15px] text-slate-700">{h.tip}</span>}
        </li>
      ))}
    </ul>
  );
}

export function CoinsLeft() {
  const left = useEcon(roundsLeft);
  return <p className="mt-4 text-sm font-semibold text-slate-600">{left > 0 ? `별 하나에 코인 ${COINS_PER_STAR}개 · 오늘 ${left}번 남음` : "오늘 별 코인은 다 받았어요"}</p>;
}

/** A number between two big buttons. The slider below covers long ways. */
export function Dial({ id, label, value, show, min, max, step, onChange }: { id: string; label: string; value: number; show: string; min: number; max: number; step: number; onChange: (n: number) => void }) {
  const set = (n: number) => {
    const next = Math.min(max, Math.max(min, n));
    if (next !== value) tock(360 + (next / (max || 1)) * 260);
    onChange(next);
  };
  const btn = "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-ink shadow-sm transition hover:bg-slate-50 disabled:opacity-35";
  return (
    <div className="rounded-2xl bg-slate-100 px-3 py-2 short:py-1" data-dial={id}>
      <div className="flex items-center gap-2">
        <button onClick={() => set(value - step)} disabled={value <= min} aria-label={`${label} 내리기`} className={btn}>
          <Minus size={20} />
        </button>
        <div className="min-w-0 flex-1 text-center">
          <div className="text-[13px] font-semibold text-slate-600">{label}</div>
          <div className="text-xl font-bold tabular-nums text-ink">{show}</div>
        </div>
        <button onClick={() => set(value + step)} disabled={value >= max} aria-label={`${label} 올리기`} className={btn}>
          <Plus size={20} />
        </button>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} aria-label={label} aria-valuetext={show} onChange={(e) => set(Number(e.target.value))} className="mt-1 block h-7 w-full accent-[var(--accent)] short:h-5" />
    </div>
  );
}
