"use client";

import { useState } from "react";
import { useEcon, type EconResult } from "@/lib/econ";
import { ECON_NEWS_WORDS } from "@/lib/econNews";
import type { FeedId } from "@/lib/feedTabs";
import { WORD_ROUNDS } from "@/lib/newsRounds";
import { scoreOf, starsOf } from "@/lib/cookRecipes";
import { HeadlineGame, LiveNews } from "./AiNews";
import { BackTitle, Stars } from "./cookParts";
import { CoinsLeft, EconScore } from "./econParts";
import { Button, Modal } from "./Modal";

const FEEDS: FeedId[] = ["news-econ-words", "news-money"];

/** The screen in the plaza: fill in today's headlines, then read them. */
export function EconNewsPanel() {
  const [round, setRound] = useState(0);
  const [result, setResult] = useState<EconResult | null>(null);
  const best = useEcon((s) => s.best.news);
  const leave = () => {
    setRound(0);
    setResult(null);
  };
  if (round)
    return (
      <Modal title={result ? "오늘 소식을 읽었어요!" : <BackTitle onBack={leave} back="경제 소식실">제목 빈칸 채우기</BackTitle>}>
        {result ? (
          <div className="rise">
            <EconScore result={result} best={best ?? 0} />
            <p className="mt-4 break-keep text-slate-700">뉴스 제목에 자주 나오는 낱말을 알면, 어려워 보이던 소식도 무슨 이야기인지 보이기 시작해요.</p>
            <div className="mt-5 grid grid-cols-2 gap-2">
              <Button variant="ghost" onClick={leave} className="min-h-14">
                소식 보기
              </Button>
              <Button
                onClick={() => {
                  setResult(null);
                  setRound(round + 1);
                }}
                className="min-h-14 text-lg"
              >
                한 번 더
              </Button>
            </div>
          </div>
        ) : (
          <HeadlineGame key={round} feeds={FEEDS} words={ECON_NEWS_WORDS} name="경제" onDone={(misses) => setResult(useEcon.getState().finish("news", scoreOf(misses)))} />
        )}
      </Modal>
    );
  return (
    <Modal title="경제 소식실">
      <p className="break-keep leading-[1.75] text-slate-700">오늘 들어온 경제 뉴스 제목에서 빈칸 {WORD_ROUNDS}개를 채워 봐요.</p>
      {best !== undefined && <Stars n={starsOf(best)} className="mt-2" />}
      <Button onClick={() => setRound(1)} className="mt-3 min-h-14 w-full text-lg">
        제목 빈칸 채우기
      </Button>
      <CoinsLeft />
      <LiveNews feed="news-econ-words" words={ECON_NEWS_WORDS} name="경제 뉴스 낱말" />
      <p className="mt-5 break-keep text-sm leading-relaxed text-slate-600">기사에 나온 회사나 상품을 사라고 권하는 것이 아니에요.</p>
    </Modal>
  );
}
