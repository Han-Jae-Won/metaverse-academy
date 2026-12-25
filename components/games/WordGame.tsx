"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { WORDS, shuffle } from "@/lib/games";
import { Button } from "@/components/ui/Modal";
import { GameOver, finishGame, type GameProps } from "./common";

/* ---------------- Word balloon game ---------------- */

type Balloon = { id: number; word: string; x: number; y: number; speed: number; hue: number; popped?: "good" | "bad" };
const BALLOON_COLORS = [350, 200, 45, 140, 270, 20];
const GAME_SECONDS = 60;

export default function WordGame({ onExit }: GameProps) {
  const [phase, setPhase] = useState<"ready" | "play" | "over">("ready");
  const [score, setScore] = useState(0);
  const [time, setTime] = useState(GAME_SECONDS);
  const [target, setTarget] = useState<[string, string]>(WORDS[0]);
  const [balloons, setBalloons] = useState<Balloon[]>([]);
  const [coins, setCoins] = useState(0);
  const [flash, setFlash] = useState<string | null>(null);
  const idRef = useRef(0);
  const scoreRef = useRef(0);

  const newRound = useCallback(() => {
    const pool = shuffle(WORDS);
    const answer = pool[0];
    const options = shuffle(pool.slice(0, 4));
    setTarget(answer);
    setBalloons(
      options.map((w, i) => ({
        id: ++idRef.current,
        word: w[0],
        x: 8 + i * 23 + Math.random() * 6,
        y: 78 + Math.random() * 18,
        speed: 9 + Math.random() * 7,
        hue: BALLOON_COLORS[(idRef.current + i) % BALLOON_COLORS.length],
      })),
    );
  }, []);

  const start = () => {
    scoreRef.current = 0;
    setScore(0);
    setTime(GAME_SECONDS);
    newRound();
    setPhase("play");
  };

  // timer
  useEffect(() => {
    if (phase !== "play") return;
    const t = setInterval(() => setTime((v) => v - 1), 1000);
    return () => clearInterval(t);
  }, [phase]);

  useEffect(() => {
    if (phase === "play" && time <= 0) {
      setCoins(finishGame("words", scoreRef.current));
      setPhase("over");
    }
  }, [time, phase]);

  // balloon motion
  useEffect(() => {
    if (phase !== "play") return;
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setBalloons((bs) => bs.map((b) => (b.popped ? b : { ...b, y: b.y - b.speed * dt })));
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  // the right balloon escaped → new round
  useEffect(() => {
    if (phase !== "play") return;
    const right = balloons.find((b) => b.word === target[0]);
    if (right && !right.popped && right.y < -20) {
      setFlash(`놓쳤어요! 정답: ${target[0]}`);
      newRound();
    }
  }, [balloons, target, phase, newRound]);

  useEffect(() => {
    if (!flash) return;
    const t = setTimeout(() => setFlash(null), 900);
    return () => clearTimeout(t);
  }, [flash]);

  const pop = (b: Balloon) => {
    if (b.popped) return;
    const good = b.word === target[0];
    scoreRef.current = Math.max(0, scoreRef.current + (good ? 10 : -5));
    setScore(scoreRef.current);
    setBalloons((bs) => bs.map((x) => (x.id === b.id ? { ...x, popped: good ? "good" : "bad" } : x)));
    if (good) {
      setFlash("정답! +10");
      setTimeout(newRound, 350);
    } else setFlash("땡! -5");
  };

  if (phase === "over") return <GameOver score={score} coins={coins} onRetry={start} onExit={onExit} />;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between rounded-2xl bg-slate-100 px-4 py-2 font-bold text-slate-700">
        <span>⏱ {time}초</span>
        <span className="text-2xl text-indigo-700">{phase === "play" ? target[1] : "준비!"}</span>
        <span>⭐ {score}</span>
      </div>
      <div className="relative h-[min(420px,calc(100dvh-13rem))] short:h-[calc(100dvh-9rem)] overflow-hidden rounded-2xl bg-gradient-to-b from-sky-300 to-sky-100">
        {phase === "ready" ? (
          <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
            <p className="max-w-sm text-lg text-slate-700">
              위에 나오는 <b>한국어 뜻</b>과 같은 <b>영어 단어</b> 풍선을 눌러 터뜨리세요!
              <br />
              정답 +10점, 오답 -5점
            </p>
            <Button onClick={start}>시작하기</Button>
          </div>
        ) : (
          balloons.map((b) => (
            <button
              key={b.id}
              onClick={() => pop(b)}
              className="absolute flex flex-col items-center transition-transform"
              style={{
                left: `${b.x}%`,
                top: `${b.y}%`,
                transform: b.popped ? "scale(1.6)" : "scale(1)",
                opacity: b.popped ? 0 : 1,
                transition: "opacity 0.3s, transform 0.3s",
              }}
            >
              <div
                className="flex h-24 w-24 items-center justify-center rounded-[50%_50%_48%_48%] text-base font-bold text-white shadow-lg"
                style={{ background: `radial-gradient(circle at 30% 30%, hsl(${b.hue} 90% 75%), hsl(${b.hue} 80% 50%))` }}
              >
                {b.word}
              </div>
              <div className="h-10 w-px bg-slate-500" />
            </button>
          ))
        )}
        {flash && (
          <div className="pointer-events-none absolute inset-x-0 top-4 text-center text-2xl font-extrabold text-white drop-shadow">
            {flash}
          </div>
        )}
      </div>
    </div>
  );
}

