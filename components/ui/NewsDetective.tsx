"use client";

import { useState } from "react";
import { blip } from "@/lib/ambient";
import { postsFor, POSTS_A_DAY, type Post } from "@/lib/newsDetective";
import { DETECTIVE_COINS, useNewsroom } from "@/lib/newsroom";
import { today } from "@/lib/store";
import { GameCard, GameEnd } from "./DailyGame";
import { Button, Modal } from "./Modal";

export const chime = (right: boolean) => {
  if (right) [523, 659, 784].forEach((f, k) => blip(f, 0.12, { when: k * 0.08, type: "triangle", gain: 0.1 }));
  else blip(240, 0.22, { to: 170, type: "triangle", gain: 0.1 });
};

export function DetectiveCard({ onStart }: { onStart: () => void }) {
  const last = useNewsroom((s) => s.detective);
  return <GameCard emoji="🕵️" title="오늘의 뉴스 탐정" about="꾸며 낸 글 5개에서 수상한 줄을 찾아요" last={last} of={POSTS_A_DAY} coins={DETECTIVE_COINS} onStart={onStart} />;
}

/** Five made-up posts: tap the line that gives a post away, or say that nothing is wrong. */
export function NewsDetective({ onBack }: { onBack: () => void }) {
  const [posts] = useState(() => postsFor(today()));
  const [n, setN] = useState(0);
  const [right, setRight] = useState(0);
  const [paid, setPaid] = useState(0);
  const next = (first: boolean) => {
    const total = right + (first ? 1 : 0);
    setRight(total);
    if (n + 1 === posts.length) setPaid(useNewsroom.getState().finish("detective", total));
    setN(n + 1);
  };
  return (
    <Modal title="🕵️ 오늘의 뉴스 탐정">
      {n < posts.length ? <Case key={n} p={posts[n]} n={n} onNext={next} /> : <GameEnd right={right} of={posts.length} paid={paid} tomorrow="내일은 다른 글을 살펴봐요." onBack={onBack} />}
    </Modal>
  );
}

const FINE = -1;

function Case({ p, n, onNext }: { p: Post; n: number; onNext: (first: boolean) => void }) {
  const [tried, setTried] = useState<number[]>([]);
  const answer = p.odd ?? FINE;
  const solved = tried.includes(answer);
  const choose = (i: number) => {
    if (solved || tried.includes(i)) return;
    setTried([...tried, i]);
    chime(i === answer);
  };
  const look = (i: number) =>
    solved && i === answer ? (p.odd === null ? "border-emerald-500 bg-emerald-50" : "border-rose-500 bg-rose-50") : tried.includes(i) ? "border-slate-200 bg-slate-50 text-slate-500" : "border-slate-200 enabled:hover:border-accent";
  return (
    <div>
      <div className="flex justify-between text-sm font-semibold text-slate-600">
        <span>연습용으로 꾸며 낸 글이에요</span>
        <span className="tabular-nums">
          {n + 1} / {POSTS_A_DAY}
        </span>
      </div>
      <p className="mt-3 break-keep text-lg font-bold text-ink">수상한 줄이 있으면 눌러 주세요. 없으면 맨 아래 버튼을 눌러요.</p>
      <div className="mt-3 rounded-2xl bg-slate-100 p-4">
        <p className="text-sm font-semibold text-slate-600">{p.from}</p>
        <h3 className="mb-3 break-keep text-xl font-bold text-ink">{p.title}</h3>
        <div className="grid gap-2">
          {p.lines.map((line, i) => (
            <button key={line} onClick={() => choose(i)} disabled={solved || tried.includes(i)} className={`min-h-12 break-keep rounded-xl border-2 bg-white px-4 py-2 text-left font-medium text-ink transition ${look(i)}`}>
              {line}
            </button>
          ))}
        </div>
      </div>
      <button onClick={() => choose(FINE)} disabled={solved || tried.includes(FINE)} className={`mt-2 min-h-12 w-full rounded-xl border-2 bg-white px-4 py-2 font-semibold text-ink transition ${look(FINE)}`}>
        수상한 줄이 없어요
      </button>
      <div aria-live="polite" className="mt-3 min-h-14 break-keep text-slate-700">
        {solved ? (
          <>
            <p>{p.why}</p>
            <p className="font-bold text-ink">탐정 수첩: {p.tip}</p>
          </>
        ) : tried.length ? (
          tried[tried.length - 1] === FINE ? (
            "수상한 줄이 하나 있어요. 제목과 한 줄씩 견줘 보세요."
          ) : (
            "그 줄은 이상하지 않아요. 다시 살펴보세요."
          )
        ) : null}
      </div>
      {solved && (
        <Button onClick={() => onNext(tried.length === 1)} className="mt-2 min-h-14 w-full text-lg short:min-h-12">
          {n + 1 === POSTS_A_DAY ? "결과 보기" : "다음 글"}
        </Button>
      )}
    </div>
  );
}
