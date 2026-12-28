"use client";

import { useMemo, useState, type ReactNode } from "react";
import { LANDMARKS, LANDMARK_REWARD, type Landmark } from "@/lib/landmarks";
import { QUIZ_REWARD, useAdventure } from "@/lib/adventure";
import { speakEn } from "@/lib/speech";
import { useStore } from "@/lib/store";
import { English, ListenBar } from "./Listen";

type Q = { prompt: string; en?: string; options: string[]; answer: number };

/** 은/는 after a Korean word, depending on its last syllable. */
function topic(word: string) {
  const c = word.charCodeAt(word.length - 1);
  if (c < 0xac00 || c > 0xd7a3) return `${word}은(는)`;
  return (c - 0xac00) % 28 ? `${word}은` : `${word}는`;
}

function rng(seed: string) {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

function shuffleWith<T>(arr: T[], r: () => number) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function makeQuiz(l: Landmark, round: number): Q[] {
  const r = rng(`${l.id}:${round}`);
  const others = shuffleWith(
    LANDMARKS.filter((x) => x.id !== l.id),
    r,
  );
  const country = (x: Landmark) => x.city.split(" ")[0];
  const pick = <T,>(n: number, take: (x: Landmark) => T | undefined, avoid: T[]) => {
    const out: T[] = [];
    for (const o of others) {
      const v = take(o);
      if (v !== undefined && !avoid.includes(v) && !out.includes(v)) out.push(v);
      if (out.length === n) break;
    }
    return out;
  };
  const build = (prompt: string, right: string, wrong: string[], en?: string): Q => {
    const options = shuffleWith([right, ...wrong], r);
    return { prompt, en, options, answer: options.indexOf(right) };
  };
  const phrase = l.phrases[Math.floor(r() * l.phrases.length)];
  const fact = l.facts[Math.floor(r() * l.facts.length)];
  return [
    build(`${topic(l.name)} 어느 나라에 있을까요?`, country(l), pick(3, country, [country(l)])),
    build(`${l.emoji} ${l.name}에 대한 설명으로 맞는 것은?`, fact, pick(2, (x) => x.facts[0], [fact])),
    build("이 영어 문장은 무슨 뜻일까요?", phrase.ko, pick(2, (x) => x.phrases[0]?.ko, [phrase.ko]), phrase.en),
  ];
}

/**
 * Three quick questions about a landmark. Two right answers pass (+coins, first time only)
 * and earn the passport stamp; `stamp` is shown with the result.
 */
export function LandmarkQuiz({ l, open, onOpen, stamp }: { l: Landmark; open: boolean; onOpen: () => void; stamp: ReactNode }) {
  const stamped = useStore((s) => s.stamps.includes(l.id));
  const passed = useAdventure((s) => s.quizDone.includes(l.id));
  const passQuiz = useAdventure((s) => s.passQuiz);
  const [round, setRound] = useState(0);
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const quiz = useMemo(() => makeQuiz(l, round), [l, round]);

  if (!open)
    return (
      <button
        onClick={onOpen}
        className="w-full rounded-2xl border-2 border-violet-200 bg-violet-50 p-3 text-left font-bold text-violet-900 hover:border-violet-400"
      >
        🧠 명소 퀴즈 3문제 {passed ? "· ✅ 통과" : stamped ? `· 2개 맞히면 +${QUIZ_REWARD}` : `· 2개 맞히면 여권 도장 (+${QUIZ_REWARD + LANDMARK_REWARD})`}
      </button>
    );

  if (step >= quiz.length) {
    const ok = score >= 2;
    return (
      <div className="rounded-2xl bg-violet-50 p-4 text-center">
        <div className="text-3xl">{ok ? "🎉" : "💪"}</div>
        <div className="mt-1 font-bold text-violet-900">
          {quiz.length}문제 중 {score}개 맞혔어요! {ok ? (passed ? "통과!" : "") : "2개 맞히면 통과예요."}
        </div>
        {passed && <div className="mt-3">{stamp}</div>}
        <button
          onClick={() => {
            setRound(round + 1);
            setStep(0);
            setScore(0);
            setPicked(null);
          }}
          className="mt-3 rounded-full bg-accent min-h-11 px-4 py-2 font-bold text-white hover:brightness-110"
        >
          🔁 다른 문제로 다시
        </button>
      </div>
    );
  }

  const q = quiz[step];
  return (
    <div className="rounded-2xl bg-violet-50 p-4">
      <div className="mb-1 text-xs font-bold text-violet-500">
        🧠 퀴즈 {step + 1} / {quiz.length}
      </div>
      <div className="font-bold text-violet-950">{q.prompt}</div>
      {q.en && (
        <button onClick={() => speakEn(q.en!)} className="mt-2 rounded-xl bg-white px-3 py-2 text-left font-semibold text-slate-800 shadow-sm hover:bg-violet-100">
          🔊 <English>{q.en}</English>
        </button>
      )}
      {q.en && <ListenBar text={q.en} className="mt-2" />}
      <div className="mt-3 grid gap-2">
        {q.options.map((o, i) => {
          const show = picked !== null;
          const style = !show
            ? "border-violet-100 bg-white hover:border-violet-300"
            : i === q.answer
              ? "border-emerald-400 bg-emerald-50"
              : i === picked
                ? "border-rose-300 bg-rose-50"
                : "border-violet-100 bg-white opacity-60";
          return (
            <button
              key={o}
              disabled={show}
              onClick={() => {
                setPicked(i);
                const right = i === q.answer;
                const next = score + (right ? 1 : 0);
                setScore(next);
                if (step === quiz.length - 1 && next >= 2) passQuiz(l.id);
              }}
              className={`rounded-xl border-2 px-3 py-2 text-left text-sm text-slate-800 transition ${style}`}
            >
              {o}
            </button>
          );
        })}
      </div>
      {picked !== null && (
        <div className="mt-3 flex items-center justify-between">
          <span className="font-semibold">{picked === q.answer ? "⭕ 정답!" : "❌ 아쉬워요"}</span>
          <button
            onClick={() => {
              setStep(step + 1);
              setPicked(null);
            }}
            className="rounded-full bg-accent min-h-11 px-4 py-1.5 font-bold text-white hover:brightness-110"
          >
            {step === quiz.length - 1 ? "결과 보기" : "다음 →"}
          </button>
        </div>
      )}
    </div>
  );
}
