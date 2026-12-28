"use client";

import { useEffect, useState } from "react";
import { Volume2 } from "lucide-react";
import type { Riddle } from "@/lib/extras/clues";
import type { Turn } from "@/lib/extras/talks";
import { initialRight, initialsOf, type Ask as AskWord, type Initial, type Story, type Twin } from "@/lib/extras/words";
import { speakEn } from "@/lib/speech";
import { Feedback, Say, useAnswer } from "../cookParts";
import { SLOW_RATE } from "../Listen";
import { Button } from "../Modal";
import { Ask, CheckNext, Next, Options, type AskProps } from "./parts";

/** Role play, trip troubles and safety drills. */
export function TurnAsk({ item, last, next }: AskProps<Turn>) {
  const { misses, verdict, answer, done } = useAnswer();
  useEffect(() => {
    if (item.en) speakEn(item.en);
  }, [item]);
  return (
    <>
      <Ask emoji={item.emoji} small={item.who}>
        {item.en ? <Say en={item.en} /> : item.ko}
      </Ask>
      {item.en && <p className="mt-2 break-keep text-slate-700">{item.ko}</p>}
      <Options
        options={item.options.map((o, i) => ({ text: o.text, note: o.ko, say: o.say, ok: i === 0, lang: o.ko ? "en" : undefined }))}
        done={done}
        answer={(v) => {
          answer(v);
          if (v.ok && item.options[0].ko) speakEn(item.options[0].text);
        }}
      />
      <Feedback verdict={verdict} idle="어울리는 것을 골라 보세요." />
      <Next last={last} ready={done} onClick={() => next(misses)} />
    </>
  );
}

export function TwinAsk({ item, last, next }: AskProps<{ twin: Twin; said: 0 | 1 }>) {
  const { twin, said } = item;
  const { misses, verdict, answer, done } = useAnswer();
  const word = twin.words[said];
  useEffect(() => {
    speakEn(word);
  }, [word]);
  return (
    <>
      <Ask emoji="👂">어느 낱말이 들리나요?</Ask>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Button variant="ghost" onClick={() => speakEn(word)} className="min-h-14">
          <Volume2 size={19} className="mr-1 inline text-accent" /> 다시 듣기
        </Button>
        <Button variant="ghost" onClick={() => speakEn(word, SLOW_RATE)} className="min-h-14">
          🐢 천천히
        </Button>
      </div>
      <Options
        two
        keep
        options={twin.words.map((w, i) => ({ text: w, note: twin.ko[i], ok: i === said, say: i === said ? `${w}: ${twin.ko[i]}. ${twin.tip}` : "다른 낱말이에요. 다시 듣고 견주어 볼까요?", lang: "en" }))}
        done={done}
        answer={answer}
      />
      <Feedback verdict={verdict} idle="소리가 안 나면 휴대폰의 무음 모드와 소리 크기를 확인해 주세요." />
      {done && (
        <div className="mt-2 grid grid-cols-2 gap-2">
          {twin.words.map((w) => (
            <Button key={w} variant="ghost" onClick={() => speakEn(w, SLOW_RATE)}>
              🔊 <span lang="en">{w}</span>
            </Button>
          ))}
        </div>
      )}
      {/* one of two is easy to guess, so a wrong pick weighs more */}
      <Next last={last} ready={done} onClick={() => next(misses * 2)} />
    </>
  );
}

/** Animals, people and countries from three clues. */
export function RiddleAsk({ item, last, next }: AskProps<Riddle>) {
  const { misses, verdict, answer, done } = useAnswer();
  const [shown, setShown] = useState(1);
  const [ko, setKo] = useState(false);
  const english = !!item.en;
  const show = done ? item.clues.length : shown;
  useEffect(() => {
    if (english) speakEn(item.clues[shown - 1].en!);
  }, [english, item, shown]);
  return (
    <>
      <ol className="grid gap-2">
        {item.clues.slice(0, show).map((c, i) => (
          <li key={i} className="rounded-xl bg-slate-100 px-4 py-2">
            <span className="text-sm font-semibold text-slate-600">단서 {i + 1}</span>
            {c.en ? <Say en={c.en} bar={i === show - 1} /> : <p className="break-keep font-semibold text-ink">{c.text}</p>}
            {c.en && (ko || done) && <p className="mt-1 text-sm text-slate-700">{c.text}</p>}
          </li>
        ))}
      </ol>
      {!done && (
        <div className="mt-2 flex flex-wrap gap-2">
          {shown < item.clues.length && (
            <Button variant="ghost" onClick={() => setShown(shown + 1)}>
              단서 하나 더
            </Button>
          )}
          {english && (
            <Button variant="ghost" onClick={() => setKo(!ko)}>
              {ko ? "뜻 가리기" : "뜻 보기"}
            </Button>
          )}
        </div>
      )}
      <Options
        two
        options={item.options.map((o) => ({ text: `${o.emoji} ${o.name}`.trim(), ok: o.name === item.name, say: o.name === item.name ? `${item.emoji} ${item.name}${item.en ? ` (${item.en})` : ""}. ${item.why}` : "단서와 맞지 않아요. 단서를 하나 더 볼까요?" }))}
        done={done}
        answer={(v) => {
          answer(v);
          if (v.ok && item.en) speakEn(item.en);
        }}
      />
      <Feedback verdict={verdict} idle="알 것 같으면 바로 골라 보세요." />
      <Next last={last} ready={done} onClick={() => next(misses + (shown - 1) * 0.25)} />
    </>
  );
}

const QUESTION: Record<AskWord, string> = {
  누가: "누가 한 일인가요?",
  언제: "언제 있었던 일인가요?",
  어디서: "어디에서 있었던 일인가요?",
  무엇을: "무엇을 했나요?",
  어떻게: "어떤 방법으로 했나요?",
  왜: "왜 했나요?",
};
export function DeskAsk({ item, last, next }: AskProps<{ story: Story; ask: AskWord }>) {
  const { story, ask } = item;
  const { misses, verdict, answer, done } = useAnswer();
  return (
    <>
      <Ask emoji="🎤" small={ask}>
        {QUESTION[ask]}
      </Ask>
      <article className="mt-3 rounded-2xl border border-slate-200 px-4 py-3">
        <h3 className="break-keep text-lg font-bold text-ink">{story.title}</h3>
        <p className="mt-1 leading-[2.9rem] text-ink">
          {story.parts.map((p, i) =>
            p.ask ? (
              <button
                key={i}
                disabled={done}
                onClick={() => answer(p.ask === ask ? { ok: true, say: `맞아요. "${p.text}" 부분이 '${ask}'에 답해요.` } : { ok: false, say: `그 부분은 '${p.ask}'에 답해요. '${ask}' 물음에 답하는 곳을 찾아보세요.` })}
                className={`mr-1.5 inline rounded-lg box-decoration-clone px-2 py-2.5 text-left font-semibold ${done && p.ask === ask ? "bg-emerald-700 text-white" : "bg-slate-100 enabled:hover:bg-slate-200"}`}
              >
                {p.text}
              </button>
            ) : (
              <span key={i} className="mr-1.5">
                {p.text}
              </span>
            ),
          )}
        </p>
      </article>
      <Feedback verdict={verdict} idle="연습용으로 지어낸 기사예요. 알맞은 부분을 눌러 보세요." />
      <Next last={last} ready={done} onClick={() => next(misses)} />
    </>
  );
}

export function InitialAsk({ item, last, next }: AskProps<Initial>) {
  const { misses, verdict, answer, done } = useAnswer();
  const [typed, setTyped] = useState("");
  const [gaveUp, setGaveUp] = useState(false);
  const over = done || gaveUp;
  const letters = [...initialsOf(item.word)];
  const check = () => {
    if (over || !typed.trim()) return;
    answer(initialRight(item, typed) ? { ok: true, say: `정답이에요. ${item.word}: ${item.hint}` } : { ok: false, say: `아쉬워요. 첫 글자는 이것이에요: ${item.word[0]}` });
  };
  return (
    <>
      <p className="break-keep text-lg font-bold text-ink">{item.hint}</p>
      <div className="mt-3 flex flex-wrap justify-center gap-2" aria-label={`첫소리 ${letters.join(" ")}`}>
        {letters.map((l, i) => (
          <span key={i} className={`flex h-14 w-14 items-center justify-center rounded-xl text-2xl font-bold ${over ? "bg-emerald-700 text-white" : "bg-slate-100 text-ink"}`}>
            {over || (misses > 0 && i === 0) ? item.word[i] : l}
          </span>
        ))}
      </div>
      <input
        value={typed}
        onChange={(e) => setTyped(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.nativeEvent.isComposing) check();
        }}
        readOnly={over}
        maxLength={12}
        autoComplete="off"
        aria-label="정답"
        placeholder="정답을 적어 보세요"
        className="mt-3 min-h-12 w-full rounded-xl border border-slate-300 px-4 text-base text-ink"
      />
      <Feedback verdict={gaveUp ? { ok: false, say: `정답: ${item.word}. 다음에는 꼭 맞혀 봐요.` } : verdict} idle="띄어쓰기는 상관없어요." />
      {!over && misses > 0 && (
        <Button variant="ghost" className="mt-1 w-full" onClick={() => setGaveUp(true)}>
          정답 보기
        </Button>
      )}
      <CheckNext last={last} done={over} disabled={!typed.trim()} onCheck={check} onNext={() => next(gaveUp ? 3 : misses)} />
    </>
  );
}
