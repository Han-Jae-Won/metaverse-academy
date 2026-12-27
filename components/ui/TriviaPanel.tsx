"use client";

import { useEffect, useState } from "react";
import { useTrivia, type TriviaResult } from "@/lib/trivia";
import { CARDS, FIELDS, ROUND_CARDS, cardsIn, fieldOf, knownIn, newRound, type Card, type FieldId } from "@/lib/triviaCards";
import { BackTitle, Choices, Feedback, NEXT, Say, useAnswer } from "./cookParts";
import { Button, Modal, ProgressBar } from "./Modal";
import { CoinsLeft, EndButtons, GameRow, TriviaScore } from "./triviaParts";

type Pick = FieldId | "again";
const isPick = (x?: string): x is Pick => x === "again" || FIELDS.some((f) => f.id === x);

/** General knowledge quizzes. `start` opens one at once, such as "again" from the notebook. */
export function TriviaPanel({ start }: { start?: string }) {
  const [pick, setPick] = useState<Pick | null>(isPick(start) ? start : null);
  const [round, setRound] = useState(0);
  const known = useTrivia((s) => s.known);
  const again = useTrivia((s) => s.again.length);
  if (pick) return <Round key={`${pick}${round}`} id={pick} onExit={() => setPick(null)} onAgain={() => setRound(round + 1)} />;
  return (
    <Modal title="상식 퀴즈방">
      <p className="break-keep text-slate-600">한 판에 {ROUND_CARDS}문제예요. 한 번에 맞힌 문제는 카드가 되어 상식 수첩에 모여요.</p>
      <div className="mt-4 grid gap-2 sm:grid-cols-2 short:grid-cols-2">
        {again > 0 && <GameRow id="again" emoji="🔁" name="다시 볼 카드" line={`지난번에 헷갈린 문제 ${again}개`} onClick={() => setPick("again")} />}
        {FIELDS.map((f) => (
          <GameRow
            key={f.id}
            {...f}
            onClick={() => setPick(f.id)}
            note={
              <span className="shrink-0 text-sm font-bold tabular-nums text-slate-600" title="모은 카드">
                {knownIn(f.id, known)}/{cardsIn(f.id).length}
              </span>
            }
          />
        ))}
      </div>
      <CoinsLeft />
    </Modal>
  );
}

function Round({ id, onExit, onAgain }: { id: Pick; onExit: () => void; onAgain: () => void }) {
  const [round] = useState(() => {
    const s = useTrivia.getState();
    return newRound(id === "again" ? CARDS.filter((c) => s.again.includes(c.id)) : cardsIn(id), s);
  });
  const [misses, setMisses] = useState<number[]>([]);
  const [result, setResult] = useState<TriviaResult | null>(null);
  const best = useTrivia((s) => s.best[id] ?? 0);
  const more = useTrivia((s) => id !== "again" || s.again.length > 0);
  const at = misses.length;
  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("debug")) Object.assign(window, { __trivia: round[at] ?? null });
  }, [round, at]);
  const next = (n: number) => {
    const all = [...misses, n];
    setMisses(all);
    if (all.length === round.length) setResult(useTrivia.getState().finish(id, all, round));
  };
  if (!round.length)
    return (
      <Modal title="다시 볼 카드">
        <p className="text-slate-600">헷갈린 카드가 없어요. 새 문제를 풀어 볼까요?</p>
        <EndButtons onExit={onExit} />
      </Modal>
    );
  if (result) {
    const missed = round.filter((_, i) => misses[i] > 0);
    return (
      <Modal title="참 잘했어요!">
        <div className="rise">
          <TriviaScore result={result} best={best} />
          {missed.length > 0 && (
            <>
              <h3 className="mt-5 font-bold text-ink">한 번 더 볼까요?</h3>
              <ul className="mt-1 divide-y divide-slate-200">
                {missed.map((c) => (
                  <li key={c.id} className="break-keep py-2.5 text-[15px] leading-relaxed">
                    <span className="font-semibold text-ink">
                      {c.emoji} {c.q}
                    </span>{" "}
                    <span className="font-bold text-emerald-800">{c.options[0]}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
          <EndButtons onExit={onExit} onAgain={more ? onAgain : undefined} />
        </div>
      </Modal>
    );
  }
  return (
    <Modal
      title={
        <BackTitle onBack={onExit} back="문제 고르기" count={`${at + 1}/${round.length}`}>
          {id === "again" ? "다시 볼 카드" : fieldOf(id).name}
        </BackTitle>
      }
    >
      <ProgressBar value={at / round.length} />
      <Question key={round[at].id} card={round[at]} onNext={next} />
    </Modal>
  );
}

function Question({ card, onNext }: { card: Card; onNext: (misses: number) => void }) {
  const { misses, verdict, answer, done } = useAnswer();
  return (
    <div className="mt-4 short:mt-2">
      <p className="flex items-center gap-3 break-keep text-lg font-bold leading-snug text-ink">
        <span className="text-4xl leading-none" aria-hidden>
          {card.emoji}
        </span>
        {card.q}
      </p>
      <Choices options={card.options} right={0} why={card.why} answer={answer} done={done} />
      {verdict && <Feedback verdict={verdict} idle="" />}
      {done && (
        <>
          <div className="mt-2 rounded-2xl bg-slate-100 px-4 py-1.5">
            <Say en={card.en} bar={false} />
            <p className="pb-1 text-sm text-slate-600">{card.ko}</p>
          </div>
          <Button onClick={() => onNext(misses)} className={NEXT}>
            다음
          </Button>
        </>
      )}
    </div>
  );
}
