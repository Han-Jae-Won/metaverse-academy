"use client";

import { useState } from "react";
import { SENTENCES, shuffle } from "@/lib/games";
import { Button } from "@/components/ui/Modal";
import { GameOver, Ready, TopBar, finishGame, speakEn, type GameProps } from "./common";

const ROUNDS = 6;

/** 문장 퍼즐: put the shuffled English words back in order. */
export default function SentenceGame({ onExit }: GameProps) {
  const [phase, setPhase] = useState<"ready" | "play" | "over">("ready");
  const [items, setItems] = useState<typeof SENTENCES>([]);
  const [idx, setIdx] = useState(0);
  const [pool, setPool] = useState<{ id: number; w: string }[]>([]);
  const [picked, setPicked] = useState<{ id: number; w: string }[]>([]);
  const [result, setResult] = useState<"right" | "wrong" | null>(null);
  const [tries, setTries] = useState(0);
  const [score, setScore] = useState(0);
  const [coins, setCoins] = useState(0);

  const setup = (s: (typeof SENTENCES)[number]) => {
    setPool(shuffle(s.en.split(" ").map((w, i) => ({ id: i, w }))));
    setPicked([]);
    setResult(null);
    setTries(0);
  };

  const start = () => {
    const list = shuffle(SENTENCES).slice(0, ROUNDS);
    setItems(list);
    setIdx(0);
    setScore(0);
    setup(list[0]);
    setPhase("play");
  };

  const cur = items[idx];

  const check = () => {
    const ok = picked.map((p) => p.w).join(" ") === cur.en;
    if (ok) {
      setScore((s) => s + (tries === 0 ? 20 : 10));
      setResult("right");
      speakEn(cur.en);
    } else {
      setTries((t) => t + 1);
      setResult("wrong");
    }
  };

  const next = () => {
    if (idx + 1 >= items.length) {
      setCoins(finishGame("sentence", score));
      setPhase("over");
      return;
    }
    setIdx(idx + 1);
    setup(items[idx + 1]);
  };

  if (phase === "ready")
    return (
      <Ready emoji="🧩" onStart={start}>
        뒤섞인 영어 단어를 <b>순서대로 눌러</b> 문장을 완성해요. 한 번에 맞히면 20점, 다시 해서 맞히면 10점!
      </Ready>
    );
  if (phase === "over") return <GameOver score={score} coins={coins} onRetry={start} onExit={onExit} />;

  return (
    <div className="space-y-4">
      <TopBar left={`문제 ${idx + 1}/${items.length}`} mid={<span className="text-indigo-700">{cur.ko}</span>} right={`⭐ ${score}`} />
      <div className="flex min-h-16 flex-wrap items-center gap-2 rounded-2xl border-2 border-dashed border-indigo-200 bg-indigo-50 p-3">
        {picked.length === 0 && <span className="text-sm text-slate-400">아래 단어를 순서대로 눌러요</span>}
        {picked.map((p) => (
          <button
            key={p.id}
            disabled={result === "right"}
            onClick={() => {
              setPicked(picked.filter((x) => x.id !== p.id));
              setPool([...pool, p]);
              setResult(null);
            }}
            className="rounded-xl bg-indigo-500 px-3 py-2 font-semibold text-white shadow"
          >
            {p.w}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {pool.map((p) => (
          <button
            key={p.id}
            onClick={() => {
              setPool(pool.filter((x) => x.id !== p.id));
              setPicked([...picked, p]);
              setResult(null);
            }}
            className="rounded-xl border-2 border-slate-200 bg-white px-3 py-2 font-semibold text-slate-700 shadow-sm hover:border-indigo-300"
          >
            {p.w}
          </button>
        ))}
      </div>
      {result === "wrong" && <p className="text-center font-semibold text-rose-600">순서가 달라요. 단어를 눌러 빼고 다시 해 봐요!</p>}
      <div className="flex justify-center gap-2">
        {result === "right" ? (
          <>
            <span className="self-center font-bold text-emerald-600">정답! 🎉</span>
            <Button onClick={next}>{idx + 1 >= items.length ? "결과 보기" : "다음 문제"}</Button>
          </>
        ) : (
          <>
            <Button variant="ghost" onClick={() => setup(cur)}>
              다시 섞기
            </Button>
            {tries >= 2 && (
              <Button variant="ghost" onClick={() => alertAnswer(cur.en, setResult, setPicked, setPool)}>
                정답 보기
              </Button>
            )}
            <Button onClick={check} disabled={pool.length > 0}>
              확인
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

function alertAnswer(
  en: string,
  setResult: (r: "right") => void,
  setPicked: (p: { id: number; w: string }[]) => void,
  setPool: (p: { id: number; w: string }[]) => void,
) {
  // Show the right order without points.
  setPicked(en.split(" ").map((w, i) => ({ id: i, w })));
  setPool([]);
  setResult("right");
  speakEn(en);
}
