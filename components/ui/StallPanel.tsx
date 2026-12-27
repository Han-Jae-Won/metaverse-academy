"use client";

import { useEffect, useRef, useState } from "react";
import { useEcon, won, type EconResult } from "@/lib/econ";
import { starsOf } from "@/lib/cookRecipes";
import { CUPS, DAYS, EVENTS, LOAN, PRICES, RENT, START_MONEY, WEATHER, cupCost, cupsFor, lessonOf, newWeek, peopleOn, sell, wanted, weekScore, type Day, type Sale } from "@/lib/lemonade";
import { NEXT, Stars, bad, good } from "./cookParts";
import { CoinsLeft, Dial, EconScore } from "./econParts";
import { Button, Modal, ProgressBar } from "./Modal";

/** The lemonade stand: read the weather and the news, choose a price and how much to make, then see why it went that way. */
export function StallPanel() {
  const [week, setWeek] = useState(0);
  const best = useEcon((s) => s.best.stall);
  const profit = useEcon((s) => s.profit);
  if (week) return <Week key={week} onAgain={() => setWeek(week + 1)} onExit={() => setWeek(0)} />;
  return (
    <Modal title="레모네이드 가게">
      <div className="flex items-center gap-4 rounded-3xl bg-yellow-50 px-5 py-5 short:py-3">
        <span className="text-6xl leading-none" aria-hidden>
          🍋
        </span>
        <div className="min-w-0">
          <p className="break-keep text-lg font-bold leading-snug text-ink">{DAYS}일 동안 가게를 맡아요</p>
          <p className="mt-1 break-keep text-slate-700">날씨와 소식을 보고 값과 만들 양을 정해요. {won(START_MONEY)}으로 시작해요.</p>
          {best !== undefined && (
            <div className="mt-2 flex flex-wrap items-center gap-x-3 text-sm font-semibold text-slate-700">
              <Stars n={starsOf(best)} /> 가장 많이 번 주 {won(profit)}
            </div>
          )}
        </div>
      </div>
      <ul className="mt-4 space-y-2 break-keep text-slate-700">
        <li>
          <b className="text-ink">재료비</b>는 만든 만큼 들어요. 남은 음료는 다음 날 팔 수 없어요.
        </li>
        <li>
          <b className="text-ink">자릿세</b>는 하루 {won(RENT)}이에요. 하나도 안 팔려도 내요.
        </li>
        <li>
          <b className="text-ink">이익</b>은 판 돈에서 두 가지를 모두 뺀 돈이에요. 별은 이익으로 받아요.
        </li>
      </ul>
      <Button onClick={() => setWeek(1)} className="mt-5 min-h-14 w-full text-lg">
        가게 열기
      </Button>
      <CoinsLeft />
    </Modal>
  );
}

type Done = { day: Day; sale: Sale; money: number };

function Week({ onAgain, onExit }: { onAgain: () => void; onExit: () => void }) {
  const [days] = useState(() => newWeek());
  const [done, setDone] = useState<Done[]>([]);
  const [money, setMoney] = useState(START_MONEY);
  const [lent, setLent] = useState(0);
  const [price, setPrice] = useState(1000);
  const [cups, setCups] = useState(20);
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState<EconResult | null>(null);
  const best = useEcon((s) => s.best.stall ?? 0);
  const at = open ? done.length - 1 : done.length;
  const day = days[Math.min(at, DAYS - 1)];
  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("debug")) Object.assign(window, { __stall: { at, day, open } });
  }, [at, day, open]);

  if (result) return <WeekEnd done={done} lent={lent} result={result} best={best} onAgain={onAgain} onExit={onExit} />;
  const title = (
    <span className="flex items-baseline gap-2">
      레모네이드 가게
      <span className="text-sm font-semibold tabular-nums tracking-normal text-slate-600">
        {at + 1}일째/{DAYS}일
      </span>
    </span>
  );
  const most = cupsFor(day, money);
  const made = Math.min(cups, most);

  if (open) {
    const last = done[done.length - 1];
    const next = () => {
      if (done.length === DAYS) {
        const profit = done.reduce((sum, d) => sum + d.sale.profit, 0);
        return setResult(useEcon.getState().finish("stall", weekScore(done), { profit: Math.max(0, profit) }));
      }
      if (money < LOAN) {
        setMoney(money + LOAN);
        setLent(lent + LOAN);
      }
      setOpen(false);
    };
    return (
      <Modal title={title}>
        <ProgressBar value={done.length / DAYS} />
        <DayEnd key={at} {...last} />
        <Button onClick={next} className={NEXT}>
          {done.length === DAYS ? "이번 주 결산 보기" : "다음 날"}
        </Button>
      </Modal>
    );
  }

  const start = () => {
    const sale = sell(day, price, made);
    setDone([...done, { day, sale, money }]);
    setMoney(money + sale.profit);
    setOpen(true);
    if (sale.profit > 0) good();
    else bad();
  };
  const w = WEATHER[day.weather];
  const cost = cupCost(day);
  return (
    <Modal title={title}>
      <ProgressBar value={at / DAYS} />
      <div className="mt-3 short:mt-1.5 short:grid short:grid-cols-[42%_1fr] short:gap-x-5">
        <div>
          <div className="flex items-center gap-3 rounded-2xl bg-sky-50 px-4 py-2">
            <span className="text-4xl leading-none" aria-hidden>
              {w.emoji}
            </span>
            <div className="min-w-0">
              <p className="font-bold text-ink">오늘 날씨 {w.ko}</p>
              <p className="text-sm text-slate-700">가게 앞을 {peopleOn(day)}명쯤 지나가요</p>
            </div>
            <p className="ml-auto shrink-0 text-right text-sm text-slate-700">
              돈통<b className="block text-[15px] tabular-nums text-ink">{won(money)}</b>
            </p>
          </div>
          <p className={`mt-2 break-keep rounded-2xl px-4 py-2 text-[15px] leading-snug ${day.event === "none" ? "bg-slate-100 text-slate-700" : "bg-amber-50 font-semibold text-amber-900"}`}>
            {EVENTS[day.event].emoji} {EVENTS[day.event].ko}
          </p>
          {lent > 0 && <p className="mt-1 px-1 text-sm text-amber-900">돈통에서 {won(lent)}은 할머니께 빌린 돈이에요.</p>}
        </div>
        <div>
          <div className="mt-2 grid gap-2 sm:grid-cols-2 short:mt-0 short:grid-cols-1">
            <Dial id="price" label="한 잔 값" value={price} show={won(price)} {...PRICES} onChange={setPrice} />
            <Dial id="cups" label="만들 양" value={made} show={`${made}잔`} min={0} max={most} step={CUPS.step} onChange={setCups} />
          </div>
          <dl className="mt-2 grid grid-cols-3 gap-2 rounded-2xl border border-slate-200 px-2 py-1.5 text-center">
            {[
              [`재료비 (${won(cost)}씩)`, made * cost],
              ["자릿세", RENT],
              ["다 팔리면 이익", made * price - made * cost - RENT],
            ].map(([name, n]) => (
              <div key={name}>
                <dt className="break-keep text-xs text-slate-600">{name}</dt>
                <dd className="font-bold tabular-nums text-ink">{won(n as number)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <Button onClick={start} className={NEXT}>
        이대로 장사 시작
      </Button>
    </Modal>
  );
}

/** What happened, how many people would have bought at other prices, and one thing to learn from it. */
function DayEnd({ day, sale }: Done) {
  const lesson = lessonOf(day, sale);
  const [pick, setPick] = useState<number | null>(null);
  // the price asked is always one of the bars
  const near = Math.min(3300, Math.max(300, 300 + Math.round((sale.price - 300) / 500) * 500));
  const bars = [300, 800, 1300, 1800, 2300, 2800, 3300].map((p) => (p === Math.min(near, 3300) ? sale.price : p));
  const top = peopleOn(day);
  const shown = pick ?? sale.price;
  return (
    <div className="mt-4 short:mt-2 short:grid short:grid-cols-2 short:gap-x-5">
      <div>
        <div className={`rounded-2xl px-4 py-3 ${sale.profit > 0 ? "bg-emerald-50" : "bg-amber-50"}`}>
          <p className="text-[15px] text-slate-700">
            {won(sale.price)}에 {sale.cups}잔을 만들어 <b className="text-ink">{sale.sold}잔</b>을 팔았어요
          </p>
          <p className={`text-2xl font-bold tabular-nums ${sale.profit > 0 ? "text-emerald-900" : "text-amber-900"}`}>
            {sale.profit >= 0 ? "이익" : "손해"} {won(Math.abs(sale.profit))}
          </p>
          <p className="mt-0.5 text-sm tabular-nums text-slate-700">
            판 돈 {won(sale.income)} − 재료비 {won(sale.stuff)} − 자릿세 {won(RENT)}
          </p>
        </div>
        <p className="mt-2 break-keep rounded-2xl bg-slate-100 px-4 py-3 leading-relaxed text-slate-800">
          <b className="text-ink">{lesson.word}</b> · {lesson.say}
        </p>
      </div>
      <figure className="mt-4 short:mt-0">
        <figcaption className="text-[15px] font-bold text-ink">오늘 값이 달랐다면 몇 명이 사려고 했을까요?</figcaption>
        <p className="text-sm tabular-nums text-slate-600" aria-live="polite">
          {won(shown)}이면 {wanted(day, shown)}명{shown === sale.price ? " (내가 정한 값)" : ""}
        </p>
        <div className="mt-2 flex h-32 items-end gap-1 border-b border-slate-300 short:h-24">
          {bars.map((p) => {
            const n = wanted(day, p);
            return (
              <button key={p} onClick={() => setPick(p)} onPointerEnter={() => setPick(p)} aria-label={`${won(p)}이면 ${n}명`} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end">
                <span className="text-xs font-semibold tabular-nums text-slate-700">{n}</span>
                <span className="w-full max-w-9 rounded-t" style={{ height: `${(n / top) * 80}%`, background: p === sale.price ? "var(--accent)" : "#c3c9cf" }} />
              </button>
            );
          })}
        </div>
        <div className="flex gap-1 pt-1" aria-hidden>
          {bars.map((p) => (
            <span key={p} className={`min-w-0 flex-1 text-center text-xs tabular-nums ${p === sale.price ? "font-bold text-ink" : "text-slate-600"}`}>
              {p.toLocaleString("ko-KR")}
            </span>
          ))}
        </div>
      </figure>
    </div>
  );
}

function WeekEnd({ done, lent, result, best, onAgain, onExit }: { done: Done[]; lent: number; result: EconResult; best: number; onAgain: () => void; onExit: () => void }) {
  const profit = done.reduce((sum, d) => sum + d.sale.profit, 0);
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => {
    top.current?.scrollIntoView({ block: "nearest" });
  }, []);
  return (
    <Modal title="이번 주 결산">
      <div ref={top} className="rise">
        <EconScore result={result} best={best} />
        <p className="mt-4 text-lg font-bold text-ink">
          {DAYS}일 동안 {profit >= 0 ? "번 돈" : "잃은 돈"} <span className="tabular-nums">{won(Math.abs(profit))}</span>
        </p>
        {lent > 0 && <p className="text-[15px] text-slate-700">할머니께 빌린 {won(lent)}은 갚아야 할 돈이라 이익이 아니에요.</p>}
        <table className="mt-3 w-full text-[15px] tabular-nums">
          <thead>
            <tr className="border-b border-slate-200 text-left text-sm text-slate-600">
              <th className="py-1.5 font-semibold">날</th>
              <th className="py-1.5 text-right font-semibold">값</th>
              <th className="py-1.5 text-right font-semibold">판 양</th>
              <th className="py-1.5 text-right font-semibold">이익</th>
            </tr>
          </thead>
          <tbody>
            {done.map(({ day, sale }, i) => (
              <tr key={i} className="border-b border-slate-100 text-slate-800">
                <td className="py-2">
                  {i + 1}일째 <span title={WEATHER[day.weather].ko}>{WEATHER[day.weather].emoji}</span>
                  {day.event !== "none" && <span title={EVENTS[day.event].ko}>{EVENTS[day.event].emoji}</span>}
                </td>
                <td className="py-2 text-right">{won(sale.price)}</td>
                <td className="py-2 text-right">
                  {sale.sold}/{sale.cups}잔
                </td>
                <td className="py-2 text-right font-semibold text-ink">
                  {sale.profit < 0 ? "−" : ""}
                  {won(Math.abs(sale.profit))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mt-5 grid grid-cols-2 gap-2">
          <Button variant="ghost" onClick={onExit} className="min-h-14">
            가게 앞으로
          </Button>
          <Button onClick={onAgain} className="min-h-14 text-lg">
            한 주 더
          </Button>
        </div>
      </div>
    </Modal>
  );
}
