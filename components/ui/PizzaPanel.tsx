"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Star, Volume2 } from "lucide-react";
import { blip } from "@/lib/ambient";
import { goToHall } from "@/lib/arrival";
import { LEVELS, PAID_SHIFTS, shiftsToday, usePizza, type ShiftResult } from "@/lib/pizza";
import { CUSTOMERS, MONEY, TOPPING_NAME, checkChange, checkPizza, newShift, orderEn, pizzaStars, pointsFor, won, type LevelId, type Order, type Topping, type Verdict } from "@/lib/pizzaMath";
import { speakEn } from "@/lib/speech";
import { useStore } from "@/lib/store";
import { Button, Modal } from "./Modal";
import { Customer, MathText, Money, PizzaPicture } from "./PizzaArt";
import { English, ListenBar } from "./Listen";

/** The pizza shop: cut the fraction each customer orders, then give the right change. */
export function PizzaPanel() {
  const [level, setLevel] = useState<LevelId | null>(null);
  const best = usePizza((s) => s.best);
  const served = usePizza((s) => s.served);
  const shifts = usePizza(shiftsToday);
  const hallId = useStore((s) => s.hallId);
  const setPanel = useStore((s) => s.setPanel);
  if (level) return <Shift key={level} level={level} onExit={() => setLevel(null)} />;
  return (
    <Modal title="피자 가게">
      <p className="break-keep text-slate-600">오늘은 내가 사장님! 주문한 만큼 피자를 담고 거스름돈을 내줘요. 손님은 {CUSTOMERS}명이고, 천천히 해도 괜찮아요.</p>
      <div className="mt-4 grid gap-2.5">
        {LEVELS.map((l) => (
          <button key={l.id} onClick={() => setLevel(l.id)} className="flex min-h-20 items-center gap-3 rounded-2xl bg-slate-100 px-4 py-3 text-left transition hover:bg-slate-200">
            <span className="min-w-0 flex-1">
              <span className="block text-[17px] font-bold text-ink">{l.name}</span>
              <span className="mt-0.5 block break-keep text-sm text-slate-600">{l.line}</span>
              <Stars n={pizzaStars(best[l.id] ?? 0)} className="mt-1.5" />
            </span>
            <span className="shrink-0 whitespace-nowrap text-lg text-accent">
              <MathText>{l.example}</MathText>
            </span>
          </button>
        ))}
      </div>
      <p className="mt-4 text-sm font-semibold text-slate-600">
        {served > 0 && `지금까지 손님 ${served}명 · `}
        {shifts < PAID_SHIFTS ? `오늘 코인 받는 장사 ${PAID_SHIFTS - shifts}번 남음` : "오늘 코인은 다 받았어요"}
      </p>
      <button
        onClick={() => (hallId === "math" ? setPanel("math:number") : goToHall("math", null))}
        className="mt-3 flex min-h-14 w-full items-center gap-3 rounded-2xl bg-slate-100 px-4 py-3 text-left transition hover:bg-slate-200"
      >
        <span className="text-2xl">🧮</span>
        <span className="min-w-0">
          <span className="block font-bold text-ink">수학관으로 가기</span>
          <span className="block break-keep text-sm text-slate-600">장보기, 약속 시간, 24 만들기, 쌓기나무까지 수학 놀이 9가지</span>
        </span>
      </button>
    </Modal>
  );
}

function Stars({ n, size = 16, className = "" }: { n: number; size?: number; className?: string }) {
  return (
    <span className={`flex gap-0.5 ${className}`} role="img" aria-label={`별 ${n}개`}>
      {[1, 2, 3].map((i) => (
        <Star key={i} size={size} className={i <= n ? "fill-amber-400 text-amber-500" : "text-slate-400"} strokeWidth={1.75} />
      ))}
    </span>
  );
}

const good = () => [523, 659, 784].forEach((f, i) => blip(f, 0.12, { when: i * 0.08, type: "triangle", gain: 0.1 }));
const bad = () => blip(240, 0.22, { to: 170, type: "triangle", gain: 0.1 });

function Shift({ level, onExit }: { level: LevelId; onExit: () => void }) {
  const [orders, setOrders] = useState(() => newShift(level));
  const [at, setAt] = useState(0);
  const [stage, setStage] = useState<"pizza" | "change">("pizza");
  /** Points of each finished step. */
  const [points, setPoints] = useState<number[]>([]);
  const [result, setResult] = useState<ShiftResult | null>(null);
  const order = orders[at];

  // test hook, like the one in Player.tsx
  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("debug")) Object.assign(window, { __pizza: { order, stage } });
  }, [order, stage]);

  const next = (misses: number) => {
    const all = [...points, pointsFor(misses)];
    setPoints(all);
    if (stage === "pizza") return setStage("change");
    if (at + 1 < orders.length) {
      setAt(at + 1);
      setStage("pizza");
      return;
    }
    setResult(
      usePizza.getState().finish(
        level,
        all.reduce((a, b) => a + b, 0),
      ),
    );
  };
  const again = () => {
    setOrders(newShift(level));
    setAt(0);
    setStage("pizza");
    setPoints([]);
    setResult(null);
  };

  if (result)
    return (
      <Modal title="오늘 장사 끝!">
        <Result level={level} orders={orders} result={result} onAgain={again} onExit={onExit} />
      </Modal>
    );
  // the way back and the count sit in the title, so the work fits on a phone without scrolling
  const title = (
    <span className="flex items-center gap-1">
      <button onClick={onExit} aria-label="난이도 고르기" className="-ml-3 flex h-11 w-11 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-ink">
        <ArrowLeft size={22} />
      </button>
      피자 가게
      <span className="ml-2 text-sm font-semibold tabular-nums tracking-normal text-slate-600">
        손님 {at + 1}/{orders.length}
      </span>
    </span>
  );
  return <Modal title={title}>{stage === "pizza" ? <PizzaStep key={`p${at}`} who={at} order={order} onNext={next} /> : <ChangeStep key={`c${at}`} who={at} order={order} onNext={next} />}</Modal>;
}

/** Keeps the misses and the latest verdict of one step. */
function useAnswer() {
  const [misses, setMisses] = useState(0);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const answer = (v: Verdict) => {
    setVerdict(v);
    if (v.ok) return good();
    bad();
    setMisses((m) => m + 1);
  };
  return { misses, verdict, answer, clear: () => setVerdict(null) };
}

function Says({ who, verdict, children }: { who: number; verdict: Verdict | null; children: React.ReactNode }) {
  return (
    <div className="sticky -top-3 z-10 -mt-3 flex items-start gap-3 bg-white pb-1 pt-3 short:col-start-2">
      <Customer i={who} mood={!verdict ? "ask" : verdict.ok ? "happy" : "puzzled"} />
      <div className="min-w-0 flex-1 rounded-2xl rounded-tl-sm bg-slate-100 px-4 py-2 sm:py-2.5 short:py-1.5">{children}</div>
    </div>
  );
}

function Feedback({ verdict, idle }: { verdict: Verdict | null; idle: string }) {
  return (
    <p
      aria-live="polite"
      className={`mt-2 min-h-11 break-keep sm:min-h-14 rounded-xl px-3.5 py-2 text-[15px] leading-relaxed short:mt-1.5 short:min-h-11 short:py-1.5 short:text-sm ${!verdict ? "text-slate-600" : verdict.ok ? "bg-emerald-50 text-emerald-900" : "bg-amber-50 text-amber-900"}`}
    >
      <MathText>{verdict?.say ?? idle}</MathText>
    </p>
  );
}

/** Upright: order, work, answer from top to bottom. On a phone on its side the work moves to the left. */
const LAYOUT = "short:grid short:grid-cols-[42%_1fr] short:grid-rows-[auto_1fr] short:gap-x-5";
const WORK = "mt-3 short:col-start-1 short:row-span-2 short:row-start-1 short:mt-0";

function PizzaStep({ who, order, onNext }: { who: number; order: Order; onNext: (misses: number) => void }) {
  const two = order.parts.length > 1;
  const [cut, setCut] = useState(0);
  const [slices, setSlices] = useState<(Topping | null)[]>([]);
  const [brush, setBrush] = useState<Topping>(order.parts[0].topping);
  const { misses, verdict, answer, clear } = useAnswer();
  const done = !!verdict?.ok;
  const counts = order.parts.map((p) => slices.filter((s) => s === p.topping).length);

  const slice = (n: number) => {
    blip(300, 0.06, { to: 600, type: "triangle", gain: 0.1 });
    setCut(n);
    setSlices(Array(n).fill(null));
    clear();
  };
  const tap = (i: number) => {
    blip(500, 0.05, { type: "triangle", gain: 0.1 });
    setSlices(slices.map((s, k) => (k !== i ? s : s === brush ? null : brush)));
    clear();
  };
  const idle = !cut ? "먼저 피자를 몇 조각으로 자를지 골라요." : two ? "토핑을 고르고 올릴 조각을 눌러요." : "상자에 담을 조각을 눌러요.";

  return (
    <div className={LAYOUT}>
      <Says who={who} verdict={verdict}>
        <p className="break-keep font-bold leading-relaxed text-ink sm:text-lg short:text-base">
          {two ? (
            <>
              {order.parts.map((p, i) => (
                <span key={p.topping} className="whitespace-nowrap">
                  {TOPPING_NAME[p.topping]} <MathText big>{`${p.frac.n}/${p.frac.d}`}</MathText>
                  {i === 0 ? ", " : ""}
                </span>
              ))}{" "}
              주세요.
            </>
          ) : (
            <>
              피자 <MathText big>{`${order.parts[0].frac.n}/${order.parts[0].frac.d}`}</MathText>판 주세요.
            </>
          )}
        </p>
        <button onClick={() => speakEn(orderEn(order))} className="-mx-2 flex min-h-10 items-center gap-1.5 rounded-lg px-2 text-left text-[13px] leading-snug sm:text-sm text-slate-600 hover:bg-slate-200">
          <Volume2 size={17} className="shrink-0 text-accent" aria-label="발음 듣기" /> <English>{orderEn(order)}</English>
        </button>
        <ListenBar text={orderEn(order)} className="mt-1" />
      </Says>
      <div className={WORK}>
        <PizzaPicture cut={cut} slices={slices} topped={!two} onSlice={done ? undefined : tap} />
      </div>
      <div className="min-w-0 short:col-start-2">
        {!done && (
          <div className="mt-3 flex gap-2 short:mt-1.5" role="group" aria-label="몇 조각으로 자를까요">
            {order.cuts.map((n) => (
              <button
                key={n}
                onClick={() => slice(n)}
                aria-pressed={cut === n}
                className={`min-h-12 flex-1 rounded-xl short:min-h-10 font-bold transition ${cut === n ? "bg-ink text-white" : "bg-slate-100 text-ink hover:bg-slate-200"}`}
              >
                {n}조각
              </button>
            ))}
          </div>
        )}
        {two && cut > 0 && !done && (
          <div className="mt-2 flex gap-2 short:mt-1.5" role="group" aria-label="올릴 토핑">
            {order.parts.map((p, i) => (
              <button
                key={p.topping}
                onClick={() => setBrush(p.topping)}
                aria-pressed={brush === p.topping}
                className={`min-h-12 flex-1 rounded-xl short:min-h-10 border-2 font-bold transition ${brush === p.topping ? "border-accent bg-white text-ink" : "border-transparent bg-slate-100 text-slate-600"}`}
              >
                {TOPPING_NAME[p.topping]} <span className="tabular-nums">{counts[i]}</span>
              </button>
            ))}
          </div>
        )}
        <Feedback verdict={verdict} idle={idle} />
        {done ? (
          <Button onClick={() => onNext(misses)} className="mt-2 min-h-14 w-full text-lg short:mt-1.5 short:min-h-12">
            계산하기
          </Button>
        ) : (
          <Button onClick={() => answer(checkPizza(order, cut, counts, misses))} disabled={!counts.some(Boolean) || !!verdict} className="mt-2 min-h-14 w-full text-lg short:mt-1.5 short:min-h-12">
            담아 주기
          </Button>
        )}
      </div>
    </div>
  );
}

function ChangeStep({ who, order, onNext }: { who: number; order: Order; onNext: (misses: number) => void }) {
  const [tray, setTray] = useState<number[]>([]);
  const { misses, verdict, answer, clear } = useAnswer();
  const done = !!verdict?.ok;
  const given = tray.reduce((a, b) => a + b, 0);
  const add = (v: number) => {
    blip(v < 1000 ? 1200 : 420, 0.05, { type: "triangle", gain: 0.1 });
    setTray([...tray, v].sort((a, b) => b - a));
    clear();
  };
  const remove = (i: number) => {
    setTray(tray.filter((_, k) => k !== i));
    clear();
  };
  const idle = order.byShare ? "담은 조각만큼만 받아요. 받을 돈부터 구해요." : order.bill.length > 1 ? "값을 모두 더한 다음, 받은 돈에서 빼요." : "받은 돈에서 피자값을 빼요.";
  return (
    <div className={LAYOUT}>
      <Says who={who} verdict={verdict}>
        <p className="break-keep text-lg font-bold leading-relaxed text-ink">{won(order.paid)} 드릴게요.</p>
        <ul className="mt-0.5 text-[15px] text-slate-700">
          {order.bill.map((b) => (
            <li key={b.name} className="flex justify-between gap-3 tabular-nums">
              <span>{b.name}</span>
              <span className="font-semibold">{won(b.price)}</span>
            </li>
          ))}
          {order.byShare && (
            <li className="flex items-center justify-between gap-3">
              <span>담은 조각</span>
              <span className="font-semibold">
                <MathText>{order.parts.map((p) => `${p.frac.n}/${p.frac.d}`).join(" + ")}</MathText>
              </span>
            </li>
          )}
        </ul>
      </Says>
      <div className={`${WORK} rounded-2xl border-2 border-dashed border-slate-300 p-3`}>
        <div className="flex items-baseline justify-between text-sm font-semibold text-slate-600">
          <span>거스름돈 접시</span>
          <span className="text-xl font-bold tabular-nums text-ink">{won(given)}</span>
        </div>
        <div className="mt-2 flex min-h-[5.5rem] flex-wrap content-start gap-1.5">
          {tray.map((v, i) => (
            <Money key={i} value={v} small disabled={done} onClick={() => remove(i)} label={`${won(v)} 빼기`} />
          ))}
          {!tray.length && <span className="py-2 text-sm text-slate-500">돈을 눌러 올려요. 올린 돈을 누르면 빠져요.</span>}
        </div>
      </div>
      <div className="min-w-0 short:col-start-2">
        {!done && (
          <div className="mt-3 grid grid-cols-[1fr_1fr_1fr_auto_auto] gap-2 short:mt-2" role="group" aria-label="돈 상자">
            {MONEY.map((v) => (
              <Money key={v} value={v} disabled={tray.length >= 20} onClick={() => add(v)} label={`${won(v)} 올리기`} />
            ))}
          </div>
        )}
        <Feedback verdict={verdict} idle={idle} />
        {done ? (
          <Button onClick={() => onNext(misses)} className="mt-2 min-h-14 w-full text-lg short:mt-1.5 short:min-h-12">
            {who + 1 < CUSTOMERS ? "다음 손님" : "가게 닫기"}
          </Button>
        ) : (
          <Button onClick={() => answer(checkChange(order, given, misses))} disabled={!given || !!verdict} className="mt-2 min-h-14 w-full text-lg short:mt-1.5 short:min-h-12">
            거스름돈 주기
          </Button>
        )}
      </div>
    </div>
  );
}

function Result({ level, orders, result, onAgain, onExit }: { level: LevelId; orders: Order[]; result: ShiftResult; onAgain: () => void; onExit: () => void }) {
  const best = usePizza((s) => s.best[level] ?? 0);
  const sales = orders.reduce((n, o) => n + o.total, 0);
  return (
    <div className="rise">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-3xl font-bold tabular-nums text-ink">{result.score}점</div>
          <div className="text-sm text-slate-600">{result.record ? "내 최고 기록이에요!" : `최고 ${best}점`}</div>
        </div>
        <div className="text-right">
          <Stars n={result.stars} size={32} className="justify-end" />
          <div className="mt-1 text-sm font-semibold text-amber-800">
            {result.coins > 0 ? `코인 +${result.coins}${result.mastered ? " (첫 별 3개 보너스)" : ""}` : result.stars ? "오늘 코인은 다 받았어요" : "40점부터 별과 코인을 받아요"}
          </div>
        </div>
      </div>
      <ul className="mt-4 divide-y divide-slate-200 rounded-2xl bg-slate-100 px-4">
        {orders.map((o, i) => (
          <li key={i} className="flex min-h-12 items-center justify-between gap-3 text-ink">
            <span>
              피자 <MathText>{o.parts.map((p) => `${p.frac.n}/${p.frac.d}`).join(" + ")}</MathText>판
            </span>
            <span className="font-semibold tabular-nums">{won(o.total)}</span>
          </li>
        ))}
        <li className="flex min-h-12 items-center justify-between font-bold text-ink">
          <span>오늘 번 돈</span>
          <span className="tabular-nums">{won(sales)}</span>
        </li>
      </ul>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Button variant="ghost" onClick={onExit} className="min-h-14">
          난이도 고르기
        </Button>
        <Button onClick={onAgain} className="min-h-14 text-lg">
          한 번 더
        </Button>
      </div>
    </div>
  );
}
