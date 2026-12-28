"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { useHistory, type HistoryResult } from "@/lib/history";
import { LINES, LINE_CARDS, lineStars, newLine, placeIn, yearOf, type HistoryEvent, type LineId } from "@/lib/historyEvents";
import { BackTitle, Stars, bad, good } from "./cookParts";
import { EndButtons, ResultLine, StarCoins } from "./historyParts";
import { Button, Modal, ProgressBar } from "./Modal";

/** The timeline game: put each card between what came before and what came after. */
export function TimelinePanel() {
  const [line, setLine] = useState<LineId | null>(null);
  const [round, setRound] = useState(0);
  const best = useHistory((s) => s.lines);
  if (line) return <Round key={`${line}${round}`} id={line} onExit={() => setLine(null)} onAgain={() => setRound(round + 1)} />;
  return (
    <Modal title="연표 놀이">
      <p className="break-keep text-slate-600">어느 일이 먼저일까요? 카드 {LINE_CARDS}장을 차례에 맞는 자리에 끼워 넣어요. 정확한 연도를 몰라도 괜찮아요.</p>
      <div className="mt-4 grid gap-2.5">
        {LINES.map((l) => (
          <button key={l.id} data-line={l.id} onClick={() => setLine(l.id)} className="flex min-h-20 items-center gap-4 rounded-2xl bg-slate-100 px-4 py-3 text-left transition hover:bg-slate-200">
            <span className="text-4xl leading-none">{l.emoji}</span>
            <span className="min-w-0 flex-1">
              <span className="block text-[17px] font-bold text-ink">{l.name}</span>
              <span className="mt-0.5 block break-keep text-sm text-slate-600">{l.line}</span>
              {l.id in best && <Stars n={lineStars(best[l.id]!)} className="mt-1.5" />}
            </span>
          </button>
        ))}
      </div>
      <StarCoins />
    </Modal>
  );
}

type Placed = { e: HistoryEvent; ok: boolean | null };

function Round({ id, onExit, onAgain }: { id: LineId; onExit: () => void; onAgain: () => void }) {
  const [cards] = useState(() => newLine(id));
  const [line, setLine] = useState<Placed[]>([{ e: cards[0], ok: null }]);
  /** The card just placed, while its story is on screen. */
  const [told, setTold] = useState<Placed | null>(null);
  const [result, setResult] = useState<HistoryResult | null>(null);
  const row = useRef<HTMLLIElement>(null);
  const name = LINES.find((l) => l.id === id)!.name;
  const right = line.filter((p) => p.ok).length;
  const placed = line.length - 1;
  const card = told ? null : cards[line.length];

  // test hook, like the one in Player.tsx
  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("debug")) Object.assign(window, { __line: { card, answer: card ? placeIn(line.map((p) => p.e), card) : null } });
  }, [card, line]);
  useEffect(() => {
    if (told) row.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [told]);

  const put = (gap: number) => {
    if (!card) return;
    const at = placeIn(line.map((p) => p.e), card);
    const p: Placed = { e: card, ok: gap === at };
    if (p.ok) good();
    else bad();
    setLine([...line.slice(0, at), p, ...line.slice(at)]);
    setTold(p);
  };
  const next = () => {
    setTold(null);
    if (line.length === cards.length) setResult(useHistory.getState().finishLine(id, right));
  };

  const list = (
    <ol className="@container relative mt-3 border-l-4 border-accent/30 pl-4">
      {card && <Gap onClick={() => put(0)} n={0} label="맨 앞" />}
      {line.map((p, i) => (
        <Fragment key={p.e.name}>
          <li
            ref={p === told ? row : undefined}
            className={`relative scroll-mb-28 scroll-mt-44 rounded-xl px-3 py-2 before:absolute before:-left-[25px] before:top-4 before:h-3.5 before:w-3.5 before:rounded-full before:border-2 before:border-white before:bg-accent ${p === told ? (p.ok ? "bg-emerald-50" : "bg-amber-50") : result && p.ok === false ? "bg-amber-50" : ""}`}
          >
            <span className="flex flex-col @[17rem]:flex-row @[17rem]:items-baseline @[17rem]:gap-2">
              <span className="shrink-0 whitespace-nowrap text-sm font-bold tabular-nums text-accent">{yearOf(p.e)}</span>
              <span className="break-keep font-semibold leading-snug text-ink">
                {p.e.emoji} {p.e.name}
              </span>
            </span>
            {result && <span className="block break-keep text-sm leading-relaxed text-slate-600">{p.e.note}</span>}
          </li>
          {card && <Gap onClick={() => put(i + 1)} n={i + 1} label={i + 1 === line.length ? "맨 뒤" : "이 사이"} />}
        </Fragment>
      ))}
    </ol>
  );

  if (result)
    return (
      <Modal title="연표를 완성했어요!">
        <div className="rise">
          <ResultLine result={result}>{`${LINE_CARDS}장 가운데 ${right}장을 바로 맞혔어요`}</ResultLine>
          {list}
          <EndButtons back="연표 고르기" onBack={onExit} onAgain={onAgain} />
        </div>
      </Modal>
    );
  return (
    <Modal
      title={
        <BackTitle onBack={onExit} back="연표 고르기" count={`${Math.min(placed + (told ? 0 : 1), LINE_CARDS)}/${LINE_CARDS}`}>
          {name}
        </BackTitle>
      }
    >
      <ProgressBar value={placed / LINE_CARDS} />
      <div className="sticky -top-3 z-10 -mx-1 bg-white px-1 pb-2 pt-3" aria-live="polite">
        {card && (
          <div className="rounded-2xl bg-accent px-4 py-3 text-white short:py-2">
            <p className="break-keep text-lg font-bold leading-snug">
              {card.emoji} {card.name}
            </p>
            <p className="text-sm text-white/90">언제 있었던 일일까요? 알맞은 자리를 눌러요.</p>
          </div>
        )}
        {told && (
          <div className={`rounded-2xl px-4 py-3 short:py-2 ${told.ok ? "bg-emerald-50 text-emerald-900" : "bg-amber-50 text-amber-900"}`}>
            <p className="break-keep font-bold">
              {told.ok ? "딱 맞아요!" : "아쉬워요. 제자리에 놓아 두었어요."} {yearOf(told.e)}
            </p>
            <p className="break-keep text-[15px] leading-relaxed">{told.e.note}</p>
            <Button onClick={next} className="mt-2 min-h-12 w-full text-lg">
              {line.length === cards.length ? "결과 보기" : "다음 카드"}
            </Button>
          </div>
        )}
      </div>
      {list}
    </Modal>
  );
}

function Gap({ onClick, n, label }: { onClick: () => void; n: number; label: string }) {
  return (
    <li>
      <button data-gap={n} onClick={onClick} className="my-0.5 flex min-h-11 w-full items-center justify-center rounded-xl border-2 border-dashed border-slate-300 text-sm font-semibold text-slate-600 transition hover:border-accent hover:bg-accent/5 hover:text-accent">
        {label}에 놓기
      </button>
    </li>
  );
}
