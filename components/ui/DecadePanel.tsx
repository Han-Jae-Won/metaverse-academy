"use client";

import { useEffect, useState, type PointerEvent } from "react";
import { Minus, Plus } from "lucide-react";
import { useEcon, type EconResult } from "@/lib/econ";
import { starsOf } from "@/lib/cookRecipes";
import { BASKETS, BILL, FIRST_SPLIT, NOTHING, QUESTIONS, YEARLY, YEARS, alone, habitsOf, newDecade, newsOf, playYear, pricesLine, splitSum, totalOf, type BasketId, type Split, type Year, type YearResult } from "@/lib/tenYears";
import { BackTitle, Choices, Feedback, NEXT, Stars, tock, useAnswer } from "./cookParts";
import { CoinsLeft, EconScore } from "./econParts";
import { Button, Modal, ProgressBar } from "./Modal";

/** Money here is in units of 10,000 won. The space never breaks, so a sum stays on one line. */
const man = (n: number) => `${Math.round(n).toLocaleString("ko-KR")}만\u00a0원`;
const pct = (n: number) => `${n > 0 ? "+" : n < 0 ? "−" : ""}${Math.abs(n)}%`;
const MADE_UP = "회사와 숫자는 모두 지어낸 것이고, 투자를 권하는 놀이가 아니에요.";

export function DecadePanel({ onBack }: { onBack: () => void }) {
  const [run, setRun] = useState(0);
  const best = useEcon((s) => s.best.decade);
  if (run) return <Decade key={run} onAgain={() => setRun(run + 1)} onExit={() => setRun(0)} />;
  return (
    <Modal title={<BackTitle onBack={onBack} back="살림·모으기 연습실">10년 모으기</BackTitle>}>
      <p className="break-keep text-slate-700">
        해마다 {man(YEARLY)}씩, {YEARS}년 동안 모아요. 한 해가 시작될 때마다 가진 돈을 세 곳에 어떻게 나눌지 정해요.
      </p>
      <ul className="mt-4 space-y-3">
        {BASKETS.map((b) => (
          <li key={b.id} className="flex items-center gap-3">
            <span className="text-3xl leading-none" aria-hidden>
              {b.emoji}
            </span>
            <span className="min-w-0">
              <b className="text-ink">{b.ko}</b>
              <span className="block break-keep text-[15px] text-slate-600">{b.line}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-4 break-keep rounded-2xl bg-slate-100 px-4 py-3 text-slate-800">살다 보면 {man(BILL)}쯤 갑자기 쓸 일이 생겨요. 별은 번 돈이 아니라 좋은 습관으로 받아요. 모두 예금에 두어도 괜찮아요.</p>
      {best !== undefined && <Stars n={starsOf(best)} className="mt-3" />}
      <Button onClick={() => setRun(1)} className="mt-4 min-h-14 w-full text-lg">
        모으기 시작
      </Button>
      <CoinsLeft />
      <p className="mt-1 break-keep text-sm text-slate-600">{MADE_UP}</p>
    </Modal>
  );
}

type Played = { split: Split; result: YearResult };

function Decade({ onAgain, onExit }: { onAgain: () => void; onExit: () => void }) {
  const [years] = useState(() => newDecade());
  const [played, setPlayed] = useState<Played[]>([]);
  const [split, setSplit] = useState<Split>(FIRST_SPLIT);
  const [seen, setSeen] = useState(true);
  const [misses, setMisses] = useState<number[]>([]);
  const [result, setResult] = useState<EconResult | null>(null);
  const best = useEcon((s) => s.best.decade ?? 0);
  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("debug")) Object.assign(window, { __decade: { years, at: played.length } });
  }, [years, played.length]);
  const before = played.length ? played[played.length - 1].result.end : NOTHING;

  if (result) return <DecadeEnd years={years} played={played} right={misses.filter((m) => !m).length} result={result} best={best} onAgain={onAgain} onExit={onExit} />;

  if (played.length === YEARS && seen) {
    const at = misses.length;
    const next = (n: number) => {
      const all = [...misses, n];
      setMisses(all);
      if (all.length < QUESTIONS.length) return;
      const score = habitsOf(played, all.filter((m) => !m).length).reduce((s, h) => s + h.points, 0);
      setResult(useEcon.getState().finish("decade", score));
    };
    if (at < QUESTIONS.length)
      return (
        <Modal title={`마무리 문제 ${at + 1}/${QUESTIONS.length}`}>
          <Closing key={at} q={QUESTIONS[at]} onNext={next} />
        </Modal>
      );
    return null;
  }

  const n = seen ? played.length : played.length - 1;
  const title = (
    <span className="flex items-baseline gap-2">
      {n + 1}년째
      <span className="text-sm font-semibold tabular-nums tracking-normal text-slate-600">모두 {YEARS}년</span>
    </span>
  );
  if (!seen) {
    const last = played[played.length - 1];
    return (
      <Modal title={title}>
        <ProgressBar value={played.length / YEARS} />
        <YearEnd year={years[n]} {...last} />
        <Button onClick={() => setSeen(true)} className={NEXT}>
          {played.length === YEARS ? "10년이 지났어요" : "다음 해로"}
        </Button>
      </Modal>
    );
  }

  const all = totalOf(before) + YEARLY;
  const left = 10 - splitSum(split);
  const change = (id: BasketId, by: number) => {
    // taking from the deposit by itself keeps it to one tap when there is nothing left to hand out
    const next = { ...split, [id]: split[id] + by };
    if (id !== "deposit") {
      const over = splitSum(next) - 10;
      if (over > 0 && next.deposit >= over) next.deposit -= over;
      if (by < 0) next.deposit += 1;
    }
    tock(380 + next[id] * 25);
    setSplit(next);
  };
  return (
    <Modal title={title}>
      <ProgressBar value={played.length / YEARS} />
      <div className="mt-3 flex flex-wrap items-end justify-between gap-x-3">
        <div>
          <p className="text-sm text-slate-600">올해 넣은 {man(YEARLY)}까지 모두</p>
          <p className="text-2xl font-bold tabular-nums text-ink">{man(all)}</p>
        </div>
        <p className={`pb-1 text-right text-[15px] font-semibold ${left ? "text-amber-900" : "text-slate-600"}`}>{left > 0 ? `${left * 10}%를 더 나눠 주세요` : "다 나누었어요"}</p>
      </div>
      <div className="mt-2 flex h-4 gap-0.5 overflow-hidden rounded-full bg-slate-200" aria-hidden>
        {BASKETS.map((b) => split[b.id] > 0 && <span key={b.id} className="h-full transition-all" style={{ width: `${split[b.id] * 10}%`, background: b.color }} />)}
      </div>
      <div className="@container mt-3 grid gap-2 short:grid-cols-3">
        {BASKETS.map((b) => {
          const v = split[b.id];
          const btn = "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-ink shadow-sm transition hover:bg-slate-50 disabled:opacity-35";
          const canAdd = v < 10 && (left > 0 || (b.id !== "deposit" && split.deposit > 0));
          return (
            <div key={b.id} data-basket={b.id} className="rounded-2xl bg-slate-100 px-3 py-2.5 @[18.5rem]:flex @[18.5rem]:items-center @[18.5rem]:gap-2 short:flex-wrap short:justify-center">
              <div className="flex min-w-0 flex-1 items-baseline justify-between gap-2 @[18.5rem]:block short:w-full short:flex-none">
                <p className="flex items-center gap-2 font-bold text-ink">
                  <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: b.color }} aria-hidden />
                  <span className="break-keep leading-tight">{b.ko}</span>
                </p>
                <p className="mt-0.5 shrink-0 text-sm tabular-nums text-slate-600">{man((all * v) / 10)}</p>
              </div>
              <div className="mt-1.5 flex items-center justify-between gap-2 @[18.5rem]:mt-0">
                <button onClick={() => change(b.id, -1)} disabled={v === 0} aria-label={`${b.ko} 줄이기`} className={btn}>
                  <Minus size={20} />
                </button>
                <span className="w-12 text-center font-bold tabular-nums text-ink">{v * 10}%</span>
                <button onClick={() => change(b.id, 1)} disabled={!canAdd} aria-label={`${b.ko} 늘리기`} className={btn}>
                  <Plus size={20} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
      <Button
        disabled={left !== 0}
        onClick={() => {
          setPlayed([...played, { split, result: playYear(before, split, years[played.length]) }]);
          setSeen(false);
          tock(620);
        }}
        className={NEXT}
      >
        한 해 보내기
      </Button>
    </Modal>
  );
}

function YearEnd({ year, result }: Played & { year: Year }) {
  const news = newsOf(year);
  const { start, end, sold } = result;
  const rate: Record<BasketId, number> = { deposit: year.deposit, fund: year.fund, stock: year.stock };
  return (
    <div className="mt-4 short:mt-2 short:grid short:grid-cols-2 short:gap-x-5">
      <div>
        <ul className="space-y-1.5 break-keep text-slate-800">
          {news.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
        {year.bill && (
          <div className="mt-3 break-keep rounded-2xl bg-amber-50 px-4 py-3 text-amber-900">
            <b>
              {year.bill} {man(BILL)}을 썼어요.
            </b>
            <span className="mt-0.5 block text-[15px]">{sold > 0 ? `예금이 모자라서 다른 곳의 돈 ${man(sold)}어치를 급히 팔았어요. 비상금이 있으면 급하게 팔지 않아도 돼요.` : "예금에 비상금이 있어서 바로 냈어요."}</span>
          </div>
        )}
      </div>
      <div>
        <table className="mt-3 w-full tabular-nums short:mt-0">
          <tbody>
            {BASKETS.map((b) => (
              <tr key={b.id} className="border-b border-slate-100">
                <td className="break-keep py-2">
                  <span className="flex items-center gap-2 text-ink">
                    <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: b.color }} aria-hidden />
                    {b.ko}
                  </span>
                </td>
                <td className={`whitespace-nowrap py-2 pl-2 text-right font-semibold ${rate[b.id] < 0 ? "text-rose-700" : "text-emerald-800"}`}>{pct(rate[b.id])}</td>
                <td className="whitespace-nowrap py-2 pl-3 text-right text-slate-700">{start[b.id] ? man(end[b.id]) : "없음"}</td>
              </tr>
            ))}
            <tr>
              <td className="py-2 text-slate-700">물가</td>
              <td className="py-2 text-right font-semibold text-slate-800">{pct(year.prices)}</td>
              <td />
            </tr>
          </tbody>
        </table>
        <p className="mt-1 flex items-baseline justify-between text-slate-700">
          한 해가 끝나고 <b className="text-xl tabular-nums text-ink">{man(totalOf(end))}</b>
        </p>
      </div>
    </div>
  );
}

function Closing({ q, onNext }: { q: (typeof QUESTIONS)[number]; onNext: (misses: number) => void }) {
  const { misses, verdict, answer, done } = useAnswer();
  return (
    <>
      <p className="break-keep text-lg font-bold leading-snug text-ink">{q.q}</p>
      <Choices options={q.options} right={0} why={q.why} answer={answer} done={done} />
      {verdict && <Feedback verdict={verdict} idle="" />}
      {done && (
        <Button onClick={() => onNext(misses)} className={NEXT}>
          다음
        </Button>
      )}
    </>
  );
}

function DecadeEnd({ years, played, right, result, best, onAgain, onExit }: { years: Year[]; played: Played[]; right: number; result: EconResult; best: number; onAgain: () => void; onExit: () => void }) {
  const mine = played.map((p) => totalOf(p.result.end));
  const need = pricesLine(years);
  const end = mine[YEARS - 1];
  const gap = end - need[YEARS - 1];
  return (
    <Modal title="10년이 지났어요">
      <div className="rise">
        <EconScore result={result} best={best} />
        <ul className="mt-4 space-y-2">
          {habitsOf(played, right).map((h) => (
            <li key={h.id} className="rounded-2xl bg-slate-100 px-4 py-2.5">
              <span className="flex justify-between gap-3 break-keep font-bold text-ink">
                {h.ko}
                <span className="shrink-0 tabular-nums">
                  {h.points}/{h.max}
                </span>
              </span>
              <span className="block break-keep text-[15px] text-slate-700">{h.say}</span>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-lg font-bold text-ink">모은 돈 {man(end)}</p>
        <p className="break-keep text-[15px] text-slate-700">{gap >= 0 ? `물가가 오른 만큼을 빼고도 ${man(gap)}이 더 있어요.` : `물가가 오른 만큼을 따라잡으려면 ${man(-gap)}이 더 있어야 했어요.`}</p>
        <Lines mine={mine} need={need} />
        <h3 className="mt-5 font-bold text-ink">같은 10년을 한 곳에만 넣었다면</h3>
        <table className="mt-1 w-full tabular-nums">
          <tbody>
            {BASKETS.map((b) => (
              <tr key={b.id} className="border-b border-slate-100">
                <td className="py-2 text-slate-800">
                  {b.emoji} {b.ko}
                </td>
                <td className="whitespace-nowrap py-2 pl-3 text-right font-semibold text-ink">{man(alone(b.id, years)[YEARS - 1])}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-2 break-keep text-sm text-slate-600">10년마다 순서가 달라져요. 지나고 나서야 알 수 있기 때문에 나누어 담아요. {MADE_UP}</p>
        <div className="mt-5 grid grid-cols-2 gap-2">
          <Button variant="ghost" onClick={onExit} className="min-h-14">
            처음 화면
          </Button>
          <Button onClick={onAgain} className="min-h-14 text-lg">
            다른 10년
          </Button>
        </div>
      </div>
    </Modal>
  );
}

const W = 360;
const H = 175;
const PAD = { l: 42, r: 8, t: 12, b: 26 };
/** My money against what prices ask for. Point at a year, or tap it, to read both. */
function Lines({ mine, need }: { mine: number[]; need: number[] }) {
  const [at, setAt] = useState(YEARS - 1);
  const step = Math.max(...mine, ...need) > 1000 ? 500 : 250;
  const top = Math.ceil(Math.max(...mine, ...need) / step) * step;
  const x = (i: number) => PAD.l + (i / (YEARS - 1)) * (W - PAD.l - PAD.r);
  const y = (v: number) => H - PAD.b - (v / top) * (H - PAD.t - PAD.b);
  const path = (list: number[]) => list.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join("");
  const point = (e: PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - box.left) / box.width) * W;
    setAt(Math.min(YEARS - 1, Math.max(0, Math.round(((px - PAD.l) / (W - PAD.l - PAD.r)) * (YEARS - 1)))));
  };
  const ticks = Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step).filter((_, i, all) => all.length <= 5 || i % 2 === 0);
  return (
    <figure className="mt-3">
      <figcaption className="grid gap-1 text-[15px] tabular-nums text-slate-700" aria-live="polite">
        <b className="text-ink">{at + 1}년 뒤</b>
        <span className="flex flex-wrap gap-x-5">
          <span className="flex items-center gap-2">
            <span className="h-0.5 w-6 bg-[#2a78d6]" aria-hidden /> 내 돈 {man(mine[at])}
          </span>
          <span className="flex items-center gap-2">
            <span className="w-6 border-t-2 border-dashed border-slate-500" aria-hidden /> 물가를 따라잡는 돈 {man(need[at])}
          </span>
        </span>
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 w-full max-w-md touch-pan-y" onPointerMove={point} onPointerDown={point} role="img" aria-label={`10년 뒤 내 돈 ${man(mine[YEARS - 1])}, 물가를 따라잡는 돈 ${man(need[YEARS - 1])}`}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.l} x2={W - PAD.r} y1={y(t)} y2={y(t)} stroke="#e2e8f0" />
            <text x={PAD.l - 8} y={y(t) + 4} textAnchor="end" fontSize="12" fill="#475569">
              {t.toLocaleString("ko-KR")}
            </text>
          </g>
        ))}
        {[0, 4, 9].map((i) => (
          <text key={i} x={x(i)} y={H - 6} textAnchor={i === 9 ? "end" : "middle"} fontSize="12" fill="#475569">
            {i + 1}년
          </text>
        ))}
        <line x1={x(at)} x2={x(at)} y1={PAD.t} y2={H - PAD.b} stroke="#94a3b8" />
        <path d={path(need)} fill="none" stroke="#64748b" strokeWidth="2" strokeDasharray="6 5" />
        <path d={path(mine)} fill="none" stroke="#2a78d6" strokeWidth="2.5" strokeLinejoin="round" />
        <circle cx={x(at)} cy={y(need[at])} r="4.5" fill="#64748b" stroke="#fff" strokeWidth="2" />
        <circle cx={x(at)} cy={y(mine[at])} r="5" fill="#2a78d6" stroke="#fff" strokeWidth="2" />
      </svg>
      <p className="text-sm text-slate-600">단위: 만 원. 그래프를 누르면 그해의 돈을 볼 수 있어요.</p>
    </figure>
  );
}
