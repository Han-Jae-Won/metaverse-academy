"use client";

import { useEffect, useState } from "react";
import { Volume2 } from "lucide-react";
import { blip } from "@/lib/ambient";
import { fetchFeed } from "@/lib/feed-client";
import { lifeQuestions, type LifeQuestion } from "@/lib/lifeQuestions";
import { LIFE_COINS, useLifeQuiz } from "@/lib/lifeQuiz";
import { speakEn, stopSpeaking } from "@/lib/speech";
import { today } from "@/lib/store";
import { English, ListenBar } from "./Listen";
import { Button, Modal } from "./Modal";

/** Opens the day's three questions from a weather, money or news window. */
export function LifeQuizCard({ onStart }: { onStart: () => void }) {
  const last = useLifeQuiz((s) => s.last);
  const done = last.date === today();
  return (
    <button onClick={onStart} className="flex min-h-16 w-full items-center gap-3 rounded-2xl border border-accent/40 bg-accent/5 px-4 py-3 text-left transition hover:border-accent">
      <span className="text-3xl">🧳</span>
      <span className="min-w-0 flex-1">
        <span className="block font-bold text-ink">오늘의 생활 퀴즈 3문제</span>
        <span className="block break-keep text-sm text-slate-600">{done ? "오늘은 다 풀었어요. 내일 새 날씨와 환율로 다시 만나요." : "지금 날씨에 맞는 옷차림 영어와 여행 돈 계산"}</span>
      </span>
      <span className="shrink-0 text-sm font-bold text-accent">{done ? `${last.right} / 3` : `+${LIFE_COINS * 3}`}</span>
    </button>
  );
}

export function LifeQuiz({ onBack }: { onBack: () => void }) {
  const [qs, setQs] = useState<LifeQuestion[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [n, setN] = useState(0);
  const [right, setRight] = useState(0);
  const [paid, setPaid] = useState<number | null>(null);

  useEffect(() => {
    if (qs || failed) return;
    let alive = true;
    Promise.all([fetchFeed("weather"), fetchFeed("money")])
      .then(([w, m]) => {
        const made = lifeQuestions(
          today(),
          w.items.flatMap((i) => i.weather ?? []),
          m.items.flatMap((i) => i.rate ?? []),
        );
        if (!alive) return;
        if (made) setQs(made);
        else setFailed(true);
      })
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [qs, failed]);
  useEffect(() => stopSpeaking, []);

  return (
    <Modal title="🧳 오늘의 생활 퀴즈">
      {failed ? (
        <div className="py-10 text-center">
          <p className="mb-4 break-keep text-slate-600">날씨나 환율을 지금 가져오지 못해서 문제를 만들 수 없어요. 잠시 뒤에 다시 해 주세요.</p>
          <div className="flex justify-center gap-2">
            <Button variant="ghost" onClick={onBack}>
              돌아가기
            </Button>
            <Button onClick={() => setFailed(false)}>다시 불러오기</Button>
          </div>
        </div>
      ) : !qs ? (
        <p className="py-12 text-center font-semibold text-slate-600">오늘 날씨와 환율로 문제를 만드는 중이에요</p>
      ) : n < qs.length ? (
        <Question
          key={n}
          q={qs[n]}
          n={n}
          of={qs.length}
          onNext={(first) => {
            const total = right + (first ? 1 : 0);
            setRight(total);
            if (n + 1 === qs.length) setPaid(useLifeQuiz.getState().finish(total));
            setN(n + 1);
          }}
        />
      ) : (
        <div className="py-6 text-center">
          <div className="text-5xl">{right === qs.length ? "🎉" : "👍"}</div>
          <p className="mt-3 text-xl font-bold text-ink">
            {right ? `${qs.length}문제 중 ${right}문제를 한 번에 맞혔어요` : `${qs.length}문제를 끝까지 풀었어요`}
          </p>
          <p className="mb-5 mt-1 break-keep text-slate-600">
            {paid ? `코인 ${paid}개를 받았어요.` : right ? "오늘 코인은 이미 받았어요." : "설명을 읽었으니 내일은 더 잘할 거예요."} 내일은 새 날씨와 환율로 문제가 바뀌어요.
          </p>
          <Button onClick={onBack}>정보 보러 가기</Button>
        </div>
      )}
    </Modal>
  );
}

function Question({ q, n, of, onNext }: { q: LifeQuestion; n: number; of: number; onNext: (first: boolean) => void }) {
  const [tried, setTried] = useState<number[]>([]);
  const solved = tried.includes(q.answer);
  const choose = (i: number) => {
    if (q.options[i].en) speakEn(q.options[i].text);
    if (solved || tried.includes(i)) return;
    setTried([...tried, i]);
    if (i === q.answer) [523, 659, 784].forEach((f, k) => blip(f, 0.12, { when: k * 0.08, type: "triangle", gain: 0.1 }));
    else blip(240, 0.22, { to: 170, type: "triangle", gain: 0.1 });
  };
  const wrong = !solved && tried.length ? q.options[tried[tried.length - 1]] : null;
  return (
    <div>
      <div className="flex items-center justify-between gap-3 text-sm font-semibold text-slate-600">
        <span>{q.facts}</span>
        <span className="shrink-0 tabular-nums">
          {n + 1} / {of}
        </span>
      </div>
      {q.en && (
        <button onClick={() => speakEn(q.en!)} className="mt-3 flex min-h-12 w-full items-center gap-2 rounded-2xl bg-slate-100 px-4 py-3 text-left text-lg font-bold text-ink hover:bg-slate-200">
          <Volume2 size={20} className="shrink-0 text-accent" aria-label="듣기" />
          <English>{q.en}</English>
        </button>
      )}
      {q.en && <ListenBar text={q.en} className="mt-2" />}
      <p className="mt-3 break-keep text-lg font-bold text-ink">{q.prompt}</p>
      <div className="mt-3 grid gap-2">
        {q.options.map((o, i) => {
          const right = solved && i === q.answer;
          const out = tried.includes(i) && i !== q.answer;
          return (
            <button
              key={o.text}
              onClick={() => choose(i)}
              disabled={(solved && !o.en) || (out && !o.en)}
              className={`flex min-h-12 items-center gap-2 rounded-xl border-2 px-4 py-2 text-left font-semibold text-ink transition ${right ? "border-emerald-500 bg-emerald-50" : out ? "border-slate-200 bg-slate-50 text-slate-500" : "border-slate-200 enabled:hover:border-accent"}`}
            >
              {o.en && <Volume2 size={17} className="shrink-0 text-accent" aria-hidden />}
              <span lang={o.en ? "en" : undefined} className="min-w-0 flex-1">
                {o.text}
                {(right || out) && o.ko && (
                  <span lang="ko" className="block text-sm font-medium text-slate-600">
                    {o.ko}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>
      <div aria-live="polite" className="mt-3 min-h-12 break-keep text-slate-700">
        {solved ? q.explain : wrong ? (q.kind === "money" ? "환율에 물건값을 곱해 보세요. 0의 개수도 확인해요." : q.kind === "who" ? "문장을 다시 듣고 날씨 그림과 기온을 견줘 보세요." : "그 말은 지금 날씨와 어울리지 않아요. 다시 골라 보세요.") : null}
      </div>
      {solved && (
        <Button onClick={() => onNext(tried.length === 1)} className="mt-2 min-h-14 w-full text-lg short:min-h-12">
          {n + 1 === of ? "결과 보기" : "다음 문제"}
        </Button>
      )}
    </div>
  );
}
