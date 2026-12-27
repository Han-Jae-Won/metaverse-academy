"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { LAST, shuffle } from "@/lib/aiLessons";
import { BEASTS, HANDS, QUIZ, RPS_ROUNDS, beats, bestQuestion, outcome, readHabit, stillFits, type Beast, type Hand, type QuizId, type Reading, type Reply } from "@/lib/aiGames";
import { josa } from "@/lib/cookRecipes";
import { reducedMotion } from "@/lib/motion";
import { GOAL, PUDDLES, SIDE, START, isLooping, newMemory, practise, reachable, show, type Board, type Run } from "@/lib/robotDog";
import { CHOICE, Count, HEADING, LastStep, Note, bad, click, good, type ActivityProps } from "./AiParts";
import { Button } from "./Modal";

const BIG = "min-h-14 w-full text-lg";

/* ---------------- 로봇 강아지 훈련 ---------------- */

const ARROWS = ["↑", "→", "↓", "←"];
/** Runs behind one press of the button, for each part of the lesson. */
const BATCH = [10, 10, 30, 10];

/** Reward and practice: learn the way, learn it again round a new puddle, and be led astray by a snack that pays for ever. */
export function DogLesson({ onDone }: ActivityProps) {
  const [part, setPart] = useState(0);
  const [board, setBoard] = useState<Board>({ puddles: PUDDLES });
  const [memory, setMemory] = useState(newMemory);
  const [count, setCount] = useState(0);
  const [run, setRun] = useState<Run | null>(null);
  const [at, setAt] = useState(0);
  const moving = !!run && at < run.path.length - 1;
  const best = show(board, memory);
  const won = part === 2 ? isLooping(board, best) : best.end === "goal";
  // the puddle of part 1 and the clean-up of part 3 come first
  const waiting = (part === 1 && board.puddles.length === PUDDLES.length) || (part === 3 && board.bowl !== undefined);
  const passed = won && !moving && !waiting && !!run;

  useEffect(() => {
    if (!moving) return;
    const t = setTimeout(() => setAt((a) => a + 1), Math.min(240, 3200 / run.path.length));
    return () => clearTimeout(t);
  }, [moving, at, run]);
  const heard = useRef<Run | null>(null);
  useEffect(() => {
    if (!run || moving || heard.current === run) return;
    heard.current = run;
    (run.end === "goal" ? good : run.end === "puddle" ? bad : click)();
  }, [run, moving]);

  const walk = (r: Run) => {
    setRun(r);
    setAt(reducedMotion() ? r.path.length - 1 : 0);
  };
  const train = (times: number) => {
    click();
    let m = memory;
    let last: Run | null = null;
    for (let i = 0; i < times; i++) ({ run: last, memory: m } = practise(board, m));
    setMemory(m);
    setCount(count + times);
    walk(times === 1 ? last! : show(board, m));
  };
  const change = (b: Board) => {
    click();
    setBoard(b);
    walk(show(b, memory));
  };
  const next = () => {
    click();
    setRun(null);
    setPart(part + 1);
    // on the way it already takes, so it is sure to find it
    if (part === 1) setBoard({ ...board, bowl: best.path[2] });
  };
  if (part === 4) return <LastStep q={LAST.dog} onDone={onDone} />;

  const dog = run ? run.path[at] : START;
  const canPlace = (t: number) => part === 1 && waiting && best.path.includes(t) && t !== START && t !== GOAL && reachable([...board.puddles, t]);
  const say = [
    "로봇 강아지는 아직 아무것도 몰라요. 연습을 시켜서 뼈다귀까지 가게 해 봐요. 뼈다귀는 큰 상, 물웅덩이는 벌이에요.",
    waiting ? "이제 길을 바꿔 볼까요? 강아지가 다니는 길에서 물결 표시가 있는 칸을 하나 눌러 물웅덩이를 만들어요." : "배운 길에 웅덩이가 생겼어요. 다시 연습시켜 봐요.",
    "길에 간식 그릇을 놓았어요. 밟을 때마다 상을 받아요. 연습하면 어떻게 될까요?",
    waiting ? "강아지에게 뼈다귀를 가져오게 하려면 무엇을 고쳐야 할까요?" : "간식 그릇을 치웠어요. 다시 연습시켜 봐요.",
  ][part];
  const news = !run || moving ? null : won
    ? [`연습 ${count}번 만에 ${best.path.length - 1}걸음으로 가는 길을 찾았어요!`, "새 길을 찾았어요! 규칙을 다시 적어 주지 않아도 연습하면 스스로 바꿔요.", "뼈다귀는 잊고 간식 그릇 곁만 맴돌아요. 간식을 자꾸 받는 쪽이 상이 더 크기 때문이에요.", "다시 뼈다귀를 찾아가요!"][part]
    : run.end === "puddle"
      ? "퐁당! 벌을 받아서 그쪽으로는 덜 가게 돼요."
      : run.end === "goal"
        ? "뼈다귀를 찾았어요! 상을 받아서 이쪽으로 더 가게 돼요."
        : "아직 헤매요. 조금 더 연습시켜 봐요.";
  return (
    <div>
      <Count now={part + 1} all={4} />
      <div className="sm:flex sm:items-start sm:gap-5">
        <div className="mx-auto grid w-full max-w-72 shrink-0 grid-cols-5 gap-1 rounded-2xl bg-emerald-100 p-1.5 sm:mx-0 sm:w-64 short:w-56" role="img" aria-label={`강아지는 지금 ${(dog % SIDE) + 1}번째 줄, 위에서 ${Math.floor(dog / SIDE) + 1}번째 칸에 있어요`}>
          {memory.map((scores, t) => {
            const top = Math.max(...scores);
            const wet = board.puddles.includes(t);
            const place = canPlace(t);
            const thing = t === GOAL ? "🦴" : t === board.bowl ? "🥣" : wet ? "💧" : null;
            return (
              <button
                key={t}
                data-tile={t}
                data-place={place || undefined}
                disabled={!place}
                tabIndex={place ? 0 : -1}
                aria-label={place ? "여기에 물웅덩이 만들기" : undefined}
                onClick={() => change({ puddles: [...board.puddles, t] })}
                className={`relative flex aspect-square items-center justify-center rounded-lg text-2xl ${wet ? "bg-sky-200" : "bg-white"} ${place ? "ring-2 ring-inset ring-sky-500" : ""}`}
              >
                {!wet && top > 0.05 && <span aria-hidden className="absolute inset-0 rounded-lg bg-amber-400" style={{ opacity: Math.min(0.55, top / 22) }} />}
                <span aria-hidden className="relative">
                  {t === dog ? "🐕" : (thing ?? (place ? "〰️" : top > 0.05 ? <span className="text-lg font-bold text-amber-900">{ARROWS[scores.indexOf(top)]}</span> : null))}
                </span>
                {t === dog && thing && <span aria-hidden className="absolute bottom-0 right-0.5 text-sm">{thing}</span>}
              </button>
            );
          })}
        </div>
        <div className="mt-3 min-w-0 flex-1 sm:mt-0">
          <p className="break-keep font-semibold leading-relaxed text-ink">{say}</p>
          <p className="mt-1.5 break-keep text-sm text-slate-600">노란 화살표는 강아지가 지금 좋다고 여기는 쪽이에요. 연습 {count}번</p>
          {news && <Note ok={won}>{news}</Note>}
          <div className="mt-3 grid gap-2">
            {passed ? (
              <Button onClick={next} className={BIG}>{part === 2 ? "고쳐 보기" : part === 3 ? "왜 그랬을까요?" : "다음"}</Button>
            ) : waiting ? (
              part === 3 && (
                <>
                  <Button onClick={() => change({ puddles: board.puddles })} className={BIG}>간식 그릇 치우기</Button>
                  <Button variant="ghost" onClick={() => train(30)} disabled={moving} className={BIG}>그대로 더 연습시키기</Button>
                </>
              )
            ) : (
              <>
                <Button onClick={() => train(BATCH[part])} disabled={moving} className={BIG}>{BATCH[part]}번 연습시키기</Button>
                <Button variant="ghost" onClick={() => train(1)} disabled={moving} className={BIG}>한 번만 해 보기</Button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- 가위바위보 ---------------- */

function why({ hand, why }: Reading) {
  if (!why) return "아직 버릇을 찾지 못해서 아무거나 냈어요.";
  const after = why.after.map((h) => HANDS[h].name).join(", ");
  return `${after} 다음에 ${josa(HANDS[hand].name, "을", "를")} ${why.of}번 중 ${why.seen}번 낸 것을 보고, 또 ${HANDS[hand].name}일 거라고 짐작했어요.`;
}

/** The AI reads your habits out of what you played so far. */
export function RpsLesson({ onDone }: ActivityProps) {
  const [past, setPast] = useState<Hand[]>([]);
  const [reading, setReading] = useState<Reading>(() => readHabit([]));
  const [log, setLog] = useState<{ me: Hand; ai: Hand; read: Reading }[]>([]);
  const [asking, setAsking] = useState(false);
  if (asking) return <LastStep q={LAST.rps} onDone={onDone} />;
  const last = log.at(-1);
  const over = log.length === RPS_ROUNDS;
  const tally = (r: number) => log.filter((x) => outcome(x.me, x.ai) === r).length;
  const guessed = log.filter((x) => x.read.why);
  const pick = (me: Hand) => {
    const ai = beats(reading.hand);
    const r = outcome(me, ai);
    (r > 0 ? good : r < 0 ? bad : click)();
    const all = [...past, me];
    setLog([...log, { me, ai, read: reading }]);
    setPast(all);
    // decided before the next hand is played, never after
    setReading(readHabit(all));
  };
  return (
    <div>
      <Count now={Math.min(log.length + 1, RPS_ROUNDS)} all={RPS_ROUNDS} />
      <p className={HEADING}>{over ? "열 판이 끝났어요" : "AI는 이미 낼 손을 정했어요. 무엇을 낼까요?"}</p>
      <p className="mt-1 text-sm font-semibold tabular-nums text-slate-600">이김 {tally(1)} · 비김 {tally(0)} · 짐 {tally(-1)}</p>
      {!over && (
        <div className="mt-3 grid grid-cols-3 gap-2">
          {HANDS.map((h, i) => (
            <button key={h.name} data-hand={i} onClick={() => pick(i as Hand)} className="min-h-20 rounded-2xl bg-accent/10 font-bold text-ink transition hover:bg-accent/20 short:min-h-16">
              <span className="block text-3xl">{h.emoji}</span>
              {h.name}
            </button>
          ))}
        </div>
      )}
      {last && (
        <>
          <div className="rise mt-3 flex items-center justify-center gap-6 rounded-2xl bg-slate-100 py-3 text-center" key={log.length}>
            {([["나", last.me], ["AI", last.ai]] as const).map(([who, h]) => (
              <div key={who}>
                <div className="text-4xl short:text-3xl">{HANDS[h].emoji}</div>
                <div className="mt-1 text-sm font-semibold text-slate-700">{who}: {HANDS[h].name}</div>
              </div>
            ))}
          </div>
          <Note ok={outcome(last.me, last.ai) >= 0}>
            <b>{["졌어요.", "비겼어요.", "이겼어요!"][outcome(last.me, last.ai) + 1]}</b> AI의 생각: {why(last.read)}
          </Note>
        </>
      )}
      {over && (
        <>
          <p className="mt-3 break-keep leading-relaxed text-slate-700">
            {guessed.length
              ? `AI가 버릇을 보고 짐작한 ${guessed.length}판 가운데 ${guessed.filter((x) => x.read.hand === x.me).length}판을 맞혔어요. 일부러 같은 순서로 내 보거나, 마구 섞어 내 보며 견줘 보세요.`
              : "이번에는 AI가 버릇을 하나도 찾지 못했어요!"}
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <Button
              variant="ghost"
              onClick={() => {
                click();
                setLog([]);
                setPast([]);
                setReading(readHabit([]));
              }}
              className={BIG}
            >
              한 번 더 겨루기
            </Button>
            <Button onClick={() => setAsking(true)} className={BIG}>다음</Button>
          </div>
        </>
      )}
    </div>
  );
}

/* ---------------- 스무고개 ---------------- */

function Beasts({ left, onPick }: { left: Beast[]; onPick?: (b: Beast) => void }) {
  return (
    <div className="mt-3 grid grid-cols-4 gap-1.5 sm:grid-cols-8">
      {BEASTS.map((b) => {
        const on = left.includes(b);
        return (
          <button key={b.name} data-beast={b.name} disabled={!on || !onPick} onClick={() => onPick?.(b)} className={`rounded-xl py-1.5 text-center transition ${on ? "bg-slate-100 text-ink" : "opacity-20"} ${on && onPick ? "hover:bg-slate-200" : ""}`}>
            <span className="block text-2xl leading-tight">{b.emoji}</span>
            <span className="block text-xs font-semibold">{b.name}</span>
          </button>
        );
      })}
    </div>
  );
}

/** First the AI asks, always the question that splits what is left in half; then you ask it. */
export function TwentyLesson({ onDone }: ActivityProps) {
  const [step, setStep] = useState<"think" | "answer" | "ask" | "last">("think");
  const [replies, setReplies] = useState<Reply[]>([]);
  const [missed, setMissed] = useState(false);
  const [secret, setSecret] = useState(() => BEASTS[Math.floor(Math.random() * BEASTS.length)]);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [found, setFound] = useState(false);
  const left = stillFits(replies);
  const offers = useMemo(() => {
    // one good question among three that may be poor
    const top = bestQuestion(replies);
    const rest = shuffle((Object.keys(QUIZ) as QuizId[]).filter((q) => q !== top && !replies.some((r) => r.q === q)));
    return shuffle(top ? [top, ...rest.slice(0, 3)] : rest.slice(0, 3));
  }, [replies]);
  if (step === "last") return <LastStep q={LAST.twenty} onDone={onDone} />;

  if (step === "think")
    return (
      <div>
        <p className={HEADING}>마음속으로 동물을 하나 골라요. 누르지 말고 외워 두세요.</p>
        <Beasts left={BEASTS} />
        <Button onClick={() => { click(); setStep("answer"); }} className={`mt-4 ${BIG}`}>골랐어요</Button>
      </div>
    );

  if (step === "answer") {
    const q = bestQuestion(replies);
    const reply = (yes: boolean) => {
      click();
      setReplies([...replies, { q: q!, yes }]);
    };
    const again = () => {
      setReplies([]);
      setMissed(false);
      setStep("think");
    };
    return (
      <div>
        <p className="text-sm font-semibold tabular-nums text-slate-600">질문 {replies.length + (q ? 1 : 0)}번째 · 남은 동물 {left.length}마리</p>
        {q ? (
          <>
            <p className={`${HEADING} mt-1`}>AI: {QUIZ[q]}</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Button onClick={() => reply(true)} className={BIG}>네</Button>
              <Button variant="ghost" onClick={() => reply(false)} className={BIG}>아니요</Button>
            </div>
          </>
        ) : missed ? (
          <>
            <Note ok={false}>
              AI가 아는 {josa(left[0].name, "은", "는")} 이래요. {replies.map((r) => `${QUIZ[r.q]} ${r.yes ? "네" : "아니요"}`).join(" · ")}. 대답이 하나라도 다르면 AI는 엉뚱한 답을 내요.
            </Note>
            <Button onClick={again} className={`mt-3 ${BIG}`}>다시 해 보기</Button>
          </>
        ) : (
          <>
            <p className={`${HEADING} mt-1`}>AI: {left[0].emoji} {left[0].name}! 맞나요?</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Button
                onClick={() => {
                  good();
                  setNote({ ok: true, text: `AI는 질문 ${replies.length}번으로 맞혔어요. 이번에는 AI가 고른 동물을 내가 찾을 차례예요.` });
                  setReplies([]);
                  setStep("ask");
                }}
                className={BIG}
              >
                맞아요
              </Button>
              <Button variant="ghost" onClick={() => { bad(); setMissed(true); }} className={BIG}>아니에요</Button>
            </div>
          </>
        )}
        <Beasts left={left} />
      </div>
    );
  }

  return (
    <div>
      <p className="text-sm font-semibold tabular-nums text-slate-600">질문 {replies.length}번 했어요 · 남은 동물 {left.length}마리</p>
      <p className={`${HEADING} mt-1`}>{found ? `AI가 고른 동물은 ${secret.emoji} ${secret.name}!` : left.length === 1 ? "하나 남았어요. 그 동물을 누르세요." : "무엇을 물어볼까요? 알 것 같으면 동물을 눌러요."}</p>
      {note && <Note ok={note.ok}>{note.text}</Note>}
      {found ? (
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <Button
            variant="ghost"
            onClick={() => {
              click();
              setSecret(BEASTS[Math.floor(Math.random() * BEASTS.length)]);
              setReplies([]);
              setNote(null);
              setFound(false);
            }}
            className={BIG}
          >
            더 적게 물어보기 도전
          </Button>
          <Button onClick={() => setStep("last")} className={BIG}>다음</Button>
        </div>
      ) : (
        left.length > 1 && (
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {offers.map((q) => (
              <button
                key={q}
                data-ask={q}
                onClick={() => {
                  click();
                  const yes = secret.yes.includes(q);
                  const now = [...replies, { q, yes }];
                  const gone = left.length - stillFits(now).length;
                  setReplies(now);
                  setNote({ ok: gone > 0, text: `${QUIZ[q]} ${yes ? "네!" : "아니요."} ${gone ? `${gone}마리가 지워졌어요.` : "한 마리도 지워지지 않았어요. 남은 동물이 모두 같은 답이었어요."}` });
                }}
                className={CHOICE}
              >
                {QUIZ[q]}
              </button>
            ))}
          </div>
        )
      )}
      <Beasts
        left={left}
        onPick={
          found
            ? undefined
            : (b) => {
                if (b !== secret) {
                  bad();
                  return setNote({ ok: false, text: `${josa(b.name, "은", "는")} 아니에요. 조금 더 물어볼까요?` });
                }
                good();
                setFound(true);
                setNote({ ok: true, text: `질문 ${replies.length}번으로 찾았어요! 반씩 나누면 네다섯 번 만에 언제나 찾을 수 있어요.` });
              }
        }
      />
    </div>
  );
}
