"use client";

import { useState } from "react";
import {
  DAYS, DISHES, GROUP_NAMES, LINES, PATIENCE, PEOPLE, TOOLS, checkPlate, costOf, dealMisses, fewest, haggle, helped, judgeLine, judgePlans, lineRight, pull, runSpread, sayGap, sayHour, total,
  type Bars, type ClockQ, type Deal, type Dish, type Group, type Guest, type Plan, type SieveTask, type SpreadTask, type Trick, type Year,
} from "@/lib/extras/trials";
import { Feedback, tock, useAnswer } from "../cookParts";
import { Button } from "../Modal";
import { Ask, CheckNext, Next, Options, Slide, tile, type AskProps } from "./parts";

const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;

function Dial({ minutes }: { minutes: number }) {
  const hand = (turn: number, r: number) => ({ x2: 50 + Math.sin(turn * Math.PI * 2) * r, y2: 50 - Math.cos(turn * Math.PI * 2) * r });
  return (
    <svg viewBox="0 0 100 100" className="mx-auto h-24 w-24 short:h-16 short:w-16" aria-hidden>
      <circle cx={50} cy={50} r={46} className="fill-white stroke-slate-700" strokeWidth={4} />
      {Array.from({ length: 12 }, (_, i) => (
        <circle key={i} cx={50 + Math.sin((i / 6) * Math.PI) * 37} cy={50 - Math.cos((i / 6) * Math.PI) * 37} r={i % 3 ? 1.8 : 3.4} className="fill-slate-700" />
      ))}
      <line x1={50} y1={50} {...hand((minutes / 720) % 1, 22)} strokeWidth={6} strokeLinecap="round" className="stroke-slate-800" />
      <line x1={50} y1={50} {...hand((minutes / 60) % 1, 32)} strokeWidth={3.5} strokeLinecap="round" className="stroke-accent" />
    </svg>
  );
}
export function ClockAsk({ item: q, last, next }: AskProps<ClockQ>) {
  const { misses, verdict, answer, done } = useAnswer();
  return (
    <>
      <div className="grid grid-cols-2 gap-2 text-center">
        <div className="rounded-2xl bg-slate-100 py-3">
          <Dial minutes={q.seoul} />
          <div className="mt-1 text-sm text-slate-600">🇰🇷 서울</div>
          <div className="font-bold text-ink">{sayHour(q.seoul)}</div>
        </div>
        <div className="rounded-2xl bg-slate-100 py-3">
          {done ? <Dial minutes={(((q.seoul + q.gap) % 1440) + 1440) % 1440} /> : <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full border-4 border-slate-300 bg-white text-3xl font-bold text-slate-500 short:h-16 short:w-16">?</div>}
          <div className="mt-1 break-keep text-sm text-slate-600">
            {q.country} {q.city}
          </div>
          <div className="break-keep px-1 font-bold text-ink">{done ? sayHour(q.seoul + q.gap) : sayGap(q.gap)}</div>
        </div>
      </div>
      <p className="mt-3 break-keep text-lg font-bold text-ink">{q.kind === "call" ? `${q.city}에 사는 친구에게 지금 전화해도 될까요?` : `지금 ${q.city}의 시각은 몇 시일까요?`}</p>
      <Options two={q.kind === "time"} options={q.options.map((text, i) => ({ text, ok: i === 0, say: i === 0 ? q.why : `${sayGap(q.gap)}. 다시 계산해 볼까요?` }))} done={done} answer={answer} />
      <Feedback verdict={verdict} idle="느리면 빼고, 빠르면 더해요. 자정을 넘으면 날짜도 바뀌어요." />
      <Next last={last} ready={done} onClick={() => next(q.kind === "call" ? misses * 2 : misses)} />
    </>
  );
}

function Chart({ bars: b, title }: { bars: Bars; title: string }) {
  const from = b.from ?? 0;
  const y = (v: number) => 118 - ((v - from) / (b.to - from)) * 100;
  const step = 236 / b.labels.length;
  const x = (i: number) => 36 + step * (i + 0.5);
  return (
    <figure className="mt-2 rounded-2xl border border-slate-200 px-3 py-2">
      <figcaption className="break-keep text-center font-bold text-ink">{title}</figcaption>
      <svg viewBox="0 0 280 142" className="mx-auto block w-full max-w-md" role="img" aria-label={`${title}. 세로줄은 ${from}에서 ${b.to}까지. ${b.labels.map((l, i) => `${l} ${b.values[i]}${b.unit}`).join(", ")}`}>
        {[from, (from + b.to) / 2, b.to].map((v) => (
          <g key={v}>
            <line x1={36} x2={272} y1={y(v)} y2={y(v)} className="stroke-slate-300" strokeWidth={v === from ? 1.4 : 0.7} />
            <text x={32} y={y(v) + 3.5} textAnchor="end" className="fill-slate-700 text-[10px]">
              {v}
            </text>
          </g>
        ))}
        {b.line && <polyline points={b.values.map((v, i) => `${x(i)},${y(v)}`).join(" ")} fill="none" className="stroke-accent" strokeWidth={3} strokeLinejoin="round" />}
        {b.values.map((v, i) => (
          <g key={i}>
            {b.line ? <circle cx={x(i)} cy={y(v)} r={4} className="fill-accent" /> : <rect x={x(i) - Math.min(18, step * 0.32)} width={Math.min(36, step * 0.64)} y={y(v)} height={118 - y(v)} rx={2} className="fill-accent" />}
            <text x={x(i)} y={y(v) - 6} textAnchor="middle" className="fill-ink text-[10px] font-bold">
              {v}
            </text>
            <text x={x(i)} y={133} textAnchor="middle" className="fill-slate-700 text-[10px]">
              {b.labels[i]}
            </text>
          </g>
        ))}
      </svg>
      <div className="text-center text-sm text-slate-600">단위: {b.unit}</div>
    </figure>
  );
}
export function TrickAsk({ item: t, last, next }: AskProps<Trick>) {
  const { misses, verdict, answer, done } = useAnswer();
  return (
    <>
      <p className="text-lg font-bold text-ink">이 그래프를 어떻게 읽어야 할까요?</p>
      <Chart bars={t.bars} title={t.title} />
      {done && t.fair && <Chart bars={t.fair} title={t.fairNote!} />}
      <Options options={t.options.map((text, i) => ({ text, ok: i === 0, say: i === 0 ? t.why : "그래프의 숫자와 세로줄, 기간을 다시 살펴봐요." }))} done={done} answer={answer} />
      <Feedback verdict={verdict} idle="연습용으로 지어낸 자료예요." />
      <Next last={last} ready={done} onClick={() => next(misses)} />
    </>
  );
}

const KNOBS = [
  { key: "tell", label: "한 사람이 하루에 알려 주는 사람", unit: "명", min: 1, max: 6, step: 1 },
  { key: "chance", label: "들은 사람이 따라 할 가능성", unit: "%", min: 10, max: 100, step: 10 },
  { key: "start", label: "처음 시작하는 사람", unit: "명", min: 1, max: 10, step: 1 },
] as const;
/** The first tries are free, because trying things out is the point. */
const FREE_TRIES = 3;
export function SpreadAsk({ item: t, last, next }: AskProps<SpreadTask>) {
  const { misses, verdict, answer, done } = useAnswer();
  const [set, setSet] = useState(t.from);
  const [ran, setRan] = useState<typeof set | null>(null);
  const days = ran ? runSpread(ran) : null;
  const known = ran ? total(ran) : 0;
  const run = () => {
    setRan(set);
    const n = total(set);
    const line = `20일 뒤 ${n}명이 알게 됐어요.`;
    answer(t.ok(set) ? { ok: true, say: `${line} ${t.why}` } : { ok: false, say: `${line} 첫날에는 한 사람이 평균 ${pull(set).toFixed(1)}명을 데려왔어요. 막대를 더 움직여 볼까요?` });
  };
  return (
    <>
      <p className="break-keep text-lg font-bold leading-snug text-ink">{t.ask}</p>
      <div className="mt-2 grid gap-0.5">
        {KNOBS.map((k) => (
          <Slide key={k.key} label={k.label + (t.fixed.includes(k.key) ? " (고정)" : "")} show={`${set[k.key]}${k.unit}`} value={set[k.key]} min={k.min} max={k.max} step={k.step} disabled={done || t.fixed.includes(k.key)} onChange={(n) => setSet({ ...set, [k.key]: n })} />
        ))}
      </div>
      <div className="mt-1 grid items-center gap-3 sm:grid-cols-2">
        <div className="mx-auto grid w-full max-w-52 grid-cols-[repeat(20,minmax(0,1fr))] gap-0.5" role="img" aria-label={`100명 가운데 ${known}명이 알아요`}>
          {Array.from({ length: PEOPLE }, (_, i) => (
            <span key={i} className={`aspect-square rounded-full ${i < known ? "bg-accent" : "bg-slate-200"}`} />
          ))}
        </div>
        <div className="flex h-16 items-end gap-0.5" role="img" aria-label="날마다 알게 된 사람 수">
          {Array.from({ length: DAYS + 1 }, (_, d) => (
            <span key={d} className="flex-1 rounded-t bg-accent/80" style={{ height: `${days ? Math.max(2, days[d].known) : 2}%` }} />
          ))}
        </div>
      </div>
      <Feedback verdict={verdict} idle="간단하게 만든 실험이에요. 진짜 유행은 더 복잡해요." />
      <CheckNext last={last} done={done} check="20일 돌려 보기" onCheck={run} onNext={() => next(Math.max(0, misses - FREE_TRIES) * 0.5)} />
    </>
  );
}

const SLOTS = 5;
export function PlateAsk({ item: g, last, next }: AskProps<Guest>) {
  const { misses, verdict, answer, done } = useAnswer();
  const [plate, setPlate] = useState<Dish[]>([]);
  return (
    <>
      <Ask emoji={g.emoji} small={g.name}>
        {g.ask}
      </Ask>
      <div className="mt-3 flex min-h-14 items-center justify-center gap-2 rounded-2xl border-2 border-slate-300 bg-slate-50 px-2" aria-label="식판">
        {Array.from({ length: SLOTS }, (_, i) => (
          <span key={i} className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-2xl shadow-inner">
            {plate[i]?.emoji ?? ""}
          </span>
        ))}
      </div>
      {(Object.keys(GROUP_NAMES) as Group[]).map((k) => (
        <div key={k} className="mt-2">
          <div className="text-sm font-semibold text-slate-600">{GROUP_NAMES[k]}</div>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {DISHES.filter((d) => d.group === k).map((d) => {
              const on = plate.includes(d);
              return (
                <button
                  key={d.id}
                  aria-pressed={on}
                  disabled={done || (!on && plate.length >= SLOTS)}
                  onClick={() => {
                    tock(on ? 380 : 520);
                    setPlate(on ? plate.filter((x) => x !== d) : [...plate, d]);
                  }}
                  className={`${tile(on)} !min-h-11 !py-1 text-[15px] disabled:opacity-60`}
                >
                  {d.emoji} {d.name}
                </button>
              );
            })}
          </div>
        </div>
      ))}
      <Feedback verdict={verdict} idle={`음식 ${SLOTS}가지를 골라요. 지금 ${plate.length}가지를 담았어요.`} />
      <CheckNext
        last={last}
        done={done}
        disabled={plate.length < SLOTS}
        check="다 차렸어요"
        onCheck={() => {
          const wrong = checkPlate(g, plate);
          answer(wrong ? { ok: false, say: wrong } : { ok: true, say: `잘 먹겠습니다! ${g.why}` });
        }}
        onNext={() => next(misses)}
      />
    </>
  );
}

export function MeasureAsk({ item: [what, ml], last, next }: AskProps<[string, number]>) {
  const { misses, verdict, answer, done } = useAnswer();
  const [used, setUsed] = useState<number[]>([]);
  const sum = used.reduce((a, i) => a + TOOLS[i].ml, 0);
  const check = () => {
    if (sum !== ml) return answer({ ok: false, say: `지금은 ${sum}mL예요. ${sum < ml ? `${ml - sum}mL가 모자라요.` : `${sum - ml}mL가 넘쳐요.`}` });
    if (used.length > fewest(ml)) return answer({ ok: false, say: `양은 딱 맞아요! 그런데 ${fewest(ml)}번 만에 담는 방법도 있어요.` });
    answer({ ok: true, say: `${used.length}번 만에 딱 맞게 담았어요. 큰 것부터 쓰면 빨라요.` });
  };
  return (
    <>
      <Ask emoji="🥣" small="가장 적은 횟수로 담아 보세요">
        {what} {ml}mL
      </Ask>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {TOOLS.map((t, i) => (
          <button
            key={t.id}
            disabled={done || used.length >= 12}
            onClick={() => {
              tock(420 + i * 90);
              setUsed([...used, i]);
            }}
            className="flex min-h-24 flex-col items-center justify-center rounded-2xl bg-slate-100 px-1 font-bold text-ink hover:bg-slate-200"
          >
            <span className={["text-4xl", "text-3xl", "text-xl"][i]}>{t.emoji}</span>
            <span>{t.name}</span>
            <span className="text-sm font-semibold text-slate-600">{t.ml}mL</span>
          </button>
        ))}
      </div>
      <div className="mt-2 flex min-h-12 flex-wrap items-center gap-1.5 rounded-xl border border-dashed border-slate-300 p-1.5">
        {used.length === 0 && <span className="px-2 text-sm text-slate-600">누를 때마다 한 번씩 담겨요. 담은 것을 누르면 빠져요.</span>}
        {used.map((i, at) => (
          <button key={at} disabled={done} aria-label={`${TOOLS[i].name} 빼기`} onClick={() => setUsed(used.filter((_, j) => j !== at))} className="min-h-11 rounded-lg bg-slate-100 px-3 text-sm font-semibold text-ink">
            {TOOLS[i].name}
          </button>
        ))}
      </div>
      <Feedback verdict={verdict} idle="1컵은 200mL, 1큰술은 작은술 세 번과 같아요." />
      <CheckNext last={last} done={done} disabled={!used.length} onCheck={check} onNext={() => next(misses)} />
    </>
  );
}

export function SieveAsk({ item: t, last, next }: AskProps<SieveTask>) {
  const { misses, verdict, answer, done } = useAnswer();
  const [line, setLine] = useState(50);
  const { lost, missed } = judgeLine(t.cases, line);
  return (
    <>
      <Ask emoji="🎚️" small={t.title}>
        {t.ask}
      </Ask>
      <div className="mt-3 rounded-2xl bg-slate-100 px-4 py-3">
        <div className="relative h-24" role="img" aria-label={`선은 ${line}점. 잘못 막은 ${t.good} ${lost}개, 놓친 ${t.bad} ${missed}개`}>
          <div className="absolute inset-y-0 right-0 rounded-r-lg bg-rose-100" style={{ left: `${line}%` }} />
          <div className="absolute inset-y-0 w-0.5 bg-ink" style={{ left: `${line}%` }} />
          {t.cases.map((c, i) => (
            <span key={i} className={`absolute flex h-5 w-5 -translate-x-1/2 items-center justify-center border-2 border-white text-[11px] font-bold leading-none text-white ${c.bad ? "bg-rose-700" : "rounded-full bg-sky-700"}`} style={{ left: `${c.score}%`, top: `${c.bad ? 56 + (i % 2) * 16 : 6 + (i % 2) * 18}%` }}>
              {c.bad ? "✕" : "○"}
            </span>
          ))}
        </div>
        <div className="mt-1 flex justify-between text-sm text-slate-700">
          <span>통과</span>
          <span>막기</span>
        </div>
        <Slide label="막기 시작하는 점수" value={line} show={`${line}점`} min={LINES[0]} max={LINES.at(-1)!} step={5} disabled={done} onChange={setLine} />
      </div>
      <div className="mt-2 grid grid-cols-2 gap-2 text-center text-sm text-slate-700">
        <div className="break-keep rounded-xl bg-slate-50 px-2 py-2">
          <b className="text-sky-800">○ {t.good}</b>인데 막음 <b className="tabular-nums text-ink">{lost}</b>
        </div>
        <div className="break-keep rounded-xl bg-slate-50 px-2 py-2">
          <b className="text-rose-800">✕ {t.bad}</b>인데 통과 <b className="tabular-nums text-ink">{missed}</b>
        </div>
      </div>
      <Feedback verdict={verdict} idle="AI가 매긴 점수 순서대로 놓여 있어요. 선의 오른쪽을 막아요." />
      <CheckNext last={last} done={done} onCheck={() => answer(lineRight(t, line) ? { ok: true, say: t.why } : { ok: false, say: "부탁에 더 잘 맞는 자리가 있어요. 두 숫자를 보며 선을 옮겨 보세요." })} onNext={() => next(misses)} />
    </>
  );
}

export function HaggleAsk({ item: d, last, next }: AskProps<Deal>) {
  const { verdict, answer } = useAnswer();
  const step = d.tag >= 30000 ? 1000 : 500;
  const [offer, setOffer] = useState(Math.round((d.tag * 0.75) / step) * step);
  const [left, setLeft] = useState(PATIENCE);
  const [paid, setPaid] = useState<number | null | undefined>();
  const over = paid !== undefined;
  const floor = `이분은 ${won(d.floor)}까지 깎아 줄 생각이었어요.`;
  const buy = (price: number, say: string) => {
    setPaid(price);
    answer({ ok: true, say: `${say} ${floor}` });
  };
  const speak = () => {
    const r = haggle(d, offer);
    if (r.kind === "deal") return buy(offer, r.say);
    const rest = left - (r.kind === "hurt" ? 2 : 1);
    setLeft(Math.max(0, rest));
    if (rest <= 0) setPaid(null);
    answer({ ok: false, say: rest <= 0 ? `${r.say} 오늘은 다른 손님에게 팔게요. ${floor}` : r.say });
  };
  return (
    <>
      <Ask emoji={d.emoji} small={`${d.seller} · ${d.thing}`}>
        “{d.line}”
      </Ask>
      <div className="mt-3 flex items-center justify-between rounded-2xl bg-slate-100 px-4 py-2.5">
        <span className="text-slate-700">
          적힌 값 <b className="tabular-nums text-ink">{won(d.tag)}</b>
        </span>
        <span role="img" aria-label={`상대의 마음 ${left}`}>
          {"❤️".repeat(left)}
          {"🤍".repeat(PATIENCE - left)}
        </span>
      </div>
      <div className="mt-2">
        <Slide label="내가 부를 값" value={offer} show={won(offer)} min={Math.round((d.tag * 0.3) / step) * step} max={d.tag} step={step} disabled={over} onChange={setOffer} />
      </div>
      <Feedback verdict={verdict} idle="상대의 말에서 얼마나 급한지 읽어 보세요. 급한 사람일수록 더 깎아 줘요." />
      {!over && (
        <Button variant="ghost" className="mt-1 w-full" onClick={() => buy(d.tag, "네, 고맙습니다! 적힌 값에 드릴게요.")}>
          적힌 값에 사기
        </Button>
      )}
      <CheckNext last={last} done={over} check={`“${won(offer)}에 주시겠어요?”`} onCheck={speak} onNext={() => next(dealMisses(d, paid ?? null))} />
    </>
  );
}

export function TownAsk({ item: y, last, next }: AskProps<Year>) {
  const { misses, verdict, answer, done } = useAnswer();
  const [on, setOn] = useState<Plan[]>([]);
  const cost = costOf(on);
  return (
    <>
      <Ask emoji="🏘️" small={`올해 예산 ${y.budget}억 원`}>
        {y.news}
      </Ask>
      <div className="mt-3 grid gap-2">
        {y.plans.map((p) => {
          const picked = on.includes(p);
          return (
            <button
              key={p.name}
              aria-pressed={picked}
              disabled={done}
              onClick={() => {
                tock(picked ? 380 : 520);
                setOn(picked ? on.filter((x) => x !== p) : [...on, p]);
              }}
              className={`${tile(picked)} flex items-center gap-3 text-left`}
            >
              <span className="text-2xl leading-none">{p.emoji}</span>
              <span className="min-w-0 flex-1 break-keep">{p.name}</span>
              <span className="shrink-0 text-right text-sm tabular-nums leading-tight">
                {p.cost}억 원
                <br />
                {p.people}명
              </span>
            </button>
          );
        })}
      </div>
      <div className="mt-2 flex justify-between rounded-xl bg-slate-50 px-4 py-2 text-sm font-semibold tabular-nums text-slate-700">
        <span className={cost > y.budget ? "text-rose-700" : ""}>
          쓴 돈 {cost} / {y.budget}억 원
        </span>
        <span>돕는 사람 {helped(on)}명</span>
      </div>
      <Feedback verdict={verdict} idle="급한 일을 먼저 넣고, 같은 돈으로 더 많은 사람을 돕는 짝을 찾아보세요." />
      <CheckNext
        last={last}
        done={done}
        disabled={!on.length}
        check="이렇게 쓰기"
        onCheck={() => {
          const wrong = judgePlans(y, on);
          answer(wrong ? { ok: false, say: wrong } : { ok: true, say: y.why });
        }}
        onNext={() => next(misses * 0.7)}
      />
    </>
  );
}
