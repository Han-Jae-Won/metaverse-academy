"use client";

import { useState } from "react";
import { COINS_PER_STAR, roundsLeft, useCook, type CookResult } from "@/lib/cook";
import { scoreOf, starsOf } from "@/lib/cookRecipes";
import { ROUND, SHELVES, newSafetyRound, newShelfRound, type SenseId } from "@/lib/kitchenSense";
import { BackTitle, Choices, Feedback, NEXT, Say, ScoreLine, Stars, useAnswer } from "./cookParts";
import { Button, Modal, ProgressBar } from "./Modal";

const GAMES: { id: SenseId; emoji: string; name: string; line: string }[] = [
  { id: "shelf", emoji: "🧊", name: "어디에 둘까?", line: `음식 ${ROUND.shelf}가지를 실온, 냉장, 냉동 중 알맞은 곳에 넣어요` },
  { id: "safety", emoji: "🧯", name: "안전한 부엌", line: `불, 칼, 손 씻기까지 안전 퀴즈 ${ROUND.safety}문제를 풀어요` },
];

/** Kitchen sense: where food is kept, and how not to get hurt. */
export function KitchenSensePanel() {
  const [game, setGame] = useState<SenseId | null>(null);
  const [round, setRound] = useState(0);
  const sense = useCook((s) => s.sense);
  const left = useCook(roundsLeft);
  if (game) return <Round key={`${game}${round}`} id={game} onExit={() => setGame(null)} onAgain={() => setRound(round + 1)} />;
  return (
    <Modal title="부엌 상식 교실">
      <p className="break-keep text-slate-600">진짜 부엌에서 바로 쓸 수 있는 이야기예요. 틀려도 이유를 알려 주니 편하게 골라 보세요.</p>
      <div className="mt-4 grid gap-2.5">
        {GAMES.map((g) => (
          <button key={g.id} data-sense={g.id} onClick={() => setGame(g.id)} className="flex min-h-20 items-center gap-4 rounded-2xl bg-slate-100 px-4 py-3 text-left transition hover:bg-slate-200">
            <span className="text-4xl leading-none">{g.emoji}</span>
            <span className="min-w-0 flex-1">
              <span className="block text-[17px] font-bold text-ink">{g.name}</span>
              <span className="mt-0.5 block break-keep text-sm text-slate-600">{g.line}</span>
              {g.id in sense && <Stars n={starsOf(sense[g.id]!)} className="mt-1.5" />}
            </span>
          </button>
        ))}
      </div>
      <p className="mt-4 text-sm font-semibold text-slate-600">{left > 0 ? `별 하나에 코인 ${COINS_PER_STAR}개 · 오늘 ${left}번 남음` : "오늘 별 코인은 다 받았어요"}</p>
    </Modal>
  );
}

function Round({ id, onExit, onAgain }: { id: SenseId; onExit: () => void; onAgain: () => void }) {
  const [items] = useState(() => newShelfRound());
  const [questions] = useState(() => newSafetyRound());
  const [misses, setMisses] = useState<number[]>([]);
  const [result, setResult] = useState<CookResult | null>(null);
  const best = useCook((s) => s.sense[id] ?? 0);
  const total = ROUND[id];
  const at = misses.length;
  const next = (n: number) => {
    const all = [...misses, n];
    if (all.length < total) return setMisses(all);
    setResult(useCook.getState().finishSense(id, scoreOf(all)));
  };
  const name = GAMES.find((g) => g.id === id)!.name;
  if (result)
    return (
      <Modal title="참 잘했어요!">
        <div className="rise">
          <ScoreLine result={result} best={best} />
          <div className="mt-5 grid grid-cols-2 gap-2">
            <Button variant="ghost" onClick={onExit} className="min-h-14">
              놀이 고르기
            </Button>
            <Button onClick={onAgain} className="min-h-14 text-lg">
              한 번 더
            </Button>
          </div>
        </div>
      </Modal>
    );
  return (
    <Modal
      title={
        <BackTitle onBack={onExit} back="놀이 고르기" count={`${at + 1}/${total}`}>
          {name}
        </BackTitle>
      }
    >
      <ProgressBar value={at / total} />
      {id === "shelf" ? <ShelfStep key={at} item={items[at]} onNext={next} /> : <SafetyStep key={at} q={questions[at]} onNext={next} />}
    </Modal>
  );
}

function ShelfStep({ item, onNext }: { item: ReturnType<typeof newShelfRound>[number]; onNext: (misses: number) => void }) {
  const { misses, verdict, answer, done } = useAnswer();
  const [tried, setTried] = useState<string[]>([]);
  return (
    <div className="mt-4 short:mt-2 short:grid short:grid-cols-[40%_1fr] short:gap-x-5">
      <div className="flex flex-col items-center rounded-3xl bg-orange-50 px-4 py-5 short:justify-center short:py-3">
        <span className="text-6xl leading-none" aria-hidden>
          {item.emoji}
        </span>
        <span className="mt-3 break-keep text-center text-xl font-bold text-ink">{item.ko}</span>
        <Say en={item.en} bar={false} />
      </div>
      <div className="min-w-0">
        <div className="mt-3 grid grid-cols-3 gap-2 short:mt-0" role="group" aria-label="둘 곳">
          {SHELVES.map((s) => {
            const won = done && s.id === item.shelf;
            return (
              <button
                key={s.id}
                data-shelf={s.id}
                disabled={done || tried.includes(s.id)}
                onClick={() => {
                  if (s.id === item.shelf) return answer({ ok: true, say: item.why });
                  setTried([...tried, s.id]);
                  answer({ ok: false, say: `${s.ko}보다 더 알맞은 곳이 있어요. 한 번 더 골라 봐요.` });
                }}
                className={`min-h-24 rounded-2xl px-1 py-2 text-center transition short:min-h-20 ${won ? "bg-emerald-700 text-white" : "bg-slate-100 text-ink enabled:hover:bg-slate-200 disabled:opacity-45"}`}
              >
                <span className="block text-2xl leading-none">{s.emoji}</span>
                <span className="mt-1.5 block font-bold">{s.ko}</span>
                <span className={`block text-xs ${won ? "text-white/90" : "text-slate-600"}`}>{s.line}</span>
              </button>
            );
          })}
        </div>
        <Feedback verdict={verdict} idle="어디에 두면 좋을까요?" />
        {done && (
          <Button onClick={() => onNext(misses)} className={NEXT}>
            다음
          </Button>
        )}
      </div>
    </div>
  );
}

function SafetyStep({ q, onNext }: { q: ReturnType<typeof newSafetyRound>[number]; onNext: (misses: number) => void }) {
  const { misses, verdict, answer, done } = useAnswer();
  return (
    <div className="mt-4 short:mt-2">
      <p className="flex items-center gap-3 break-keep text-lg font-bold leading-snug text-ink">
        <span className="text-4xl leading-none" aria-hidden>
          {q.emoji}
        </span>
        {q.q}
      </p>
      <Choices options={q.options} right={q.right} why={q.why} answer={answer} done={done} />
      {verdict && <Feedback verdict={verdict} idle="" />}
      {done && (
        <>
          <div className="mt-2 rounded-2xl bg-slate-100 px-4 py-1.5">
            <Say en={q.en} bar={false} />
          </div>
          <Button onClick={() => onNext(misses)} className={NEXT}>
            다음
          </Button>
        </>
      )}
    </div>
  );
}
