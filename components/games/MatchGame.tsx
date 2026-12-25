"use client";

import { useEffect, useRef, useState } from "react";
import { WORDS, shuffle } from "@/lib/games";
import { GameOver, Ready, TopBar, finishGame, type GameProps } from "./common";

const PAIRS = 6;

type Card = { id: number; pair: number; text: string; lang: "en" | "ko" };

/** 단어 짝 맞추기: memory game pairing English words with their meanings. */
export default function MatchGame({ onExit }: GameProps) {
  const [phase, setPhase] = useState<"ready" | "play" | "over">("ready");
  const [cards, setCards] = useState<Card[]>([]);
  const [open, setOpen] = useState<number[]>([]);
  const [done, setDone] = useState<Set<number>>(new Set());
  const [misses, setMisses] = useState(0);
  const [secs, setSecs] = useState(0);
  const [score, setScore] = useState(0);
  const [coins, setCoins] = useState(0);
  const lock = useRef(false);

  const start = () => {
    const words = shuffle(WORDS).slice(0, PAIRS);
    setCards(
      shuffle(
        words.flatMap(([en, ko], i) => [
          { id: i * 2, pair: i, text: en, lang: "en" as const },
          { id: i * 2 + 1, pair: i, text: ko, lang: "ko" as const },
        ]),
      ),
    );
    setOpen([]);
    setDone(new Set());
    setMisses(0);
    setSecs(0);
    setPhase("play");
  };

  useEffect(() => {
    if (phase !== "play") return;
    const t = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [phase]);

  useEffect(() => {
    if (phase === "play" && done.size === PAIRS) {
      const s = Math.max(10, 120 - misses * 5 - Math.max(0, secs - 20));
      setScore(s);
      setCoins(finishGame("match", s));
      setPhase("over");
    }
  }, [done, phase, misses, secs]);

  const flip = (c: Card) => {
    if (lock.current || done.has(c.pair) || open.includes(c.id)) return;
    const next = [...open, c.id];
    setOpen(next);
    if (next.length === 2) {
      const [a, b] = next.map((id) => cards.find((x) => x.id === id)!);
      lock.current = true;
      if (a.pair === b.pair) {
        setTimeout(() => {
          setDone((d) => new Set(d).add(a.pair));
          setOpen([]);
          lock.current = false;
        }, 350);
      } else {
        setMisses((m) => m + 1);
        setTimeout(() => {
          setOpen([]);
          lock.current = false;
        }, 800);
      }
    }
  };

  if (phase === "ready")
    return (
      <Ready emoji="🃏" onStart={start}>
        카드를 두 장씩 뒤집어 <b>영어 단어와 뜻</b>이 같은 짝을 찾아요. 빨리, 적게 틀릴수록 점수가 높아요!
      </Ready>
    );
  if (phase === "over")
    return <GameOver score={score} coins={coins} onRetry={start} onExit={onExit} extra={<div className="text-sm text-slate-500">{secs}초, 틀린 횟수 {misses}번</div>} />;

  return (
    <div className="space-y-4">
      <TopBar left={`⏱ ${secs}초`} mid={`짝 ${done.size}/${PAIRS}`} right={`❌ ${misses}`} />
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 short:grid-cols-6 short:gap-2">
        {cards.map((c) => {
          const shown = open.includes(c.id) || done.has(c.pair);
          return (
            <button
              key={c.id}
              onClick={() => flip(c)}
              className={`flex h-20 items-center justify-center rounded-2xl text-lg font-bold shadow transition ${
                done.has(c.pair)
                  ? "bg-emerald-100 text-emerald-700 opacity-70"
                  : shown
                    ? c.lang === "en"
                      ? "bg-sky-100 text-sky-800"
                      : "bg-amber-100 text-amber-800"
                    : "bg-gradient-to-br from-indigo-400 to-violet-500 text-white hover:scale-105"
              }`}
            >
              {shown ? c.text : "?"}
            </button>
          );
        })}
      </div>
    </div>
  );
}
