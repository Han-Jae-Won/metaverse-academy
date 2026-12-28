"use client";

import { useState, type ReactNode } from "react";
import { shuffle, type Verdict } from "@/lib/cookRecipes";
import { NEXT } from "../cookParts";
import { Button } from "../Modal";

/** What every activity of the hands-on yard gets: one question, and what to call when it is over. */
export type AskProps<T> = { item: T; last: boolean; next: (misses: number) => void };

/** Only there once the question is answered, so it never covers the options on a small phone. */
export function Next({ last, ready, onClick }: { last: boolean; ready: boolean; onClick: () => void }) {
  if (!ready) return null;
  return (
    <Button className={NEXT} onClick={onClick}>
      {last ? "결과 보기" : "다음"}
    </Button>
  );
}
/** One big button that first checks and then goes on. */
export function CheckNext({ last, done, disabled, check = "확인", onCheck, onNext }: { last: boolean; done: boolean; disabled?: boolean; check?: string; onCheck: () => void; onNext: () => void }) {
  const off = !done && disabled;
  return (
    <Button className={off ? "mt-2 min-h-14 w-full text-lg" : NEXT} disabled={off} onClick={done ? onNext : onCheck}>
      {done ? (last ? "결과 보기" : "다음") : check}
    </Button>
  );
}

/** What is asked, with a big picture in front. */
export function Ask({ emoji, small, children }: { emoji?: string; small?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex items-start gap-3.5">
      {emoji && <span className="text-4xl leading-none short:text-3xl">{emoji}</span>}
      <div className="min-w-0 flex-1">
        {small && <div className="text-sm font-semibold text-slate-600">{small}</div>}
        <div className="break-keep text-lg font-bold leading-snug text-ink short:text-base">{children}</div>
      </div>
    </div>
  );
}

export type Option = { text: string; note?: string; say: string; ok: boolean; lang?: "en" };
/** Options in a mixed order. Each one says why it is right or wrong; a wrong one is crossed out. */
export function Options({ options, done, answer, two, keep }: { options: Option[]; done: boolean; answer: (v: Verdict) => void; two?: boolean; keep?: boolean }) {
  const [order] = useState(() => (keep ? options.map((_, i) => i) : shuffle(options.map((_, i) => i))));
  const [wrong, setWrong] = useState<number[]>([]);
  return (
    <div className={`mt-3 grid gap-2 short:mt-1.5 ${two ? "grid-cols-2" : ""}`}>
      {order.map((i) => {
        const o = options[i];
        const out = wrong.includes(i);
        const won = done && o.ok;
        return (
          <button
            key={i}
            disabled={done || out}
            onClick={() => {
              if (!o.ok) setWrong([...wrong, i]);
              answer({ ok: o.ok, say: o.say });
            }}
            className={`min-h-12 break-keep rounded-xl px-4 py-2 font-semibold transition ${two ? "text-center max-sm:px-2" : "text-left"} ${won ? "bg-emerald-700 text-white" : out ? "bg-slate-50 text-slate-500 line-through" : done ? "bg-slate-50 text-slate-500" : "bg-slate-100 text-ink hover:bg-slate-200"}`}
          >
            <span lang={o.lang}>{o.text}</span>
            {o.note && (done || out) && <span className={`mt-0.5 block text-sm font-normal no-underline ${won ? "text-white/90" : "text-slate-600"}`}>{o.note}</span>}
          </button>
        );
      })}
    </div>
  );
}

/** A labelled slider with its value. */
export function Slide({ label, value, show, min, max, step = 1, disabled, onChange }: { label: string; value: number; show: string; min: number; max: number; step?: number; disabled?: boolean; onChange: (n: number) => void }) {
  return (
    <label className={`block ${disabled ? "opacity-60" : ""}`}>
      <span className="flex justify-between gap-2 text-sm font-semibold text-slate-700">
        <span>{label}</span>
        <span className="tabular-nums text-ink">{show}</span>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} disabled={disabled} onChange={(e) => onChange(Number(e.target.value))} className="h-11 w-full accent-accent short:h-9" />
    </label>
  );
}

export const TILE = "rounded-xl px-3 py-2 font-semibold transition min-h-12";
export const tile = (on: boolean) => `${TILE} ${on ? "bg-accent text-white" : "bg-slate-100 text-ink hover:bg-slate-200"}`;
