"use client";

import { useEffect, useState, type ComponentType } from "react";
import { LIFE_ENTRY } from "@/components/scene/layout";
import { PIZZA_ENTRY } from "@/components/scene/villagePlan";
import { teleportRequest } from "@/components/scene/Player";
import { GAMES, LEVELS, ROOMS, gameOf, levelName, newRound, scoreOf, starsOf, type GameId, type LevelId, type MathRoom, type Questions } from "@/lib/mathGames";
import { ALL_BONUS, ALL_STARS, COINS_PER_STAR, MASTER_BONUS, PAID_ROUNDS, mathStars, roundsLeft, slot, useMath, type MathResult } from "@/lib/mathNotes";
import { useStore } from "@/lib/store";
import { BackTitle, Stars } from "./cookParts";
import { PhraseList } from "./Listen";
import { LifeStep } from "./MathLife";
import { MakeStep, ScaleStep } from "./MathNumber";
import { BlocksStep, MirrorStep } from "./MathShape";
import { RealStep } from "./MathReal";
import { ChanceStep, PatternStep } from "./MathThink";
import type { StepProps } from "./MathParts";
import { Button, Modal, ProgressBar } from "./Modal";

const STEPS: { [G in GameId]: ComponentType<StepProps<Questions[G]>> } = {
  deal: LifeStep,
  clock: LifeStep,
  share: LifeStep,
  plan: RealStep,
  measure: RealStep,
  data: RealStep,
  grow: RealStep,
  change: RealStep,
  judge: RealStep,
  make: MakeStep,
  scale: ScaleStep,
  mirror: MirrorStep,
  blocks: BlocksStep,
  pattern: PatternStep,
  chance: ChanceStep,
};

/** The market stall holds three schools' worth of everyday maths. */
const SCHOOLS: [MathRoom, string][] = [
  ["life", "초등"],
  ["middle", "중등"],
  ["high", "고등"],
];

/** One building of the math hall: a few games with three levels each. */
export function MathPanel({ room: opened }: { room: MathRoom }) {
  const [room, setRoom] = useState(opened);
  const [game, setGame] = useState<{ id: GameId; level: LevelId } | null>(null);
  const [round, setRound] = useState(0);
  const best = useMath((s) => s.best);
  const stars = useMath(mathStars);
  const left = useMath(roundsLeft);
  const setPanel = useStore((s) => s.setPanel);
  if (game) return <Round key={`${game.id}${game.level}${round}`} {...game} onExit={() => setGame(null)} onAgain={() => setRound(round + 1)} />;
  const atStall = SCHOOLS.some(([id]) => id === room);
  return (
    <Modal title={ROOMS[room].name}>
      {atStall && (
        <div className="mb-4 grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1" role="tablist" aria-label="수준 고르기">
          {SCHOOLS.map(([id, name]) => (
            <button key={id} role="tab" data-school={id} aria-selected={room === id} onClick={() => setRoom(id)} className={`min-h-11 rounded-lg font-semibold transition ${room === id ? "bg-white text-ink shadow-sm" : "text-slate-600 hover:text-ink"}`}>
              {name}
            </button>
          ))}
        </div>
      )}
      <p className="break-keep text-slate-600">{ROOMS[room].line}</p>
      {GAMES.filter((g) => g.room === room).map((g) => (
        <section key={g.id} className="mt-5">
          <h3 className="text-[17px] font-bold text-ink">{g.name}</h3>
          <p className="mt-0.5 break-keep text-sm text-slate-600">{g.line}</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-3 short:grid-cols-3">
            {LEVELS.map((l) => (
              <button
                key={l.id}
                data-math={slot(g.id, l.id)}
                onClick={() => setGame({ id: g.id, level: l.id })}
                className="flex min-h-14 items-center justify-between gap-3 rounded-2xl bg-slate-100 px-4 py-2.5 text-left transition hover:bg-slate-200 sm:flex-col sm:items-start sm:py-3"
              >
                <span className="min-w-0">
                  <span className="block font-bold text-ink">{levelName(g, l.id)}</span>
                  <span className="block break-keep text-sm text-slate-600">{g.levels[l.id]}</span>
                </span>
                <Stars n={starsOf(best[slot(g.id, l.id)] ?? 0)} className="shrink-0" />
              </button>
            ))}
          </div>
        </section>
      ))}
      <p className="mt-5 break-keep text-sm font-semibold text-slate-600">
        수학관 별 {stars}/{ALL_STARS} · {left > 0 ? `별 하나에 코인 ${COINS_PER_STAR}개, 오늘 ${left}번 남음 (하루 ${PAID_ROUNDS}번)` : "오늘 별 코인은 다 받았어요"}
      </p>
      {!atStall && (
        <Go
          emoji="🛒"
          name="생활 수학 장터로 가기"
          line="장보기부터 요금제, 대관람차까지 초등·중등·고등 수학을 바로 써먹어요"
          onClick={() => {
            teleportRequest.current = [...LIFE_ENTRY];
            setPanel("math:life");
          }}
        />
      )}
      {(room === "life" || room === "number") && (
        <Go
          emoji="🍕"
          name="피자 가게로 가기"
          line="분수와 거스름돈은 마을 피자 가게에서 손님을 맞으며 배워요"
          onClick={() => {
            teleportRequest.current = [...PIZZA_ENTRY];
            setPanel("pizza");
          }}
        />
      )}
    </Modal>
  );
}

function Go({ emoji, name, line, onClick }: { emoji: string; name: string; line: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="mt-3 flex min-h-14 w-full items-center gap-3 rounded-2xl bg-slate-100 px-4 py-3 text-left transition hover:bg-slate-200">
      <span className="text-2xl">{emoji}</span>
      <span className="min-w-0">
        <span className="block font-bold text-ink">{name}</span>
        <span className="block break-keep text-sm text-slate-600">{line}</span>
      </span>
    </button>
  );
}

function Round({ id, level, onExit, onAgain }: { id: GameId; level: LevelId; onExit: () => void; onAgain: () => void }) {
  const [questions] = useState(() => newRound(id, level));
  const [misses, setMisses] = useState<number[]>([]);
  const [result, setResult] = useState<MathResult | null>(null);
  const game = gameOf(id);
  const at = misses.length;

  // test hook, like the one in Player.tsx
  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("debug")) Object.assign(window, { __math: { id, level, at, q: questions[at] } });
  }, [id, level, at, questions]);

  if (result) return <Done game={id} level={level} result={result} onExit={onExit} onAgain={onAgain} />;
  const next = (n: number) => {
    const all = [...misses, n];
    if (all.length < questions.length) return setMisses(all);
    setResult(useMath.getState().finish(id, level, scoreOf(all)));
  };
  // each game gets its own kind of question, which the table above keeps in step
  const Step = STEPS[id] as ComponentType<StepProps<unknown>>;
  return (
    <Modal
      title={
        <BackTitle onBack={onExit} back="놀이 고르기" count={`${at + 1}/${questions.length}`}>
          {game.name}
        </BackTitle>
      }
    >
      <ProgressBar value={at / questions.length} />
      <Step key={at} q={questions[at]} onNext={next} />
    </Modal>
  );
}

function Done({ game, level, result, onExit, onAgain }: { game: GameId; level: LevelId; result: MathResult; onExit: () => void; onAgain: () => void }) {
  const g = gameOf(game);
  const best = useMath((s) => s.best[slot(game, level)] ?? 0);
  return (
    <Modal title={result.stars === 3 ? "참 잘했어요!" : "끝까지 풀었어요!"}>
      <div className="rise">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-3xl font-bold tabular-nums text-ink">{result.score}점</div>
            <div className="text-sm text-slate-600">최고 {best}점</div>
          </div>
          <div className="text-right">
            <Stars n={result.stars} size={30} className="justify-end" />
            <div className="mt-1 break-keep text-sm font-semibold text-amber-800">
              {result.coins > 0
                ? `코인 +${result.coins}${result.all ? ` (모든 별 보너스 ${ALL_BONUS} 포함)` : result.mastered ? ` (첫 별 3개 보너스 ${MASTER_BONUS} 포함)` : ""}`
                : result.stars
                  ? "오늘 코인은 다 받았어요"
                  : "별을 받으면 코인도 받아요"}
            </div>
          </div>
        </div>
        <p className="mt-4 break-keep leading-relaxed text-slate-700">{g.learned}</p>
        <div className="mt-4 rounded-2xl bg-slate-100 px-4 py-3.5">
          <p className="mb-3 break-keep">
            <b lang="en" className="mr-2 text-lg text-accent">
              {g.word.en}
            </b>
            <span className="text-slate-700">{g.word.ko}</span>
          </p>
          <PhraseList items={[g.say]} />
        </div>
        <div className="mt-5 grid grid-cols-2 gap-2">
          <Button variant="ghost" onClick={onExit} className="min-h-14">
            놀이 고르기
          </Button>
          <Button onClick={onAgain} className="min-h-14 text-lg">
            한 번 더
          </Button>
        </div>
      </div>
    </Modal>
  );
}
