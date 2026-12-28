"use client";

import { useEffect, useState, type ComponentType } from "react";
import { scoreOf, shuffle, starsOf } from "@/lib/cookRecipes";
import { HALLS, type Hall } from "@/lib/halls";
import { animalRound, nationRound, peopleRound } from "@/lib/extras/clues";
import { EXTRAS, extraOf, extrasOf, type Extra, type ExtraId } from "@/lib/extras/list";
import { bulbRound, cipherRound, strokeRound, sudoku } from "@/lib/extras/logic";
import { COINS_PER_STAR, roundsLeft, useExtras, type ExtraResult } from "@/lib/extras/notes";
import { CHAINS, DATA_CARDS, FACTS, PLOTS, RELICS, orderRound, sortRound, type SortSet } from "@/lib/extras/sorts";
import { ROLE_SCENES, SAFETY, TRIP_SCENES, pickTurns } from "@/lib/extras/talks";
import { GUESTS, MEASURES, SIEVE_TASKS, SPREAD_TASKS, TRICKS, YEARS, clockRound, dealRound } from "@/lib/extras/trials";
import { ASKS, INITIALS, LINKS, STORIES, TWINS, pick } from "@/lib/extras/words";
import { useStore } from "@/lib/store";
import { BackTitle, Stars } from "../cookParts";
import { Button, Modal, ProgressBar } from "../Modal";
import { ForkOwn, LetGoOwn, SandOwn, type OwnProps } from "./calm";
import type { AskProps } from "./parts";
import { DeskAsk, InitialAsk, RiddleAsk, TurnAsk, TwinAsk } from "./talk";
import { BulbAsk, ChainAsk, CipherAsk, LinkAsk, OrderAsk, SortAsk, StrokeAsk, SudokuAsk } from "./think";
import { ClockAsk, HaggleAsk, MeasureAsk, PlateAsk, SieveAsk, SpreadAsk, TownAsk, TrickAsk } from "./trial";

/** What happens inside an activity. `step` tells how far along you are, `finish` ends it with its stars. */
type PlayProps = OwnProps & { step: (at: number, of: number) => void };

/** An activity made of questions: `make` picks them for one round and `Ask` shows one. */
function rounds<T>(make: () => T[], Ask: ComponentType<AskProps<T>>): ComponentType<PlayProps> {
  return function Round({ finish, step }: PlayProps) {
    const [items] = useState(make);
    const [misses, setMisses] = useState<number[]>([]);
    const at = misses.length;
    useEffect(() => {
      step(at, items.length);
      if (new URLSearchParams(window.location.search).has("debug")) Object.assign(window, { __extra: items[at] ?? null });
    }, [at, items, step]);
    if (at >= items.length) return null;
    return (
      <Ask
        key={at}
        item={items[at]}
        last={at === items.length - 1}
        next={(m) => {
          const all = [...misses, m];
          setMisses(all);
          if (all.length === items.length) finish(starsOf(scoreOf(all)));
        }}
      />
    );
  };
}
const boxes = (set: SortSet, label: string) => rounds(() => sortRound(set).map((one) => ({ set, one, label })), SortAsk);
/** Three questions about each of two stories. */
const deskRound = () => pick(STORIES, 2).flatMap((story) => pick(ASKS, 3).map((ask) => ({ story, ask })));

const PLAYS: Record<ExtraId, ComponentType<PlayProps>> = {
  role: rounds(() => pick(ROLE_SCENES, 1)[0].turns, TurnAsk),
  twins: rounds(() => pick(TWINS, 8).map((twin) => ({ twin, said: Math.random() < 0.5 ? (0 as const) : (1 as const) })), TwinAsk),
  bulbs: rounds(() => bulbRound(), BulbAsk),
  cipher: rounds(() => cipherRound(), CipherAsk),
  tracks: rounds(() => animalRound(5), RiddleAsk),
  chain: rounds(() => orderRound(CHAINS, 4), ChainAsk),
  sand: SandOwn,
  letgo: LetGoOwn,
  clock: rounds(() => clockRound(6), ClockAsk),
  safety: rounds(() => pickTurns(SAFETY, 6), TurnAsk),
  tricks: rounds(() => shuffle(TRICKS).slice(0, 5), TrickAsk),
  spread: rounds(() => SPREAD_TASKS, SpreadAsk),
  desk: rounds(deskRound, DeskAsk),
  fact: boxes(FACTS, "사실일까요, 의견일까요?"),
  plate: rounds(() => pick(GUESTS, 3), PlateAsk),
  measure: rounds(() => pick(MEASURES, 5), MeasureAsk),
  nation: rounds(() => nationRound(5), RiddleAsk),
  fixer: rounds(() => pickTurns(TRIP_SCENES, 5), TurnAsk),
  cleaner: boxes(DATA_CARDS, "이 자료를 어떻게 할까요?"),
  sieve: rounds(() => SIEVE_TASKS, SieveAsk),
  fork: ForkOwn,
  plot: rounds(() => orderRound(PLOTS, 3), OrderAsk),
  sudoku: rounds(() => [6, 8, 10].map((n) => sudoku(n)), SudokuAsk),
  stroke: rounds(() => strokeRound(), StrokeAsk),
  who: rounds(() => peopleRound(5), RiddleAsk),
  era: boxes(RELICS, "언제 만들어졌을까요?"),
  haggle: rounds(() => dealRound(3), HaggleAsk),
  town: rounds(() => YEARS, TownAsk),
  link: rounds(() => pick(LINKS, 1), LinkAsk),
  initials: rounds(() => pick(INITIALS, 8), InitialAsk),
};

/** The yard's own window lists this hall's activities; with `start` one opens at once. */
export function ExtraPanel({ hall, start }: { hall: Hall; start?: string }) {
  const [id, setId] = useState<ExtraId | null>(() => extraOf(start ?? "")?.id ?? null);
  const [turn, setTurn] = useState(0);
  const extra = id && extraOf(id);
  if (extra) return <Activity key={`${id}-${turn}`} extra={extra} onExit={() => setId(null)} onAgain={() => setTurn(turn + 1)} />;
  return <List hall={hall} onPick={setId} />;
}

function List({ hall, onPick }: { hall: Hall; onPick: (id: ExtraId) => void }) {
  const best = useExtras((s) => s.best);
  const left = useExtras(roundsLeft);
  const [all, setAll] = useState(false);
  const done = EXTRAS.filter((e) => best[e.id] !== undefined).length;
  const row = (e: Extra) => (
    <button key={e.id} data-extra={e.id} onClick={() => onPick(e.id)} className="flex min-h-[4.5rem] items-center gap-3.5 rounded-2xl bg-slate-100 px-4 py-2.5 text-left transition hover:bg-slate-200">
      <span className="text-3xl leading-none">{e.emoji}</span>
      <span className="min-w-0 flex-1">
        <span className="block break-keep text-[17px] font-bold text-ink">{e.name}</span>
        <span className="mt-0.5 block break-keep text-sm text-slate-600">{e.line}</span>
      </span>
      {best[e.id] !== undefined && (e.calm ? <span className="shrink-0 text-sm font-semibold text-emerald-800">해 봤어요</span> : <Stars n={best[e.id]!} className="shrink-0" />)}
    </button>
  );
  return (
    <Modal title="🪁 체험 마당">
      <p className="break-keep text-slate-700">{hall.name}에서 직접 해 보는 활동이에요.</p>
      <div className="mt-3 grid gap-2">{extrasOf(hall.id).map(row)}</div>
      <p className="mt-4 break-keep text-sm font-semibold text-slate-600">
        {left > 0 ? `별 하나에 코인 ${COINS_PER_STAR}개 · 오늘 ${left}번 남음` : "오늘 별 코인은 다 받았어요"} · 해 본 활동 {done}/{EXTRAS.length}
      </p>
      <Button variant="ghost" className="mt-3 w-full" onClick={() => setAll(!all)}>
        {all ? "다른 관 활동 접기" : "다른 관 활동도 보기"}
      </Button>
      {all &&
        Object.values(HALLS)
          .filter((h) => h.id !== hall.id)
          .map((h) => (
            <section key={h.id} className="mt-4">
              <h3 className="mb-1.5 font-bold text-ink">
                {h.emoji} {h.name}
              </h3>
              <div className="grid gap-2">{extrasOf(h.id).map(row)}</div>
            </section>
          ))}
    </Modal>
  );
}

function Activity({ extra, onExit, onAgain }: { extra: Extra; onExit: () => void; onAgain: () => void }) {
  const [[at, of], setAt] = useState([0, 0]);
  const [step] = useState(() => (a: number, o: number) => setAt([a, o]));
  const [result, setResult] = useState<ExtraResult | null>(null);
  const best = useExtras((s) => s.best[extra.id] ?? 0);
  const setPanel = useStore((s) => s.setPanel);
  const Play = PLAYS[extra.id];
  if (result)
    return (
      <Modal title={extra.calm ? "잘 쉬었어요" : "참 잘했어요!"}>
        <div className="rise text-center">
          <div className="text-5xl">{extra.emoji}</div>
          <div className="mt-2 text-lg font-bold text-ink">{extra.name}</div>
          {!extra.calm && (
            <>
              <Stars n={result.stars} size={36} className="mt-3 justify-center" />
              <div className="mt-1 text-sm text-slate-600">가장 많이 받은 별 {best}개</div>
            </>
          )}
          <p className="mt-3 break-keep font-semibold text-amber-800">
            {result.coins > 0 ? `코인 +${result.coins}${result.first ? " (첫 체험 보너스 포함)" : ""}` : extra.calm ? "언제든 다시 쉬러 오세요." : "오늘 별 코인은 다 받았어요"}
          </p>
          <div className="mt-5 grid grid-cols-2 gap-2">
            <Button variant="ghost" onClick={onExit} className="min-h-14 break-keep max-sm:px-2">
              다른 활동 고르기
            </Button>
            <Button onClick={onAgain} className="min-h-14 text-lg">
              한 번 더
            </Button>
          </div>
          <Button variant="ghost" onClick={() => setPanel(null)} className="mt-2 w-full">
            캠퍼스로
          </Button>
        </div>
      </Modal>
    );
  return (
    <Modal
      title={
        <BackTitle onBack={onExit} back="활동 고르기" count={of > 1 ? `${at + 1}/${of}` : undefined}>
          {extra.name}
        </BackTitle>
      }
    >
      {of > 1 && <ProgressBar value={at / of} />}
      {at === 0 && <p className="mt-2 break-keep text-sm text-slate-600">{extra.how}</p>}
      <div className="mt-3 short:mt-1.5 [&_button]:break-keep">
        <Play step={step} finish={(stars) => setResult(useExtras.getState().finish(extra.id, stars))} />
      </div>
    </Modal>
  );
}
