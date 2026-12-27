"use client";

import { useEffect, useState } from "react";
import { Volume2 } from "lucide-react";
import { AI_WORDS, BLANK, WORD_ROUNDS, wordRounds, type WordRound } from "@/lib/aiWords";
import { josa } from "@/lib/cookRecipes";
import { fetchFeed } from "@/lib/feed-client";
import { FEED_TABS } from "@/lib/feedTabs";
import { speakEn } from "@/lib/speech";
import { CHOICE, Count, HEADING, Note, bad, click, good, type ActivityProps } from "./AiParts";
import { LiveFeed } from "./FeedPanel";
import { Button } from "./Modal";

/** Live AI news under the day's word game. */
export function AiNow() {
  const [tab, setTab] = useState<string>("news-ai-life");
  return (
    <div className="mt-5 space-y-3">
      <p className="break-keep text-sm text-slate-600">인터넷에서 바로 받아 온 소식이에요. 제목을 누르면 기사로 가고, 책갈피를 누르면 뉴스관 스크랩에 담겨요.</p>
      <div role="tablist" className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
        {FEED_TABS["news-ai-life"]!.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`min-h-10 shrink-0 whitespace-nowrap rounded-full px-3.5 text-sm font-semibold pointer-coarse:min-h-11 ${tab === t.id ? "bg-ink text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <LiveFeed key={tab} id={tab} onTitle={quiet} />
      <details className="rounded-2xl bg-slate-100 px-4 py-3">
        <summary className="min-h-8 cursor-pointer font-bold text-ink">AI 낱말 풀이 {AI_WORDS.length}개</summary>
        <dl className="mt-2 space-y-2 text-sm">
          {AI_WORDS.map((w) => (
            <div key={w.ko} className="break-keep">
              <dt className="inline font-bold text-ink">{w.ko}</dt> <dd className="inline text-slate-700">{w.mean}</dd>
            </div>
          ))}
        </dl>
      </details>
    </div>
  );
}
const quiet = () => {};

/** Fill the blank in headlines that came in today. */
export function NewsLesson({ onDone }: ActivityProps) {
  const [rounds, setRounds] = useState<WordRound[] | null>(null);
  const [at, setAt] = useState(0);
  const [wrong, setWrong] = useState<string[]>([]);
  const [right, setRight] = useState(false);
  useEffect(() => {
    let alive = true;
    // one of them is enough, and without any the meanings are asked
    Promise.all(["news-ai-words", "news-ai-life"].map((id) => fetchFeed(id).then((f) => f.items, () => []))).then(([a, b]) => alive && setRounds(wordRounds([...a, ...b])));
    return () => {
      alive = false;
    };
  }, []);
  if (!rounds) return <p className="py-14 text-center text-lg font-semibold text-slate-600">오늘의 AI 소식을 가져오는 중이에요</p>;
  const { word, choices, news } = rounds[at];
  return (
    <div>
      <Count now={at + 1} all={WORD_ROUNDS} />
      <p className={HEADING}>{news ? "제목의 빈칸에 들어갈 말은?" : "이 뜻을 가진 말은?"}</p>
      {news && (
        <div className="mt-2 rounded-2xl bg-accent/10 px-4 py-3">
          <p className="break-keep text-lg font-bold leading-snug text-ink [overflow-wrap:anywhere]">{right ? news.title : news.blanked}</p>
          {news.source && <p className="mt-1 text-sm text-slate-600">{news.source}</p>}
        </div>
      )}
      <p className="mt-2 break-keep text-slate-700">
        {news && `${BLANK}의 뜻: `}
        {word.mean}
      </p>
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        {choices.map((c) => (
          <button
            key={c.ko}
            data-right={c === word ? 1 : 0}
            disabled={right || wrong.includes(c.ko)}
            onClick={() => {
              if (c !== word) {
                bad();
                return setWrong([...wrong, c.ko]);
              }
              good();
              setRight(true);
            }}
            className={right && c === word ? "min-h-14 rounded-2xl bg-emerald-50 px-4 py-2.5 text-left font-bold text-emerald-900" : CHOICE}
          >
            {c.ko}
          </button>
        ))}
      </div>
      {!right && wrong.length > 0 && <Note ok={false}>{josa(wrong.at(-1)!, "은", "는")} &lsquo;{AI_WORDS.find((w) => w.ko === wrong.at(-1))!.mean}&rsquo;이라는 뜻이에요.</Note>}
      {right && (
        <>
          <Note ok>
            <button onClick={() => speakEn(word.en)} className="flex min-h-11 items-center gap-2 text-left">
              <Volume2 size={19} /> <span>영어로는 <b lang="en">{word.en}</b></span>
            </button>
            {news?.link && (
              <a href={news.link} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center font-semibold underline">
                기사에서 확인하기
              </a>
            )}
          </Note>
          <Button
            onClick={() => {
              click();
              if (at + 1 === rounds.length) return onDone();
              setAt(at + 1);
              setWrong([]);
              setRight(false);
            }}
            className="mt-3 min-h-14 w-full text-lg"
          >
            {at + 1 < rounds.length ? "다음 제목" : "마치기"}
          </Button>
        </>
      )}
    </div>
  );
}
