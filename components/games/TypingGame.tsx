"use client";

import { useEffect, useRef, useState } from "react";
import { TYPING_LINES, shuffle } from "@/lib/games";
import { GameOver, Ready, TopBar, finishGame, type GameProps } from "./common";

const SECONDS = 60;

/** 코드 타자 연습: type real Python lines as fast and accurately as you can. */
export default function TypingGame({ onExit }: GameProps) {
  const [phase, setPhase] = useState<"ready" | "play" | "over">("ready");
  const [lines, setLines] = useState<string[]>([]);
  const [idx, setIdx] = useState(0);
  const [text, setText] = useState("");
  const [time, setTime] = useState(SECONDS);
  const [chars, setChars] = useState(0);
  const [errors, setErrors] = useState(0);
  const [score, setScore] = useState(0);
  const [coins, setCoins] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const charsRef = useRef(0);
  const errRef = useRef(0);

  const start = () => {
    setLines(shuffle(TYPING_LINES));
    setIdx(0);
    setText("");
    setTime(SECONDS);
    setChars(0);
    setErrors(0);
    charsRef.current = 0;
    errRef.current = 0;
    setPhase("play");
    setTimeout(() => input.current?.focus(), 50);
  };

  useEffect(() => {
    if (phase !== "play") return;
    const t = setInterval(() => setTime((v) => v - 1), 1000);
    return () => clearInterval(t);
  }, [phase]);

  useEffect(() => {
    if (phase === "play" && time <= 0) {
      const s = Math.max(0, Math.round(charsRef.current / 2 - errRef.current));
      setScore(s);
      setCoins(finishGame("typing", s));
      setPhase("over");
    }
  }, [time, phase]);

  const cur = lines[idx % Math.max(1, lines.length)] ?? "";

  const onChange = (v: string) => {
    // Count a mistake when a newly typed character doesn't match.
    if (v.length > text.length) {
      const i = v.length - 1;
      if (v[i] !== cur[i]) {
        errRef.current += 1;
        setErrors(errRef.current);
      }
    }
    if (v === cur) {
      charsRef.current += cur.length;
      setChars(charsRef.current);
      setIdx((n) => n + 1);
      setText("");
      return;
    }
    setText(v);
  };

  if (phase === "ready")
    return (
      <Ready emoji="⌨️" onStart={start}>
        60초 동안 화면의 <b>파이썬 코드를 똑같이</b> 입력해요. 줄을 다 맞게 치면 다음 줄로 넘어가요. 오타는 감점!
      </Ready>
    );
  if (phase === "over")
    return (
      <GameOver
        score={score}
        coins={coins}
        onRetry={start}
        onExit={onExit}
        extra={<div className="text-sm text-slate-500">입력한 글자 {chars}자 · 분당 {Math.round(chars)}타 · 오타 {errors}개</div>}
      />
    );

  return (
    <div className="space-y-4">
      <TopBar left={`⏱ ${time}초`} mid={`${idx}줄 완성`} right={`✏️ ${chars}자 · ❌ ${errors}`} />
      <div className="rounded-2xl break-all bg-slate-900 p-5 font-mono text-lg sm:text-xl">
        {cur.split("").map((c, i) => {
          const typed = text[i];
          const cls = typed === undefined ? "text-slate-400" : typed === c ? "text-emerald-300" : "bg-rose-500/60 text-white";
          return (
            <span key={i} className={`whitespace-pre-wrap ${cls} ${i === text.length ? "border-b-2 border-amber-300" : ""}`}>
              {c}
            </span>
          );
        })}
      </div>
      <div className="font-mono text-sm text-slate-400">다음: {lines[(idx + 1) % Math.max(1, lines.length)]}</div>
      <input
        ref={input}
        value={text}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => e.stopPropagation()}
        onPaste={(e) => e.preventDefault()}
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        className="w-full rounded-xl border-2 border-slate-200 px-4 py-3 font-mono text-xl outline-none focus:border-amber-400"
        placeholder="여기에 입력하세요"
      />
    </div>
  );
}
