"use client";

import { useState } from "react";
import { Bookmark, BookmarkCheck, PenLine } from "lucide-react";
import { EASE_NAME, GENRES, GUESS_ROUND, GUIDE, bookOfDay, genreOf, guideOf, newGuessRound, type GenreId, type GuessQuestion, type GuideBook } from "@/lib/bookGuide";
import { scoreOf, starsOf } from "@/lib/cookRecipes";
import { COINS_PER_STAR, roundsLeft, useLibrary, type LibraryResult } from "@/lib/library";
import { today, useStore } from "@/lib/store";
import { BackTitle, Feedback, NEXT, Stars, useAnswer } from "./cookParts";
import { LibraryScore } from "./libraryParts";
import { Button, Modal, ProgressBar } from "./Modal";

type View = { at: "home" } | { at: "genre"; id: GenreId } | { at: "book"; id: string; from: GenreId | null } | { at: "guess"; round: number };

/** Real books to look for in a real library, by genre, with a game of guessing them from their introductions. */
export function GuidePanel({ id }: { id?: string }) {
  const [view, setView] = useState<View>(() => (id && guideOf(id) ? { at: "book", id, from: null } : { at: "home" }));
  const home = () => setView({ at: "home" });
  if (view.at === "guess") return <Guess key={view.round} onExit={home} onAgain={() => setView({ at: "guess", round: view.round + 1 })} />;
  if (view.at === "genre") return <Genre id={view.id} onBack={home} onPick={(b) => setView({ at: "book", id: b.id, from: view.id })} />;
  if (view.at === "book") {
    const { from } = view;
    return <BookPage key={view.id} book={guideOf(view.id)!} onBack={() => (from ? setView({ at: "genre", id: from }) : home())} />;
  }
  return <Home onView={setView} />;
}

function Home({ onView }: { onView: (v: View) => void }) {
  const best = useLibrary((s) => s.desk.guess);
  const left = useLibrary(roundsLeft);
  const pick = bookOfDay(today());
  return (
    <Modal title="장르별 책 소개">
      <p className="break-keep text-slate-600">진짜 도서관에서 찾아 읽을 만한 책 {GUIDE.length}권이에요. 끝 이야기는 비밀로 해 두었어요.</p>
      <button data-day={pick.id} onClick={() => onView({ at: "book", id: pick.id, from: null })} className="mt-4 w-full rounded-2xl px-5 py-4 text-left text-white transition hover:brightness-110" style={{ background: genreOf(pick.genre).cover }}>
        <span className="block text-sm font-semibold text-white/90">오늘의 한 권 · {genreOf(pick.genre).name}</span>
        <span className="mt-1 block break-keep text-xl font-bold leading-snug">{pick.title}</span>
        <span className="mt-1 line-clamp-2 break-keep text-[15px] leading-relaxed text-white/95">{pick.intro}</span>
      </button>
      {[true, false].map((classic) => (
        <section key={String(classic)} className="mt-5">
          <h3 className="font-bold text-ink">{classic ? "고전" : "장르"}</h3>
          <div className={`mt-2 grid gap-2 ${classic ? "grid-cols-3" : "grid-cols-2 sm:grid-cols-3 short:grid-cols-3"}`}>
            {GENRES.filter((g) => !!g.classic === classic).map((g) => (
              <button
                key={g.id}
                data-genre={g.id}
                onClick={() => onView({ at: "genre", id: g.id })}
                className={`rounded-xl border-b-[6px] bg-slate-100 px-3 py-2.5 text-ink transition hover:bg-slate-200 ${classic ? "text-center sm:text-left" : "text-left"}`}
                style={{ borderColor: g.cover }}
              >
                <span className="block text-2xl leading-none" aria-hidden>
                  {g.emoji}
                </span>
                <span className="mt-1.5 block break-keep font-bold leading-tight">{g.name}</span>
                <span className={`mt-0.5 break-keep text-[13px] leading-snug text-slate-600 ${classic ? "hidden sm:block" : "block"}`}>{g.line}</span>
              </button>
            ))}
          </div>
        </section>
      ))}
      <button data-guess onClick={() => onView({ at: "guess", round: 0 })} className="mt-5 flex min-h-20 w-full items-center gap-4 rounded-2xl bg-amber-50 px-4 py-3 text-left transition hover:bg-amber-100">
        <span className="text-4xl leading-none" aria-hidden>
          🕵️
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[17px] font-bold text-ink">소개만 읽고 책 맞히기</span>
          <span className="mt-0.5 block break-keep text-sm text-slate-700">
            {GUESS_ROUND}문제 · {left > 0 ? `별 하나에 코인 ${COINS_PER_STAR}개` : "오늘 별 코인은 다 받았어요"}
          </span>
          {best !== undefined && <Stars n={starsOf(best)} className="mt-1.5" />}
        </span>
      </button>
    </Modal>
  );
}

const Ease = ({ book }: { book: GuideBook }) => <span className="whitespace-nowrap rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-slate-700 ring-1 ring-slate-300">{EASE_NAME[book.ease]}</span>;

function Genre({ id, onBack, onPick }: { id: GenreId; onBack: () => void; onPick: (b: GuideBook) => void }) {
  const wish = useLibrary((s) => s.wish);
  const genre = genreOf(id);
  const books = GUIDE.filter((g) => g.genre === id).sort((a, b) => a.ease - b.ease);
  return (
    <Modal
      title={
        <BackTitle onBack={onBack} back="장르 고르기">
          {genre.emoji} {genre.name}
        </BackTitle>
      }
    >
      <p className="break-keep text-slate-600">{genre.line}. 처음 읽기 쉬운 책부터 놓았어요.</p>
      <ul className="mt-3 grid gap-2">
        {books.map((b) => (
          <li key={b.id}>
            <button data-book={b.id} onClick={() => onPick(b)} className="flex w-full items-stretch overflow-hidden rounded-xl bg-slate-100 text-left transition hover:bg-slate-200">
              <span className="w-3 shrink-0" style={{ background: genre.cover }} aria-hidden />
              <span className="min-w-0 flex-1 px-3.5 py-3">
                <span className="flex items-start justify-between gap-2">
                  <span className="break-keep text-[17px] font-bold leading-snug text-ink">{b.title}</span>
                  {wish.includes(b.id) && <BookmarkCheck size={20} className="shrink-0 text-accent" aria-label="읽고 싶은 책" />}
                </span>
                <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-600">
                  {b.by} <Ease book={b} />
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </Modal>
  );
}

function BookPage({ book, onBack }: { book: GuideBook; onBack: () => void }) {
  const wished = useLibrary((s) => s.wish.includes(book.id));
  const setPanel = useStore((s) => s.setPanel);
  const genre = genreOf(book.genre);
  return (
    <Modal
      title={
        <BackTitle onBack={onBack} back="뒤로">
          책 소개
        </BackTitle>
      }
    >
      <div className="short:grid short:grid-cols-[38%_1fr] short:gap-x-5">
        <div className="flex min-h-40 flex-col justify-between rounded-r-2xl rounded-l-md border-l-[10px] border-black/25 px-5 py-4 text-white short:self-start" style={{ background: genre.cover }}>
          <span className="text-sm font-semibold text-white/90">
            {genre.emoji} {genre.name}
          </span>
          <span className="my-3 break-keep text-2xl font-bold leading-snug">{book.title}</span>
          <span className="break-keep text-sm text-white/90">
            {book.by} · {book.when}
          </span>
        </div>
        <div className="min-w-0">
          <p className="mt-4 break-keep text-[17px] leading-relaxed text-ink short:mt-0">{book.intro}</p>
          <p className="mt-3 break-keep rounded-xl bg-slate-100 px-4 py-2.5 text-[15px] text-slate-700">
            <b className="text-ink">이런 사람에게</b> {book.forWhom}
          </p>
          <p className="mt-2 break-keep text-sm text-slate-600">
            <Ease book={book} /> 같은 제목도 출판사마다 길이와 옮긴이가 달라요. 첫 쪽을 읽어 보고 고르세요.
          </p>
        </div>
      </div>
      <div className="sticky bottom-0 mt-2 grid grid-cols-2 gap-2 bg-white py-1.5">
        <Button variant={wished ? "success" : "primary"} onClick={() => useLibrary.getState().toggleWish(book.id)} className="min-h-14 !px-2 short:min-h-12">
          <span className="inline-flex items-center gap-1.5">
            {wished ? <BookmarkCheck size={20} /> : <Bookmark size={20} />} {wished ? "담았어요" : "읽고 싶어요"}
          </span>
        </Button>
        <Button variant="ghost" onClick={() => setPanel(`mybooks:${book.id}`)} className="min-h-14 !px-2 short:min-h-12">
          <span className="inline-flex items-center gap-1.5">
            <PenLine size={19} /> 읽었어요
          </span>
        </Button>
      </div>
    </Modal>
  );
}

function Guess({ onExit, onAgain }: { onExit: () => void; onAgain: () => void }) {
  const [round] = useState(() => newGuessRound());
  const [misses, setMisses] = useState<number[]>([]);
  const [result, setResult] = useState<LibraryResult | null>(null);
  const best = useLibrary((s) => s.desk.guess ?? 0);
  const at = misses.length;
  const next = (n: number) => {
    const all = [...misses, n];
    if (all.length < round.length) return setMisses(all);
    setResult(useLibrary.getState().finishDesk("guess", scoreOf(all)));
  };
  if (result)
    return (
      <Modal title="책 탐정 끝!">
        <div className="rise">
          <LibraryScore result={result} best={best} />
          <div className="mt-5 grid grid-cols-2 gap-2">
            <Button variant="ghost" onClick={onExit} className="min-h-14">
              책 둘러보기
            </Button>
            <Button onClick={onAgain} className="min-h-14 text-lg">
              한 번 더
            </Button>
          </div>
        </div>
      </Modal>
    );
  return (
    <Modal
      title={
        <BackTitle onBack={onExit} back="장르 고르기" count={`${at + 1}/${round.length}`}>
          무슨 책일까요?
        </BackTitle>
      }
    >
      <ProgressBar value={at / round.length} />
      <GuessStep key={at} q={round[at]} last={at + 1 === round.length} onNext={next} />
    </Modal>
  );
}

function GuessStep({ q, last, onNext }: { q: GuessQuestion; last: boolean; onNext: (misses: number) => void }) {
  const { misses, verdict, answer, done } = useAnswer();
  const [tried, setTried] = useState<string[]>([]);
  return (
    <div className="mt-4 short:mt-2 short:grid short:grid-cols-[44%_1fr] short:gap-x-5">
      <p className="break-keep rounded-2xl bg-[#fbf6ea] px-5 py-4 text-[17px] leading-relaxed text-ink short:self-start short:px-4 short:py-3 short:text-[15px]">{q.book.intro}</p>
      <div className="min-w-0">
        <div className="mt-3 grid grid-cols-2 gap-2 short:mt-0" role="group" aria-label="책 고르기">
          {q.options.map((o) => {
            const won = done && o === q.book;
            const genre = genreOf(o.genre);
            return (
              <button
                key={o.id}
                data-guessed={o === q.book}
                disabled={done || tried.includes(o.id)}
                onClick={() => {
                  if (o === q.book) return answer({ ok: true, say: `맞아요! 『${o.title}』, ${o.by}` });
                  setTried([...tried, o.id]);
                  answer({ ok: false, say: `아쉬워요. 『${o.title}』의 소개는 이래요. ${o.intro.split(/(?<=[.?!])\s/)[0]}` });
                }}
                className={`min-h-20 break-keep rounded-r-xl rounded-l border-l-8 px-3 py-2 text-left font-bold leading-snug transition short:min-h-14 ${won ? "bg-emerald-700 text-white" : "bg-slate-100 text-ink enabled:hover:bg-slate-200 disabled:opacity-45"}`}
                style={{ borderColor: genre.cover }}
              >
                {o.title}
                <span className={`mt-0.5 block text-[13px] font-medium ${won ? "text-white/90" : "text-slate-600"}`}>{genre.name}</span>
              </button>
            );
          })}
        </div>
        <Feedback verdict={verdict} idle="소개를 읽고 어떤 책인지 골라 보세요." />
        {done && (
          <Button onClick={() => onNext(misses)} className={NEXT}>
            {last ? "마치기" : "다음 책"}
          </Button>
        )}
      </div>
    </div>
  );
}
