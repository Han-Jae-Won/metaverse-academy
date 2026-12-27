"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { blip } from "@/lib/ambient";
import { shuffle, type LastQuestion } from "@/lib/aiLessons";

export const good = () => [523, 659, 784].forEach((f, i) => blip(f, 0.12, { when: i * 0.08, type: "triangle", gain: 0.1 }));
export const bad = () => blip(240, 0.22, { to: 170, type: "triangle", gain: 0.1 });
export const click = () => blip(500, 0.05, { type: "triangle", gain: 0.1 });

/** Every activity ends by calling this once. */
export type ActivityProps = { onDone: () => void };

export const CHOICE = "min-h-14 break-keep rounded-2xl bg-slate-100 px-4 py-2.5 text-left font-semibold text-ink transition hover:bg-slate-200 disabled:text-slate-400 disabled:line-through";
export const HEADING = "break-keep text-lg font-bold leading-snug text-ink";

/** One question to end with. Wrong picks are crossed out and it goes on. */
export function LastStep({ q, onDone }: { q: LastQuestion } & ActivityProps) {
  const [wrong, setWrong] = useState<number[]>([]);
  const order = useMemo(() => shuffle(q.choices.map((_, i) => i)), [q]);
  const pick = (i: number) => {
    if (i !== q.answer) {
      bad();
      return setWrong([...wrong, i]);
    }
    good();
    onDone();
  };
  return (
    <div className="rise">
      <p className={HEADING}>{q.ask}</p>
      <p aria-live="polite" className="mt-1 break-keep text-slate-600">{wrong.length ? q.again : "해 본 것을 떠올리며 골라요."}</p>
      <div className="mt-3 grid gap-2">
        {order.map((i) => (
          <button key={i} disabled={wrong.includes(i)} onClick={() => pick(i)} className={CHOICE}>
            {q.choices[i]}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Good or bad news after an answer. */
export function Note({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return (
    <div aria-live="polite" className={`rise mt-3 break-keep rounded-2xl px-4 py-3 leading-relaxed ${ok ? "bg-emerald-50 text-emerald-950" : "bg-amber-50 text-amber-950"}`}>
      {children}
    </div>
  );
}

export function Count({ now, all }: { now: number; all: number }) {
  const line = useRef<HTMLParagraphElement>(null);
  // on a low screen the last answer was read further down
  useEffect(() => {
    // braces matter: newer browsers return a promise here, which React would take for a clean-up
    line.current?.scrollIntoView({ block: "nearest" });
  }, [now]);
  return (
    <p ref={line} className="mb-1 scroll-mt-4 text-sm font-semibold tabular-nums text-slate-600">
      {now} / {all}
    </p>
  );
}
