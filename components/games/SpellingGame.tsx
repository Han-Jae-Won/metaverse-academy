"use client";

import { useEffect, useRef, useState } from "react";
import { WORDS, shuffle } from "@/lib/games";
import { Button } from "@/components/ui/Modal";
import { GameOver, Ready, TopBar, finishGame, speakEn, type GameProps } from "./common";

const ROUNDS = 8;

/** 스펠링 챌린지: hear the word (and see its meaning), type the spelling. */
export default function SpellingGame({ onExit }: GameProps) {
  const [phase, setPhase] = useState<"ready" | "play" | "over">("ready");
  const [words, setWords] = useState<[string, string][]>([]);
  const [idx, setIdx] = useState(0);
  const [text, setText] = useState("");
  const [hints, setHints] = useState(0);
  const [result, setResult] = useState<"right" | "wrong" | null>(null);
  const [score, setScore] = useState(0);
  const [coins, setCoins] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  const cur = words[idx];

  useEffect(() => {
    if (phase === "play" && cur) {
      speakEn(cur[0], 0.8);
      input.current?.focus();
    }
  }, [phase, idx, cur]);

  const start = () => {
    setWords(shuffle(WORDS).slice(0, ROUNDS));
    setIdx(0);
    setScore(0);
    setText("");
    setHints(0);
    setResult(null);
    setPhase("play");
  };

  const submit = () => {
    if (!text.trim() || result === "right") return;
    if (text.trim().toLowerCase() === cur[0]) {
      setScore((s) => s + Math.max(5, 15 - hints * 5));
      setResult("right");
    } else setResult("wrong");
  };

  const next = () => {
    if (idx + 1 >= words.length) {
      setCoins(finishGame("spelling", score));
      setPhase("over");
      return;
    }
    setIdx(idx + 1);
    setText("");
    setHints(0);
    setResult(null);
  };

  if (phase === "ready")
    return (
      <Ready emoji="🐝" onStart={start}>
        영어 단어를 <b>듣고 철자를 입력</b>해요. 🔊로 다시 들을 수 있고, 힌트를 쓰면 점수가 조금 줄어요. 소리가 안 나오면 한국어 뜻을 보고 맞혀 보세요!
      </Ready>
    );
  if (phase === "over") return <GameOver score={score} coins={coins} onRetry={start} onExit={onExit} />;

  const hintText = cur[0]
    .split("")
    .map((c, i) => (i < hints ? c : "_"))
    .join(" ");

  return (
    <div className="space-y-4">
      <TopBar left={`문제 ${idx + 1}/${words.length}`} mid={<span className="text-indigo-700">뜻: {cur[1]}</span>} right={`⭐ ${score}`} />
      <div className="flex items-center justify-center gap-3">
        <Button variant="ghost" onClick={() => speakEn(cur[0], 0.8)}>
          🔊 다시 듣기
        </Button>
        <Button variant="ghost" onClick={() => speakEn(cur[0], 0.5)}>
          🐢 천천히
        </Button>
      </div>
      <div className="text-center font-mono text-2xl tracking-widest text-slate-500">{hintText}</div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (result === "right") next();
          else submit();
        }}
        className="flex gap-2"
      >
        <input
          ref={input}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (result === "wrong") setResult(null);
          }}
          onKeyDown={(e) => e.stopPropagation()}
          autoCapitalize="off"
          autoComplete="off"
          spellCheck={false}
          placeholder="철자를 입력하세요"
          className={`min-w-0 flex-1 rounded-xl border-2 px-4 py-3 text-xl outline-none ${
            result === "right" ? "border-emerald-400 bg-emerald-50" : result === "wrong" ? "border-rose-400 bg-rose-50" : "border-slate-200 focus:border-sky-400"
          }`}
        />
        <Button onClick={result === "right" ? next : submit} className="shrink-0">{result === "right" ? "다음 →" : "확인"}</Button>
      </form>
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={() => setHints((h) => Math.min(h + 1, cur[0].length - 1))} disabled={result === "right" || hints >= cur[0].length - 1}>
          💡 글자 힌트 (-5점)
        </Button>
        {result === "right" && <span className="font-bold text-emerald-600">정답! {cur[0]} 🎉</span>}
        {result === "wrong" && (
          <span className="flex items-center gap-2 font-semibold text-rose-600">
            아쉬워요!
            <button className="text-sm underline" onClick={() => { setText(cur[0]); setResult("right"); }}>
              정답 보기
            </button>
          </span>
        )}
      </div>
    </div>
  );
}
