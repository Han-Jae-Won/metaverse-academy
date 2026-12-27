"use client";

import { useState } from "react";
import { BookOpen, Minus, Plus } from "lucide-react";
import { c, checkReal, yAt, type RealQ } from "@/lib/mathReal";
import { Feedback, tock, useAnswer } from "./cookParts";
import { Ask, CheckButton, KEY, NumberPad, Split, type StepProps } from "./MathParts";
import { RealArt } from "./MathRealArt";

/** Middle and high school problems: facts and a picture, then a number, a choice, or a place on the graph. */
export function RealStep({ q, onNext }: StepProps<RealQ>) {
  const { misses, verdict, answer, clear, done } = useAnswer();
  const { want, art } = q;
  const [value, setValue] = useState("");
  const [x, setX] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [rule, setRule] = useState(false);
  const now = want.kind === "number" ? Number(value) : want.kind === "slide" ? x : picked;
  const empty = want.kind === "number" ? !value : want.kind === "slide" ? !x : picked === null;
  const slide = (to: number) => {
    setX(to);
    clear();
  };
  const ruleButton = (
    <button onClick={() => setRule(true)} className="inline-flex min-h-11 items-center gap-1.5 rounded-lg text-[15px] font-semibold text-accent hover:underline">
      <BookOpen size={18} /> 쓰는 식 보기
    </button>
  );

  return (
    <>
      <div className="mt-3 short:mt-1.5">
        <Ask>{q.ask}</Ask>
      </div>
      <Split
        wide
        picture={
          <div className="grid gap-1.5 rounded-3xl bg-emerald-50 p-2 sm:p-3 short:p-2">
            {q.facts.length > 0 && (
              <ul className="grid gap-1.5">
                {q.facts.map((f) => (
                  <li key={f.name} className="flex min-h-10 items-center gap-2.5 rounded-xl bg-white px-3 py-1.5 text-[15px] leading-snug">
                    <span className="text-xl leading-none" aria-hidden>
                      {f.emoji}
                    </span>
                    <span className="min-w-0 flex-1 break-keep font-semibold text-slate-700">{f.name}</span>
                    <span className="max-w-[58%] break-keep text-right font-bold tabular-nums text-ink">{f.value}</span>
                  </li>
                ))}
              </ul>
            )}
            {art && (
              <div className="rounded-xl bg-white px-2 py-1.5">
                <RealArt art={art} at={want.kind === "slide" ? x : undefined} ok={done} />
              </div>
            )}
          </div>
        }
      >
        {want.kind === "number" && (
          <>
            <p className="flex items-center gap-2 text-lg font-bold text-ink">
              <span
                className={`inline-flex h-11 min-w-28 items-center justify-end rounded-xl border-2 px-3 text-xl tabular-nums short:h-10 ${done ? "border-emerald-700 bg-emerald-50 text-emerald-900" : "border-accent bg-white"}`}
                aria-label={value ? `내 답 ${value}` : "빈칸"}
              >
                {value ? Number(value).toLocaleString("ko-KR") : "?"}
              </span>
              {want.unit}
              {!rule && <span className="ml-auto">{ruleButton}</span>}
            </p>
            <NumberPad
              value={value}
              digits={6}
              onChange={(v) => {
                setValue(v);
                clear();
              }}
              disabled={done}
            />
          </>
        )}
        {want.kind === "slide" && art?.kind === "graph" && (
          <div>
            <p className="flex flex-wrap items-baseline justify-between gap-x-4 font-bold tabular-nums text-ink" aria-live="polite">
              <span className="text-lg">
                {art.x.name} {c(x)}
                {art.x.unit}
              </span>
              {art.curves.map((k, i) => (
                <span key={k.name} className={i ? "text-teal-800" : "text-accent"}>
                  {k.name} {c(Math.round(yAt(k.f, x) * 10) / 10)}
                  {art.y.unit}
                </span>
              ))}
            </p>
            <div className="mt-1 flex items-center gap-2">
              <button data-slide="-" aria-label="왼쪽으로 한 칸" disabled={done || x <= 0} onClick={() => (tock(440), slide(x - want.step))} className={`${KEY} flex w-12 shrink-0 items-center justify-center`}>
                <Minus size={20} />
              </button>
              <input
                type="range"
                min={0}
                max={art.x.max}
                step={want.step}
                value={x}
                disabled={done}
                onChange={(e) => slide(Number(e.target.value))}
                aria-label={art.x.name}
                className="h-12 min-w-0 flex-1 accent-[var(--accent)]"
              />
              <button data-slide="+" aria-label="오른쪽으로 한 칸" disabled={done || x >= art.x.max} onClick={() => (tock(620), slide(x + want.step))} className={`${KEY} flex w-12 shrink-0 items-center justify-center`}>
                <Plus size={20} />
              </button>
            </div>
          </div>
        )}
        {want.kind === "pick" && (
          <div className="grid gap-2">
            {want.options.map((o, i) => (
              <button
                key={o}
                data-pick={i}
                disabled={done}
                aria-pressed={picked === i}
                onClick={() => {
                  tock();
                  setPicked(i);
                  clear();
                }}
                className={`min-h-12 break-keep rounded-xl border-[3px] px-4 py-2 text-left font-semibold text-ink transition short:min-h-10 ${done && picked === i ? "border-emerald-700 bg-emerald-50" : picked === i ? "border-accent bg-white" : "border-transparent bg-slate-100 enabled:hover:bg-slate-200"}`}
              >
                {o}
              </button>
            ))}
          </div>
        )}
        {rule ? (
          <p className="mt-2 break-keep rounded-xl bg-sky-50 px-3.5 py-2 text-[15px] font-semibold leading-relaxed text-sky-950">{q.rule}</p>
        ) : (
          want.kind !== "number" && ruleButton
        )}
        <Feedback verdict={verdict} idle={want.kind === "slide" ? "막대를 밀며 값이 어떻게 변하는지 봐요." : want.kind === "pick" ? "알맞은 것을 골라요." : "답을 구해 숫자를 눌러요. 종이에 써 봐도 좋아요."} />
        <CheckButton done={done} disabled={empty || !!verdict} onCheck={() => answer(checkReal(q, now!, misses))} onNext={() => onNext(misses)} />
      </Split>
    </>
  );
}
