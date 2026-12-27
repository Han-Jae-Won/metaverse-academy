"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, Star, Volume2 } from "lucide-react";
import { blip } from "@/lib/ambient";
import type { CookResult } from "@/lib/cook";
import { shuffle, type Verdict } from "@/lib/cookRecipes";
import { speakEn } from "@/lib/speech";
import { English, ListenBar } from "./Listen";

/** Pieces shared by the windows of the cooking hall. */
export const good = () => [523, 659, 784].forEach((f, i) => blip(f, 0.12, { when: i * 0.08, type: "triangle", gain: 0.1 }));
export const bad = () => blip(240, 0.22, { to: 170, type: "triangle", gain: 0.1 });
export const tock = (f = 480) => blip(f, 0.05, { type: "triangle", gain: 0.1 });

export function Stars({ n, size = 16, className = "" }: { n: number; size?: number; className?: string }) {
  return (
    <span className={`flex gap-0.5 ${className}`} role="img" aria-label={`별 ${n}개`}>
      {[1, 2, 3].map((i) => (
        <Star key={i} size={size} className={i <= n ? "fill-amber-400 text-amber-500" : "text-slate-400"} strokeWidth={1.75} />
      ))}
    </span>
  );
}

/** Window title with the way back and how far along you are, so the work fits on a phone without scrolling. */
export function BackTitle({ onBack, back, children, count }: { onBack: () => void; back: string; children: ReactNode; count?: string }) {
  return (
    <span className="flex items-center gap-1">
      <button onClick={onBack} aria-label={back} className="-ml-3 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-ink">
        <ArrowLeft size={22} />
      </button>
      <span className="min-w-0 truncate">{children}</span>
      {count && <span className="ml-2 shrink-0 text-sm font-semibold tabular-nums tracking-normal text-slate-600">{count}</span>}
    </span>
  );
}

/** An English line you can hear, hear slowly and cover. */
export function Say({ en, bar = true }: { en: string; bar?: boolean }) {
  return (
    <>
      <button onClick={() => speakEn(en)} className="-mx-2 flex min-h-10 items-center gap-2 rounded-lg px-2 text-left font-semibold leading-snug text-ink hover:bg-slate-200">
        <Volume2 size={19} className="shrink-0 text-accent" aria-label="발음 듣기" /> <English>{en}</English>
      </button>
      {bar && <ListenBar text={en} className="mt-1" />}
    </>
  );
}

/** The big button of a step. It stays in sight at the bottom when a small phone has to scroll. */
export const NEXT = "sticky bottom-0 z-10 mt-2 min-h-14 w-full text-lg disabled:bg-slate-300 disabled:text-slate-600 disabled:opacity-100 short:mt-1.5 short:min-h-12";

/** Scrolls itself into view above that button when there is something new to read. */
export function Feedback({ verdict, idle }: { verdict: Verdict | null; idle: string }) {
  const box = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (verdict) box.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [verdict]);
  return (
    <p
      ref={box}
      aria-live="polite"
      className={`mt-2 min-h-11 scroll-mb-20 break-keep rounded-xl px-3.5 py-2 text-[15px] leading-relaxed short:mt-1.5 short:py-1.5 short:text-sm ${!verdict ? "text-slate-600" : verdict.ok ? "bg-emerald-50 text-emerald-900" : "bg-amber-50 text-amber-900"}`}
    >
      {verdict?.say ?? idle}
    </p>
  );
}

/** Keeps the misses and the latest verdict of one question. */
export function useAnswer() {
  const [misses, setMisses] = useState(0);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const answer = (v: Verdict) => {
    setVerdict(v);
    if (v.ok) return good();
    bad();
    setMisses((m) => m + 1);
  };
  return { misses, verdict, answer, clear: () => setVerdict(null), done: !!verdict?.ok };
}

/** One question with its options shuffled. A wrong pick is crossed out and you choose again. */
export function Choices({ options, right, why, answer, done }: { options: string[]; right: number; why: string; answer: (v: Verdict) => void; done: boolean }) {
  const [order] = useState(() => shuffle(options.map((_, i) => i)));
  const [wrong, setWrong] = useState<number[]>([]);
  return (
    <div className="mt-3 grid gap-2 short:mt-1.5">
      {order.map((i) => {
        const out = wrong.includes(i);
        const won = done && i === right;
        return (
          <button
            key={i}
            disabled={done || out}
            onClick={() => {
              if (i === right) return answer({ ok: true, say: why });
              setWrong([...wrong, i]);
              answer({ ok: false, say: "음, 다시 생각해 봐요. 다른 답을 골라 볼까요?" });
            }}
            className={`min-h-12 break-keep rounded-xl px-4 py-2 text-left font-semibold transition ${won ? "bg-emerald-700 text-white" : out ? "bg-slate-50 text-slate-400 line-through" : done ? "bg-slate-50 text-slate-500" : "bg-slate-100 text-ink hover:bg-slate-200"}`}
          >
            {options[i]}
          </button>
        );
      })}
    </div>
  );
}

export function ScoreLine({ result, best }: { result: CookResult; best: number }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div>
        <div className="text-3xl font-bold tabular-nums text-ink">{result.score}점</div>
        <div className="text-sm text-slate-600">최고 {best}점</div>
      </div>
      <div className="text-right">
        <Stars n={result.stars} size={30} className="justify-end" />
        <div className="mt-1 text-sm font-semibold text-amber-800">
          {result.coins > 0 ? `코인 +${result.coins}${result.all ? " (12가지 완성 보너스)" : result.isNew ? " (새 요리 보너스)" : ""}` : "오늘 코인은 다 받았어요"}
        </div>
      </div>
    </div>
  );
}
