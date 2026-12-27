"use client";

import { useEffect, useState } from "react";
import { Check, Minus, Plus, ShoppingBasket } from "lucide-react";
import { teleportRequest } from "@/components/scene/Player";
import { PIZZA_ENTRY } from "@/components/scene/villagePlan";
import { NEW_DISH_BONUS, PAID_ROUNDS, dishesMade, roundsLeft, useCook, type CookResult } from "@/lib/cook";
import { FOODS, HEATS, LEVELS, RECIPES, TOOLS, checkBasket, checkMeasure, checkWait, judged, listEn, scoreOf, shuffle, starsOf, type Act, type FoodId, type Heat, type Recipe, type Step, type Tool } from "@/lib/cookRecipes";
import { useStore } from "@/lib/store";
import { Plate, Stove, Worktop } from "./CookArt";
import { BackTitle, Choices, Feedback, NEXT, Say, ScoreLine, Stars, tock, useAnswer } from "./cookParts";
import { Button, Modal, ProgressBar } from "./Modal";

/** The cooking class: shop from an English list, cook step by step, then one question about the dish. */
export function CookPanel() {
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [round, setRound] = useState(0);
  const best = useCook((s) => s.best);
  const made = useCook(dishesMade);
  const left = useCook(roundsLeft);
  const setPanel = useStore((s) => s.setPanel);
  if (recipe) return <Cooking key={`${recipe.id}${round}`} r={recipe} onExit={() => setRecipe(null)} onAgain={() => setRound(round + 1)} />;
  return (
    <Modal title="요리 교실">
      <p className="break-keep text-slate-600">영어 목록을 듣고 장을 본 다음, 한 단계씩 따라 만들어요. 시간 제한은 없어요.</p>
      {LEVELS.map((l) => (
        <section key={l.id} className="mt-5">
          <h3 className="flex flex-wrap items-baseline gap-x-2 font-bold text-ink">
            {l.name} <span className="text-sm font-medium text-slate-600">{l.line}</span>
          </h3>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4 short:grid-cols-4">
            {RECIPES.filter((r) => r.level === l.id).map((r) => (
              <button key={r.id} data-dish={r.id} onClick={() => setRecipe(r)} className="flex flex-col items-center rounded-2xl bg-slate-100 px-2 pb-3 pt-3 text-center transition hover:bg-slate-200">
                <Plate emoji={r.emoji} small />
                <span className="mt-2 break-keep text-[15px] font-bold leading-tight text-ink">{r.name}</span>
                <span className="mt-0.5 text-[13px] text-slate-600">{r.country}</span>
                {r.id in best ? <Stars n={starsOf(best[r.id])} className="mt-1.5" /> : <span className="mt-1.5 text-xs font-semibold leading-4 text-amber-800">처음 만들면 +{NEW_DISH_BONUS}</span>}
              </button>
            ))}
          </div>
        </section>
      ))}
      <p className="mt-5 text-sm font-semibold text-slate-600">
        요리책 {made}/{RECIPES.length} · {left > 0 ? `오늘 별 코인 ${left}번 남음 (하루 ${PAID_ROUNDS}번)` : "오늘 별 코인은 다 받았어요"}
      </p>
      <button
        onClick={() => {
          teleportRequest.current = [...PIZZA_ENTRY];
          setPanel("pizza");
        }}
        className="mt-3 flex min-h-14 w-full items-center gap-3 rounded-2xl bg-slate-100 px-4 py-3 text-left transition hover:bg-slate-200"
      >
        <span className="text-2xl">🍕</span>
        <span className="min-w-0">
          <span className="block font-bold text-ink">피자 가게로 가기</span>
          <span className="block break-keep text-sm text-slate-600">요리한 다음에는 손님을 맞아 볼까요? 분수와 거스름돈 놀이예요</span>
        </span>
      </button>
    </Modal>
  );
}

function Cooking({ r, onExit, onAgain }: { r: Recipe; onExit: () => void; onAgain: () => void }) {
  /** 0 is shopping, then the steps, then the question about the dish. */
  const [at, setAt] = useState(0);
  const [misses, setMisses] = useState<number[]>([]);
  const [result, setResult] = useState<CookResult | null>(null);
  const total = r.steps.length + 2;

  // test hook, like the one in Player.tsx
  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("debug")) Object.assign(window, { __cook: { id: r.id, at, act: r.steps[at - 1]?.act ?? null } });
  }, [r, at]);

  const next = (missed: number | null) => {
    const all = missed === null ? misses : [...misses, missed];
    setMisses(all);
    if (at + 1 < total) return setAt(at + 1);
    setResult(useCook.getState().finishDish(r.id, scoreOf(all)));
  };
  if (result)
    return (
      <Modal title={`${r.name} 완성!`}>
        <Done r={r} result={result} onExit={onExit} onAgain={onAgain} />
      </Modal>
    );
  return (
    <Modal
      title={
        <BackTitle onBack={onExit} back="요리 고르기" count={`${at + 1}/${total}`}>
          {r.name}
        </BackTitle>
      }
    >
      <ProgressBar value={at / total} />
      <div className="mt-3 short:mt-2">
        {at === 0 ? <Shopping r={r} onNext={next} /> : at <= r.steps.length ? <StepView key={at} step={r.steps[at - 1]} onNext={next} /> : <Taste r={r} onNext={next} />}
      </div>
    </Modal>
  );
}

/** Upright: words, picture, buttons from top to bottom. On a phone on its side the picture moves to the left. */
const LAYOUT = "short:grid short:grid-cols-[42%_1fr] short:grid-rows-[auto_1fr] short:gap-x-5";
const WORK = "mt-3 short:col-start-1 short:row-span-2 short:row-start-1 short:mt-0";
const WORDS = "rounded-2xl bg-slate-100 px-4 py-2.5 short:col-start-2 short:py-1.5";
const REST = "min-w-0 short:col-start-2";

function Shopping({ r, onNext }: { r: Recipe; onNext: (misses: number) => void }) {
  const [shelf] = useState(() => shuffle([...r.list, ...r.extra]));
  const [basket, setBasket] = useState<FoodId[]>([]);
  const { misses, verdict, answer, clear, done } = useAnswer();
  const toggle = (id: FoodId) => {
    tock(basket.includes(id) ? 380 : 560);
    setBasket(basket.includes(id) ? basket.filter((x) => x !== id) : [...basket, id]);
    clear();
  };
  return (
    <div>
      <div className="rounded-2xl bg-slate-100 px-4 py-2.5">
        <p className="text-sm font-semibold text-slate-600">장보기 목록</p>
        <Say en={listEn(r.list)} />
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4 short:grid-cols-5" role="group" aria-label="가게 선반">
        {shelf.map((id) => {
          const on = basket.includes(id);
          return (
            <button
              key={id}
              data-food={id}
              onClick={() => toggle(id)}
              disabled={done}
              aria-pressed={on}
              className={`relative flex min-h-20 flex-col items-center justify-center rounded-2xl border-2 px-1 py-2 transition ${on ? "border-accent bg-white" : "border-transparent bg-slate-100 hover:bg-slate-200"}`}
            >
              <span className="text-[30px] leading-none">{FOODS[id].emoji}</span>
              <span className="mt-1.5 break-keep text-sm font-semibold leading-tight text-ink">{FOODS[id].ko}</span>
              {on && (
                <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-accent text-white">
                  <Check size={13} strokeWidth={3.5} />
                </span>
              )}
            </button>
          );
        })}
      </div>
      <Feedback verdict={verdict} idle={`목록에 있는 재료 ${r.list.length}가지를 골라요.`} />
      {done ? (
        <Button onClick={() => onNext(misses)} className={NEXT}>
          요리 시작
        </Button>
      ) : (
        <Button onClick={() => answer(checkBasket(r, basket))} disabled={!basket.length || !!verdict} className={NEXT}>
          <span className="inline-flex items-center gap-2">
            <ShoppingBasket size={20} /> 장바구니 확인 {basket.length}/{r.list.length}
          </span>
        </Button>
      )}
    </div>
  );
}

function StepView({ step, onNext }: { step: Step; onNext: (misses: number | null) => void }) {
  const a = step.act;
  const words = (
    <div className={WORDS}>
      <p className="break-keep font-bold leading-relaxed text-ink short:text-[15px] short:leading-snug">{step.ko}</p>
      <Say en={step.en} />
    </div>
  );
  const finish = (misses: number) => onNext(judged(a) ? misses : null);
  const p = { words, onNext: finish };
  switch (a.kind) {
    case "tap":
      return <TapStep a={a} {...p} />;
    case "measure":
      return <MeasureStep a={a} {...p} />;
    case "heat":
      return <HeatStep a={a} {...p} />;
    case "wait":
      return <WaitStep a={a} {...p} />;
    case "order":
      return <OrderStep a={a} {...p} />;
    case "choose":
      return <ChooseStep a={a} {...p} />;
  }
}

type StepProps<K extends Act["kind"]> = { a: Extract<Act, { kind: K }>; words: React.ReactNode; onNext: (misses: number) => void };

const SOUND = { wash: 620, chop: 300, stir: 440, roll: 520 } as const;

function TapStep({ a, words, onNext }: StepProps<"tap">) {
  const [n, setN] = useState(0);
  const { verdict, answer, done } = useAnswer();
  const tap = () => {
    if (done) return;
    tock(SOUND[a.look]);
    setN(n + 1);
    if (n + 1 >= a.n) answer({ ok: true, say: "잘했어요! 다음으로 넘어가요." });
  };
  return (
    <div className={LAYOUT}>
      {words}
      <div className={WORK}>
        <Worktop look={a.look} food={a.food} done={n} n={a.n} />
      </div>
      <div className={REST}>
        <Feedback verdict={verdict} idle={`버튼을 ${a.n}번 눌러요.`} />
        {done ? (
          <Button onClick={() => onNext(0)} className={NEXT}>
            다음
          </Button>
        ) : (
          <Button onClick={tap} className={NEXT}>
            {a.verb} <span className="tabular-nums">{n}/{a.n}</span>
          </Button>
        )}
      </div>
    </div>
  );
}

function MeasureStep({ a, words, onNext }: StepProps<"measure">) {
  const [tool, setTool] = useState<Tool | null>(null);
  const [n, setN] = useState(0);
  const { misses, verdict, answer, clear, done } = useAnswer();
  const step = (by: number) => {
    tock(420 + n * 40);
    setN(Math.max(0, Math.min(12, n + by)));
    clear();
  };
  const size = { tsp: "h-7 w-7", tbsp: "h-11 w-11", cup: "h-11 w-9 !rounded-b-xl !rounded-t-md" };
  return (
    <div className={LAYOUT}>
      {words}
      <div className={`${WORK} flex min-h-36 flex-col items-center justify-center rounded-3xl bg-orange-50 p-4 short:min-h-0`}>
        <span className="text-sm font-semibold text-slate-600">{a.what}</span>
        <div className="mt-2 flex min-h-14 flex-wrap items-center justify-center gap-1.5" aria-hidden>
          {tool ? Array.from({ length: n }, (_, i) => <span key={i} className={`rounded-full border-4 border-slate-400 bg-amber-200 ${size[tool]}`} />) : <span className="text-sm text-slate-600">먼저 숟가락이나 컵을 골라요</span>}
        </div>
        <span className="mt-2 text-xl font-bold tabular-nums text-ink" aria-live="polite">
          {tool ? `${n}${TOOLS[tool].ko} · ${n * TOOLS[tool].ml}mL` : "0mL"}
        </span>
      </div>
      <div className={REST}>
        {!done && (
          <>
            <div className="mt-3 grid grid-cols-3 gap-2 short:mt-1.5" role="group" aria-label="재는 도구">
              {(Object.keys(TOOLS) as Tool[]).map((t) => (
                <button
                  key={t}
                  data-tool={t}
                  aria-pressed={tool === t}
                  onClick={() => {
                    tock();
                    setTool(t);
                    setN(0);
                    clear();
                  }}
                  className={`min-h-14 rounded-xl px-1 leading-tight transition short:min-h-11 ${tool === t ? "bg-ink text-white" : "bg-slate-100 text-ink hover:bg-slate-200"}`}
                >
                  <span className="block font-bold">{TOOLS[t].ko}</span>
                  <span className={`block text-[13px] ${tool === t ? "text-white/80" : "text-slate-600"}`}>{TOOLS[t].ml}mL</span>
                </button>
              ))}
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2 short:mt-1.5">
              <Button variant="ghost" onClick={() => step(-1)} disabled={!tool || !n} className="min-h-12 !px-2">
                <span className="inline-flex items-center gap-1.5">
                  <Minus size={18} /> 덜기
                </span>
              </Button>
              <Button variant="ghost" onClick={() => step(1)} disabled={!tool} className="min-h-12 !px-2">
                <span className="inline-flex items-center gap-1.5">
                  <Plus size={18} /> 넣기
                </span>
              </Button>
            </div>
          </>
        )}
        <Feedback verdict={verdict} idle="설명에 맞는 도구로 알맞게 재요." />
        {done ? (
          <Button onClick={() => onNext(misses)} className={NEXT}>
            다음
          </Button>
        ) : (
          <Button onClick={() => tool && answer(checkMeasure(a, tool, n))} disabled={!tool || !n || !!verdict} className={NEXT}>
            이만큼 넣기
          </Button>
        )}
      </div>
    </div>
  );
}

function HeatStep({ a, words, onNext }: StepProps<"heat">) {
  const [heat, setHeat] = useState<Heat | null>(null);
  const { misses, verdict, answer, done } = useAnswer();
  return (
    <div className={LAYOUT}>
      {words}
      <div className={WORK}>
        <Stove vessel="pan" color={heat === "high" && a.right !== "high" ? "#8a5a34" : "#f3d489"} heat={heat} boil={heat ? { low: 1, mid: 3, high: 6 }[heat] : 0} />
      </div>
      <div className={REST}>
        {!done && (
          <div className="mt-3 grid grid-cols-3 gap-2 short:mt-1.5" role="group" aria-label="불의 세기">
            {HEATS.map((h) => (
              <button
                key={h.id}
                data-heat={h.id}
                aria-pressed={heat === h.id}
                disabled={heat === h.id}
                onClick={() => {
                  setHeat(h.id);
                  answer(h.id === a.right ? { ok: true, say: `${h.ko}, 딱 좋아요! 영어로는 ${h.en} heat라고 해요.` } : { ok: false, say: a.miss[h.id]! });
                }}
                className={`min-h-14 rounded-xl px-1 leading-tight transition short:min-h-12 ${heat === h.id ? "bg-ink text-white" : "bg-slate-100 text-ink hover:bg-slate-200"}`}
              >
                <span className="block font-bold">{h.ko}</span>
                <span className={`block text-[13px] ${heat === h.id ? "text-white/80" : "text-slate-600"}`} lang="en">
                  {h.en}
                </span>
              </button>
            ))}
          </div>
        )}
        <Feedback verdict={verdict} idle="불을 어떻게 맞출까요?" />
        {done && (
          <Button onClick={() => onNext(misses)} className={NEXT}>
            다음
          </Button>
        )}
      </div>
    </div>
  );
}

function WaitStep({ a, words, onNext }: StepProps<"wait">) {
  const [t, setT] = useState(0);
  const { misses, verdict, answer, clear, done } = useAnswer();
  const look = a.looks[t];
  const burnt = verdict && !verdict.ok && t > a.good[1];
  return (
    <div className={LAYOUT}>
      {words}
      <div className={WORK}>
        <Stove vessel={a.vessel} color={look.color} heat={done ? null : "mid"} boil={done ? 1 : 1 + t} />
        <p className="mt-2 text-center" aria-live="polite">
          <span className="block text-lg font-bold tabular-nums text-ink">
            {t * a.step}
            {a.unit}
          </span>
          <span className="block break-keep text-[15px] text-slate-700">{look.say}</span>
        </p>
      </div>
      <div className={REST}>
        <Feedback verdict={verdict} idle="모습을 잘 보고, 알맞을 때 멈춰요." />
        {done ? (
          <Button onClick={() => onNext(misses)} className={NEXT}>
            다음
          </Button>
        ) : burnt ? (
          <Button
            onClick={() => {
              setT(0);
              clear();
            }}
            className={NEXT}
          >
            새로 하기
          </Button>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="ghost"
              disabled={t >= a.looks.length - 1}
              onClick={() => {
                tock(360 + t * 60);
                setT(t + 1);
                clear();
              }}
              className={`${NEXT} !px-2`}
            >
              {a.step}
              {a.unit} 더
            </Button>
            <Button onClick={() => answer(checkWait(a, t))} disabled={!!verdict} className={`${NEXT} !px-2`}>
              지금이에요!
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

function OrderStep({ a, words, onNext }: StepProps<"order">) {
  const [cards] = useState(() => shuffle(a.items.map((_, i) => i)));
  const [placed, setPlaced] = useState<number[]>([]);
  const { misses, verdict, answer, clear, done } = useAnswer();
  const pick = (i: number) => {
    if (i !== placed.length) return answer({ ok: false, say: placed.length ? `${a.items[placed.at(-1)!].ko} 다음에는 무엇이 올까요? 설명을 다시 읽어 봐요.` : "맨 처음에 할 일부터 찾아봐요." });
    const all = [...placed, i];
    setPlaced(all);
    if (all.length === a.items.length) return answer({ ok: true, say: a.why });
    tock(420 + all.length * 60);
    clear();
  };
  return (
    <div className={LAYOUT}>
      {words}
      <ol className={`${WORK} flex min-h-28 flex-wrap items-center justify-center gap-2 rounded-3xl bg-orange-50 p-3`} aria-label="지금까지 놓은 순서">
        {a.items.map((it, i) => (
          <li key={i} className={`flex h-[4.4rem] w-[4.1rem] flex-col items-center justify-center rounded-2xl text-center ${i < placed.length ? "bg-white shadow-sm" : "border-2 border-dashed border-slate-300 text-slate-500"}`}>
            {i < placed.length ? (
              <>
                <span className="text-2xl leading-none">{it.emoji}</span>
                <span className="mt-1 break-keep px-0.5 text-[11px] font-semibold leading-tight text-ink">{it.ko}</span>
              </>
            ) : (
              <span className="font-bold tabular-nums">{i + 1}</span>
            )}
          </li>
        ))}
      </ol>
      <div className={REST}>
        {!done && (
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 short:mt-1.5 short:grid-cols-3" role="group" aria-label="다음에 놓을 것">
            {cards.map((i) => (
              <button
                key={i}
                data-order={i}
                disabled={placed.includes(i)}
                onClick={() => pick(i)}
                className="flex min-h-12 items-center gap-2 rounded-xl bg-slate-100 px-3 text-left text-[15px] font-semibold leading-tight text-ink transition hover:bg-slate-200 disabled:opacity-30"
              >
                <span className="text-xl leading-none">{a.items[i].emoji}</span> {a.items[i].ko}
              </button>
            ))}
          </div>
        )}
        <Feedback verdict={verdict} idle="순서대로 눌러요." />
        {done && (
          <Button onClick={() => onNext(misses)} className={NEXT}>
            다음
          </Button>
        )}
      </div>
    </div>
  );
}

function ChooseStep({ a, words, onNext }: StepProps<"choose">) {
  const { misses, verdict, answer, done } = useAnswer();
  return (
    <div>
      {words}
      <p className="mt-4 break-keep text-lg font-bold text-ink short:mt-2 short:text-base">{a.q}</p>
      <Choices options={a.options} right={a.right} why={a.why} answer={answer} done={done} />
      {verdict && <Feedback verdict={verdict} idle="" />}
      {done && (
        <Button onClick={() => onNext(misses)} className={NEXT}>
          다음
        </Button>
      )}
    </div>
  );
}

function Taste({ r, onNext }: { r: Recipe; onNext: (misses: number) => void }) {
  const { misses, verdict, answer, done } = useAnswer();
  return (
    <div>
      <div className="flex justify-center short:hidden">
        <Plate emoji={r.emoji} />
      </div>
      <p className="mt-4 break-keep text-center text-lg font-bold text-ink short:mt-0 short:text-left short:text-base">{r.taste.q}</p>
      <Choices options={r.taste.options} right={r.taste.right} why={r.taste.why} answer={answer} done={done} />
      {verdict && <Feedback verdict={verdict} idle="" />}
      {done && (
        <Button onClick={() => onNext(misses)} className={NEXT}>
          완성!
        </Button>
      )}
    </div>
  );
}

function Done({ r, result, onExit, onAgain }: { r: Recipe; result: CookResult; onExit: () => void; onAgain: () => void }) {
  const best = useCook((s) => s.best[r.id] ?? 0);
  const setPanel = useStore((s) => s.setPanel);
  useEffect(() => {
    if (result.isNew) useStore.getState().showToast(result.all ? "📒 세계 요리 12가지를 모두 만들었어요!" : `📒 ${r.name} 레시피가 요리책에 들어갔어요`);
  }, [r, result]);
  return (
    <div className="rise">
      <div className="mb-4 flex justify-center short:hidden">
        <Plate emoji={r.emoji} />
      </div>
      <ScoreLine result={result} best={best} />
      <div className="mt-4 rounded-2xl bg-slate-100 px-4 py-2.5">
        <p className="text-sm font-semibold text-slate-600">{r.say.ko}</p>
        <Say en={r.say.en} />
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Button variant="ghost" onClick={onAgain} className="min-h-14">
          한 번 더
        </Button>
        <Button variant="ghost" onClick={() => setPanel("cookbook")} className="min-h-14">
          요리책 보기
        </Button>
        <Button onClick={onExit} className="col-span-2 min-h-14 text-lg">
          다른 요리 고르기
        </Button>
      </div>
    </div>
  );
}
