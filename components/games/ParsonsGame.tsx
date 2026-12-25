"use client";

import { useState } from "react";
import { PARSONS, shuffle } from "@/lib/games";
import { Button } from "@/components/ui/Modal";
import { GameOver, Ready, TopBar, finishGame, type GameProps } from "./common";

const ROUNDS = 4;

type Line = { id: number; text: string };

/** 코드 순서 맞추기 (Parsons problem): rebuild the program from shuffled lines. */
export default function ParsonsGame({ onExit }: GameProps) {
  const [phase, setPhase] = useState<"ready" | "play" | "over">("ready");
  const [items, setItems] = useState<typeof PARSONS>([]);
  const [idx, setIdx] = useState(0);
  const [pool, setPool] = useState<Line[]>([]);
  const [built, setBuilt] = useState<Line[]>([]);
  const [result, setResult] = useState<"right" | "wrong" | null>(null);
  const [tries, setTries] = useState(0);
  const [score, setScore] = useState(0);
  const [coins, setCoins] = useState(0);

  const setup = (p: (typeof PARSONS)[number]) => {
    let s = shuffle(p.lines.map((text, id) => ({ id, text })));
    if (s.every((l, i) => l.id === i)) s = [...s].reverse();
    setPool(s);
    setBuilt([]);
    setResult(null);
    setTries(0);
  };

  const start = () => {
    const list = shuffle(PARSONS).slice(0, ROUNDS);
    setItems(list);
    setIdx(0);
    setScore(0);
    setup(list[0]);
    setPhase("play");
  };

  const cur = items[idx];

  const check = () => {
    const ok = built.map((l) => l.text).join("\n") === cur.lines.join("\n");
    if (ok) {
      setScore((s) => s + Math.max(10, 30 - tries * 10));
      setResult("right");
    } else {
      setTries((t) => t + 1);
      setResult("wrong");
    }
  };

  const next = () => {
    if (idx + 1 >= items.length) {
      setCoins(finishGame("parsons", score));
      setPhase("over");
      return;
    }
    setIdx(idx + 1);
    setup(items[idx + 1]);
  };

  if (phase === "ready")
    return (
      <Ready emoji="🧱" onStart={start}>
        뒤섞인 코드 줄을 <b>올바른 순서로 눌러</b> 프로그램을 완성해요. 들여쓰기도 힌트예요!
      </Ready>
    );
  if (phase === "over") return <GameOver score={score} coins={coins} onRetry={start} onExit={onExit} />;

  return (
    <div className="space-y-4">
      <TopBar left={`문제 ${idx + 1}/${items.length}`} mid={<span className="text-amber-700">{cur.title}</span>} right={`⭐ ${score}`} />
      <div className="grid gap-3 md:grid-cols-2 short:grid-cols-2">
        <div>
          <div className="mb-1 text-sm font-semibold text-slate-500">코드 조각 (눌러서 옮기기)</div>
          <div className="min-h-24 sm:min-h-40 short:min-h-24 space-y-2 rounded-2xl bg-slate-100 p-3">
            {pool.map((l) => (
              <button
                key={l.id}
                onClick={() => {
                  setPool(pool.filter((x) => x.id !== l.id));
                  setBuilt([...built, l]);
                  setResult(null);
                }}
                className="block w-full rounded-lg bg-white px-3 py-2 text-left pointer-coarse:min-h-11 font-mono text-sm whitespace-pre text-slate-800 shadow-sm hover:bg-amber-50"
              >
                {l.text}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="mb-1 text-sm font-semibold text-slate-500">내 프로그램 (누르면 빼기)</div>
          <div
            className={`min-h-24 sm:min-h-40 short:min-h-24 space-y-1 rounded-2xl bg-slate-900 p-3 ${
              result === "right" ? "ring-4 ring-emerald-400" : result === "wrong" ? "ring-4 ring-rose-400" : ""
            }`}
          >
            {built.map((l, i) => (
              <button
                key={l.id}
                disabled={result === "right"}
                onClick={() => {
                  setBuilt(built.filter((x) => x.id !== l.id));
                  setPool([...pool, l]);
                  setResult(null);
                }}
                className="flex w-full items-center gap-3 rounded px-2 py-1 text-left pointer-coarse:min-h-10 font-mono text-sm text-emerald-200 hover:bg-slate-700"
              >
                <span className="w-4 text-right text-slate-500">{i + 1}</span>
                <span className="whitespace-pre">{l.text}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="flex items-center justify-end gap-2">
        {result === "wrong" && <span className="mr-auto font-semibold text-rose-600">순서가 맞지 않아요. 다시 해 봐요!</span>}
        {result === "right" ? (
          <>
            <span className="mr-auto font-bold text-emerald-600">프로그램 완성! 🎉</span>
            <Button onClick={next}>{idx + 1 >= items.length ? "결과 보기" : "다음 문제"}</Button>
          </>
        ) : (
          <>
            <Button variant="ghost" onClick={() => setup(cur)}>
              처음부터
            </Button>
            <Button onClick={check} disabled={pool.length > 0}>
              실행해 보기 ▶
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
