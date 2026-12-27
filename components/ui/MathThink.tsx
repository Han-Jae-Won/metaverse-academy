"use client";

import { useEffect, useState } from "react";
import { BALLS, TRIALS, checkChance, checkPattern, eventName, rightGuess, runTrials, waysOf, type ChanceQ, type Guess, type PatternQ } from "@/lib/mathGames";
import { Feedback, NEXT, tock, useAnswer } from "./cookParts";
import { Ask, Blank, CheckButton, NumberPad, Split, type StepProps } from "./MathParts";
import { Button } from "./Modal";

export function PatternStep({ q, onNext }: StepProps<PatternQ>) {
  const { misses, verdict, answer, clear, done } = useAnswer();
  const [value, setValue] = useState("");
  return (
    <Split
      picture={
        <ol className="grid grid-cols-3 gap-2 rounded-3xl bg-fuchsia-50 p-4 sm:grid-cols-6 short:grid-cols-3 short:p-2" aria-label="줄지어 선 수">
          {q.nums.map((n, i) => (
            <li key={i} className="flex h-14 items-center justify-center rounded-xl bg-white text-xl font-bold tabular-nums text-ink">
              {i === q.gap ? <Blank value={value} ok={done} /> : n}
            </li>
          ))}
        </ol>
      }
    >
      <Ask>빈칸에 올 수는 무엇일까요?</Ask>
      <NumberPad
        value={value}
        onChange={(v) => {
          setValue(v);
          clear();
        }}
        disabled={done}
      />
      <Feedback verdict={verdict} idle="이웃한 두 수가 얼마나 다른지 살펴봐요." />
      <CheckButton done={done} disabled={!value || !!verdict} onCheck={() => answer(checkPattern(q, Number(value), misses))} onNext={() => onNext(misses)} />
    </Split>
  );
}

const PIPS: Record<number, [number, number][]> = {
  1: [[0, 0]],
  2: [[-1, -1], [1, 1]],
  3: [[-1, -1], [0, 0], [1, 1]],
  4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
  6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
};

function Tools({ q }: { q: ChanceQ }) {
  if (q.kind === "dice")
    return (
      <svg viewBox="0 0 200 84" className="mx-auto block h-16 sm:h-24 short:h-16" role="img" aria-label={`주사위 ${q.n}개`}>
        {(q.n === 1 ? [[100, 5]] : [[58, 3], [142, 4]]).map(([cx, face]) => (
          <g key={cx} transform={`translate(${cx} 42) rotate(${cx < 100 ? -8 : cx > 100 ? 9 : 0})`}>
            <rect x={-32} y={-32} width={64} height={64} rx={12} fill="#fff" stroke="#9b3d86" strokeWidth={3} />
            {PIPS[face].map(([x, y]) => (
              <circle key={`${x}${y}`} cx={x * 17} cy={y * 17} r={6} fill="#3b2137" />
            ))}
          </g>
        ))}
      </svg>
    );
  const balls = Object.entries(q.bag).flatMap(([c, n]) => Array<string>(n).fill(c));
  return (
    <div className="mx-auto flex min-h-16 max-w-64 flex-wrap content-center items-center justify-center gap-2 rounded-[2rem] rounded-t-xl border-[3px] border-[#8d5a2b] bg-[#f3e2c8] px-4 py-2 sm:py-3" role="img" aria-label={`주머니에 ${Object.entries(q.bag).filter(([, n]) => n).map(([c, n]) => `${BALLS[c].ko} ${n}개`).join(", ")}`}>
      {balls.map((c, i) => (
        <span key={i} className="h-7 w-7 rounded-full shadow-[inset_-3px_-4px_0_rgb(0_0_0/0.18)]" style={{ background: BALLS[c].color }} />
      ))}
    </div>
  );
}

/** Guess first, then 300 tries run and the bars show what happened. */
export function ChanceStep({ q, onNext }: StepProps<ChanceQ>) {
  const { verdict, answer } = useAnswer();
  const [guess, setGuess] = useState<Guess | null>(null);
  const [got, setGot] = useState({ a: 0, b: 0 });
  const [tries, setTries] = useState(0);
  useEffect(() => {
    if (!guess) return;
    let [n, sum] = [0, { a: 0, b: 0 }];
    const t = setInterval(() => {
      const more = runTrials(q, 15);
      n += 15;
      sum = { a: sum.a + more.a, b: sum.b + more.b };
      setTries(n);
      setGot(sum);
      if (n % 45 === 0) tock(420 + n);
      if (n < TRIALS) return;
      clearInterval(t);
      answer(checkChance(q, guess));
    }, 70);
    return () => clearInterval(t);
    // `answer` is new on every render; the experiment runs once per guess
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guess, q]);
  const what = q.kind === "bag" ? "구슬 하나를 꺼내고 다시 넣어요." : q.n === 1 ? "주사위 1개를 굴려요." : "주사위 2개를 함께 굴려요.";
  const right = rightGuess(q);
  const most = Math.max(...(["a", "b"] as const).map((s) => (waysOf(q, q[s])[0] / waysOf(q, q[s])[1]) * TRIALS)) * 1.25;
  return (
    <Split
      picture={
        <div className="rounded-3xl bg-fuchsia-50 p-4 short:p-2">
          <Tools q={q} />
        </div>
      }
    >
      <Ask>{what} 어느 쪽이 더 잘 나올까요?</Ask>
      <div className="mt-2 grid gap-2" role="group" aria-label="내 짐작">
        {(["a", "b", "same"] as const).map((g) => {
          const mine = guess === g;
          const won = !!verdict && g === right;
          return (
            <button
              key={g}
              data-guess={g}
              disabled={!!guess}
              onClick={() => setGuess(g)}
              className={`relative isolate min-h-12 overflow-hidden rounded-xl border-2 bg-slate-100 px-4 py-2 text-left font-semibold text-ink transition enabled:hover:bg-slate-200 short:min-h-10 short:py-1 ${won ? "border-emerald-700" : mine ? "border-accent" : "border-transparent"}`}
            >
              {guess && g !== "same" && <span className="absolute inset-y-0 left-0 -z-10 bg-fuchsia-200" style={{ width: `${Math.min(100, (got[g] / most) * 100)}%` }} />}
              <span className="flex items-center justify-between gap-3">
                <span>
                  {g === "same" ? "둘이 똑같아요" : eventName(q, q[g])}
                  {mine && <span className="ml-2 text-sm font-semibold text-accent">내 짐작</span>}
                </span>
                {guess && g !== "same" && <span className="tabular-nums">{got[g]}번</span>}
              </span>
            </button>
          );
        })}
      </div>
      {verdict ? (
        <Feedback verdict={verdict} idle="" />
      ) : (
        <p className="mt-2 min-h-11 px-3.5 py-2 text-[15px] tabular-nums text-slate-600">{guess ? `실험하는 중 ${tries}/${TRIALS}번` : `고르면 바로 ${TRIALS}번 실험해요.`}</p>
      )}
      {verdict && (
        <Button onClick={() => onNext(verdict.ok ? 0 : 1)} className={NEXT}>
          다음
        </Button>
      )}
    </Split>
  );
}
