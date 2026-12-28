"use client";

import { useEffect, useRef, useState } from "react";
import { Highlighter, Square, Volume2 } from "lucide-react";
import { GUIDE } from "@/lib/bookGuide";
import { useBooks } from "@/lib/books";
import { BOOKS } from "@/lib/bookStories";
import { scoreOf, shuffle, starsOf } from "@/lib/cookRecipes";
import { COINS_PER_STAR, roundsLeft, useLibrary, type LibraryResult } from "@/lib/library";
import { KIND_NAME, SHELVES, STORIES, lineAt, sentencesOf, storyOf, type LibraryStory } from "@/lib/libraryStories";
import { speakEn, speakKo, stopSpeaking } from "@/lib/speech";
import { useStore } from "@/lib/store";
import { BackTitle, Choices, Feedback, NEXT, Stars, useAnswer } from "./cookParts";
import { LibraryScore, Sequence } from "./libraryParts";
import { Button, Modal, ProgressBar } from "./Modal";

/** The reading room: choose a story, read it in Korean or English, then see how well you followed it. */
export function StoriesPanel({ id }: { id?: string }) {
  const [story, setStory] = useState<LibraryStory | null>(() => (id && storyOf(id)) || null);
  const [round, setRound] = useState(0);
  const best = useLibrary((s) => s.best);
  const left = useLibrary(roundsLeft);
  const picture = useBooks((s) => BOOKS.filter((b) => b.id in s.best).length);
  const setPanel = useStore((s) => s.setPanel);
  if (story) return <Reading key={`${story.id}${round}`} story={story} onExit={() => setStory(null)} onAgain={() => setRound(round + 1)} />;
  return (
    <Modal title="이야기 열람실" wide>
      <p className="break-keep text-slate-600">우리말로도 영어로도 읽을 수 있는 이야기 {STORIES.length}편이에요. 마음에 드는 문장을 누르면 밑줄이 그어져요.</p>
      <div className="sm:grid sm:grid-cols-3 sm:gap-4">
        {SHELVES.map((shelf) => (
          <section key={shelf.id} className="mt-5">
            <h3 className="font-bold text-ink">{shelf.name}</h3>
            <p className="text-sm text-slate-600">{shelf.line}</p>
            <div className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-1">
              {STORIES.filter((s) => s.shelf === shelf.id).map((s) => (
                <button key={s.id} data-story={s.id} onClick={() => setStory(s)} className="flex min-h-28 flex-col rounded-r-2xl rounded-l-md border-l-8 border-black/25 px-3 py-2.5 text-left text-white transition hover:brightness-110 sm:min-h-24" style={{ background: s.cover }}>
                  <span className="flex w-full items-start justify-between gap-2">
                    <span className="break-keep text-[17px] font-bold leading-snug">{s.title}</span>
                    <span className="text-2xl leading-none" aria-hidden>
                      {s.emoji}
                    </span>
                  </span>
                  <span lang="en" className="mt-0.5 text-[13px] leading-snug text-white/90">
                    {s.en}
                  </span>
                  <span className="mt-auto flex w-full items-center justify-between pt-1.5 text-[13px] font-semibold text-white/90">
                    {s.minutes}분쯤
                    {s.id in best && <Stars n={starsOf(best[s.id])} className="rounded-full bg-white px-1.5 py-0.5" />}
                  </span>
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
      <button data-guide onClick={() => setPanel("guide")} className="mt-5 flex min-h-16 w-full items-center gap-4 rounded-2xl bg-slate-100 px-4 py-3 text-left transition hover:bg-slate-200">
        <span className="text-3xl leading-none" aria-hidden>
          🗂️
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-bold text-ink">장르별 책 소개</span>
          <span className="block break-keep text-sm text-slate-600">우리 고전과 세계 고전부터 추리, 과학까지 {GUIDE.length}권</span>
        </span>
      </button>
      <button onClick={() => setPanel("books")} className="mt-2 flex min-h-16 w-full items-center gap-4 rounded-2xl bg-slate-100 px-4 py-3 text-left transition hover:bg-slate-200">
        <span className="text-3xl leading-none" aria-hidden>
          🌳
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-bold text-ink">그림이 있는 영어책은 그림책 나무에</span>
          <span className="block break-keep text-sm text-slate-600">
            읽어 주는 영어 그림책 {BOOKS.length}권 · 읽은 책 {picture}권
          </span>
        </span>
      </button>
      <p className="mt-4 text-sm font-semibold text-slate-600">{left > 0 ? `별 하나에 코인 ${COINS_PER_STAR}개 · 오늘 ${left}번 남음` : "오늘 별 코인은 다 받았어요. 이야기는 얼마든지 더 읽어도 돼요."}</p>
    </Modal>
  );
}

function Reading({ story, onExit, onAgain }: { story: LibraryStory; onExit: () => void; onAgain: () => void }) {
  /** Judged parts so far, or null while still reading. */
  const [misses, setMisses] = useState<number[] | null>(null);
  const [result, setResult] = useState<LibraryResult | null>(null);
  const best = useLibrary((s) => s.best[story.id] ?? 0);
  const line = useLibrary((s) => lineAt(story.id, s.lines[story.id]));
  const total = story.questions.length + 1;

  if (result)
    return (
      <Modal title="끝까지 읽었어요!">
        <div className="rise">
          <LibraryScore result={result} best={best} />
          {line && (
            <blockquote className="mt-4 rounded-2xl bg-amber-50 px-4 py-3">
              <p className="text-sm font-semibold text-amber-900">내가 밑줄 친 문장</p>
              <p className="mt-1 break-keep leading-relaxed text-ink">{line}</p>
            </blockquote>
          )}
          <div className="mt-3 rounded-2xl bg-slate-100 px-4 py-3">
            <p className="text-sm font-semibold text-slate-600">함께 이야기해 봐요</p>
            <p className="mt-1 break-keep leading-relaxed text-ink">{story.think}</p>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-2">
            <Button variant="ghost" onClick={onAgain} className="min-h-14">
              다시 읽기
            </Button>
            <Button onClick={onExit} className="min-h-14 text-lg">
              다른 이야기
            </Button>
          </div>
        </div>
      </Modal>
    );

  if (!misses) return <Pages story={story} onExit={onExit} onDone={() => setMisses([])} />;
  const at = misses.length;
  const next = (n: number) => {
    const all = [...misses, n];
    if (all.length < total) return setMisses(all);
    setResult(useLibrary.getState().finishStory(story.id, scoreOf(all)));
  };
  return (
    <Modal
      title={
        <BackTitle onBack={onExit} back="이야기 고르기" count={`${at + 1}/${total}`}>
          {story.title}
        </BackTitle>
      }
    >
      <ProgressBar value={at / total} />
      {at === 0 ? <OrderStep story={story} onNext={next} /> : <QuestionStep key={at} q={story.questions[at - 1]} last={at + 1 === total} onNext={next} />}
    </Modal>
  );
}

type Tongue = "ko" | "en" | "both";
const TONGUES: [Tongue, string][] = [
  ["ko", "우리말"],
  ["en", "영어"],
  ["both", "함께"],
];

function Pages({ story, onExit, onDone }: { story: LibraryStory; onExit: () => void; onDone: () => void }) {
  const [n, setN] = useState(0);
  const [tongue, setTongue] = useState<Tongue>("ko");
  const [talking, setTalking] = useState(false);
  const marked = useLibrary((s) => s.lines[story.id]);
  const top = useRef<HTMLDivElement>(null);
  const page = story.pages[n];
  const last = n + 1 === story.pages.length;
  const hush = () => {
    stopSpeaking();
    setTalking(false);
  };
  useEffect(() => stopSpeaking, []);
  const turn = (to: number) => {
    hush();
    setN(to);
    top.current?.scrollIntoView({ block: "nearest" });
  };
  const listen = () => {
    if (talking) return hush();
    const end = () => setTalking(false);
    const ok = tongue === "en" ? speakEn(page.en, 0.85, { end }) : speakKo(page.ko, end, 0.95);
    if (!ok && tongue !== "en") useStore.getState().showToast("🔇 이 기기에는 우리말 음성이 없어요. 소리 내어 읽어 볼까요?");
    setTalking(ok);
  };
  return (
    <Modal
      title={
        <BackTitle onBack={onExit} back="이야기 고르기">
          {story.title}
        </BackTitle>
      }
    >
      <div ref={top} className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex rounded-xl bg-slate-100 p-1" role="group" aria-label="읽을 말">
          {TONGUES.map(([id, name]) => (
            <button
              key={id}
              aria-pressed={tongue === id}
              onClick={() => {
                hush();
                setTongue(id);
              }}
              className={`min-h-10 rounded-lg px-3.5 text-[15px] font-semibold transition ${tongue === id ? "bg-white text-ink shadow-sm" : "text-slate-600 hover:text-ink"}`}
            >
              {name}
            </button>
          ))}
        </div>
        <button onClick={listen} className="flex min-h-11 items-center gap-1.5 rounded-xl bg-slate-100 px-3.5 text-[15px] font-semibold text-ink transition hover:bg-slate-200">
          {talking ? <Square size={16} fill="currentColor" className="text-accent" /> : <Volume2 size={19} className="text-accent" />} {talking ? "그만 듣기" : "듣기"}
        </button>
      </div>
      <div key={n} className="rise mt-3 min-h-[15rem] rounded-2xl bg-[#fbf6ea] px-5 py-5 sm:px-7 short:min-h-0 short:py-3">
        {n === 0 && (
          <p className="mb-3 text-sm text-stone-600">
            {story.emoji} {story.from} · 이 도서관에서 새로 쓴 글
          </p>
        )}
        {tongue !== "en" && (
          <p className="break-keep text-[19px] leading-[1.85] text-ink short:text-[17px] short:leading-relaxed">
            {sentencesOf(page.ko).map((s, i) => {
              const at = `${n}.${i}`;
              const on = marked === at;
              return (
                <span key={at}>
                  <span
                    role="button"
                    tabIndex={0}
                    aria-pressed={on}
                    title={on ? "밑줄 지우기" : "밑줄 긋기"}
                    onClick={() => useLibrary.getState().underline(story.id, at)}
                    onKeyDown={(e) => {
                      if (e.key !== "Enter" && e.key !== " ") return;
                      e.preventDefault();
                      useLibrary.getState().underline(story.id, at);
                    }}
                    className={`cursor-pointer rounded box-decoration-clone transition-colors ${on ? "bg-amber-200" : "hover:bg-amber-100"}`}
                  >
                    {s}
                  </span>{" "}
                </span>
              );
            })}
          </p>
        )}
        {tongue !== "ko" && (
          <p lang="en" className={tongue === "en" ? "text-[19px] leading-[1.75] text-ink short:text-[17px] short:leading-relaxed" : "mt-3 border-t border-stone-300 pt-3 text-[17px] leading-relaxed text-stone-700"}>
            {page.en}
          </p>
        )}
      </div>
      <p className="mt-2 flex min-h-6 items-center gap-1.5 break-keep text-sm text-slate-600 short:hidden">
        {tongue !== "en" && (
          <>
            <Highlighter size={15} className="shrink-0 text-accent" /> {marked ? "밑줄 친 문장은 나의 서재에 모여요. 한 이야기에 하나씩이에요." : "마음에 드는 문장을 눌러 밑줄을 그어 보세요."}
          </>
        )}
      </p>
      <div className="sticky bottom-0 mt-1 flex items-center gap-3 bg-white py-1.5">
        <Button variant="ghost" disabled={n === 0} onClick={() => turn(n - 1)} className="min-h-14 !bg-transparent !px-3 !font-medium short:min-h-12">
          이전
        </Button>
        <span className="flex-1 whitespace-nowrap text-center text-sm font-semibold tabular-nums text-slate-600">
          {n + 1}/{story.pages.length}쪽
        </span>
        <Button
          onClick={() => {
            if (!last) return turn(n + 1);
            hush();
            onDone();
          }}
          className="min-h-14 min-w-[55%] text-lg short:min-h-12 short:min-w-40"
        >
          {last ? "문제 풀기" : "다음 쪽"}
        </Button>
      </div>
    </Modal>
  );
}

function OrderStep({ story, onNext }: { story: LibraryStory; onNext: (misses: number) => void }) {
  const { misses, verdict, answer, done } = useAnswer();
  const [shown] = useState(() => shuffle(story.order));
  return (
    <div className="mt-4 short:mt-2">
      <p className="break-keep text-lg font-bold leading-snug text-ink">어떤 일이 먼저 일어났나요? 차례대로 눌러 보세요.</p>
      <Sequence right={story.order} shown={shown} done={done} answer={answer} wide wrongSay="그보다 먼저 일어난 일이 있어요. 이야기를 떠올려 봐요." rightSay="맞아요! 이야기가 차례대로 이어졌어요." />
      {verdict && <Feedback verdict={verdict} idle="" />}
      {done && (
        <Button onClick={() => onNext(misses)} className={NEXT}>
          다음
        </Button>
      )}
    </div>
  );
}

function QuestionStep({ q, last, onNext }: { q: LibraryStory["questions"][number]; last: boolean; onNext: (misses: number) => void }) {
  const { misses, verdict, answer, done } = useAnswer();
  return (
    <div className="mt-4 short:mt-2">
      <p className="text-sm font-semibold text-accent">{KIND_NAME[q.kind]}</p>
      <p className="mt-0.5 break-keep text-lg font-bold leading-snug text-ink">{q.q}</p>
      <Choices options={q.options} right={0} why={q.why} answer={answer} done={done} />
      {verdict && <Feedback verdict={verdict} idle="" />}
      {done && (
        <Button onClick={() => onNext(misses)} className={NEXT}>
          {last ? "책 덮기" : "다음"}
        </Button>
      )}
    </div>
  );
}
