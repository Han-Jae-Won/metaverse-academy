"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { NEW_BONUS, useHistory, type HistoryResult } from "@/lib/history";
import { RELICS, SIZES, isWhole, newPieces, swapped, type Relic } from "@/lib/historyRelics";
import { BackTitle, Choices, Feedback, NEXT, Say, Stars, bad, good, tock, useAnswer } from "./cookParts";
import { EndButtons, ResultLine, StarCoins } from "./historyParts";
import { Button, Modal, ProgressBar } from "./Modal";
import { RelicArt } from "./RelicArt";

type View = { r: Relic; mode: "card" | "work" };

/** The workshop: relics in pieces, and the museum of those you have put back together. */
export function RelicPanel() {
  const [view, setView] = useState<View | null>(null);
  const [round, setRound] = useState(0);
  const best = useHistory((s) => s.relics);
  const done = RELICS.filter((r) => r.id in best).length;
  if (view?.mode === "work") return <Work key={`${view.r.id}${round}`} r={view.r} onExit={() => setView(null)} onAgain={() => setRound(round + 1)} />;
  if (view)
    return (
      <Modal
        title={
          <BackTitle onBack={() => setView(null)} back="유물 목록">
            {view.r.name}
          </BackTitle>
        }
      >
        <Card r={view.r} />
        <Button onClick={() => setView({ r: view.r, mode: "work" })} className="mt-4 min-h-14 w-full text-lg">
          다시 맞춰 보기
        </Button>
      </Modal>
    );
  return (
    <Modal title="유물 복원실">
      <p className="break-keep text-slate-600">조각난 그림을 맞춰 유물을 되살려요. 완성한 유물은 여기 나의 박물관에 전시돼요.</p>
      <div className="mt-3 flex items-center gap-3">
        <ProgressBar value={done / RELICS.length} />
        <span className="shrink-0 text-sm font-bold tabular-nums text-ink">
          {done}/{RELICS.length}
        </span>
      </div>
      {SIZES.map((s) => (
        <section key={s.n} className="mt-4">
          <h3 className="flex items-baseline gap-2 font-bold text-ink">
            {s.name} <span className="text-sm font-medium text-slate-600">{s.line}</span>
          </h3>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {RELICS.filter((r) => r.n === s.n).map((r) => {
              const got = r.id in best;
              return (
                <button key={r.id} data-relic={r.id} onClick={() => setView({ r, mode: got ? "card" : "work" })} className="flex flex-col items-center rounded-2xl bg-slate-100 px-2 pb-3 pt-2 text-center transition hover:bg-slate-200">
                  {got ? <RelicArt id={r.id} className="w-full max-w-28 rounded-xl" /> : <Broken r={r} />}
                  <span className="mt-2 break-keep text-sm font-bold leading-tight text-ink">{r.name}</span>
                  {got ? <Stars n={best[r.id]} className="mt-1.5" /> : <span className="mt-1.5 text-xs font-semibold leading-4 text-amber-800">첫 복원 +{NEW_BONUS}</span>}
                </button>
              );
            })}
          </div>
        </section>
      ))}
      <StarCoins />
    </Modal>
  );
}

/** A relic not put together yet: four pieces that do not meet. */
function Broken({ r }: { r: Relic }) {
  return (
    <span className="grid aspect-square w-full max-w-28 grid-cols-2 gap-1.5 opacity-75">
      {[3, 0, 2, 1].map((i, k) => (
        <RelicArt key={i} id={r.id} piece={{ i, n: 2 }} className={`rounded-md ${k % 2 ? "rotate-6" : "-rotate-3"}`} />
      ))}
    </span>
  );
}

function Card({ r }: { r: Relic }) {
  return (
    <div className="short:grid short:grid-cols-[34%_1fr] short:gap-x-5">
      <RelicArt id={r.id} className="mx-auto w-full max-w-60 rounded-2xl" />
      <div className="mt-3 short:mt-0">
        <Say en={`This is ${r.en}.`} bar={false} />
        <p className="mt-1 text-sm font-bold text-accent">{r.when}</p>
        <p className="break-keep text-sm text-slate-600">{r.where}</p>
        <ul className="mt-2 space-y-1.5 break-keep leading-relaxed text-ink">
          {[...r.facts, r.question.why].map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Work({ r, onExit, onAgain }: { r: Relic; onExit: () => void; onAgain: () => void }) {
  const [order, setOrder] = useState(() => newPieces(r.n));
  const [held, setHeld] = useState<number | null>(null);
  const [slips, setSlips] = useState(0);
  const [result, setResult] = useState<HistoryResult | null>(null);
  const whole = isWhole(order);
  const placed = order.filter((p, i) => p === i).length;

  // test hook, like the one in Player.tsx
  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("debug")) Object.assign(window, { __relic: { id: r.id, order } });
  }, [r, order]);

  const tap = (cell: number) => {
    if (held === null) {
      tock();
      return setHeld(cell);
    }
    setHeld(null);
    if (held === cell) return tock(360);
    const next = swapped(order, held, cell);
    setOrder(next);
    if (next[cell] === cell || next[held] === held) return good();
    bad();
    setSlips(slips + 1);
  };

  const title = (
    <BackTitle onBack={onExit} back="유물 목록" count={whole ? undefined : `${placed}/${order.length}`}>
      {r.name}
    </BackTitle>
  );
  if (result)
    return (
      <Modal title="박물관에 전시했어요!">
        <div className="rise">
          <ResultLine result={result}>{r.name}</ResultLine>
          <div className="mt-4">
            <Card r={r} />
          </div>
          <EndButtons back="다른 유물 보기" onBack={onExit} onAgain={onAgain} />
        </div>
      </Modal>
    );
  if (whole) return <Modal title={title}>{<Ask r={r} onDone={() => setResult(useHistory.getState().finishRelic(r.id, slips))} />}</Modal>;
  return (
    <Modal title={title}>
      <div className="short:grid short:grid-cols-[auto_1fr] short:gap-x-5">
        <div className="mx-auto grid w-full max-w-[min(24rem,58dvh)] touch-manipulation gap-[3px] rounded-2xl bg-slate-300 p-[3px] short:w-[70dvh] short:max-w-none" style={{ gridTemplateColumns: `repeat(${r.n}, minmax(0, 1fr))` }} role="group" aria-label="유물 조각">
          {order.map((piece, cell) => {
            const right = piece === cell;
            return (
              <button
                key={cell}
                data-cell={cell}
                disabled={right}
                onClick={() => tap(cell)}
                aria-pressed={held === cell}
                aria-label={right ? `${cell + 1}번 자리, 맞는 조각` : `${cell + 1}번 자리에 놓인 ${piece + 1}번 조각`}
                className={`relative aspect-square overflow-hidden rounded-md transition ${held === cell ? "z-10 scale-95 ring-4 ring-accent" : right ? "" : "hover:brightness-110"}`}
              >
                <RelicArt id={r.id} piece={{ i: piece, n: r.n }} className="block h-full w-full" />
                {right && (
                  <span className="absolute bottom-0.5 right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-700 text-white">
                    <Check size={11} strokeWidth={3.5} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <div className="mt-3 flex items-center gap-3 short:mt-0 short:flex-col short:items-start">
          <figure className="shrink-0 text-center">
            <RelicArt id={r.id} className="w-20 rounded-xl" />
            <figcaption className="mt-1 text-xs font-semibold text-slate-600">완성 그림</figcaption>
          </figure>
          <p className="break-keep text-[15px] leading-relaxed text-slate-700" aria-live="polite">
            {held === null ? "조각 두 개를 차례로 누르면 자리가 바뀌어요. 제자리에 온 조각에는 초록 표시가 붙어요." : "이제 바꿀 조각을 눌러요."}
          </p>
        </div>
      </div>
    </Modal>
  );
}

function Ask({ r, onDone }: { r: Relic; onDone: () => void }) {
  const { verdict, answer, done } = useAnswer();
  return (
    <div className="rise short:grid short:grid-cols-[30%_1fr] short:gap-x-5">
      <RelicArt id={r.id} className="mx-auto w-full max-w-44 rounded-2xl" />
      <div className="min-w-0">
        <p className="mt-3 break-keep text-lg font-bold leading-snug text-ink short:mt-0">{r.question.q}</p>
        <Choices options={r.question.options} right={r.question.right} why={r.question.why} answer={answer} done={done} />
        {verdict && <Feedback verdict={verdict} idle="" />}
        {done && (
          <Button onClick={onDone} className={NEXT}>
            박물관에 전시하기
          </Button>
        )}
      </div>
    </div>
  );
}
