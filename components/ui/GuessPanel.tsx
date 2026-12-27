"use client";

import { useEffect, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { useTrivia, type TriviaResult } from "@/lib/trivia";
import { GUESS_ROUND, LINE_ROUND, judgeGuess, newGuesses, newLines, num, startAt, type Guess } from "@/lib/triviaGuess";
import { starsOf } from "@/lib/cookRecipes";
import { BackTitle, Feedback, NEXT, Say, Stars, bad, good, tock, useAnswer } from "./cookParts";
import { Button, Modal, ProgressBar } from "./Modal";
import { CoinsLeft, EndButtons, GameRow, TriviaScore } from "./triviaParts";

type GameId = "guess" | "line";
const GAMES: { id: GameId; emoji: string; name: string; line: string }[] = [
  { id: "guess", emoji: "🎯", name: "어림하기", line: `막대를 움직여 수를 짐작해요. ${GUESS_ROUND}문제, 가까울수록 별이 많아요` },
  { id: "line", emoji: "📶", name: "줄 세우기", line: `작은 것부터, 가까운 것부터 차례로 눌러요. ${LINE_ROUND}문제` },
];

/** The guessing room: how big, how far, how many. */
export function GuessPanel() {
  const [game, setGame] = useState<GameId | null>(null);
  const [round, setRound] = useState(0);
  const best = useTrivia((s) => s.best);
  if (game) return <Round key={`${game}${round}`} id={game} onExit={() => setGame(null)} onAgain={() => setRound(round + 1)} />;
  return (
    <Modal title="어림 연구실">
      <p className="break-keep text-slate-600">정확히 몰라도 괜찮아요. 얼마쯤일지 짐작해 보면 세상의 크기가 보여요.</p>
      <div className="mt-4 grid gap-2.5">
        {GAMES.map((g) => (
          <GameRow key={g.id} {...g} onClick={() => setGame(g.id)} note={best[g.id] !== undefined && <Stars n={starsOf(best[g.id]!)} className="shrink-0" />} />
        ))}
      </div>
      <CoinsLeft />
    </Modal>
  );
}

function Round({ id, onExit, onAgain }: { id: GameId; onExit: () => void; onAgain: () => void }) {
  const [guesses] = useState(() => newGuesses());
  const [lines] = useState(() => newLines());
  const [misses, setMisses] = useState<number[]>([]);
  const [result, setResult] = useState<TriviaResult | null>(null);
  const best = useTrivia((s) => s.best[id] ?? 0);
  const total = id === "guess" ? GUESS_ROUND : LINE_ROUND;
  const at = misses.length;
  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("debug")) Object.assign(window, { __trivia: (id === "guess" ? guesses[at] : lines[at]?.line) ?? null });
  }, [id, guesses, lines, at]);
  const next = (n: number) => {
    const all = [...misses, n];
    setMisses(all);
    if (all.length === total) setResult(useTrivia.getState().finish(id, all));
  };
  if (result)
    return (
      <Modal title="참 잘했어요!">
        <div className="rise">
          <TriviaScore result={result} best={best} />
          <EndButtons onExit={onExit} onAgain={onAgain} />
        </div>
      </Modal>
    );
  return (
    <Modal
      title={
        <BackTitle onBack={onExit} back="놀이 고르기" count={`${at + 1}/${total}`}>
          {GAMES.find((g) => g.id === id)!.name}
        </BackTitle>
      }
    >
      <ProgressBar value={at / total} />
      {id === "guess" ? <GuessStep key={at} q={guesses[at]} onNext={next} /> : <LineStep key={at} {...lines[at]} onNext={next} />}
    </Modal>
  );
}

function GuessStep({ q, onNext }: { q: Guess; onNext: (misses: number) => void }) {
  const [value, setValue] = useState(() => startAt(q));
  const [verdict, setVerdict] = useState<ReturnType<typeof judgeGuess> | null>(null);
  const move = (by: number) => setValue((v) => Math.min(q.max, Math.max(q.min, v + by * q.step)));
  const spot = (n: number) => `${((n - q.min) / (q.max - q.min)) * 100}%`;
  const decide = () => {
    const v = judgeGuess(q, value);
    if (v.misses < 2) good();
    else bad();
    setVerdict(v);
  };
  const nudge = "flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-slate-100 text-ink hover:bg-slate-200 disabled:opacity-40";
  return (
    <div className="mt-4 short:mt-2">
      <p className="flex items-center gap-3 break-keep text-lg font-bold leading-snug text-ink">
        <span className="text-4xl leading-none" aria-hidden>
          {q.emoji}
        </span>
        {q.q}
      </p>
      <p className="mt-4 text-center text-3xl font-bold tabular-nums text-ink short:mt-1.5" data-value={value}>
        {num(value)}
        <span className="ml-1 text-lg">{q.unit}</span>
      </p>
      <div className="mt-3 flex items-center gap-3 short:mt-1.5">
        <button onClick={() => move(-1)} disabled={!!verdict} aria-label="조금 줄이기" className={nudge}>
          <Minus size={20} />
        </button>
        <input
          type="range"
          min={q.min}
          max={q.max}
          step={q.step}
          value={value}
          disabled={!!verdict}
          onChange={(e) => setValue(Number(e.target.value))}
          aria-label={q.q}
          aria-valuetext={`${num(value)}${q.unit}`}
          className="h-12 min-w-0 flex-1 accent-[var(--accent)]"
        />
        <button onClick={() => move(1)} disabled={!!verdict} aria-label="조금 늘리기" className={nudge}>
          <Plus size={20} />
        </button>
      </div>
      <div className="mx-[3.75rem] flex justify-between text-sm tabular-nums text-slate-600">
        <span>{num(q.min)}</span>
        <span>{num(q.max)}</span>
      </div>
      {verdict ? (
        <>
          <div className="mt-3 rounded-2xl bg-slate-100 px-4 pb-3 pt-2.5">
            <p className="font-bold text-ink">
              답은 {num(q.answer)}
              {q.unit}
            </p>
            {/* the guess and the answer on one line, so the gap can be seen */}
            <div className="relative mx-2 mt-3 h-1.5 rounded-full bg-slate-300" aria-hidden>
              <span className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-slate-500 bg-white" style={{ left: spot(value) }} />
              <span className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-700" style={{ left: spot(q.answer) }} />
            </div>
            <p className="mt-3 flex gap-4 text-sm text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full border-2 border-slate-500 bg-white" /> 내 짐작
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full bg-emerald-700" /> 답
              </span>
            </p>
          </div>
          <Feedback verdict={{ ok: verdict.misses < 2, say: `${verdict.say} ${q.why}` }} idle="" />
          <Say en={q.en} bar={false} />
          <Button onClick={() => onNext(verdict.misses)} className={NEXT}>
            다음
          </Button>
        </>
      ) : (
        <Button onClick={decide} className={`${NEXT} !mt-5 short:!mt-2`}>
          이쯤이에요!
        </Button>
      )}
    </div>
  );
}

function LineStep({ line, mixed, onNext }: ReturnType<typeof newLines>[number] & { onNext: (misses: number) => void }) {
  const { misses, verdict, answer, done } = useAnswer();
  const [placed, setPlaced] = useState(0);
  const tap = (at: number) => {
    if (at !== placed) return answer({ ok: false, say: `${line.things[at].name}보다 먼저 올 것이 있어요. 다시 골라 봐요.` });
    setPlaced(placed + 1);
    if (placed + 1 === line.things.length) return answer({ ok: true, say: line.why });
    tock(420 + placed * 90);
  };
  return (
    <div className="mt-4 short:mt-2">
      <p className="flex items-center gap-3 break-keep text-lg font-bold leading-snug text-ink">
        <span className="text-4xl leading-none" aria-hidden>
          {line.emoji}
        </span>
        {line.q} 차례로 눌러요
      </p>
      <p className="mt-3 flex justify-between text-sm font-semibold text-slate-600 short:mt-1.5">
        <span>← {line.first}</span>
        <span>{line.last} →</span>
      </p>
      <ol className="mt-1 grid grid-cols-4 gap-1.5" aria-label="차례">
        {line.things.map((t, i) => (
          <li
            key={t.name}
            className={`flex min-h-[5.5rem] flex-col items-center justify-center rounded-2xl px-1 py-2 text-center short:min-h-16 ${i < placed ? "bg-emerald-700 text-white" : "border-2 border-dashed border-slate-300 text-slate-500"}`}
          >
            {i < placed ? (
              <>
                <span className="text-xl leading-none">{t.emoji}</span>
                <span className="mt-1 break-keep text-sm font-bold leading-tight">{t.name}</span>
                <span className="mt-0.5 break-keep text-xs leading-tight">{t.value}</span>
              </>
            ) : (
              <span className="text-lg font-bold">{i + 1}</span>
            )}
          </li>
        ))}
      </ol>
      {!done && (
        <div className="mt-3 grid grid-cols-2 gap-2 short:grid-cols-4" role="group" aria-label="고를 것">
          {mixed.map((t) => {
            const at = line.things.indexOf(t);
            return (
              <button
                key={t.name}
                data-line={at}
                disabled={at < placed}
                onClick={() => tap(at)}
                className="flex min-h-14 items-center gap-2 break-keep rounded-xl bg-slate-100 px-3 text-left font-semibold text-ink transition enabled:hover:bg-slate-200 disabled:opacity-35"
              >
                <span className="text-2xl leading-none">{t.emoji}</span> {t.name}
              </button>
            );
          })}
        </div>
      )}
      <Feedback verdict={verdict} idle={`${line.first}부터 하나씩 눌러 보세요.`} />
      {done && (
        <>
          <Say en={line.en} bar={false} />
          <Button onClick={() => onNext(misses)} className={NEXT}>
            다음
          </Button>
        </>
      )}
    </div>
  );
}
