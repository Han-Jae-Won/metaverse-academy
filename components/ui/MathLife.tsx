"use client";

import { useState } from "react";
import { DAY, checkLife, clockText, type LifeQ } from "@/lib/mathLife";
import { Feedback, tock, useAnswer } from "./cookParts";
import { Ask, CheckButton, KEY, NumberPad, Split, type StepProps } from "./MathParts";

function ClockFace({ t, name, big, ok }: { t: number; name: string; big?: boolean; ok?: boolean }) {
  const hand = (deg: number, len: number) => [Math.sin((deg * Math.PI) / 180) * len, -Math.cos((deg * Math.PI) / 180) * len];
  const [hx, hy] = hand((t % 720) / 2, 23);
  const [mx, my] = hand((t % 60) * 6, 34);
  return (
    <figure className="text-center">
      <svg viewBox="-52 -52 104 104" className={`mx-auto block ${big ? "h-28 w-28 sm:h-32 sm:w-32 short:h-24 short:w-24" : "h-24 w-24 short:h-20 short:w-20"}`} role="img" aria-label={`${name} ${clockText(t)}`}>
        <circle r={49} fill="#fff" stroke={ok ? "#047857" : big ? "#9b3d86" : "#46606e"} strokeWidth={4} />
        {Array.from({ length: 12 }, (_, i) => {
          const [x, y] = hand((i + 1) * 30, 38.5);
          return (
            <text key={i} x={x} y={y + 4} textAnchor="middle" fontSize={11} fontWeight={700} fill="#1f2a33">
              {i + 1}
            </text>
          );
        })}
        <line x2={hx} y2={hy} stroke="#1f2a33" strokeWidth={5} strokeLinecap="round" />
        <line x2={mx} y2={my} stroke="#9b3d86" strokeWidth={3} strokeLinecap="round" />
        <circle r={3.5} fill="#1f2a33" />
      </svg>
      <figcaption className="mt-1 break-keep text-sm font-semibold text-slate-700">
        {name} <span className="whitespace-nowrap tabular-nums text-ink">{clockText(t)}</span>
      </figcaption>
    </figure>
  );
}

const TURNS: [string, number][] = [["−1시간", -60], ["−10분", -10], ["−5분", -5], ["+5분", 5], ["+10분", 10], ["+1시간", 60]];

/** Shopping, time and sharing look alike: a scene with tags or clocks, then one answer. */
export function LifeStep({ q, onNext }: StepProps<LifeQ>) {
  const { misses, verdict, answer, clear, done } = useAnswer();
  const { want } = q;
  const [value, setValue] = useState("");
  const [t, setT] = useState(want.kind === "time" ? want.from : 0);
  const [picked, setPicked] = useState<number | null>(null);
  const now = want.kind === "number" ? Number(value) : want.kind === "time" ? t : picked;
  const empty = want.kind === "number" ? !value : want.kind === "time" ? t === want.from : picked === null;
  const idle = want.kind === "number" ? "가격표와 숫자를 잘 보고 답을 눌러요." : want.kind === "time" ? "아래 단추로 시곗바늘을 움직여요." : "더 싼 쪽을 골라요.";
  const picks = want.kind === "pick";

  return (
    <>
      <div className="mt-3 short:mt-1.5">
        <Ask>{q.ask}</Ask>
      </div>
      <Split
        picture={
          <div className="rounded-3xl bg-emerald-50 p-3 sm:p-4 short:p-2">
            {(q.clocks || want.kind === "time") && (
              <div className="mb-2 flex items-start justify-around gap-3">
                {q.clocks?.map((k) => <ClockFace key={k.name} {...k} />)}
                {want.kind === "time" && <ClockFace t={t} name="내 답" big ok={done} />}
              </div>
            )}
            {(!q.clocks || q.tags.some((x) => x.price)) && (
              <ul className={picks ? "grid grid-cols-2 gap-2" : q.clocks ? "flex gap-1.5" : "grid gap-1.5"}>
                {q.tags.map((x, i) => {
                  const body = (
                    <>
                      <span className="text-3xl leading-none short:text-2xl" aria-hidden>
                        {x.emoji}
                      </span>
                      <span className="min-w-0 flex-1 break-keep font-semibold leading-snug text-ink">
                        {x.name}
                        {x.note && <span className="ml-1.5 inline-block rounded-md bg-amber-300 px-1.5 text-sm font-bold text-ink">{x.note}</span>}
                      </span>
                      {x.price && <span className="whitespace-nowrap text-lg font-bold tabular-nums text-ink">{x.price}</span>}
                    </>
                  );
                  return (
                    <li key={i} className="min-w-0 flex-1">
                      {picks ? (
                        <button
                          data-pick={i}
                          disabled={done}
                          aria-pressed={picked === i}
                          onClick={() => {
                            tock();
                            setPicked(i);
                            clear();
                          }}
                          className={`flex h-full min-h-36 w-full flex-col items-center justify-center gap-2 rounded-2xl border-[3px] bg-white px-2 py-3 text-center transition short:min-h-28 [&>span]:flex-none ${done && picked === i ? "border-emerald-700" : picked === i ? "border-accent" : "border-transparent enabled:hover:border-slate-300"}`}
                        >
                          {body}
                        </button>
                      ) : q.clocks ? (
                        <div className="rounded-xl bg-white px-1 py-1.5 text-center text-sm font-semibold leading-snug text-ink">
                          <span aria-hidden>{x.emoji}</span> {x.name}
                          <span className="block text-base font-bold tabular-nums">{x.price}</span>
                        </div>
                      ) : (
                        <div className="flex min-h-12 items-center gap-3 rounded-2xl bg-white px-3 py-1.5 short:min-h-10">{body}</div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        }
      >
        {want.kind === "number" && (
          <>
            <p className="mt-2 flex items-center gap-2 text-lg font-bold text-ink short:mt-1">
              <span
                className={`inline-flex h-11 min-w-28 items-center justify-end rounded-xl border-2 px-3 text-xl tabular-nums short:h-10 ${done ? "border-emerald-700 bg-emerald-50 text-emerald-900" : "border-accent bg-white"}`}
                aria-label={value ? `내 답 ${value}` : "빈칸"}
              >
                {value ? Number(value).toLocaleString("ko-KR") : "?"}
              </span>
              {want.unit}
            </p>
            <NumberPad
              value={value}
              digits={5}
              onChange={(v) => {
                setValue(v);
                clear();
              }}
              disabled={done}
            />
          </>
        )}
        {want.kind === "time" && (
          <div className="mt-3 grid grid-cols-3 gap-1.5 short:mt-1.5" role="group" aria-label="시곗바늘 움직이기">
            {TURNS.map(([name, m]) => (
              <button
                key={m}
                data-turn={m}
                disabled={done || t + m < DAY.from || t + m > DAY.to}
                onClick={() => {
                  tock(m > 0 ? 620 : 440);
                  setT(t + m);
                  clear();
                }}
                className={`${KEY} !text-base`}
              >
                {name}
              </button>
            ))}
          </div>
        )}
        <Feedback verdict={verdict} idle={idle} />
        <CheckButton done={done} disabled={empty || !!verdict} onCheck={() => answer(checkLife(q, now!, misses))} onNext={() => onNext(misses)} />
      </Split>
    </>
  );
}
