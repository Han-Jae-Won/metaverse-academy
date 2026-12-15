"use client";

import { useEffect, useRef, useState } from "react";
import { BUG_PUZZLES, shuffle, type BugPuzzle } from "@/lib/games";
import { Button } from "@/components/ui/Modal";
import { GameOver, finishGame, type GameProps } from "./common";

/* ---------------- Python bug hunt ---------------- */

const BUG_ROUNDS = 5;
const BUG_SECONDS = 25;

export default function BugGame({ onExit }: GameProps) {
  const [puzzles, setPuzzles] = useState<BugPuzzle[]>([]);
  const [idx, setIdx] = useState(0);
  const [stage, setStage] = useState<"find" | "fix" | "feedback">("find");
  const [wrongLine, setWrongLine] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [time, setTime] = useState(BUG_SECONDS);
  const [phase, setPhase] = useState<"ready" | "play" | "over">("ready");
  const [lastOk, setLastOk] = useState(false);
  const [coins, setCoins] = useState(0);
  const scoreRef = useRef(0);

  const start = () => {
    setPuzzles(shuffle(BUG_PUZZLES).slice(0, BUG_ROUNDS));
    setIdx(0);
    setStage("find");
    setWrongLine(null);
    scoreRef.current = 0;
    setScore(0);
    setStreak(0);
    setTime(BUG_SECONDS);
    setPhase("play");
  };

  const add = (n: number) => {
    scoreRef.current = Math.max(0, scoreRef.current + n);
    setScore(scoreRef.current);
  };

  useEffect(() => {
    if (phase !== "play" || stage === "feedback") return;
    const t = setInterval(() => setTime((v) => v - 1), 1000);
    return () => clearInterval(t);
  }, [phase, stage, idx]);

  useEffect(() => {
    if (phase === "play" && stage !== "feedback" && time <= 0) {
      setLastOk(false);
      setStreak(0);
      setStage("feedback");
    }
  }, [time, phase, stage]);

  const p = puzzles[idx];

  const clickLine = (i: number) => {
    if (stage !== "find") return;
    if (i === p.bugLine) {
      add(10);
      setStage("fix");
      setWrongLine(null);
    } else {
      add(-3);
      setWrongLine(i);
    }
  };

  const chooseFix = (i: number) => {
    const ok = i === p.answer;
    if (ok) {
      const bonus = Math.max(0, Math.round(time / 2)) + streak * 5;
      add(10 + bonus);
      setStreak(streak + 1);
    } else setStreak(0);
    setLastOk(ok);
    setStage("feedback");
  };

  const next = () => {
    if (idx + 1 >= puzzles.length) {
      setCoins(finishGame("bugs", scoreRef.current));
      setPhase("over");
      return;
    }
    setIdx(idx + 1);
    setStage("find");
    setWrongLine(null);
    setTime(BUG_SECONDS);
  };

  if (phase === "over") return <GameOver score={score} coins={coins} onRetry={start} onExit={onExit} />;
  if (phase === "ready" || !p)
    return (
      <div className="space-y-4 py-10 text-center">
        <div className="text-6xl">🐞</div>
        <p className="mx-auto max-w-md text-lg text-slate-700">
          코드에 숨은 버그를 잡아요! ① 잘못된 <b>줄을 누르고</b> ② 올바른 <b>수정안을 고르세요</b>.
          <br />
          빨리 풀수록, 연속으로 맞힐수록 보너스!
        </p>
        <Button onClick={start}>시작하기</Button>
      </div>
    );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-2xl bg-slate-100 px-4 py-2 font-bold text-slate-700">
        <span>
          문제 {idx + 1}/{puzzles.length} · {p.title}
        </span>
        <span>{stage !== "feedback" ? `⏱ ${time}초` : ""}</span>
        <span>
          ⭐ {score} {streak > 1 && <span className="text-orange-500">🔥{streak}</span>}
        </span>
      </div>
      <div className="overflow-hidden rounded-2xl bg-slate-900 font-mono text-[15px]">
        {p.lines.map((line, i) => {
          const isBug = i === p.bugLine;
          let cls = "hover:bg-slate-700 cursor-pointer";
          if (stage !== "find") cls = isBug ? "bg-rose-900/60" : "";
          if (wrongLine === i) cls = "bg-slate-700 animate-pulse";
          return (
            <div key={i} onClick={() => clickLine(i)} className={`flex gap-4 px-4 py-2 ${cls}`}>
              <span className="w-5 select-none text-right text-slate-500">{i + 1}</span>
              <span className="whitespace-pre text-emerald-200">{line}</span>
            </div>
          );
        })}
      </div>
      {stage === "find" && <p className="text-center text-slate-600">버그가 있는 줄을 눌러 보세요. {wrongLine !== null && "(그 줄은 괜찮아요! -3)"}</p>}
      {stage === "fix" && (
        <div className="space-y-2">
          <p className="text-center font-semibold text-slate-700">{p.bugLine + 1}번째 줄을 어떻게 고칠까요?</p>
          {p.fixes.map((f, i) => (
            <button
              key={i}
              onClick={() => chooseFix(i)}
              className="block w-full rounded-xl border-2 border-slate-200 px-4 py-2 text-left font-mono text-slate-800 hover:border-amber-400 hover:bg-amber-50"
            >
              <span className="whitespace-pre">{f}</span>
            </button>
          ))}
        </div>
      )}
      {stage === "feedback" && (
        <div className={`space-y-2 rounded-2xl p-4 text-center ${lastOk ? "bg-emerald-50 text-emerald-800" : "bg-rose-50 text-rose-800"}`}>
          <div className="text-lg font-bold">{lastOk ? "버그 잡았다! 🎉" : time <= 0 ? "시간 초과! ⏰" : "아쉬워요 😢"}</div>
          <div>
            정답: <code className="whitespace-pre font-mono">{p.fixes[p.answer]}</code>
          </div>
          <div className="text-sm">💡 {p.hint}</div>
          <Button onClick={next}>{idx + 1 >= puzzles.length ? "결과 보기" : "다음 문제"}</Button>
        </div>
      )}
    </div>
  );
}
