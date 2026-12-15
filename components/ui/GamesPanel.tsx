"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BUG_PUZZLES, WORDS, shuffle, type BugPuzzle } from "@/lib/games";
import { useStore } from "@/lib/store";
import { Button, Modal } from "./Modal";

type Game = "words" | "bugs" | null;

export function GamesPanel() {
  const [game, setGame] = useState<Game>(null);
  const best = useStore((s) => s.bestScores);

  if (game === "words")
    return (
      <Modal title="🎈 영어 단어 풍선 터뜨리기" wide>
        <WordGame onExit={() => setGame(null)} />
      </Modal>
    );
  if (game === "bugs")
    return (
      <Modal title="🐞 파이썬 버그 잡기" wide>
        <BugGame onExit={() => setGame(null)} />
      </Modal>
    );

  return (
    <Modal title="🎮 게임존">
      <p className="mb-4 text-slate-600">배운 걸로 게임하고 코인을 모아 상점에서 꾸미기 아이템을 사 보세요! (점수 10점당 코인 1개)</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <GameCard
          emoji="🎈"
          title="영어 단어 풍선"
          desc="한국어 뜻에 맞는 영어 단어 풍선을 터뜨려요. 60초!"
          best={best.words}
          onPlay={() => setGame("words")}
          color="from-sky-400 to-indigo-500"
        />
        <GameCard
          emoji="🐞"
          title="파이썬 버그 잡기"
          desc="버그가 숨은 줄을 찾고 올바르게 고쳐요. 5문제!"
          best={best.bugs}
          onPlay={() => setGame("bugs")}
          color="from-amber-400 to-orange-500"
        />
      </div>
    </Modal>
  );
}

function GameCard(props: { emoji: string; title: string; desc: string; best: number; onPlay: () => void; color: string }) {
  return (
    <button
      onClick={props.onPlay}
      className={`rounded-2xl bg-gradient-to-br ${props.color} p-5 text-left text-white shadow-lg transition hover:scale-[1.02]`}
    >
      <div className="text-4xl">{props.emoji}</div>
      <div className="mt-2 text-xl font-bold">{props.title}</div>
      <div className="mt-1 text-sm text-white/90">{props.desc}</div>
      <div className="mt-3 text-sm font-semibold">최고 점수: {props.best}</div>
    </button>
  );
}

function finishGame(game: "words" | "bugs", score: number) {
  const st = useStore.getState();
  st.recordGame(game, score);
  const coins = Math.max(0, Math.floor(score / 10));
  if (coins > 0) st.addCoins(coins, "게임 보상!");
  return coins;
}

function GameOver({ score, coins, onRetry, onExit }: { score: number; coins: number; onRetry: () => void; onExit: () => void }) {
  return (
    <div className="space-y-3 py-10 text-center">
      <div className="text-6xl">🏆</div>
      <div className="text-3xl font-extrabold text-slate-800">{score}점</div>
      <div className="text-slate-600">코인 {coins}개를 받았어요!</div>
      <div className="flex justify-center gap-2 pt-2">
        <Button variant="ghost" onClick={onExit}>
          게임 목록
        </Button>
        <Button onClick={onRetry}>한 번 더!</Button>
      </div>
    </div>
  );
}

/* ---------------- Word balloon game ---------------- */

type Balloon = { id: number; word: string; x: number; y: number; speed: number; hue: number; popped?: "good" | "bad" };
const BALLOON_COLORS = [350, 200, 45, 140, 270, 20];
const GAME_SECONDS = 60;

function WordGame({ onExit }: { onExit: () => void }) {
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
      <div className="relative h-[420px] overflow-hidden rounded-2xl bg-gradient-to-b from-sky-300 to-sky-100">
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

/* ---------------- Python bug hunt ---------------- */

const BUG_ROUNDS = 5;
const BUG_SECONDS = 25;

function BugGame({ onExit }: { onExit: () => void }) {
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
