"use client";

import { useEffect, useState } from "react";
import { ChevronDown, Pencil } from "lucide-react";
import { TREASURE_COUNT, treasureGotToday, treasureRegion, useAdventure } from "@/lib/adventure";
import { AI_MISSIONS } from "@/lib/aiLessons";
import { useAiNotes } from "@/lib/aiNotes";
import { TURTLE_MISSIONS } from "@/lib/turtle";
import { useCodeNotes } from "@/lib/codeNotes";
import { ANIMALS } from "@/lib/animals";
import { courseList, useContent } from "@/lib/content-client";
import { dishesMade, useCook } from "@/lib/cook";
import { cardsKnown, useTrivia } from "@/lib/trivia";
import { CARDS } from "@/lib/triviaCards";
import { RECIPES } from "@/lib/cookRecipes";
import { COUNTRIES } from "@/lib/countries";
import { useEcon, wordsGot } from "@/lib/econ";
import { WORDS } from "@/lib/econWords";
import { HALLS, hallCourseIds } from "@/lib/halls";
import { READS, useReads } from "@/lib/library";
import { ALL_STARS, mathStars, useMath } from "@/lib/mathNotes";
import { blooms } from "@/lib/mindGarden";
import { HISTORY_TOTAL, historyDone, useHistory } from "@/lib/history";
import { progressOf, today, useStore } from "@/lib/store";
import { useTour } from "@/lib/tour";
import { hungryOn } from "@/lib/zooKeeper";
import { fedToday, useZooNotes } from "@/lib/zooNotes";
import { AccountButton } from "./AccountPanel";
import { LevelBadge } from "./DailyPanel";
import { FestivalLine } from "./FestivalLine";
import { FishLine } from "./FishLine";
import { ProgressBar } from "./Modal";
import { MonsterLine } from "./MonsterStatus";
import { RankingButton } from "./RankingPanel";
import { StoryLine } from "./StoryLine";

/** Top-left: name, coins and progress. Folds into a small chip on phones. */
export function HudCard() {
  const content = useContent((s) => s.content);
  const name = useStore((s) => s.name);
  const isGuest = useStore((s) => s.isGuest);
  const rename = useStore((s) => s.rename);
  const coins = useStore((s) => s.coins);
  const completed = useStore((s) => s.completedLessons);
  const certs = useStore((s) => s.certificates);
  const animals = useStore((s) => s.animals);
  const meditation = useStore((s) => s.meditation);
  const dishes = useCook(dishesMade);
  const past = useHistory(historyDone);
  const triviaCards = useTrivia(cardsKnown);
  const stickers = useTour((s) => s.stickers.length);
  const aiDone = useAiNotes((s) => s.done.length);
  const reads = useReads();
  const stars = useMath(mathStars);
  const drawn = useCodeNotes((s) => s.turtle.length);
  const econWords = useEcon(wordsGot);
  const setPanel = useStore((s) => s.setPanel);
  const hungry = useZooNotes((s) => hungryOn(today()).filter((id) => !fedToday(s).includes(id)).length);
  const hall = HALLS[useStore((s) => s.hallId)];
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [cardOpen, setCardOpen] = useState(true);
  useEffect(() => {
    if (isPhone()) setCardOpen(false);
  }, []);

  return (
    <div
      className={`glass fixed left-2 top-2 max-h-[calc(100dvh-1rem)] w-auto overflow-y-auto rounded-2xl px-3 py-1 sm:left-4 sm:top-4 sm:w-60 sm:px-4 sm:py-2 short:left-2 short:top-2 short:w-auto short:px-3 short:py-1 ${cardOpen ? "z-[31] pointer-coarse:!bg-white/95" : "z-20"}`}
    >
      <button
        onClick={() => setCardOpen(!cardOpen)}
        className="flex h-10 w-full items-center justify-between gap-2 text-sm font-bold"
        aria-expanded={cardOpen}
      >
        <span className="whitespace-nowrap">
          <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-accent align-middle" />
          {hall.name}
        </span>
        {!cardOpen && <CoinCount n={coins} />}
        <ChevronDown size={16} className={`text-slate-400 max-[389px]:hidden transition ${cardOpen ? "rotate-180" : ""}`} />
      </button>
      {cardOpen && (
        <div className="w-52 pb-3 sm:w-auto sm:pb-2 short:w-56">
          <LevelBadge />
          {editingName ? (
            <form
              className="mt-1 flex gap-1"
              onSubmit={(e) => {
                e.preventDefault();
                if (nameInput.trim()) rename(nameInput);
                setEditingName(false);
              }}
            >
              <input
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                maxLength={12}
                autoFocus
                placeholder="새 닉네임"
                className="w-full rounded-lg border border-accent bg-white px-2 py-0.5 text-base outline-none pointer-fine:text-xs"
              />
              <button className="shrink-0 rounded-lg bg-accent px-3 py-0.5 text-xs font-bold text-white pointer-coarse:min-h-10">확인</button>
            </form>
          ) : (
            <div className="flex items-center justify-between">
              <button
                onClick={() => {
                  setNameInput(name);
                  setEditingName(true);
                }}
                title="닉네임 변경"
                className="flex items-center gap-1 truncate font-bold hover:text-accent pointer-coarse:min-h-10"
              >
                <span className="truncate">{name || "학생"}</span>
                <Pencil size={12} className="shrink-0 text-slate-400" aria-label={isGuest ? "닉네임 정하기" : "닉네임 변경"} />
              </button>
              <CoinCount n={coins} />
            </div>
          )}
          <div className="mt-3 space-y-2.5 pointer-coarse:[&_button]:min-h-10 pointer-coarse:[&_button]:items-center">
            <StoryLine />
            <FestivalLine />
            <TreasureLine />
            <MonsterLine />
            <FishLine />
            {hall.kind === "zoo" && (
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-600">
                  <span>동물 도감</span>
                  <span>
                    {animals.length} / {ANIMALS.length}
                  </span>
                </div>
                <ProgressBar value={animals.length / ANIMALS.length} color="bg-emerald-500" />
                <button onClick={() => setPanel("zoobook")} className="mt-1.5 flex w-full justify-between text-xs font-semibold text-slate-600 hover:text-accent">
                  <span>🪣 오늘 배고픈 동물</span>
                  <span>{hungry ? `${hungry}마리` : "모두 배불러요"}</span>
                </button>
              </div>
            )}
            {hall.kind === "meditation" && (
              <div className="text-xs font-semibold text-slate-600">
                연못에 연꽃 {blooms(meditation.days)}송이 · 모두 {meditation.minutes}분
              </div>
            )}
            {hall.kind === "cooking" && (
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-600">
                  <span>나의 요리책</span>
                  <span>
                    {dishes} / {RECIPES.length}
                  </span>
                </div>
                <ProgressBar value={dishes / RECIPES.length} />
              </div>
            )}
            {hall.kind === "trivia" && (
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-600">
                  <span>상식 카드</span>
                  <span>
                    {triviaCards} / {CARDS.length}
                  </span>
                </div>
                <ProgressBar value={triviaCards / CARDS.length} />
              </div>
            )}
            {hall.kind === "ai" && (
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-600">
                  <span>AI관 활동</span>
                  <span>
                    {aiDone} / {AI_MISSIONS.length}
                  </span>
                </div>
                <ProgressBar value={aiDone / AI_MISSIONS.length} />
              </div>
            )}
            {hall.kind === "library" && (
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-600">
                  <span>나의 서재</span>
                  <span>
                    {reads} / {READS}
                  </span>
                </div>
                <ProgressBar value={reads / READS} />
              </div>
            )}
            {hall.kind === "math" && (
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-600">
                  <span>수학관 별</span>
                  <span>
                    {stars} / {ALL_STARS}
                  </span>
                </div>
                <ProgressBar value={stars / ALL_STARS} />
              </div>
            )}
            {hall.kind === "history" && (
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-600">
                  <span>시간 여행과 유물</span>
                  <span>
                    {past} / {HISTORY_TOTAL}
                  </span>
                </div>
                <ProgressBar value={past / HISTORY_TOTAL} />
              </div>
            )}
            {hall.id === "coding" && (
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-600">
                  <span>거북이 그림</span>
                  <span>
                    {drawn} / {TURTLE_MISSIONS.length}
                  </span>
                </div>
                <ProgressBar value={drawn / TURTLE_MISSIONS.length} />
              </div>
            )}
            {hall.kind === "economy" && (
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-600">
                  <span>경제 낱말</span>
                  <span>
                    {econWords} / {WORDS.length}
                  </span>
                </div>
                <ProgressBar value={econWords / WORDS.length} />
              </div>
            )}
            {hall.kind === "feed" && <div className="text-xs font-semibold text-slate-600">건물에 들어가면 최신 정보를 볼 수 있어요</div>}
            {hall.kind === "tour" && (
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-600">
                  <span>나라 스티커</span>
                  <span>
                    {stickers} / {COUNTRIES.length}
                  </span>
                </div>
                <ProgressBar value={stickers / COUNTRIES.length} />
              </div>
            )}
            {courseList(content)
              .filter((c) => hallCourseIds(hall).includes(c.id))
              .map((c) => {
                const p = progressOf(c.id, completed);
                return (
                  <div key={c.id}>
                    <div className="flex justify-between text-xs font-semibold text-slate-600">
                      <span>
                        {c.title}
                      </span>
                      <span>{certs[c.id] ? "🎓 수료" : `${Math.round(p * 100)}%`}</span>
                    </div>
                    <ProgressBar value={p} color={certs[c.id] ? "bg-emerald-600" : "bg-accent"} />
                  </div>
                );
              })}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-1.5 text-[13px] font-semibold">
            <button
              onClick={() => setPanel("roadmap")}
              className="col-span-2 min-h-9 rounded-lg bg-ink/5 py-1 pointer-coarse:min-h-11 hover:bg-ink/10"
            >
              진도 지도
            </button>
            <button
              onClick={() => setPanel("passport")}
              className="col-span-2 min-h-9 rounded-lg bg-ink/5 py-1 pointer-coarse:min-h-11 hover:bg-ink/10"
            >
              내 여권과 엽서첩
            </button>
            <button
              onClick={() => setPanel("myroom")}
              className="min-h-9 rounded-lg bg-ink/5 py-1 pointer-coarse:min-h-11 hover:bg-ink/10"
            >
              내 방
            </button>
            <button
              onClick={() => setPanel("guestbook")}
              className="min-h-9 rounded-lg bg-ink/5 py-1 pointer-coarse:min-h-11 hover:bg-ink/10"
            >
              방명록
            </button>
            <RankingButton className="min-h-9 rounded-lg bg-ink/5 py-1 pointer-coarse:min-h-11 hover:bg-ink/10" />
            <AccountButton short className="min-h-9 rounded-lg bg-ink/5 py-1 pointer-coarse:min-h-11 hover:bg-ink/10" />
          </div>
        </div>
      )}
    </div>
  );
}

/** A phone, upright or sideways. Panels that would cover the view start folded there. */
const isPhone = () => window.matchMedia("(width < 40rem), ((height < 30rem) and (pointer: coarse))").matches;

function CoinCount({ n }: { n: number }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-bold tabular-nums" aria-label={`코인 ${n}개`}>
      <span className="h-3.5 w-3.5 rounded-full border-2 border-amber-300 bg-amber-500" /> {n}
    </span>
  );
}

/** Today's treasure hunt progress. */
function TreasureLine() {
  const got = useAdventure((s) => treasureGotToday(s).length);
  return (
    <div>
      <div className="flex justify-between text-xs font-semibold text-slate-600">
        <span title={`절반은 마을 산책로, 절반은 ${treasureRegion().name}에 있어요. 지도의 노란 점을 찾아가 보세요`}>오늘의 보물 (마을·{treasureRegion().name})</span>
        <span>
          {got} / {TREASURE_COUNT}
        </span>
      </div>
      <ProgressBar value={got / TREASURE_COUNT} color="bg-amber-500" />
    </div>
  );
}
