"use client";

import { useEffect, useState } from "react";
import { useEcon, won, type EconResult } from "@/lib/econ";
import { josa, starsOf } from "@/lib/cookRecipes";
import { BACK, BOXES, ISLES, ISLE_IDS, OUT, OUT_IDS, VOYAGES, backWon, bestPlan, newSeason, newsLine, outWon, sail, seasonScore, tradeLesson, type BackId, type IsleId, type OutId, type Plan, type Voyage } from "@/lib/tradePort";
import { BackTitle, NEXT, Stars, bad, good, tock } from "./cookParts";
import { CoinsLeft, EconScore } from "./econParts";
import { Button, Modal, ProgressBar } from "./Modal";

/** The harbour: compare prices in two kinds of money, load the ship both ways, and see what is left after the fare. */
export function PortPanel() {
  const [season, setSeason] = useState(0);
  const best = useEcon((s) => s.best.port);
  if (season) return <Season key={season} onAgain={() => setSeason(season + 1)} onExit={() => setSeason(0)} />;
  return (
    <Modal title="무역항">
      <p className="break-keep text-lg font-bold text-ink">작은 배의 선장이 되어 {VOYAGES}번 항해해요</p>
      <p className="mt-1 break-keep text-slate-700">우리 항구에서 물건 {BOXES}상자를 싣고 가서 팔고, 돌아올 때는 섬의 물건을 사 와서 팔아요.</p>
      <ul className="mt-4 space-y-3">
        {ISLE_IDS.map((id) => (
          <li key={id} className="flex items-center gap-3">
            <span className="text-3xl leading-none" aria-hidden>
              {ISLES[id].emoji}
            </span>
            <span className="min-w-0">
              <b className="text-ink">{ISLES[id].ko}</b> <span className="text-[15px] text-slate-700">돈은 {ISLES[id].money}</span>
              <span className="block break-keep text-[15px] text-slate-600">{ISLES[id].line}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-4 break-keep rounded-2xl bg-slate-100 px-4 py-3 text-slate-800">싼 곳에서 사서 비싼 곳에 팔면 이익이 나요. 뱃삯과 그날의 소식도 꼭 확인하세요.</p>
      {best !== undefined && <Stars n={starsOf(best)} className="mt-3" />}
      <Button onClick={() => setSeason(1)} className="mt-4 min-h-14 w-full text-lg">
        항해 시작
      </Button>
      <CoinsLeft />
      <p className="mt-1 break-keep text-sm text-slate-600">섬과 돈, 값은 모두 지어낸 것이에요.</p>
    </Modal>
  );
}

type Done = { voyage: Voyage; plan: Plan };

function Season({ onAgain, onExit }: { onAgain: () => void; onExit: () => void }) {
  const [voyages] = useState(() => newSeason());
  const [done, setDone] = useState<Done[]>([]);
  const [home, setHome] = useState(true);
  const [isle, setIsle] = useState<IsleId>("palm");
  const [out, setOut] = useState<OutId | null>(null);
  const [back, setBack] = useState<BackId | null>(null);
  const [result, setResult] = useState<EconResult | null>(null);
  const best = useEcon((s) => s.best.port ?? 0);
  const at = home ? done.length : done.length - 1;
  const v = voyages[Math.min(at, VOYAGES - 1)];
  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("debug")) Object.assign(window, { __port: { at, best: bestPlan(v), v } });
  }, [at, v]);

  if (result) return <SeasonEnd done={done} result={result} best={best} onAgain={onAgain} onExit={onExit} />;
  const title = (
    <BackTitle onBack={onExit} back="처음 화면" count={`${at + 1}/${VOYAGES}`}>
      무역항
    </BackTitle>
  );

  if (!home) {
    const next = () => {
      if (done.length === VOYAGES) return setResult(useEcon.getState().finish("port", seasonScore(done)));
      setOut(null);
      setBack(null);
      setHome(true);
    };
    return (
      <Modal title={title}>
        <ProgressBar value={done.length / VOYAGES} />
        <TripEnd key={at} {...done[done.length - 1]} />
        <Button onClick={next} className={NEXT}>
          {done.length === VOYAGES ? "항해 결산 보기" : "다음 항해"}
        </Button>
      </Modal>
    );
  }

  const go = () => {
    if (!out || !back) return;
    const plan = { isle, out, back };
    setDone([...done, { voyage: v, plan }]);
    setHome(false);
    if (sail(v, plan).profit > 0) good();
    else bad();
  };
  const { money, back: goods } = ISLES[isle];
  const taxed = v.event.id === "tariff" && v.event.isle === isle ? v.event.out : null;
  return (
    <Modal title={title}>
      <p className={`break-keep rounded-2xl px-4 py-2 text-[15px] leading-snug ${v.event.id === "none" ? "bg-slate-100 text-slate-700" : "bg-amber-50 font-semibold text-amber-900"}`}>{newsLine(v)}</p>
      <div role="tablist" aria-label="어느 섬으로 갈까요" className="mt-2 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
        {ISLE_IDS.map((id) => (
          <button
            key={id}
            role="tab"
            data-isle={id}
            aria-selected={isle === id}
            onClick={() => {
              tock();
              setIsle(id);
              setBack(null);
            }}
            className={`min-h-14 rounded-lg px-1 text-center transition short:min-h-12 ${isle === id ? "bg-white shadow-sm" : "hover:bg-white/50"}`}
          >
            <span className={`block font-bold ${isle === id ? "text-ink" : "text-slate-600"}`}>
              {ISLES[id].emoji} {ISLES[id].ko}
            </span>
            <span className={`block text-[13px] tabular-nums ${v.fare[id] === ISLES[id].fare ? "text-slate-600" : "font-bold text-amber-900"}`}>뱃삯 {won(v.fare[id])}</span>
          </button>
        ))}
      </div>
      <p className="mt-1.5 text-center text-sm font-semibold tabular-nums text-slate-700">
        오늘 1{money} = {won(v.rate[isle])}
      </p>
      <div className="short:grid short:grid-cols-2 short:gap-x-4">
        <Goods
          head="갈 때 실을 것"
          buy="여기서 살 값"
          sell="섬에서 팔 값"
          rows={OUT_IDS.map((g) => ({
            id: g,
            name: `${OUT[g].emoji} ${OUT[g].ko}`,
            buy: [won(v.outHome[g])],
            sell: [won(outWon(v, isle, g)), `${v.outAway[isle][g]}${money}${taxed === g ? ", 관세 뺌" : ""}`],
          }))}
          pick={out}
          onPick={setOut}
        />
        <Goods
          head="올 때 실을 것"
          buy="섬에서 살 값"
          sell="여기서 팔 값"
          rows={goods.map((g) => ({ id: g, name: `${BACK[g].emoji} ${BACK[g].ko}`, buy: [won(backWon(v, isle, g)), `${v.backAway[g]}${money}`], sell: [won(v.backHome[g])] }))}
          pick={back}
          onPick={setBack}
        />
      </div>
      <Button disabled={!out || !back} onClick={go} className={NEXT}>
        {!out ? "갈 때 실을 것을 골라요" : !back ? "올 때 실을 것을 골라요" : `${ISLES[isle].ko}으로 출항`}
      </Button>
    </Modal>
  );
}

type Row<T> = { id: T; name: string; buy: string[]; sell: string[] };
function Goods<T extends string>({ head, buy, sell, rows, pick, onPick }: { head: string; buy: string; sell: string; rows: Row<T>[]; pick: T | null; onPick: (id: T) => void }) {
  const cols = "grid grid-cols-[1.15fr_1fr_1.1fr] items-center gap-2 px-3";
  const price = (p: string[]) => (
    <span className="text-right tabular-nums">
      <span className="block font-bold leading-tight text-ink">{p[0]}</span>
      {p[1] && <span className="block break-keep text-xs leading-tight text-slate-600">{p[1]}</span>}
    </span>
  );
  return (
    <div role="radiogroup" aria-label={head} className="mt-2">
      <div className={`${cols} pb-1 text-xs text-slate-600`}>
        <b className="whitespace-nowrap text-[15px] text-ink">{head}</b>
        <span className="text-right">{buy}</span>
        <span className="text-right">{sell}</span>
      </div>
      <div className="grid gap-1.5">
        {rows.map((r) => (
          <button
            key={r.id}
            role="radio"
            data-good={r.id}
            aria-checked={pick === r.id}
            onClick={() => {
              tock(520);
              onPick(r.id);
            }}
            className={`${cols} min-h-12 rounded-xl border-2 py-1 text-left transition ${pick === r.id ? "border-accent bg-accent/10" : "border-slate-200 hover:border-slate-300"}`}
          >
            <span className="break-keep font-semibold leading-tight text-ink">{r.name}</span>
            {price(r.buy)}
            {price(r.sell)}
          </button>
        ))}
      </div>
    </div>
  );
}

const signed = (n: number) => `${n < 0 ? "−" : "+"}${won(Math.abs(n))}`;

/** What each leg brought in, a better idea if there was one, and one word of trade. */
function TripEnd({ voyage, plan }: Done) {
  const trip = sail(voyage, plan);
  const top = bestPlan(voyage);
  const more = sail(voyage, top).profit - trip.profit;
  const lesson = tradeLesson(voyage, plan);
  return (
    <div className="mt-4 short:mt-2 short:grid short:grid-cols-2 short:gap-x-5">
      <div className={`rounded-2xl px-4 py-3 ${trip.profit > 0 ? "bg-emerald-50" : "bg-amber-50"}`}>
        <p className={`text-2xl font-bold tabular-nums ${trip.profit > 0 ? "text-emerald-900" : "text-amber-900"}`}>
          {trip.profit >= 0 ? "이익" : "손해"} {won(Math.abs(trip.profit))}
        </p>
        <dl className="mt-2 space-y-1 text-[15px] text-slate-800">
          {[
            [`수출: ${OUT[plan.out].ko} ${BOXES}상자`, trip.out],
            [`수입: ${BACK[plan.back].ko} ${BOXES}상자`, trip.back],
            ["뱃삯", -trip.fare],
          ].map(([name, n]) => (
            <div key={name} className="flex justify-between gap-3">
              <dt className="break-keep">{name}</dt>
              <dd className="shrink-0 font-semibold tabular-nums">{signed(n as number)}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="mt-2 space-y-2 short:mt-0">
        <p className="break-keep rounded-2xl bg-slate-100 px-4 py-3 leading-relaxed text-slate-800">
          <b className="text-ink">{lesson.word}</b> · {lesson.say}
        </p>
        <p className="break-keep px-1 text-[15px] text-slate-700">
          {more > 0
            ? `가장 많이 남는 길은 ${ISLES[top.isle].ko}이었어요. ${josa(OUT[top.out].ko, "과", "와")} ${josa(BACK[top.back].ko, "을", "를")} 실으면 ${won(more)}을 더 벌어요.`
            : "가장 많이 남는 길을 골랐어요!"}
        </p>
      </div>
    </div>
  );
}

function SeasonEnd({ done, result, best, onAgain, onExit }: { done: Done[]; result: EconResult; best: number; onAgain: () => void; onExit: () => void }) {
  return (
    <Modal title="항해 결산">
      <div className="rise">
        <EconScore result={result} best={best} />
        <p className="mt-4 text-lg font-bold text-ink">
          {VOYAGES}번 항해해서 번 돈 <span className="tabular-nums">{won(done.reduce((s, d) => s + sail(d.voyage, d.plan).profit, 0))}</span>
        </p>
        <table className="mt-2 w-full text-[15px] tabular-nums">
          <thead>
            <tr className="border-b border-slate-200 text-left text-sm text-slate-600">
              <th className="py-1.5 font-semibold">항해</th>
              <th className="py-1.5 font-semibold">실은 것</th>
              <th className="py-1.5 text-right font-semibold">이익</th>
              <th className="py-1.5 text-right font-semibold">최고</th>
            </tr>
          </thead>
          <tbody>
            {done.map(({ voyage, plan }, i) => (
              <tr key={i} className="border-b border-slate-100 text-slate-800">
                <td className="py-2">
                  {i + 1} {ISLES[plan.isle].emoji}
                </td>
                <td className="py-2">
                  <span title={`${OUT[plan.out].ko}, ${BACK[plan.back].ko}`}>
                    {OUT[plan.out].emoji} {BACK[plan.back].emoji}
                  </span>
                </td>
                <td className="py-2 text-right font-semibold text-ink">{won(sail(voyage, plan).profit)}</td>
                <td className="py-2 text-right">{won(sail(voyage, bestPlan(voyage)).profit)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 break-keep text-[15px] text-slate-700">별은 그날 벌 수 있던 가장 큰 이익과 견주어 받아요.</p>
        <div className="mt-5 grid grid-cols-2 gap-2">
          <Button variant="ghost" onClick={onExit} className="min-h-14">
            처음 화면
          </Button>
          <Button onClick={onAgain} className="min-h-14 text-lg">
            다시 항해
          </Button>
        </div>
      </div>
    </Modal>
  );
}
