"use client";

import { useState } from "react";
import { cardsKnown, useTrivia } from "@/lib/trivia";
import { CARDS, FIELDS, cardsIn, fieldOf, knownIn, type FieldId } from "@/lib/triviaCards";
import { useStore } from "@/lib/store";
import { BackTitle, Say } from "./cookParts";
import { Button, Modal, ProgressBar } from "./Modal";
import { GameRow } from "./triviaParts";

/** The notebook: every card answered right at the first try, kept to read again. */
export function TriviaNotePanel() {
  const [open, setOpen] = useState<FieldId | null>(null);
  const known = useTrivia((s) => s.known);
  const again = useTrivia((s) => s.again.length);
  const total = useTrivia(cardsKnown);
  const setPanel = useStore((s) => s.setPanel);
  if (open) return <Pages id={open} onBack={() => setOpen(null)} />;
  return (
    <Modal title="상식 수첩">
      <p className="break-keep text-slate-600">퀴즈에서 한 번에 맞힌 문제가 카드로 모여요. 카드를 펼쳐 까닭과 영어 문장을 다시 읽어 보세요.</p>
      <div className="mt-3 flex items-center gap-3">
        <ProgressBar value={total / CARDS.length} />
        <span className="shrink-0 text-sm font-bold tabular-nums text-ink">
          {total}/{CARDS.length}
        </span>
      </div>
      <div className="mt-4 grid gap-2 sm:grid-cols-2 short:grid-cols-2">
        {FIELDS.map((f) => {
          const have = knownIn(f.id, known);
          const all = cardsIn(f.id).length;
          return (
            <GameRow
              key={f.id}
              {...f}
              line={have === all ? "모두 모았어요!" : have ? `${all - have}장 남았어요` : "아직 카드가 없어요"}
              onClick={() => setOpen(f.id)}
              note={
                <span className="shrink-0 text-sm font-bold tabular-nums text-slate-600">
                  {have}/{all}
                </span>
              }
            />
          );
        })}
      </div>
      <div className={`mt-5 grid gap-2 ${again ? "grid-cols-2" : ""}`}>
        {again > 0 && (
          <Button variant="ghost" onClick={() => setPanel("trivia:again")} className="min-h-14">
            다시 볼 카드 {again}개
          </Button>
        )}
        <Button onClick={() => setPanel("trivia")} className="min-h-14 text-lg">
          퀴즈 풀러 가기
        </Button>
      </div>
    </Modal>
  );
}

function Pages({ id, onBack }: { id: FieldId; onBack: () => void }) {
  const known = useTrivia((s) => s.known);
  const setPanel = useStore((s) => s.setPanel);
  const cards = cardsIn(id);
  const mine = cards.filter((c) => known.includes(c.id));
  const left = cards.length - mine.length;
  return (
    <Modal
      title={
        <BackTitle onBack={onBack} back="수첩 목록" count={`${mine.length}/${cards.length}`}>
          {fieldOf(id).name}
        </BackTitle>
      }
    >
      {mine.length > 0 && (
        <ul className="divide-y divide-slate-200">
          {mine.map((c) => (
            <li key={c.id} className="flex gap-3.5 px-1 py-6 first:pt-3">
              <span className="text-3xl leading-none" aria-hidden>
                {c.emoji}
              </span>
              <div className="min-w-0 break-keep">
                <p className="text-[15px] leading-relaxed text-slate-600">{c.q}</p>
                <p className="mt-1.5 text-lg font-bold leading-snug text-ink">{c.options[0]}</p>
                <p className="mb-3 mt-3 text-base leading-[1.8] text-slate-700">{c.why}</p>
                <Say en={c.en} bar={false} />
                <p className="mt-1 text-[15px] leading-relaxed text-slate-600">{c.ko}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
      {left > 0 && (
        <>
          <p className="mt-2 break-keep text-slate-600">{mine.length ? `아직 ${left}장이 숨어 있어요.` : "아직 모은 카드가 없어요. 퀴즈를 한 번에 맞히면 여기에 모여요."}</p>
          <Button onClick={() => setPanel(`trivia:${id}`)} className="mt-4 min-h-14 w-full text-lg">
            이 문제 풀러 가기
          </Button>
        </>
      )}
    </Modal>
  );
}
