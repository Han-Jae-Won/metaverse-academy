"use client";

import { useEffect, useState } from "react";
import { OUTPUT_PUZZLES, shuffle, type OutputPuzzle } from "@/lib/games";
import { Button } from "@/components/ui/Modal";
import { GameOver, Ready, TopBar, finishGame, type GameProps } from "./common";

const ROUNDS = 8;
const SECONDS = 20;

/** 출력 맞히기: read a snippet, predict what it prints. Faster = more points. */
export default function OutputGame({ onExit }: GameProps) {
  const [phase, setPhase] = useState<"ready" | "play" | "over">("ready");
  const [items, setItems] = useState<OutputPuzzle[]>([]);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [time, setTime] = useState(SECONDS);
  const [streak, setStreak] = useState(0);
  const [score, setScore] = useState(0);
  const [coins, setCoins] = useState(0);

  const start = () => {
    setItems(shuffle(OUTPUT_PUZZLES).slice(0, ROUNDS));
    setIdx(0);
    setPicked(null);
    setTime(SECONDS);
    setStreak(0);
    setScore(0);
    setPhase("play");
  };

  useEffect(() => {
    if (phase !== "play" || picked !== null) return;
    const t = setInterval(() => setTime((v) => v - 1), 1000);
    return () => clearInterval(t);
  }, [phase, picked, idx]);

  useEffect(() => {
    if (phase === "play" && picked === null && time <= 0) {
      setPicked(-1);
      setStreak(0);
    }
  }, [time, phase, picked]);

  const cur = items[idx];

  const choose = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    if (i === cur.answer) {
      setScore((s) => s + 10 + Math.round(time / 2) + streak * 3);
      setStreak((k) => k + 1);
    } else setStreak(0);
  };

  const next = () => {
    if (idx + 1 >= items.length) {
      setCoins(finishGame("output", score));
      setPhase("over");
      return;
    }
    setIdx(idx + 1);
    setPicked(null);
    setTime(SECONDS);
  };

  if (phase === "ready")
    return (
      <Ready emoji="🖨️" onStart={start}>
        코드를 읽고 <b>무엇이 출력될지</b> 맞혀요. 빨리 맞힐수록, 연속으로 맞힐수록 보너스!
      </Ready>
    );
  if (phase === "over") return <GameOver score={score} coins={coins} onRetry={start} onExit={onExit} />;

  return (
    <div className="space-y-4">
      <TopBar left={`문제 ${idx + 1}/${items.length}`} mid={picked === null ? `⏱ ${time}초` : ""} right={<>⭐ {score} {streak > 1 && <span className="text-orange-500">🔥{streak}</span>}</>} />
      <pre className="overflow-x-auto rounded-2xl bg-slate-900 p-5 font-mono text-lg leading-7 text-emerald-200">{cur.code}</pre>
      <p className="text-center font-semibold text-slate-600">출력 결과는?</p>
      <div className="grid gap-2 sm:grid-cols-3">
        {cur.choices.map((c, i) => {
          let cls = "border-slate-200 hover:border-amber-400 hover:bg-amber-50";
          if (picked !== null) cls = i === cur.answer ? "border-emerald-500 bg-emerald-50" : i === picked ? "border-rose-400 bg-rose-50" : "border-slate-200 opacity-60";
          return (
            <button key={i} disabled={picked !== null} onClick={() => choose(i)} className={`rounded-xl border-2 px-4 py-3 font-mono text-lg text-slate-800 ${cls}`}>
              {c}
            </button>
          );
        })}
      </div>
      {picked !== null && (
        <div className="flex items-center justify-between">
          <span className={`font-bold ${picked === cur.answer ? "text-emerald-600" : "text-rose-600"}`}>
            {picked === cur.answer ? "정답! 🎉" : picked === -1 ? "시간 초과! ⏰" : `정답은 ${cur.choices[cur.answer]}`}
          </span>
          <Button onClick={next}>{idx + 1 >= items.length ? "결과 보기" : "다음 문제"}</Button>
        </div>
      )}
    </div>
  );
}
