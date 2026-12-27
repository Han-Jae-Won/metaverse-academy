"use client";

import { useState } from "react";
import { GOAL_MAX, GOAL_NAME_MAX, NO_GOAL, useEcon, won, wordsGot, type EconResult } from "@/lib/econ";
import { scoreOf, starsOf } from "@/lib/cookRecipes";
import { GROUPS, ROUND, WORDS, newSafeRound, newWordRound, weeksLeft, type EconWord, type SafeQ, type WordQuestion } from "@/lib/econWords";
import { useStore } from "@/lib/store";
import { BackTitle, Choices, Feedback, NEXT, Say, Stars, good, useAnswer } from "./cookParts";
import { CoinsLeft, EconScore } from "./econParts";
import { Button, Modal, ProgressBar } from "./Modal";

type Tab = "words" | "safe" | "goal";
const TABS: [Tab, string][] = [
  ["words", "경제 낱말"],
  ["safe", "돈 지키기"],
  ["goal", "저금 목표"],
];

/** My notebook: words of the economy, keeping money safe, and saving up for something real. */
export function EconNotePanel() {
  const [tab, setTab] = useState<Tab>("words");
  const [round, setRound] = useState(0);
  const [play, setPlay] = useState<"words" | "safe" | null>(null);
  const [word, setWord] = useState<EconWord | null>(null);
  if (play) return <Round key={`${play}${round}`} id={play} onExit={() => setPlay(null)} onAgain={() => setRound(round + 1)} />;
  if (word)
    return (
      <Modal title={<BackTitle onBack={() => setWord(null)} back="낱말 모음">{word.ko}</BackTitle>}>
        <WordCard word={word} />
      </Modal>
    );
  return (
    <Modal title="나의 경제 수첩">
      <div className="grid grid-cols-3 rounded-xl bg-slate-100 p-1" role="tablist">
        {TABS.map(([id, name]) => (
          <button key={id} role="tab" aria-selected={tab === id} data-tab={id} onClick={() => setTab(id)} className={`min-h-11 rounded-lg font-semibold transition ${tab === id ? "bg-white text-ink shadow-sm" : "text-slate-600 hover:text-ink"}`}>
            {name}
          </button>
        ))}
      </div>
      {tab === "words" && <Words onPlay={() => setPlay("words")} onOpen={setWord} />}
      {tab === "safe" && <Safe onPlay={() => setPlay("safe")} />}
      {tab === "goal" && <GoalTab />}
    </Modal>
  );
}

function WordCard({ word }: { word: EconWord }) {
  return (
    <div className="rounded-2xl bg-slate-100 px-4 py-3">
      <p className="break-keep text-lg font-bold text-ink">
        {word.emoji} {word.ko}: {word.mean}
      </p>
      <p className="mt-1 break-keep text-slate-700">{word.scene}</p>
      <Say en={word.en} bar={false} />
    </div>
  );
}

function Words({ onPlay, onOpen }: { onPlay: () => void; onOpen: (w: EconWord) => void }) {
  const words = useEcon((s) => s.words);
  const got = useEcon(wordsGot);
  return (
    <>
      <div className="mt-4 flex items-center gap-3">
        <ProgressBar value={got / WORDS.length} />
        <span className="shrink-0 text-sm font-bold tabular-nums text-ink">
          {got}/{WORDS.length}
        </span>
      </div>
      <p className="mt-2 break-keep text-slate-600">이야기에 맞는 낱말을 한 번에 맞히면 수첩에 모여요.</p>
      <Button onClick={onPlay} className="mt-3 min-h-14 w-full text-lg">
        낱말 {ROUND.words}개 맞히기
      </Button>
      <CoinsLeft />
      {GROUPS.map((g) => (
        <section key={g.id} className="mt-4">
          <h3 className="font-bold text-ink">{g.ko}</h3>
          <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-6 short:grid-cols-6">
            {WORDS.filter((w) => w.group === g.id).map((w) =>
              words.includes(w.id) ? (
                <button key={w.id} onClick={() => onOpen(w)} className="flex min-h-20 flex-col items-center justify-center rounded-xl bg-yellow-50 px-1 py-2 text-center transition hover:bg-yellow-100">
                  <span className="text-2xl leading-none">{w.emoji}</span>
                  <span className="mt-1.5 break-keep text-sm font-bold leading-tight text-ink">{w.ko}</span>
                </button>
              ) : (
                <span key={w.id} aria-label="아직 모으지 못한 낱말" className="flex min-h-20 items-center justify-center rounded-xl border-2 border-dashed border-slate-300 text-xl font-bold text-slate-400">
                  ?
                </span>
              ),
            )}
          </div>
        </section>
      ))}
    </>
  );
}

function Safe({ onPlay }: { onPlay: () => void }) {
  const best = useEcon((s) => s.best.safe);
  return (
    <>
      <p className="mt-4 break-keep text-slate-700">가짜 전화와 문자, 너무 좋은 투자 이야기까지. 진짜로 겪을 수 있는 일 {ROUND.safe}가지를 만나고 어떻게 할지 골라요.</p>
      {best !== undefined && <Stars n={starsOf(best)} className="mt-2" />}
      <Button onClick={onPlay} className="mt-3 min-h-14 w-full text-lg">
        돈 지키기 연습
      </Button>
      <CoinsLeft />
      <div className="mt-4 rounded-2xl bg-amber-50 px-4 py-3 text-amber-900">
        <h3 className="font-bold">진짜로 속았거나 의심될 때</h3>
        <ul className="mt-1 space-y-1 break-keep">
          <li>
            <a href="tel:112" className="font-bold underline underline-offset-2">
              112
            </a>{" "}
            경찰. 돈을 보냈다면 가장 먼저 전화하고, 내 은행에도 지급 정지를 부탁해요.
          </li>
          <li>
            <a href="tel:1332" className="font-bold underline underline-offset-2">
              1332
            </a>{" "}
            금융감독원. 불법 대출이나 금융 사기를 물어봐요.
          </li>
        </ul>
      </div>
    </>
  );
}

const digits = (s: string) => Math.min(GOAL_MAX, Number(s.replace(/\D/g, "").slice(0, 10)));
const comma = (n: number) => (n ? n.toLocaleString("ko-KR") : "");

function GoalTab() {
  const goal = useEcon((s) => s.goal);
  const [name, setName] = useState("");
  const [price, setPrice] = useState(0);
  const [weekly, setWeekly] = useState(0);
  const [clearing, setClearing] = useState(false);
  const field = "mt-1 min-h-12 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-base text-ink outline-none focus:border-accent";
  if (!goal.price) {
    const ok = !!name.trim() && price > 0 && weekly > 0;
    return (
      <form
        className="mt-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (ok) useEcon.getState().setGoal({ name: name.trim().slice(0, GOAL_NAME_MAX), price, weekly, saved: 0 });
        }}
      >
        <p className="break-keep text-slate-600">진짜로 갖고 싶은 것을 적고, 매주 얼마씩 모을지 정해 보세요. 다른 사람에게는 보이지 않아요.</p>
        <label className="mt-3 block text-sm font-semibold text-slate-700">
          모아서 살 것
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={GOAL_NAME_MAX} className={field} />
        </label>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <label className="block text-sm font-semibold text-slate-700">
            값 (원)
            <input inputMode="numeric" value={comma(price)} onChange={(e) => setPrice(digits(e.target.value))} className={field} />
          </label>
          <label className="block text-sm font-semibold text-slate-700">
            매주 모을 돈 (원)
            <input inputMode="numeric" value={comma(weekly)} onChange={(e) => setWeekly(digits(e.target.value))} className={field} />
          </label>
        </div>
        <p className="mt-3 min-h-6 font-semibold text-ink" aria-live="polite">
          {price > 0 && weekly > 0 ? `${weeksLeft(price, 0, weekly).toLocaleString("ko-KR")}주 걸려요.` : ""}
        </p>
        <button disabled={!ok} className="mt-2 min-h-14 w-full rounded-xl bg-accent text-lg font-semibold text-white transition hover:brightness-110 disabled:bg-slate-300 disabled:text-slate-600">
          목표 정하기
        </button>
      </form>
    );
  }
  const left = weeksLeft(goal.price, goal.saved, goal.weekly);
  const reached = goal.saved >= goal.price;
  return (
    <div className="mt-4">
      <div className="rounded-3xl bg-rose-50 px-5 py-5">
        <p className="break-keep text-xl font-bold text-ink">
          🐷 {goal.name}
        </p>
        <p className="mt-1 tabular-nums text-slate-700">
          {won(goal.saved)} 모음 / {won(goal.price)}
        </p>
        <div className="mt-3">
          <ProgressBar value={goal.saved / goal.price} />
        </div>
        <p className="mt-3 break-keep font-semibold text-ink">{reached ? "다 모았어요! 정말 필요한지 한 번 더 생각하고 기쁘게 쓰세요." : `매주 ${won(goal.weekly)}씩 ${left.toLocaleString("ko-KR")}주 남았어요.`}</p>
      </div>
      {!reached && (
        <Button
          onClick={() => {
            useEcon.getState().put(goal.weekly);
            good();
            useStore.getState().showToast(`🐷 ${won(goal.weekly)}을 모았다고 적었어요`);
          }}
          className="mt-3 min-h-14 w-full text-lg"
        >
          이번 주 몫을 저금했어요
        </Button>
      )}
      <Button
        variant="ghost"
        onClick={() => {
          if (!reached && !clearing) return setClearing(true);
          useEcon.getState().setGoal(NO_GOAL);
          setClearing(false);
        }}
        className="mt-2 min-h-12 w-full"
      >
        {reached ? "새 목표 정하기" : clearing ? "한 번 더 누르면 지워져요" : "목표 지우기"}
      </Button>
      <p className="mt-3 break-keep text-sm text-slate-600">진짜 돈은 저금통이나 통장에 있어요. 여기는 얼마나 모았는지 적어 두는 곳이에요.</p>
    </div>
  );
}

function Round({ id, onExit, onAgain }: { id: "words" | "safe"; onExit: () => void; onAgain: () => void }) {
  const [words] = useState<WordQuestion[]>(() => newWordRound(useEcon.getState().words));
  const [safe] = useState<SafeQ[]>(() => newSafeRound());
  const [misses, setMisses] = useState<number[]>([]);
  const [result, setResult] = useState<EconResult | null>(null);
  const best = useEcon((s) => s.best[id] ?? 0);
  const total = ROUND[id];
  const at = misses.length;
  const next = (n: number) => {
    const all = [...misses, n];
    setMisses(all);
    if (all.length < total) return;
    const got = id === "words" ? words.filter((_, i) => !all[i]).map((q) => q.word.id) : [];
    setResult(useEcon.getState().finish(id, scoreOf(all), { words: got }));
  };
  if (result)
    return (
      <Modal title="참 잘했어요!">
        <div className="rise">
          <EconScore result={result} best={best} />
          <div className="mt-5 grid grid-cols-2 gap-2">
            <Button variant="ghost" onClick={onExit} className="min-h-14">
              수첩 보기
            </Button>
            <Button onClick={onAgain} className="min-h-14 text-lg">
              한 번 더
            </Button>
          </div>
        </div>
      </Modal>
    );
  if (at >= total) return null;
  return (
    <Modal
      title={
        <BackTitle onBack={onExit} back="수첩으로" count={`${at + 1}/${total}`}>
          {id === "words" ? "경제 낱말" : "돈 지키기"}
        </BackTitle>
      }
    >
      <ProgressBar value={at / total} />
      {id === "words" ? <Step key={at} emoji={words[at].word.emoji} q={words[at].word.scene} options={words[at].options} why={`${words[at].word.mean}이에요.`} word={words[at].word} onNext={next} /> : <Step key={at} {...safe[at]} onNext={next} />}
    </Modal>
  );
}

function Step({ emoji, q, options, why, word, onNext }: { emoji: string; q: string; options: string[]; why: string; word?: EconWord; onNext: (misses: number) => void }) {
  const { misses, verdict, answer, done } = useAnswer();
  return (
    <div className="mt-4 short:mt-2">
      {!(word && done) && (
        <p className="flex items-center gap-3 break-keep text-lg font-bold leading-snug text-ink">
          <span className="text-4xl leading-none" aria-hidden>
            {emoji}
          </span>
          {q}
        </p>
      )}
      {word && !done && <p className="mt-2 text-[15px] text-slate-600">이것을 무엇이라고 할까요?</p>}
      {!(word && done) && <Choices options={options} right={0} why={why} answer={answer} done={done} />}
      {verdict && !(word && done) && <Feedback verdict={verdict} idle="" />}
      {done && (
        <>
          {word && (
            <div className="mt-3 short:mt-2" aria-live="polite">
              <p className="mb-2 font-bold text-emerald-800">{misses ? "맞았어요! 다음에 한 번에 맞히면 수첩에 모여요." : "맞았어요! 수첩에 모았어요."}</p>
              <WordCard word={word} />
            </div>
          )}
          <Button onClick={() => onNext(misses)} className={NEXT}>
            다음
          </Button>
        </>
      )}
    </div>
  );
}
