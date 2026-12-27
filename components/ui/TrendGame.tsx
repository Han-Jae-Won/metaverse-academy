"use client";

import { useEffect, useState } from "react";
import { fetchFeed } from "@/lib/feed-client";
import { TREND_ROUNDS, trendRounds, type TrendRound } from "@/lib/trendGame";
import { TREND_COINS, useNewsroom } from "@/lib/newsroom";
import { today } from "@/lib/store";
import { GameCard, GameEnd } from "./DailyGame";
import { Button, Modal } from "./Modal";
import { chime } from "./NewsDetective";

export function TrendGameCard({ onStart }: { onStart: () => void }) {
  const last = useNewsroom((s) => s.trend);
  return <GameCard emoji="⚖️" title="어느 쪽을 더 많이 찾았을까?" about="지금 한국 인기 검색어 두 개를 견줘요" last={last} of={TREND_ROUNDS} coins={TREND_COINS} onStart={onStart} />;
}

/** Two live searches side by side: which was searched more? One guess each. */
export function TrendGame({ onBack }: { onBack: () => void }) {
  const [rounds, setRounds] = useState<TrendRound[] | "none" | null>(null);
  const [n, setN] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [right, setRight] = useState(0);
  const [paid, setPaid] = useState(0);
  useEffect(() => {
    let alive = true;
    fetchFeed("trend-kr")
      .then((f) => alive && setRounds(trendRounds(f.items, `${f.updatedAt}`) ?? "none"))
      .catch(() => alive && setRounds("none"));
    return () => {
      alive = false;
    };
  }, []);

  const title = "⚖️ 어느 쪽을 더 많이 찾았을까?";
  if (!rounds) return <Modal title={title}><p className="py-12 text-center font-semibold text-slate-600">지금 인기 검색어를 가져오는 중이에요</p></Modal>;
  if (rounds === "none")
    return (
      <Modal title={title}>
        <div className="py-10 text-center">
          <p className="mb-4 break-keep text-slate-600">지금은 견줄 만한 검색어가 모자라요. 조금 뒤에 다시 와 주세요.</p>
          <Button onClick={onBack}>돌아가기</Button>
        </div>
      </Modal>
    );
  if (n >= rounds.length)
    return (
      <Modal title={title}>
        <GameEnd right={right} of={rounds.length} paid={paid} tomorrow="인기 검색어는 하루에도 여러 번 바뀌어요." onBack={onBack} />
      </Modal>
    );

  const pair = rounds[n];
  const answer = pair[0].traffic! > pair[1].traffic! ? 0 : 1;
  const next = () => {
    if (n + 1 === rounds.length) setPaid(useNewsroom.getState().finish("trend", right));
    setPicked(null);
    setN(n + 1);
  };
  return (
    <Modal title={title}>
      <div className="flex justify-between text-sm font-semibold text-slate-600">
        <span>지금 한국 인기 검색어</span>
        <span className="tabular-nums">
          {n + 1} / {rounds.length}
        </span>
      </div>
      <p className="mt-3 break-keep text-lg font-bold text-ink">사람들이 더 많이 검색한 쪽을 골라 주세요.</p>
      <div className="mt-3 grid grid-cols-2 gap-3">
        {pair.map((it, i) => (
          <button
            key={it.title}
            disabled={picked !== null}
            onClick={() => {
              setPicked(i);
              chime(i === answer);
              if (i === answer) setRight(right + 1);
            }}
            className={`flex min-w-0 flex-col items-center gap-2 rounded-2xl border-2 p-3 text-center transition ${picked === null ? "border-slate-200 hover:border-accent" : i === answer ? "border-emerald-500 bg-emerald-50" : "border-slate-200 bg-slate-50"}`}
          >
            {it.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={it.image} alt="" referrerPolicy="no-referrer" className="h-28 w-full rounded-xl object-cover short:h-16" />
            ) : (
              <span className="flex h-28 w-full items-center justify-center rounded-xl bg-slate-100 text-4xl short:h-16">🔎</span>
            )}
            <span className="break-keep text-lg font-bold text-ink [overflow-wrap:anywhere]">{it.title}</span>
            <span className="text-sm font-semibold tabular-nums text-slate-600">{picked === null ? "몇 번 검색했을까?" : `${it.traffic!.toLocaleString("ko-KR")}번 넘게 검색`}</span>
          </button>
        ))}
      </div>
      <div aria-live="polite" className="mt-3 min-h-14 break-keep text-slate-700">
        {picked !== null && (
          <>
            <p className="font-bold text-ink">{picked === answer ? "맞았어요!" : `아쉬워요. ‘${pair[answer].title}’ 쪽이 더 많았어요.`}</p>
            {pair[answer].sub && <p className="line-clamp-2 text-sm">관련 소식: {pair[answer].sub}</p>}
          </>
        )}
      </div>
      {picked !== null && (
        <Button onClick={next} className="mt-2 min-h-14 w-full text-lg short:min-h-12">
          {n + 1 === rounds.length ? "결과 보기" : "다음"}
        </Button>
      )}
    </Modal>
  );
}
