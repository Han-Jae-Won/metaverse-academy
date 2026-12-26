"use client";

import { useEffect, useState } from "react";
import { SENTENCES, shuffle } from "@/lib/games";
import { Button } from "@/components/ui/Modal";
import { SLOW_RATE } from "../ui/Listen";
import { GameOver, Ready, TopBar, finishGame, speakEn, type GameProps } from "./common";

const ROUNDS = 8;

type Round = { en: string; ko: string; options: string[] };

/** 듣고 고르기: hear an English sentence, pick its Korean meaning. */
export default function ListeningGame({ onExit }: GameProps) {
  const [phase, setPhase] = useState<"ready" | "play" | "over">("ready");
  const [rounds, setRounds] = useState<Round[]>([]);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [replays, setReplays] = useState(0);
  const [showText, setShowText] = useState(false);
  const [score, setScore] = useState(0);
  const [coins, setCoins] = useState(0);

  const cur = rounds[idx];

  useEffect(() => {
    if (phase === "play" && cur) speakEn(cur.en);
  }, [phase, idx, cur]);

  const start = () => {
    const pick = shuffle(SENTENCES).slice(0, ROUNDS);
    setRounds(
      pick.map((s) => ({
        ...s,
        options: shuffle([s.ko, ...shuffle(SENTENCES.filter((x) => x.en !== s.en)).slice(0, 3).map((x) => x.ko)]),
      })),
    );
    setIdx(0);
    setScore(0);
    setPicked(null);
    setReplays(0);
    setShowText(false);
    setPhase("play");
  };

  const choose = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    if (cur.options[i] === cur.ko) setScore((s) => s + (showText ? 5 : Math.max(8, 15 - replays * 2)));
    setShowText(true);
  };

  const next = () => {
    if (idx + 1 >= rounds.length) {
      setCoins(finishGame("listening", score));
      setPhase("over");
      return;
    }
    setIdx(idx + 1);
    setPicked(null);
    setReplays(0);
    setShowText(false);
  };

  if (phase === "ready")
    return (
      <Ready emoji="🎧" onStart={start}>
        영어 문장을 <b>잘 듣고</b> 알맞은 뜻을 골라요. 다시 들을수록 점수가 조금 줄어요. 소리가 안 나오면 &lsquo;글자로 보기&rsquo;를 눌러요.
      </Ready>
    );
  if (phase === "over") return <GameOver score={score} coins={coins} onRetry={start} onExit={onExit} />;

  return (
    <div className="space-y-4">
      <TopBar left={`문제 ${idx + 1}/${rounds.length}`} mid="🎧 무슨 뜻일까요?" right={`⭐ ${score}`} />
      <div className="flex flex-col items-center gap-3 rounded-2xl bg-sky-50 p-6 short:flex-row short:justify-center short:p-2">
        <button
          onClick={() => {
            speakEn(cur.en);
            setReplays((r) => r + 1);
          }}
          className="flex h-24 w-24 items-center justify-center rounded-full bg-sky-500 text-5xl short:h-16 short:w-16 short:text-3xl text-white shadow-lg transition hover:scale-105"
          aria-label="다시 듣기"
        >
          🔊
        </button>
        <Button
          variant="ghost"
          onClick={() => {
            speakEn(cur.en, SLOW_RATE);
            setReplays((r) => r + 1);
          }}
        >
          천천히 다시
        </Button>
        {showText ? (
          <div className="text-xl font-bold text-slate-800">{cur.en}</div>
        ) : (
          <button onClick={() => setShowText(true)} className="text-sm text-slate-500 underline pointer-coarse:min-h-11">
            글자로 보기 (점수 줄어요)
          </button>
        )}
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {cur.options.map((o, i) => {
          let cls = "border-slate-200 hover:border-sky-400 hover:bg-sky-50";
          if (picked !== null) cls = o === cur.ko ? "border-emerald-500 bg-emerald-50" : i === picked ? "border-rose-400 bg-rose-50" : "border-slate-200 opacity-60";
          return (
            <button key={i} disabled={picked !== null} onClick={() => choose(i)} className={`rounded-xl border-2 px-4 py-3 text-left font-medium text-slate-700 ${cls}`}>
              {o}
            </button>
          );
        })}
      </div>
      {picked !== null && (
        <div className="flex justify-end">
          <Button onClick={next}>{idx + 1 >= rounds.length ? "결과 보기" : "다음 문제"}</Button>
        </div>
      )}
    </div>
  );
}
