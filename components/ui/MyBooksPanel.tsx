"use client";

import { useState } from "react";
import { PenLine, Star, Trash2 } from "lucide-react";
import { useBooks } from "@/lib/books";
import { genreOf, guideOf } from "@/lib/bookGuide";
import { BOOKS } from "@/lib/bookStories";
import { starsOf } from "@/lib/cookRecipes";
import { DIARY_COINS, DIARY_MAX, NOTE_MAX, READS, TITLE_MAX, useLibrary, useReads } from "@/lib/library";
import { STORIES, lineAt } from "@/lib/libraryStories";
import { today, useStore } from "@/lib/store";
import { Stars } from "./cookParts";
import { Button, Modal, ProgressBar } from "./Modal";

type Tab = "shelf" | "wish" | "lines" | "diary";
const TABS: [Tab, string][] = [
  ["shelf", "읽은 책"],
  ["wish", "읽을 책"],
  ["lines", "밑줄"],
  ["diary", "기록"],
];

/** My study: what I read here, what I want to read, the lines I underlined, and a diary of real books. `id` is a book of the guide to write down. */
export function MyBooksPanel({ id }: { id?: string }) {
  const [tab, setTab] = useState<Tab>(id ? "diary" : "shelf");
  return (
    <Modal title="나의 서재">
      <div className="grid grid-cols-4 rounded-xl bg-slate-100 p-1" role="tablist">
        {TABS.map(([id, name]) => (
          <button key={id} role="tab" aria-selected={tab === id} data-tab={id} onClick={() => setTab(id)} className={`min-h-11 rounded-lg font-semibold transition ${tab === id ? "bg-white text-ink shadow-sm" : "text-slate-600 hover:text-ink"}`}>
            {name}
          </button>
        ))}
      </div>
      {tab === "shelf" && <Shelf />}
      {tab === "wish" && <Wish />}
      {tab === "lines" && <Lines />}
      {tab === "diary" && <Diary first={guideOf(id ?? "")?.title ?? ""} />}
    </Modal>
  );
}

function Shelf() {
  const best = useLibrary((s) => s.best);
  const picture = useBooks((s) => s.best);
  const reads = useReads();
  const setPanel = useStore((s) => s.setPanel);
  return (
    <>
      <div className="mt-4 flex items-center gap-3">
        <ProgressBar value={reads / READS} />
        <span className="shrink-0 text-sm font-bold tabular-nums text-ink">
          {reads}/{READS}
        </span>
      </div>
      <Row title="이야기 열람실" items={STORIES.map((s) => ({ id: s.id, name: s.title, cover: s.cover, stars: s.id in best ? starsOf(best[s.id]) : 0 }))} onPick={(id) => setPanel(`stories:${id}`)} />
      <Row title="그림책 나무의 영어책" items={BOOKS.map((b) => ({ id: b.id, name: b.ko, cover: b.cover, stars: picture[b.id] ?? 0 }))} onPick={() => setPanel("books")} />
    </>
  );
}

function Row({ title, items, onPick }: { title: string; items: { id: string; name: string; cover: string; stars: number }[]; onPick: (id: string) => void }) {
  return (
    <section className="mt-5">
      <h3 className="font-bold text-ink">{title}</h3>
      <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-6 short:grid-cols-6">
        {items.map((b) => (
          <button
            key={b.id}
            onClick={() => onPick(b.id)}
            className={`flex min-h-28 flex-col items-center justify-between rounded-lg px-1.5 py-2.5 text-center transition ${b.stars ? "border-l-4 border-black/25 text-white hover:brightness-110" : "border-2 border-dashed border-slate-300 text-slate-600 hover:bg-slate-50"}`}
            style={b.stars ? { background: `linear-gradient(rgb(0 0 0 / .28), rgb(0 0 0 / .28)), ${b.cover}` } : undefined}
          >
            <span className="break-keep text-[15px] font-bold leading-tight">{b.name}</span>
            {b.stars ? <Stars n={b.stars} size={13} className="rounded-full bg-white px-1.5 py-0.5" /> : <span className="text-xs">아직이에요</span>}
          </button>
        ))}
      </div>
    </section>
  );
}

function Wish() {
  const wish = useLibrary((s) => s.wish);
  const setPanel = useStore((s) => s.setPanel);
  const books = wish.map(guideOf).filter((b) => !!b);
  return (
    <>
      <p className="mt-4 break-keep text-slate-600">{books.length ? "도서관이나 서점에 갈 때 이 목록을 꺼내 보세요." : "책 소개에서 ‘읽고 싶어요’를 누르면 그 책이 여기에 모여요."}</p>
      <ul className="mt-3 grid gap-2">
        {books.map((b) => (
          <li key={b.id} className="flex items-stretch overflow-hidden rounded-xl bg-slate-100">
            <span className="w-3 shrink-0" style={{ background: genreOf(b.genre).cover }} aria-hidden />
            <button onClick={() => setPanel(`guide:${b.id}`)} className="min-w-0 flex-1 px-3.5 py-2.5 text-left transition hover:bg-slate-200">
              <span className="block break-keep font-bold text-ink">{b.title}</span>
              <span className="block text-sm text-slate-600">{b.by}</span>
            </button>
            <button onClick={() => setPanel(`mybooks:${b.id}`)} className="shrink-0 px-3.5 text-sm font-semibold text-accent transition hover:bg-slate-200">
              읽었어요
            </button>
          </li>
        ))}
      </ul>
      <Button onClick={() => setPanel("guide")} className="mt-4 min-h-14 w-full">
        장르별 책 소개 보기
      </Button>
    </>
  );
}

function Lines() {
  const lines = useLibrary((s) => s.lines);
  const setPanel = useStore((s) => s.setPanel);
  const mine = STORIES.map((s) => ({ s, text: lineAt(s.id, lines[s.id]) })).filter((x) => x.text);
  if (!mine.length)
    return (
      <div className="mt-4 rounded-2xl bg-slate-100 px-5 py-8 text-center">
        <p className="break-keep text-slate-700">이야기를 읽다가 마음에 드는 문장을 누르면 밑줄이 그어지고, 그 문장이 여기에 모여요.</p>
        <Button onClick={() => setPanel("stories")} className="mt-4">
          이야기 읽으러 가기
        </Button>
      </div>
    );
  return (
    <ul className="mt-4 space-y-2.5">
      {mine.map(({ s, text }) => (
        <li key={s.id}>
          <button onClick={() => setPanel(`stories:${s.id}`)} className="w-full rounded-2xl bg-amber-50 px-4 py-3 text-left transition hover:bg-amber-100">
            <span className="block break-keep leading-relaxed text-ink">{text}</span>
            <span className="mt-1 block text-sm font-semibold text-amber-900">
              {s.emoji} {s.title}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

/** `first`: the title to start with. */
function Diary({ first }: { first: string }) {
  const diary = useLibrary((s) => s.diary);
  const paidToday = useLibrary((s) => s.diaryDay === today());
  const [title, setTitle] = useState(first);
  const [note, setNote] = useState("");
  const [stars, setStars] = useState(3);
  const [erasing, setErasing] = useState<string | null>(null);
  const full = diary.length >= DIARY_MAX;
  const save = () => {
    const coins = useLibrary.getState().write({ title, note, stars });
    if (coins === null) return;
    setTitle("");
    setNote("");
    setStars(3);
    useStore.getState().showToast(coins ? `📚 독서 기록을 남겼어요 +${coins} 코인` : "📚 독서 기록을 남겼어요");
  };
  const field = "min-h-12 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-base text-ink outline-none focus:border-accent";
  return (
    <>
      <p className="mt-4 break-keep text-slate-600">집이나 학교, 동네 도서관에서 진짜로 읽은 책을 적어 두세요. 다른 사람에게는 보이지 않아요.</p>
      {full ? (
        <p className="mt-3 break-keep rounded-2xl bg-amber-50 px-4 py-3 text-amber-900">기록장 {DIARY_MAX}칸이 가득 찼어요. 오래된 기록을 지우면 새로 적을 수 있어요.</p>
      ) : (
        <form
          className="mt-3 rounded-2xl bg-slate-100 p-3.5"
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
        >
          <label className="block text-sm font-semibold text-slate-700">
            책 제목
            <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={TITLE_MAX} className={`mt-1 ${field}`} />
          </label>
          <label className="mt-2.5 block text-sm font-semibold text-slate-700">
            한 줄 느낌 (안 써도 돼요)
            <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={NOTE_MAX} className={`mt-1 ${field}`} />
          </label>
          <div className="mt-2.5 flex items-center justify-between gap-2">
            <div className="flex" role="group" aria-label="별점">
              {[1, 2, 3, 4, 5].map((i) => (
                <button key={i} type="button" onClick={() => setStars(i)} aria-label={`별 ${i}개`} aria-pressed={stars === i} className="flex h-11 w-10 items-center justify-center">
                  <Star size={24} className={i <= stars ? "fill-amber-400 text-amber-500" : "text-slate-400"} strokeWidth={1.75} />
                </button>
              ))}
            </div>
            <button disabled={!title.trim()} className="flex min-h-12 items-center gap-1.5 whitespace-nowrap rounded-xl bg-accent px-4 font-semibold text-white transition hover:brightness-110 disabled:bg-slate-300 disabled:text-slate-600">
              <PenLine size={18} /> 적기
            </button>
          </div>
          {!paidToday && <p className="mt-1.5 text-sm font-semibold text-amber-800">오늘 첫 기록에 코인 {DIARY_COINS}개</p>}
        </form>
      )}
      <ul className="mt-3 divide-y divide-slate-200">
        {diary.map((e) => (
          <li key={e.id} className="flex items-start gap-2 py-3">
            <div className="min-w-0 flex-1">
              <p className="break-words font-bold text-ink">{e.title}</p>
              {e.note && <p className="break-words text-[15px] leading-relaxed text-slate-700">{e.note}</p>}
              <p className="mt-0.5 text-sm text-slate-600">
                {e.day.replaceAll("-", ". ")} · <span aria-label={`별 ${e.stars}개`}>{"★".repeat(e.stars)}</span>
              </p>
            </div>
            {erasing === e.id ? (
              <div className="flex shrink-0 gap-1.5">
                <button onClick={() => setErasing(null)} className="min-h-11 rounded-xl bg-slate-100 px-3 text-sm font-semibold text-ink">
                  그대로
                </button>
                <button
                  onClick={() => {
                    useLibrary.getState().erase(e.id);
                    setErasing(null);
                  }}
                  className="min-h-11 rounded-xl bg-rose-700 px-3 text-sm font-semibold text-white"
                >
                  지우기
                </button>
              </div>
            ) : (
              <button onClick={() => setErasing(e.id)} aria-label={`${e.title} 기록 지우기`} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-ink">
                <Trash2 size={18} />
              </button>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
