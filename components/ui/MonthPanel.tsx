"use client";

import { useEffect, useState } from "react";
import { useEcon, type EconResult } from "@/lib/econ";
import { FIXED, LEFT, PAY, PURSES, STEP, monthHabits, monthScore, newMonth, pay, purseSum, startMonth, type Month, type Option, type Purses } from "@/lib/monthPlan";
import { BackTitle, NEXT, good, tock } from "./cookParts";
import { EconScore, Habits } from "./econParts";
import { Button, Modal, ProgressBar } from "./Modal";

/** The space never breaks, so a sum stays on one line. */
const joined = (text: string) => text.replace(/만 원/g, "만\u00a0원");
const man = (n: number) => `${n}만\u00a0원`;
const nameOf = (id: string) => (id === "card" ? "카드" : PURSES.find((p) => p.id === id)!.ko);
const EMPTY: Purses = { save: 0, rainy: 0, fun: 0 };

/** One month: split the pay into three envelopes, then live with it. */
export function MonthPanel({ onBack }: { onBack: () => void }) {
  const [run, setRun] = useState(0);
  return <OneMonth key={run} onBack={onBack} onAgain={() => setRun(run + 1)} />;
}

function OneMonth({ onBack, onAgain }: { onBack: () => void; onAgain: () => void }) {
  const [days] = useState(() => newMonth());
  const [plan, setPlan] = useState<Purses>(EMPTY);
  const [month, setMonth] = useState<Month | null>(null);
  const [at, setAt] = useState(0);
  const [said, setSaid] = useState<{ option: Option; took: ReturnType<typeof pay>["took"] } | null>(null);
  const [result, setResult] = useState<EconResult | null>(null);
  const best = useEcon((s) => s.best.month ?? 0);
  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("debug")) Object.assign(window, { __month: { days, at, month } });
  }, [days, at, month]);
  const title = (count?: string) => (
    <BackTitle onBack={onBack} back="살림·모으기 연습실" count={count}>
      한 달 살림
    </BackTitle>
  );

  if (result && month)
    return (
      <Modal title="한 달이 지났어요">
        <div className="rise">
          <EconScore result={result} best={best} />
          <Envelopes purses={month.purses} debt={month.debt} />
          <Habits list={monthHabits(month)} />
          <div className="mt-5 grid grid-cols-2 gap-2">
            <Button variant="ghost" onClick={onBack} className="min-h-14">
              연습실로
            </Button>
            <Button onClick={onAgain} className="min-h-14 text-lg">
              다른 한 달
            </Button>
          </div>
        </div>
      </Modal>
    );

  if (!month) {
    const left = LEFT - purseSum(plan);
    return (
      <Modal title={title()}>
        <div className="short:grid short:grid-cols-2 short:gap-x-5">
          <div className="@container">
            <p className="break-keep text-slate-700">
              월급 {man(PAY)}을 받았어요. 꼭 나가는 돈을 빼면 <b className="text-ink">{man(LEFT)}</b>이 남아요.
            </p>
            <ul className="mt-2 grid gap-x-4 gap-y-0.5 rounded-2xl @[18.5rem]:grid-cols-2 bg-slate-100 px-4 py-2 text-[15px] text-slate-700">
              {FIXED.map((f) => (
                <li key={f.ko} className="flex justify-between gap-2">
                  <span className="whitespace-nowrap">
                    {f.emoji} {f.ko}
                  </span>
                  <span className="shrink-0 tabular-nums">{f.cost}만</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-3 space-y-2 short:mt-0">
            {PURSES.map((p) => (
              <label key={p.id} data-purse={p.id} className="block rounded-2xl border border-slate-200 px-4 py-2">
                <span className="flex items-baseline justify-between gap-2">
                  <b className="text-ink">
                    {p.emoji} {p.ko}
                  </b>
                  <b className="shrink-0 text-lg tabular-nums text-ink">{man(plan[p.id])}</b>
                </span>
                <span className="block break-keep text-sm text-slate-600">{p.line}</span>
                <input
                  type="range"
                  min={0}
                  max={LEFT}
                  step={STEP}
                  value={plan[p.id]}
                  aria-valuetext={man(plan[p.id])}
                  onChange={(e) => {
                    // never more than is left
                    const n = Math.min(Number(e.target.value), plan[p.id] + left);
                    if (n !== plan[p.id]) tock(360 + n * 3);
                    setPlan({ ...plan, [p.id]: n });
                  }}
                  className="mt-0.5 block h-8 w-full accent-[var(--accent)] short:h-6"
                />
              </label>
            ))}
          </div>
        </div>
        <Button disabled={left > 0} onClick={() => setMonth(startMonth(plan))} className={NEXT}>
          {left > 0 ? `${man(left)}을 더 나눠 주세요` : "이대로 한 달 살기"}
        </Button>
      </Modal>
    );
  }

  const h = days[at];
  const pick = (option: Option) => {
    const { month: next, took } = pay(month, h, option);
    setMonth(next);
    setSaid({ option, took });
    if (option.cost || option.debt) tock(420);
    else good();
  };
  const next = () => {
    setSaid(null);
    if (at + 1 < days.length) return setAt(at + 1);
    setResult(useEcon.getState().finish("month", monthScore(month)));
  };
  const other = said?.took.filter((t) => t.from !== h.purse) ?? [];
  return (
    <Modal title={title(`${at + 1}/${days.length}`)}>
      <ProgressBar value={at / days.length} />
      <Envelopes purses={month.purses} debt={month.debt} />
      <p className="mt-3 flex items-center gap-3 break-keep text-lg font-bold leading-snug text-ink short:mt-2">
        <span className="text-4xl leading-none" aria-hidden>
          {h.emoji}
        </span>
        {joined(h.q)}
      </p>
      {!said ? (
        <div className="mt-3 grid gap-2 short:mt-2 short:grid-cols-2">
          {h.options.map((o) => (
            <button key={o.say} data-cost={o.cost + (o.debt ?? 0)} onClick={() => pick(o)} className="flex min-h-14 items-center justify-between gap-3 rounded-2xl bg-slate-100 px-4 py-2 text-left font-semibold text-ink transition hover:bg-slate-200">
              <span className="break-keep">{o.say}</span>
              <span className="shrink-0 tabular-nums text-slate-700">{o.debt ? `할부 ${man(o.debt)}` : man(o.cost)}</span>
            </button>
          ))}
        </div>
      ) : (
        <div aria-live="polite" className="rise mt-3 short:mt-2">
          <p className={`break-keep rounded-2xl px-4 py-3 leading-relaxed ${said.option.skip || said.option.debt || other.length ? "bg-amber-50 text-amber-950" : "bg-emerald-50 text-emerald-950"}`}>
            {joined(said.option.after)}
            {other.length > 0 && (
              <span className="mt-1 block font-semibold">
                {nameOf(h.purse)} 봉투가 모자라 {other.map((t) => `${nameOf(t.from)}에서 ${man(t.n)}`).join(", ")}을 냈어요.
              </span>
            )}
          </p>
          <Button onClick={next} className={NEXT}>
            {at + 1 < days.length ? "다음 일" : "한 달 돌아보기"}
          </Button>
        </div>
      )}
    </Modal>
  );
}

function Envelopes({ purses, debt }: { purses: Purses; debt: number }) {
  return (
    <div className="@container">
      <dl className="mt-3 grid gap-1.5 @[18.5rem]:grid-cols-3 @[18.5rem]:gap-2 @[18.5rem]:text-center short:mt-2">
        {PURSES.map((p) => (
          <div key={p.id} className="flex items-baseline justify-between rounded-xl bg-yellow-50 px-3 py-1.5 @[18.5rem]:block @[18.5rem]:px-1">
            <dt className="whitespace-nowrap text-[13px] text-slate-700">
              {p.emoji} {p.ko}
            </dt>
            <dd className="font-bold tabular-nums text-ink">{man(purses[p.id])}</dd>
          </div>
        ))}
      </dl>
      {debt > 0 && <p className="mt-2 break-keep text-sm font-semibold text-amber-900">다음 달부터 갚을 돈 {man(debt)}. 늦게 갚으면 이자가 붙어요.</p>}
    </div>
  );
}
