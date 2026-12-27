"use client";

import { useState } from "react";
import { scoreOf, starsOf } from "@/lib/cookRecipes";
import { CLASSES, ROUND, label, newOrderRound, newSearchRound, newShelveRound, type DeskId, type OrderQuestion, type SearchQuestion, type ShelveQuestion } from "@/lib/librarian";
import { COINS_PER_STAR, roundsLeft, useLibrary, type LibraryResult } from "@/lib/library";
import { BackTitle, Choices, Feedback, NEXT, Stars, useAnswer } from "./cookParts";
import { LibraryScore, Sequence } from "./libraryParts";
import { Button, Modal, ProgressBar } from "./Modal";

const DESKS: { id: DeskId; emoji: string; name: string; line: string }[] = [
  { id: "shelve", emoji: "📚", name: "책 꽂기", line: `돌아온 책 ${ROUND.shelve}권을 알맞은 책장에 꽂아요` },
  { id: "order", emoji: "🔢", name: "번호 순서", line: "책등의 번호를 작은 것부터 차례대로 놓아요" },
  { id: "search", emoji: "🔎", name: "자료 찾기", line: "차례, 찾아보기, 검색어로 필요한 정보를 찾아요" },
];

/** The librarian's room: skills that work in any real library in Korea. */
export function LibrarianPanel() {
  const [desk, setDesk] = useState<DeskId | null>(null);
  const [round, setRound] = useState(0);
  const best = useLibrary((s) => s.desk);
  const left = useLibrary(roundsLeft);
  if (desk) return <Round key={`${desk}${round}`} id={desk} onExit={() => setDesk(null)} onAgain={() => setRound(round + 1)} />;
  return (
    <Modal title="사서 교실">
      <p className="break-keep text-slate-600">오늘은 내가 사서예요. 여기서 익힌 것은 동네 도서관과 학교 도서관에서 그대로 쓸 수 있어요.</p>
      <div className="mt-4 grid gap-2.5">
        {DESKS.map((d) => (
          <button key={d.id} data-desk={d.id} onClick={() => setDesk(d.id)} className="flex min-h-20 items-center gap-4 rounded-2xl bg-slate-100 px-4 py-3 text-left transition hover:bg-slate-200">
            <span className="text-4xl leading-none" aria-hidden>
              {d.emoji}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[17px] font-bold text-ink">{d.name}</span>
              <span className="mt-0.5 block break-keep text-sm text-slate-600">{d.line}</span>
              {d.id in best && <Stars n={starsOf(best[d.id]!)} className="mt-1.5" />}
            </span>
          </button>
        ))}
      </div>
      <details className="mt-4 rounded-2xl border border-slate-200 px-4 py-1">
        <summary className="min-h-11 cursor-pointer py-2.5 font-semibold text-ink">책장 번호 열 가지 보기</summary>
        <ul className="pb-3 sm:columns-2 sm:gap-6 short:columns-2">
          {CLASSES.map((c) => (
            <li key={c.n} className="flex break-inside-avoid items-center gap-3 py-1.5">
              <span className="w-12 shrink-0 rounded-md py-1 text-center text-sm font-bold tabular-nums text-white" style={{ background: c.color }}>
                {label(c.n)}
              </span>
              <span className="min-w-0">
                <b className="text-ink">{c.ko}</b> <span className="text-sm text-slate-600">{c.line}</span>
              </span>
            </li>
          ))}
        </ul>
        <p className="break-keep pb-3 text-sm text-slate-600">우리나라 도서관이 많이 쓰는 한국십진분류(KDC)예요.</p>
      </details>
      <p className="mt-4 text-sm font-semibold text-slate-600">{left > 0 ? `별 하나에 코인 ${COINS_PER_STAR}개 · 오늘 ${left}번 남음` : "오늘 별 코인은 다 받았어요"}</p>
    </Modal>
  );
}

type Rounds = { shelve: ShelveQuestion[]; order: OrderQuestion[]; search: SearchQuestion[] };

function Round({ id, onExit, onAgain }: { id: DeskId; onExit: () => void; onAgain: () => void }) {
  const [rounds] = useState<Rounds>(() => ({ shelve: newShelveRound(), order: newOrderRound(), search: newSearchRound() }));
  const [misses, setMisses] = useState<number[]>([]);
  const [result, setResult] = useState<LibraryResult | null>(null);
  const best = useLibrary((s) => s.desk[id] ?? 0);
  const total = ROUND[id];
  const at = misses.length;
  const next = (n: number) => {
    const all = [...misses, n];
    if (all.length < total) return setMisses(all);
    setResult(useLibrary.getState().finishDesk(id, scoreOf(all)));
  };
  if (result)
    return (
      <Modal title="정리 끝! 고마워요">
        <div className="rise">
          <LibraryScore result={result} best={best} />
          <div className="mt-5 grid grid-cols-2 gap-2">
            <Button variant="ghost" onClick={onExit} className="min-h-14">
              일 고르기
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
        <BackTitle onBack={onExit} back="일 고르기" count={`${at + 1}/${total}`}>
          {DESKS.find((d) => d.id === id)!.name}
        </BackTitle>
      }
    >
      <ProgressBar value={at / total} />
      {id === "shelve" && <ShelveStep key={at} q={rounds.shelve[at]} onNext={next} />}
      {id === "order" && <OrderStep key={at} q={rounds.order[at]} onNext={next} />}
      {id === "search" && <SearchStep key={at} q={rounds.search[at]} onNext={next} />}
    </Modal>
  );
}

function ShelveStep({ q, onNext }: { q: ShelveQuestion; onNext: (misses: number) => void }) {
  const { misses, verdict, answer, done } = useAnswer();
  const [tried, setTried] = useState<number[]>([]);
  const { book } = q;
  return (
    <div className="mt-4 short:mt-2 short:grid short:grid-cols-[40%_1fr] short:gap-x-5">
      <div className="flex min-h-32 items-stretch overflow-hidden rounded-2xl bg-[#f3e9d6] short:min-h-0 short:self-start">
        <span className="w-4 shrink-0 bg-[#7a4a2b]" aria-hidden />
        <div className="flex min-w-0 flex-1 flex-col justify-center px-4 py-3">
          <p className="break-keep text-xl font-bold leading-snug text-ink">{book.title}</p>
          <p className="mt-1 break-keep text-[15px] leading-relaxed text-stone-700">{book.about}</p>
        </div>
        <span className={`mr-4 self-center rounded-md border-2 bg-white px-2 py-1.5 text-center text-lg font-bold tabular-nums ${done ? "border-emerald-700 text-emerald-800" : "border-stone-300 text-stone-500"}`}>{done ? book.at : "???"}</span>
      </div>
      <div className="min-w-0">
        <div className="mt-3 grid grid-cols-2 gap-2 short:mt-0" role="group" aria-label="책장">
          {q.options.map((c) => {
            const won = done && c.n === book.n;
            return (
              <button
                key={c.n}
                data-shelf={c.n}
                disabled={done || tried.includes(c.n)}
                onClick={() => {
                  if (c.n === book.n) return answer({ ok: true, say: book.why });
                  setTried([...tried, c.n]);
                  answer({ ok: false, say: `${label(c.n)} ${c.ko} 책장에는 ${c.line} 책이 있어요. 다시 골라 볼까요?` });
                }}
                className={`min-h-20 rounded-2xl border-b-8 px-3 py-2 text-left transition short:min-h-16 ${won ? "bg-emerald-700 text-white" : "bg-slate-100 text-ink enabled:hover:bg-slate-200 disabled:opacity-45"}`}
                style={{ borderColor: c.color }}
              >
                <span className="block font-bold">
                  <span className="tabular-nums">{label(c.n)}</span> {c.ko}
                </span>
                <span className={`block break-keep text-[13px] leading-snug ${won ? "text-white/90" : "text-slate-600"}`}>{c.line}</span>
              </button>
            );
          })}
        </div>
        <Feedback verdict={verdict} idle="어느 책장에 꽂으면 좋을까요?" />
        {done && (
          <Button onClick={() => onNext(misses)} className={NEXT}>
            다음 책
          </Button>
        )}
      </div>
    </div>
  );
}

function OrderStep({ q, onNext }: { q: OrderQuestion; onNext: (misses: number) => void }) {
  const { misses, verdict, answer, done } = useAnswer();
  return (
    <div className="mt-4 short:mt-2">
      <p className="break-keep text-lg font-bold leading-snug text-ink">책장 왼쪽부터 꽂을 차례예요. 앞에 올 번호부터 눌러 보세요.</p>
      <Sequence right={q.set.labels} shown={q.shown} done={done} answer={answer} wrongSay={`더 앞에 올 책이 있어요. ${q.set.tip}`} rightSay={`${q.set.labels.join(" → ")}. ${q.set.tip}`} />
      <Feedback verdict={verdict} idle="숫자를 먼저 보고, 같으면 글자를 봐요." />
      {done && (
        <Button onClick={() => onNext(misses)} className={NEXT}>
          다음
        </Button>
      )}
    </div>
  );
}

function SearchStep({ q, onNext }: { q: SearchQuestion; onNext: (misses: number) => void }) {
  const { misses, verdict, answer, done } = useAnswer();
  return (
    <div className="mt-4 short:mt-2">
      <p className="flex items-center gap-3 break-keep text-lg font-bold leading-snug text-ink">
        <span className="text-4xl leading-none" aria-hidden>
          {q.emoji}
        </span>
        {q.q}
      </p>
      <Choices options={q.options} right={0} why={q.why} answer={answer} done={done} />
      {verdict && <Feedback verdict={verdict} idle="" />}
      {done && (
        <Button onClick={() => onNext(misses)} className={NEXT}>
          다음
        </Button>
      )}
    </div>
  );
}
