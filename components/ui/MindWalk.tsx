"use client";

import { useState } from "react";
import { Check, Lock } from "lucide-react";
import { deckOf, mindToday } from "@/lib/mindCards";
import { MIND_BONUS, useMindWalk } from "@/lib/mindWalk";
import { today } from "@/lib/store";
import { Button } from "./Modal";

/** Seven short cards, one a day, each ending with a line in the gratitude journal. */
export function MindWalk() {
  const days = useMindWalk((s) => s.days);
  const rounds = useMindWalk((s) => s.rounds);
  const finish = useMindWalk((s) => s.finish);
  const again = useMindWalk((s) => s.again);
  const now = mindToday(days, today());
  const cards = deckOf(rounds, now.finished);
  const [shown, setShown] = useState<number | null>(null);
  const [line, setLine] = useState("");
  const at = shown ?? now.open;
  const card = cards[at];
  const writing = at === now.done && !now.doneToday;

  return (
    <section>
      <ol className="mb-3 flex gap-1.5" aria-label="7일 마음 산책">
        {cards.map((c, i) => {
          const done = i < now.done;
          const open = done || (i === now.done && !now.doneToday);
          return (
            <li key={c.title} className="flex-1">
              <button
                onClick={() => setShown(i)}
                disabled={!open}
                aria-current={i === at ? "step" : undefined}
                aria-label={`${i + 1}일째 ${c.title}${done ? ", 읽음" : open ? ", 오늘" : ", 아직 잠김"}`}
                className={`flex min-h-11 w-full items-center justify-center rounded-xl text-sm font-bold transition ${i === at ? "bg-ink text-white" : done ? "bg-accent/15 text-accent hover:bg-accent/25" : open ? "bg-slate-100 text-ink" : "bg-slate-50 text-slate-400"}`}
              >
                {done ? <Check size={16} strokeWidth={3} /> : open ? i + 1 : <Lock size={14} />}
              </button>
            </li>
          );
        })}
      </ol>

      <article key={at} className="rise rounded-2xl bg-accent/10 p-5">
        <p className="text-sm font-semibold text-slate-600">{at + 1}일째</p>
        <h3 className="mt-0.5 text-xl font-bold text-ink">
          {card.emoji} {card.title}
        </h3>
        <div className="mt-2 space-y-1.5 break-keep leading-relaxed text-slate-700">
          {card.body.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <p className="mt-3 break-keep rounded-xl bg-white/70 px-4 py-2.5 font-semibold text-ink">{card.tryIt}</p>
      </article>

      {writing ? (
        <form
          className="mt-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!line.trim()) return;
            finish(line.trim());
            setLine("");
            setShown(at);
          }}
        >
          <label htmlFor="mind-line" className="mb-1.5 block break-keep font-bold text-ink">
            {card.ask}
          </label>
          <input
            id="mind-line"
            value={line}
            maxLength={80}
            onChange={(e) => setLine(e.target.value)}
            placeholder="한 줄이면 충분해요"
            autoComplete="off"
            className="w-full rounded-xl border-2 border-slate-200 px-3 py-2.5 text-base outline-none focus:border-accent"
          />
          <div className="mt-3 flex items-center justify-between gap-3">
            <span className="break-keep text-sm text-slate-600">감사 일기에 함께 적혀요. 이 기기에만 저장돼요.</span>
            <SubmitButton disabled={!line.trim()} />
          </div>
        </form>
      ) : now.finished ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <span className="min-w-0 flex-1 basis-52 break-keep text-slate-700">일곱 날을 모두 걸었어요. {rounds > 1 ? `벌써 ${rounds}번째예요.` : "참 잘했어요."}</span>
          {now.doneToday ? (
            <span className="text-sm text-slate-600">내일부터 새 산책을 걸을 수 있어요</span>
          ) : (
            <Button
              onClick={() => {
                again();
                setShown(null);
              }}
            >
              다음 산책 시작하기
            </Button>
          )}
        </div>
      ) : (
        <p className="mt-4 break-keep text-slate-700">
          {now.doneToday ? "오늘 카드는 다 읽었어요. 다음 카드는 내일 열려요." : "이미 읽은 카드예요."} 일곱 장을 모두 읽으면 코인 {MIND_BONUS}개를 받고, 하루 빠져도 이어서 걸을 수 있어요.
        </p>
      )}
    </section>
  );
}

function SubmitButton({ disabled }: { disabled: boolean }) {
  return (
    <button type="submit" disabled={disabled} className="min-h-11 shrink-0 rounded-xl bg-accent px-5 py-2 font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-600">
      적고 마치기
    </button>
  );
}
