"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, Check, Ear, Mic, Play, Square, Star, Turtle, Volume2 } from "lucide-react";
import { blip } from "@/lib/ambient";
import { PAID_BOOKS, booksToday, useBooks, type BookResult } from "@/lib/books";
import { BOOKS, LEVEL_NAME, LEVEL_RATE, asQuiz, type Book, type BookLevel, type Page } from "@/lib/bookStories";
import { useContent } from "@/lib/content-client";
import { shuffle } from "@/lib/games";
import { REVIEW_DAYS, useReview } from "@/lib/review";
import { speakEn, stopSpeaking } from "@/lib/speech";
import { canRecord, useVoiceMemo } from "@/lib/voiceMemo";
import { BookPicture } from "./BookArt";
import { Button, Modal } from "./Modal";
import { English, SLOW_RATE, TextToggle, useListen } from "./Listen";

const LEVELS: BookLevel[] = [1, 2, 3];

/** The reading tree: listen to a picture book, choose the picture that was described, then say a few lines. */
export function BooksPanel() {
  const [book, setBook] = useState<Book | null>(null);
  const best = useBooks((s) => s.best);
  const read = useBooks(booksToday);
  if (book) return <Reading key={book.id} book={book} onExit={() => setBook(null)} />;
  return (
    <Modal title="그림책 나무" wide>
      <p className="break-keep text-slate-600">영어로 읽어 주는 그림책이에요. 이야기를 듣고, 들은 말에 맞는 그림을 고르고, 따라 말해요.</p>
      <div className="sm:grid sm:grid-cols-3 sm:gap-4">
        {LEVELS.map((level) => (
          <section key={level} className="mt-5">
            <h3 className="font-bold text-ink">{LEVEL_NAME[level]}</h3>
            <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-1">
              {BOOKS.filter((b) => b.level === level).map((b) => (
                <button key={b.id} onClick={() => setBook(b)} className="flex flex-col overflow-hidden rounded-2xl text-left text-white transition hover:brightness-110" style={{ background: b.cover }}>
                  <span className="block w-full border-l-8 border-black/15 p-2 pb-0">
                    <BookPicture scene={b.pages[0].scene} className="rounded-lg" />
                  </span>
                  <span className="block w-full flex-1 border-l-8 border-black/15 bg-black/50 px-3 py-2">
                    <span lang="en" className="block font-bold leading-snug">
                      {b.title}
                    </span>
                    <span className="block break-keep text-sm text-white/90">{b.ko}</span>
                    <Stars n={best[b.id] ?? 0} className="mt-1" onDark />
                  </span>
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
      <p className="mt-4 text-sm font-semibold text-slate-600">{read < PAID_BOOKS ? `오늘 코인 받는 책 ${PAID_BOOKS - read}권 남음` : "오늘 코인은 다 받았어요. 책은 얼마든지 더 읽어도 돼요."}</p>
    </Modal>
  );
}

function Stars({ n, size = 16, className = "", onDark }: { n: number; size?: number; className?: string; onDark?: boolean }) {
  return (
    <span className={`flex gap-0.5 ${className}`} role="img" aria-label={`별 ${n}개`}>
      {[1, 2, 3].map((i) => (
        <Star key={i} size={size} className={i <= n ? (onDark ? "fill-amber-300 text-amber-300" : "fill-amber-400 text-amber-500") : onDark ? "text-white/70" : "text-slate-400"} strokeWidth={1.75} />
      ))}
    </span>
  );
}

const good = () => [523, 659, 784].forEach((f, i) => blip(f, 0.12, { when: i * 0.08, type: "triangle", gain: 0.1 }));
const bad = () => blip(240, 0.22, { to: 170, type: "triangle", gain: 0.1 });

/** Reads English aloud and tells which word is being said, on devices that report it. */
export function useReader(rate: number) {
  const [at, setAt] = useState<number | null>(null);
  const read = useCallback(
    (text: string, slow = false) => {
      setAt(null);
      speakEn(text, slow ? SLOW_RATE : rate, { word: setAt, end: () => setAt(null) });
    },
    [rate],
  );
  useEffect(() => stopSpeaking, []);
  return { at, read };
}
type Reader = ReturnType<typeof useReader>;

type Stage = "read" | "pick" | "say";
const STAGES: [Stage, string][] = [
  ["read", "듣기"],
  ["pick", "그림 고르기"],
  ["say", "따라 말하기"],
];

function Reading({ book, onExit }: { book: Book; onExit: () => void }) {
  const [stage, setStage] = useState<Stage>("read");
  const [right, setRight] = useState(0);
  const [result, setResult] = useState<BookResult | null>(null);
  const reader = useReader(LEVEL_RATE[book.level]);

  if (result)
    return (
      <Modal title="다 읽었어요!">
        <Result
          book={book}
          result={result}
          onExit={onExit}
          onAgain={() => {
            setResult(null);
            setRight(0);
            setStage("read");
          }}
        />
      </Modal>
    );
  const now = STAGES.findIndex(([id]) => id === stage);
  return (
    <Modal
      title={
        <span className="flex items-center gap-1">
          <button onClick={onExit} aria-label="책 고르기" className="-ml-3 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-ink">
            <ArrowLeft size={22} />
          </button>
          <span lang="en" className="min-w-0 max-sm:text-lg max-sm:leading-tight">
            {book.title}
          </span>
        </span>
      }
    >
      <ol className="mb-3 flex gap-1.5 text-[13px] font-semibold short:hidden">
        {STAGES.map(([id, name], i) => (
          <li key={id} aria-current={i === now ? "step" : undefined} className={`flex-1 border-t-4 pt-1 ${i === now ? "border-accent text-ink" : i < now ? "border-accent/50 text-slate-600" : "border-slate-200 text-slate-500"}`}>
            {name}
          </li>
        ))}
      </ol>
      {stage === "read" && <ReadStage book={book} reader={reader} onDone={() => setStage("pick")} />}
      {stage === "pick" && (
        <PickStage
          book={book}
          reader={reader}
          onDone={(n) => {
            setRight(n);
            setStage("say");
          }}
        />
      )}
      {stage === "say" && (
        <SayStage
          book={book}
          reader={reader}
          onDone={() => {
            stopSpeaking();
            setResult(useBooks.getState().finish(book, right));
          }}
        />
      )}
    </Modal>
  );
}

/** Upright: picture above the words. On a phone on its side the picture moves to the left. */
const LAYOUT = "short:grid short:grid-cols-[48%_1fr] short:gap-x-5";

/** English set word by word: the word being read is marked, and each can be tapped to hear it alone. */
function Words({ text, at, onWord }: { text: string; at: number | null; onWord: (word: string) => void }) {
  const hidden = useListen((s) => s.hidden);
  const words = useMemo(() => [...text.matchAll(/\S+/g)].map((m) => ({ word: m[0], from: m.index, to: m.index + m[0].length })), [text]);
  return (
    <p lang="en" className="text-[21px] font-bold leading-snug sm:leading-relaxed text-ink short:text-lg short:leading-relaxed">
      {hidden && <English>{text}</English>}
      {!hidden && words.map((w) => (
        <span key={w.from}>
          <button onClick={() => onWord(w.word.replace(/[^\w'’-]/g, ""))} className={`-mx-0.5 rounded px-0.5 transition-colors hover:bg-slate-100 ${at !== null && at >= w.from && at < w.to ? "bg-amber-200 hover:bg-amber-200" : ""}`}>
            {w.word}
          </button>{" "}
        </span>
      ))}
    </p>
  );
}

/** `cover`: also the button that covers the English. Picking a picture has its own "글자 보기" instead. */
export function ListenButtons({ text, reader, cover }: { text: string; reader: Reader; cover?: boolean }) {
  // four buttons share one row on a phone, so the icons give way to the words there
  const cls = "flex min-h-11 items-center gap-1.5 rounded-xl bg-slate-100 px-3.5 font-semibold text-ink transition hover:bg-slate-200 max-sm:px-2.5 max-sm:text-[15px] max-sm:[&_svg]:hidden short:px-2.5 short:[&_svg]:hidden";
  return (
    <div className="flex flex-wrap gap-1.5 sm:gap-2">
      <button onClick={() => reader.read(text)} className={cls}>
        <Volume2 size={19} className="text-accent" /> 다시 듣기
      </button>
      <button onClick={() => reader.read(text, true)} className={cls}>
        <Turtle size={19} className="text-accent" /> 천천히
      </button>
      {cover && <TextToggle className={cls} />}
    </div>
  );
}

function ReadStage({ book, reader, onDone }: { book: Book; reader: Reader; onDone: () => void }) {
  const [n, setN] = useState(0);
  const [ko, setKo] = useState(false);
  const { read, at } = reader;
  const page = book.pages[n];
  const last = n + 1 === book.pages.length;
  useEffect(() => read(page.en), [page, read]);
  return (
    <div className={LAYOUT}>
      <BookPicture key={n} scene={page.scene} label={page.ko} className="rise mx-auto rounded-2xl sm:max-w-lg short:self-start" />
      <div className="flex min-w-0 flex-col">
        <div className="mt-3 min-h-[5.6rem] sm:min-h-[7.25rem] short:mt-0 short:min-h-0">
          <Words text={page.en} at={at} onWord={(w) => read(w)} />
          {ko && <p className="mt-1 break-keep text-slate-600">{page.ko}</p>}
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5 sm:gap-2">
          <ListenButtons text={page.en} reader={reader} cover />
          <button onClick={() => setKo(!ko)} aria-pressed={ko} className={`min-h-11 rounded-xl px-3.5 max-sm:px-2.5 max-sm:text-[15px] short:px-2.5 font-semibold transition ${ko ? "bg-ink text-white" : "bg-slate-100 text-ink hover:bg-slate-200"}`}>
            우리말
          </button>
        </div>
        <div className="sticky bottom-0 mt-2 flex items-center gap-3 bg-white py-1.5 short:mt-1.5">
          <Button variant="ghost" disabled={n === 0} onClick={() => setN(n - 1)} className="min-h-14 !bg-transparent !px-3 !font-medium short:min-h-12">
            이전
          </Button>
          <span className="flex-1 whitespace-nowrap text-center text-sm font-semibold tabular-nums text-slate-600">
            {n + 1}/{book.pages.length}쪽
          </span>
          <Button onClick={() => (last ? onDone() : setN(n + 1))} className="min-h-14 min-w-[55%] text-lg short:min-h-12 short:min-w-40">
            {last ? "그림 고르기" : "다음 쪽"}
          </Button>
        </div>
      </div>
    </div>
  );
}

function PickStage({ book, reader, onDone }: { book: Book; reader: Reader; onDone: (right: number) => void }) {
  const [rounds] = useState(() => book.picks.map((p) => ({ p, ok: p.options[0], options: shuffle([...p.options]) })));
  const [n, setN] = useState(0);
  const [right, setRight] = useState(0);
  const [tried, setTried] = useState<Page[]>([]);
  const [text, setText] = useState(false);
  const { read } = reader;
  const { p, ok, options } = rounds[n];
  const done = tried.includes(ok);
  const wrong = !done && tried.length ? tried[tried.length - 1] : null;
  useEffect(() => read(ok.en), [ok, read]);

  const choose = (o: Page) => {
    if (done || tried.includes(o)) return;
    setTried([...tried, o]);
    if (o === ok) {
      good();
      if (!tried.length) setRight(right + 1);
      return;
    }
    bad();
    if (!tried.length) useReview.getState().miss(asQuiz(p));
  };
  const next = () => {
    if (n + 1 === rounds.length) return onDone(right);
    setN(n + 1);
    setTried([]);
    setText(false);
  };

  return (
    <div className={LAYOUT}>
      <div className="grid grid-cols-2 gap-2 sm:mx-auto sm:max-w-lg short:self-start">
        {options.map((o, i) => {
          const out = tried.includes(o) && o !== ok;
          return (
            <button
              key={i}
              onClick={() => choose(o)}
              disabled={done || out}
              aria-label={`${i + 1}번 그림`}
              className={`relative self-start overflow-hidden rounded-2xl border-4 transition ${done && o === ok ? "border-emerald-600" : out ? "border-transparent opacity-45" : done ? "border-transparent opacity-60" : "border-transparent hover:border-accent"}`}
            >
              <BookPicture scene={o.scene} className="rounded-xl" />
              {done && o === ok && (
                <span className="absolute right-1.5 top-1.5 rounded-full bg-emerald-600 p-1 text-white">
                  <Check size={18} strokeWidth={3} />
                </span>
              )}
            </button>
          );
        })}
      </div>
      <div className="flex min-w-0 flex-col">
        <p className="mt-3 text-sm font-semibold text-slate-600 short:mt-0">
          <Ear size={17} className="-mt-0.5 mr-1 inline text-accent" />
          잘 듣고 맞는 그림을 골라요 <span className="tabular-nums">({n + 1}/{rounds.length})</span>
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          <ListenButtons text={ok.en} reader={reader} />
          {!text && !done && (
            <button onClick={() => setText(true)} className="min-h-11 rounded-xl bg-slate-100 px-3.5 font-semibold text-ink transition hover:bg-slate-200">
              글자 보기
            </button>
          )}
        </div>
        <div aria-live="polite" className={`mt-2 min-h-[4.5rem] break-keep rounded-xl px-3.5 py-2 ${done ? "bg-emerald-50 text-emerald-900" : wrong ? "bg-amber-50 text-amber-900" : "text-slate-600"}`}>
          {(text || done) && (
            <span lang="en" className="block text-lg font-bold leading-snug text-ink">
              {ok.en}
            </span>
          )}
          {done ? ok.ko : wrong ? `그 그림은 “${wrong.ko}”예요. 다시 들어 볼까요?` : null}
        </div>
        {done && (
          <Button onClick={next} className="mt-2 min-h-14 w-full text-lg short:min-h-12">
            {n + 1 === rounds.length ? "따라 말하기" : "다음 문제"}
          </Button>
        )}
      </div>
    </div>
  );
}

function SayStage({ book, reader, onDone }: { book: Book; reader: Reader; onDone: () => void }) {
  const [n, setN] = useState(0);
  const line = book.say[n];
  return <SayLine key={n} line={line} n={n} of={book.say.length} reader={reader} onNext={() => (n + 1 === book.say.length ? onDone() : setN(n + 1))} />;
}

/** Hear the line, say it, and compare your own voice with it. Nobody marks it. */
export function SayLine({ line, n, of, reader, onNext, endLabel = "책 덮기" }: { line: Book["say"][number]; n: number; of: number; reader: Reader; onNext: () => void; endLabel?: string }) {
  const memo = useVoiceMemo();
  const { read, at } = reader;
  const [mic] = useState(canRecord);
  useEffect(() => read(line.en), [line, read]);
  const recording = memo.state === "recording";
  const recorded = memo.state === "ready" || memo.state === "playing";

  const record = () => {
    if (recording) return memo.stop();
    stopSpeaking();
    void memo.start();
  };
  const hint: ReactNode =
    memo.state === "blocked"
      ? "마이크를 쓸 수 없어요. 녹음하지 않고 소리 내어 따라 말해도 좋아요."
      : !mic
        ? "소리 내어 따라 말한 다음 넘어가요."
        : recording
          ? "듣고 있어요. 다 말하면 다시 눌러요."
          : recorded
            ? "내 소리와 들려준 소리를 번갈아 들어 봐요."
            : "마이크를 누르고 따라 말해요. 녹음은 저장하지 않고 이 창을 닫으면 사라져요.";
  return (
    <div className="text-center">
      <p className="text-sm font-semibold tabular-nums text-slate-600">
        듣고 따라 말해요 ({n + 1}/{of})
      </p>
      <div className="mt-3 rounded-2xl bg-slate-100 px-4 py-5 short:mt-1 short:py-2">
        <Words text={line.en} at={at} onWord={(w) => read(w)} />
        <p className="mt-1 break-keep text-slate-600">{line.ko}</p>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2 short:mt-2">
        <ListenButtons
          text={line.en}
          cover
          reader={{
            at,
            read: (text, slow) => {
              memo.pause();
              read(text, slow);
            },
          }}
        />
        {mic && memo.state !== "blocked" && (
          <button
            onClick={record}
            disabled={memo.state === "asking"}
            aria-label={recording ? "녹음 끝내기" : "녹음하기"}
            className={`flex h-16 w-16 items-center justify-center rounded-full text-white transition hover:brightness-110 disabled:opacity-50 short:h-12 short:w-12 ${recording ? "animate-pulse bg-rose-600" : "bg-accent"}`}
          >
            {recording ? <Square size={24} fill="currentColor" /> : <Mic size={28} />}
          </button>
        )}
        {recorded && (
          <button
            onClick={() => {
              stopSpeaking();
              memo.play();
            }}
            className="flex min-h-11 items-center gap-1.5 rounded-xl bg-slate-100 px-3.5 font-semibold text-ink transition hover:bg-slate-200"
          >
            <Play size={18} className="text-accent" /> 내 소리 듣기
          </button>
        )}
      </div>
      <p aria-live="polite" className="mx-auto mt-3 min-h-12 max-w-sm break-keep text-[15px] text-slate-600 short:mt-1 short:min-h-0 short:max-w-none">
        {hint}
      </p>
      <Button onClick={onNext} disabled={recording || memo.state === "asking"} className="mt-2 min-h-14 w-full text-lg short:min-h-12">
        {n + 1 === of ? endLabel : "다음 문장"}
      </Button>
    </div>
  );
}

function Result({ book, result, onAgain, onExit }: { book: Book; result: BookResult; onAgain: () => void; onExit: () => void }) {
  const course = useContent((s) => s.content.courses[book.lesson.courseId]);
  const lesson = course?.lessons.find((l) => l.id === book.lesson.id);
  const missed = book.picks.length - result.right;
  return (
    <div className="rise">
      <BookPicture scene={book.pages[book.pages.length - 1].scene} className="rounded-2xl short:mx-auto short:max-w-[15rem]" />
      <div className="mt-4 flex items-center justify-between gap-3">
        <div>
          <div className="text-xl font-bold text-ink">
            {result.right ? `그림 ${book.picks.length}개 중 ${result.right}개를 한 번에!` : "끝까지 들었어요!"}
          </div>
          <div className="mt-0.5 text-sm font-semibold text-amber-800">
            {result.coins > 0 ? `코인 +${result.coins}${result.mastered ? " (첫 별 3개 보너스)" : ""}` : "오늘 코인은 다 받았어요"}
          </div>
        </div>
        <Stars n={result.stars} size={32} />
      </div>
      <div className="mt-3 space-y-1.5 break-keep rounded-2xl bg-slate-100 px-4 py-3 text-[15px] text-slate-700">
        {missed > 0 && (
          <p>
            헷갈린 문장 {missed}개는 {REVIEW_DAYS[0]}일 뒤에 복습 몬스터로 다시 만나요.
          </p>
        )}
        {lesson && (
          <p>
            이 책의 표현은 회화관 {course.title} ‘{lesson.title}’에서 더 배울 수 있어요.
          </p>
        )}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Button variant="ghost" onClick={onAgain} className="min-h-14">
          다시 읽기
        </Button>
        <Button onClick={onExit} className="min-h-14 text-lg">
          다른 책 고르기
        </Button>
      </div>
    </div>
  );
}
