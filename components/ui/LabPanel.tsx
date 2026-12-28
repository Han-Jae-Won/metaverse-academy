"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, Check, ChevronRight, Droplets } from "lucide-react";
import { blip, splash } from "@/lib/ambient";
import { FOUND_REWARD, WATER_REWARD, canWater, isGrown, plantWaits, thirstyDays, useLab } from "@/lib/lab";
import { BEHIND, LABS, QUESTIONS, SEEDS, SEEN, judge, lookChoices, measure, rollOf, seedOf, type LabId, type Question, type Seed, type Setup, type Stage, type Trial } from "@/lib/labScience";
import { reducedMotion } from "@/lib/motion";
import { shortBy } from "@/lib/purchase";
import { useStore } from "@/lib/store";
import { ERUPTION, PlantPicture, RampPicture, VolcanoPicture } from "./LabArt";
import { Button, Modal } from "./Modal";

type View = "home" | "plant" | LabId | Question;

const good = () => [523, 659, 784].forEach((f, i) => blip(f, 0.12, { when: i * 0.08, type: "triangle", gain: 0.1 }));
const bad = () => blip(240, 0.22, { to: 170, type: "triangle", gain: 0.1 });
const click = () => blip(500, 0.05, { type: "triangle", gain: 0.1 });

/** The science lab: guess, try it out, read the answer off your own results. And a plant to look after. */
export function LabPanel() {
  const [view, setView] = useState<View>(() => (useStore.getState().panel === "lab:plant" ? "plant" : "home"));
  if (view === "home") return <Home onOpen={setView} />;
  if (view === "plant") return <Framed title="식물 키우기" onBack={() => setView("home")}><PlantCorner /></Framed>;
  if (typeof view === "string") return <Framed title={LABS[view].name} onBack={() => setView("home")}><QuestionList lab={view} onPick={setView} /></Framed>;
  return (
    <Framed title={LABS[view.lab].name} onBack={() => setView(view.lab)}>
      <Investigation key={view.id} q={view} onDone={() => setView(view.lab)} />
    </Framed>
  );
}

function Framed({ title, onBack, children }: { title: string; onBack: () => void; children: ReactNode }) {
  return (
    <Modal
      title={
        <span className="flex items-center gap-1">
          <button onClick={onBack} aria-label="뒤로" className="-ml-3 flex h-11 w-11 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-ink">
            <ArrowLeft size={22} />
          </button>
          {title}
        </span>
      }
    >
      {children}
    </Modal>
  );
}

const ROW = "flex min-h-16 w-full items-center gap-3 rounded-2xl bg-slate-100 px-4 py-3 text-left transition hover:bg-slate-200";

function Home({ onOpen }: { onOpen: (v: View) => void }) {
  const found = useLab((s) => s.found);
  const plant = useLab((s) => s.plant);
  const waits = useLab(plantWaits);
  const labs = (Object.keys(LABS) as LabId[]).map((id) => {
    const all = QUESTIONS.filter((q) => q.lab === id);
    return { id, name: LABS[id].name, line: LABS[id].line, note: `궁금증 ${all.filter((q) => found.includes(q.id)).length}/${all.length} 해결` };
  });
  return (
    <Modal title="과학 실험실">
      <p className="break-keep text-slate-600">먼저 짐작하고, 직접 해 보고, 결과를 보고 답해요. 짐작이 틀려도 괜찮아요.</p>
      <div className="mt-4 grid gap-2.5">
        {labs.map((l) => (
          <button key={l.id} onClick={() => onOpen(l.id)} className={ROW}>
            <span className="min-w-0 flex-1">
              <span className="block text-[17px] font-bold text-ink">{l.name}</span>
              <span className="mt-0.5 block break-keep text-sm text-slate-600">{l.line}</span>
              <span className="mt-1 block text-sm font-semibold text-accent">{l.note}</span>
            </span>
            <ChevronRight className="shrink-0 text-slate-400" />
          </button>
        ))}
        <button onClick={() => onOpen("plant")} className={ROW}>
          <span className="min-w-0 flex-1">
            <span className="block text-[17px] font-bold text-ink">식물 키우기</span>
            <span className="mt-0.5 block break-keep text-sm text-slate-600">씨앗을 심고 하루에 한 번 물을 줘요. 자라는 모습이 관찰 일지에 남아요.</span>
            <span className="mt-1 block text-sm font-semibold text-accent">
              {!plant ? "빈 화분이 있어요" : isGrown(plant) ? `${seedOf(plant.seed).name}, 다 자랐어요` : waits ? `${seedOf(plant.seed).name}, 오늘 물을 기다려요` : `${seedOf(plant.seed).name}, 오늘 물을 줬어요`}
            </span>
          </span>
          <ChevronRight className="shrink-0 text-slate-400" />
        </button>
      </div>
    </Modal>
  );
}

function QuestionList({ lab, onPick }: { lab: LabId; onPick: (q: Question) => void }) {
  const found = useLab((s) => s.found);
  return (
    <>
      <p className="break-keep text-slate-600">어떤 것이 궁금한가요? 처음 풀면 코인 {FOUND_REWARD}개를 받아요.</p>
      <div className="mt-4 grid gap-2.5">
        {QUESTIONS.filter((q) => q.lab === lab).map((q) => (
          <button key={q.id} onClick={() => onPick(q)} className={ROW}>
            <span className="min-w-0 flex-1 break-keep font-bold leading-snug text-ink">{q.ask}</span>
            {found.includes(q.id) ? (
              <span className="flex shrink-0 items-center gap-1 text-sm font-semibold text-emerald-700">
                <Check size={18} /> 해결
              </span>
            ) : (
              <ChevronRight className="shrink-0 text-slate-400" />
            )}
          </button>
        ))}
      </div>
      {lab === "volcano" && <p className="mt-4 break-keep text-sm text-slate-600">집에서 해 볼 때는 어른과 함께, 넓은 쟁반 위에서 해요. 뚜껑을 닫은 병에서는 터질 수 있으니 하지 않아요.</p>}
    </>
  );
}

/** Upright: from top to bottom. On a phone on its side the picture moves to the left. */
const LAYOUT = "short:grid short:grid-cols-[46%_1fr] short:items-start short:gap-x-5";

/** Seconds since the experiment began, until it ends. */
function useRun(onEnd: () => void) {
  const [t, setT] = useState<number | null>(null);
  const [length, setLength] = useState(0);
  const end = useRef(onEnd);
  end.current = onEnd;
  useEffect(() => {
    if (!length) return;
    let frame = 0;
    const from = performance.now();
    const step = () => {
      const s = Math.min(length, ((performance.now() - from) / 1000) * 2);
      setT(s);
      if (s < length) frame = requestAnimationFrame(step);
      else {
        setLength(0);
        end.current();
      }
    };
    step();
    return () => cancelAnimationFrame(frame);
  }, [length]);
  return {
    t,
    running: length > 0,
    start: (seconds: number) => {
      if (!reducedMotion()) return setLength(seconds);
      setT(seconds);
      end.current();
    },
    reset: () => setT(null),
  };
}

function Investigation({ q, onDone }: { q: Question; onDone: () => void }) {
  const lab = LABS[q.lab];
  const [guess, setGuess] = useState<number | null>(null);
  const [setup, setSetup] = useState<Setup>(lab.start);
  const [trials, setTrials] = useState<Trial[]>([]);
  const [answering, setAnswering] = useState(false);
  const [wrong, setWrong] = useState<number[]>([]);
  const [coins, setCoins] = useState<number | null>(null);
  const picture = useRef<HTMLDivElement>(null);
  const progress = judge(q, trials);
  const run = useRun(() => {
    blip(700, 0.08, { type: "triangle", gain: 0.1 });
    setTrials((all) => [...all, { setup, values: measure(q.lab, setup) }]);
  });

  if (guess === null)
    return (
      <div>
        <p className="break-keep text-lg font-bold leading-snug text-ink">{q.ask}</p>
        <p className="mt-1 text-slate-600">해 보기 전에 먼저 짐작해 봐요.</p>
        <Choices items={q.choices} onPick={(i) => (click(), setGuess(i))} />
      </div>
    );

  if (coins !== null)
    return (
      <div className="rise">
        <p className="text-2xl font-bold text-ink">알아냈어요!</p>
        <p className="mt-1 break-keep text-slate-600">{guess === q.answer ? "처음 짐작이 맞았어요." : `처음에는 "${q.choices[guess]}"라고 짐작했지만, 실험으로 답을 찾았어요.`}</p>
        <div className="mt-4 rounded-2xl bg-slate-100 px-4 py-3.5">
          <p className="break-keep font-bold text-ink">{q.ask}</p>
          <p className="mt-1 break-keep text-lg font-bold text-accent">{q.choices[q.answer]}</p>
          <p className="mt-2 break-keep leading-relaxed text-slate-700">{q.why}</p>
        </div>
        <p className="mt-3 text-sm font-semibold text-amber-800">{coins > 0 ? `코인 +${coins}${coins > FOUND_REWARD ? " (궁금증을 모두 푼 보너스)" : ""}` : "이미 푼 궁금증이라 코인은 없어요"}</p>
        <Button onClick={onDone} className="mt-4 min-h-14 w-full text-lg">
          다른 궁금증 보기
        </Button>
      </div>
    );

  if (answering) {
    const pick = (i: number) => {
      if (i !== q.answer) {
        bad();
        return setWrong([...wrong, i]);
      }
      good();
      setCoins(useLab.getState().conclude(q));
    };
    return (
      <div>
        <p className="break-keep text-lg font-bold leading-snug text-ink">{q.ask}</p>
        <div className="mt-3">
          <Results q={q} trials={progress.fair} fair={progress.fair} />
        </div>
        <p aria-live="polite" className="mt-3 break-keep text-slate-600">{wrong.length ? "결과를 다시 봐요. 바꾼 것과 달라진 숫자를 견줘 봐요." : "결과를 보고 답해 봐요."}</p>
        <Choices items={q.choices} off={wrong} onPick={pick} />
        <button onClick={() => setAnswering(false)} className="mt-2 min-h-11 w-full text-sm font-semibold text-slate-600 hover:text-ink">
          실험 더 하기
        </button>
      </div>
    );
  }

  const go = () => {
    // on a small phone the picture may have scrolled away
    picture.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    if (q.lab === "volcano") {
      splash(0.2);
      run.start(ERUPTION * 2);
    } else {
      click();
      run.start(rollOf(setup).total);
    }
  };
  const Picture = q.lab === "volcano" ? VolcanoPicture : RampPicture;
  return (
    <div>
      <p className="mb-2 break-keep font-bold leading-snug text-ink">{q.ask}</p>
      <div className={LAYOUT}>
        <div ref={picture}>
          <Picture setup={setup} t={run.t} />
        </div>
        <div className="mt-2.5 grid min-w-0 gap-1.5 short:col-start-2 short:row-span-2 short:row-start-1 short:mt-0">
          {lab.variables.map((v, i) => (
            <div key={v.id} role="group" aria-label={v.name} className="flex items-center gap-2">
              <span className="w-[4.9rem] shrink-0 break-keep text-sm font-semibold leading-tight text-slate-600">{v.name}</span>
              <span className="flex min-w-0 flex-1 gap-1">
                {v.options.map((o, k) => (
                  <button
                    key={o}
                    disabled={run.running}
                    aria-pressed={setup[i] === k}
                    onClick={() => {
                      click();
                      run.reset();
                      setSetup(setup.map((s, j) => (j === i ? k : s)));
                    }}
                    className={`min-h-10 min-w-0 flex-1 whitespace-nowrap rounded-lg px-1 text-sm font-bold transition ${setup[i] === k ? "bg-ink text-white" : "bg-slate-100 text-ink hover:bg-slate-200"}`}
                  >
                    {o}
                  </button>
                ))}
              </span>
            </div>
          ))}
        </div>
        <div className="sticky -bottom-6 z-10 -mb-1 bg-white pb-3 pt-2 sm:-bottom-7 short:static">
          <p aria-live="polite" className={`flex min-h-11 items-center break-keep rounded-xl px-3 py-1.5 text-sm leading-snug ${progress.ready ? "bg-emerald-50 text-emerald-900" : "bg-amber-50 text-amber-900"}`}>
            {progress.hint}
          </p>
          <div className="mt-2 flex gap-2">
            <Button onClick={go} disabled={run.running} variant={progress.ready ? "ghost" : "primary"} className="min-h-13 flex-1 text-lg">
              {q.lab === "volcano" ? "붓기" : "굴리기"}
            </Button>
            {progress.ready && (
              <Button onClick={() => (click(), setAnswering(true))} disabled={run.running} className="min-h-13 flex-1 text-lg">
                답하기
              </Button>
            )}
          </div>
        </div>
        {trials.length > 0 && <Results q={q} trials={[...trials].reverse()} fair={progress.fair} />}
      </div>
    </div>
  );
}

function Choices({ items, off = [], onPick }: { items: string[]; off?: number[]; onPick: (i: number) => void }) {
  return (
    <div className="mt-3 grid gap-2">
      {items.map((c, i) => (
        <button key={c} onClick={() => onPick(i)} disabled={off.includes(i)} className="min-h-14 break-keep rounded-2xl bg-slate-100 px-4 py-2.5 text-left font-semibold text-ink transition hover:bg-slate-200 disabled:text-slate-400 disabled:line-through">
          {c}
        </button>
      ))}
    </div>
  );
}

/** The learner's own results. Rows that can be compared fairly stand out. */
function Results({ q, trials, fair }: { q: Question; trials: Trial[]; fair: Trial[] }) {
  const lab = LABS[q.lab];
  return (
    <table className="w-full border-collapse text-sm tabular-nums">
      <thead>
        <tr className="border-b border-slate-300 text-left align-bottom text-xs text-slate-600">
          {lab.variables.map((v) => (
            <th key={v.id} className={`break-keep py-1.5 pr-1 font-semibold ${v.id === q.vary ? "text-accent" : ""}`}>
              {v.name}
            </th>
          ))}
          {lab.results.map((r) => (
            <th key={r.name} className="break-keep py-1.5 text-right font-semibold">
              {r.name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {trials.map((t, i) => (
          <tr key={i} className={`border-b border-slate-200 ${fair.includes(t) ? "bg-emerald-50 text-ink" : "text-slate-600"}`}>
            {t.setup.map((s, k) => (
              <td key={k} className={`py-1.5 pr-1 ${lab.variables[k].id === q.vary ? "font-bold" : ""}`}>
                {lab.variables[k].options[s]}
              </td>
            ))}
            {t.values.map((v, k) => (
              <td key={k} className="py-1.5 text-right font-bold">
                {lab.results[k].unit === "cm" ? v : v.toFixed(1)}
                {lab.results[k].unit}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/* ---------------- the plant ---------------- */

function PlantCorner() {
  const plant = useLab((s) => s.plant);
  const [picked, setPicked] = useState<{ seed: Seed; coins: number } | null>(null);
  if (picked)
    return (
      <div className="rise">
        <p className="text-2xl font-bold text-ink">{picked.seed.name}, 다 키웠어요!</p>
        <p className="mt-2 break-keep leading-relaxed text-slate-700">{picked.seed.done}</p>
        <p className="mt-2 break-keep text-sm text-slate-600">여기서는 빨리 자랐지만, {picked.seed.real}</p>
        <p className="mt-3 text-sm font-semibold text-amber-800">코인 +{picked.coins}</p>
        <Button onClick={() => setPicked(null)} className="mt-4 min-h-14 w-full text-lg">
          새 씨앗 고르기
        </Button>
      </div>
    );
  if (!plant) return <SeedShelf />;
  return <Pot key={plant.date} onHarvest={(seed, coins) => setPicked({ seed, coins })} />;
}

function SeedShelf() {
  const coins = useStore((s) => s.coins);
  const grown = useLab((s) => s.grown);
  return (
    <>
      <p className="break-keep text-slate-600">어떤 씨앗을 심을까요? 하루에 한 번 물을 주면 날마다 조금씩 자라요. 내 코인은 {coins}개예요.</p>
      <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
        {SEEDS.map((s) => (
          <button key={s.id} disabled={shortBy(coins, s.price) > 0} onClick={() => (click(), useLab.getState().sow(s.id))} className={`${ROW}`}>
            <span className="w-20 shrink-0">
              <PlantPicture seed={s} day={s.days.length} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[17px] font-bold text-ink">{s.name}</span>
              <span className="block text-sm text-slate-600">물 {s.days.length}번이면 다 자라요</span>
              <b className="block text-[17px] text-ink">{s.price ? `🪙 ${s.price} 심기` : "공짜로 심기"}</b>
              {shortBy(coins, s.price) > 0 && <span className="block text-sm font-semibold text-amber-900">코인이 {shortBy(coins, s.price)}개 모자라요</span>}
              {!!grown[s.id] && <span className="block text-sm font-semibold text-emerald-700">{grown[s.id]}번 키웠어요</span>}
            </span>
          </button>
        ))}
      </div>
    </>
  );
}

const dayLabel = (d: string) => `${Number(d.slice(5, 7))}월 ${Number(d.slice(8, 10))}일`;

function Pot({ onHarvest }: { onHarvest: (seed: Seed, coins: number) => void }) {
  const plant = useLab((s) => s.plant)!;
  const seed = seedOf(plant.seed);
  const day = plant.watered.length;
  const due = canWater(plant);
  const dry = thirstyDays(plant);
  const [watering, setWatering] = useState(false);
  /** Just watered: today's line is written once the learner has looked. */
  const [looking, setLooking] = useState(false);
  const [wrong, setWrong] = useState<Stage[]>([]);
  const pour = () => {
    splash(0.15);
    setWatering(true);
  };
  useEffect(() => {
    if (!watering) return;
    const t = setTimeout(
      () => {
        if (useLab.getState().water()) setLooking(true);
        setWatering(false);
      },
      reducedMotion() ? 0 : 1300,
    );
    return () => clearTimeout(t);
  }, [watering]);

  const look = (s: Stage) => {
    if (s !== seed.days[day - 1].stage) {
      bad();
      return setWrong([...wrong, s]);
    }
    good();
    setLooking(false);
  };
  const diary = [...plant.watered].sort().map((date, i) => ({ date, ...seed.days[i] }));
  const written = (looking ? diary.slice(0, -1) : diary).reverse();
  return (
    <div className={LAYOUT}>
      <div className="short:sticky short:top-0">
        <PlantPicture seed={seed} day={day} sag={dry > 0} watering={watering} />
      </div>
      <div className="min-w-0">
        {looking ? (
          <div className="mt-3 short:mt-0">
            <p className="break-keep text-lg font-bold text-ink">오늘은 무엇이 보이나요?</p>
            <p aria-live="polite" className="text-sm text-slate-600">{wrong.length ? "그림을 다시 한 번 살펴봐요." : "그림을 잘 보고 골라요."}</p>
            <div className="mt-2 grid gap-2">
              {lookChoices(seed, day).map((s) => (
                <button key={s} disabled={wrong.includes(s)} onClick={() => look(s)} className="min-h-12 break-keep rounded-2xl bg-slate-100 px-4 py-2 text-left font-semibold text-ink transition hover:bg-slate-200 disabled:text-slate-400 disabled:line-through">
                  {SEEN[s]}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="mt-3 short:mt-0">
            <p className="break-keep text-lg font-bold text-ink">
              {isGrown(plant) ? `${seed.name}, 다 자랐어요!` : due ? (day === 0 ? `${seed.name} 씨앗을 심었어요` : dry ? "목이 말라 잎이 처졌어요" : "오늘도 물을 기다려요") : "오늘 물을 줬어요"}
            </p>
            <p className="mt-0.5 break-keep leading-relaxed text-slate-600">
              {due ? (dry && day ? `${dry}일 동안 물을 못 마셨지만, 지금 주면 다시 살아나요.` : `물 ${seed.days.length - day}번을 더 주면 다 자라요.`) : BEHIND[seed.days[day - 1].stage]}
            </p>
            {due && (
              <Button onClick={pour} disabled={watering} className="mt-3 flex min-h-14 w-full items-center justify-center gap-2 text-lg">
                <Droplets size={20} /> 물 주기 <span className="text-sm font-semibold opacity-85">코인 +{WATER_REWARD}</span>
              </Button>
            )}
            {isGrown(plant) && (
              <Button onClick={() => (good(), onHarvest(seed, useLab.getState().harvest()))} className="mt-3 min-h-14 w-full text-lg">
                다 키웠어요 <span className="text-sm font-semibold opacity-85">코인 +{seed.reward}</span>
              </Button>
            )}
            {!due && !isGrown(plant) && <p className="mt-2 text-sm font-semibold text-accent">내일 다시 와서 얼마나 자랐는지 봐요.</p>}
          </div>
        )}
        {written.length > 0 && (
          <section className="mt-4">
            <h3 className="font-bold text-ink">관찰 일지</h3>
            <ol className="mt-1 divide-y divide-slate-200">
              {written.map((e) => (
                <li key={e.date} className="flex items-baseline gap-3 py-2 text-sm">
                  <span className="w-16 shrink-0 tabular-nums text-slate-600">{dayLabel(e.date)}</span>
                  <span className="w-12 shrink-0 font-bold tabular-nums text-ink">{e.cm}cm</span>
                  <span className="break-keep text-slate-700">{SEEN[e.stage]}</span>
                </li>
              ))}
            </ol>
          </section>
        )}
      </div>
    </div>
  );
}
