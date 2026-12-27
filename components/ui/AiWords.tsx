"use client";

import { useMemo, useState } from "react";
import { Dices, RotateCcw } from "lucide-react";
import { FACTS, LAST, MIX_ROUNDS, STORY, STORY_ROUNDS, everySentence, firstWords, gluedFrom, nextWords, shuffle } from "@/lib/aiLessons";
import { CHOICE, Count, HEADING, LastStep, Note, bad, click, good, type ActivityProps } from "./AiParts";
import { Button } from "./Modal";

/** The sentences the machine has read. `mark` stands out. */
function Read({ text, mark }: { text: string[]; mark?: string }) {
  return (
    <div className="rounded-2xl bg-slate-100 px-4 py-3">
      <p className="text-sm font-semibold text-slate-600">AI가 읽은 글</p>
      <ul className="mt-1.5 grid gap-x-4 gap-y-1 text-[15px] leading-snug text-ink sm:grid-cols-2 short:grid-cols-2">
        {text.map((s) => (
          <li key={s}>{s.split(" ").map((w, i) => (w === mark ? <b key={i} className="rounded bg-amber-200 px-0.5">{w}</b> : <span key={i}>{w}</span>)).flatMap((x, i) => (i ? [" ", x] : [x]))}</li>
        ))}
      </ul>
    </div>
  );
}

function Bars({ word }: { word: string }) {
  const list = nextWords(STORY, word);
  const all = list.reduce((a, b) => a + b.n, 0);
  return (
    <ul className="grid gap-1.5">
      {list.map((x) => (
        <li key={x.word} className="flex items-center gap-2 text-sm">
          <span className="w-16 shrink-0 font-semibold">{x.word}</span>
          <span className="h-4 flex-1 overflow-hidden rounded-full bg-ink/10">
            <span className="block h-full rounded-full bg-accent" style={{ width: `${(x.n / all) * 100}%` }} />
          </span>
          <span className="w-10 shrink-0 text-right tabular-nums">{x.n}번</span>
        </li>
      ))}
    </ul>
  );
}

/** Guess which word the machine puts next, then let it write. */
export function NextLesson({ onDone }: ActivityProps) {
  const [round, setRound] = useState(0);
  const [wrong, setWrong] = useState<string[]>([]);
  const [right, setRight] = useState(false);
  const [last, setLast] = useState(false);
  const word = STORY_ROUNDS[round];
  const choices = useMemo(() => (word ? shuffle(nextWords(STORY, word)).map((x) => x.word) : []), [word]);
  if (last) return <LastStep q={LAST.next} onDone={onDone} />;
  if (!word) return <Write onNext={() => setLast(true)} />;

  const pick = (w: string) => {
    if (w !== nextWords(STORY, word)[0].word) {
      bad();
      return setWrong([...wrong, w]);
    }
    good();
    setRight(true);
  };
  return (
    <div>
      <Count now={round + 1} all={STORY_ROUNDS.length} />
      <Read text={STORY} mark={word} />
      <p className={`${HEADING} mt-4`}>
        &ldquo;{word} ___&rdquo; AI가 다음에 고를 가능성이 가장 큰 말은 무엇일까요?
      </p>
      {right ? (
        <>
          <Note ok>
            <p className="mb-2 font-bold">맞아요! &ldquo;{word}&rdquo; 다음에 나온 말을 세어 봤어요.</p>
            <Bars word={word} />
          </Note>
          <Button
            onClick={() => {
              click();
              setRound(round + 1);
              setWrong([]);
              setRight(false);
            }}
            className="mt-3 min-h-14 w-full text-lg"
          >
            {round + 1 < STORY_ROUNDS.length ? "다음 문제" : "AI에게 글 쓰게 하기"}
          </Button>
        </>
      ) : (
        <>
          <p aria-live="polite" className="mt-1 break-keep text-slate-600">{wrong.length ? `색칠된 "${word}" 바로 뒤의 말을 하나씩 세어 봐요.` : `AI가 읽은 글에서 "${word}" 다음에 무엇이 나왔는지 봐요.`}</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {choices.map((c) => (
              <button key={c} data-word={c} disabled={wrong.includes(c)} onClick={() => pick(c)} className={CHOICE}>
                {c}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/** The machine writes word by word: always the commonest word, or drawn by lot. */
function Write({ onNext }: { onNext: () => void }) {
  const [words, setWords] = useState<string[]>([]);
  const [made, setMade] = useState<string[]>([]);
  const options = words.length ? nextWords(STORY, words.at(-1)!) : [];
  const add = (w: string) => {
    click();
    const all = [...words, w];
    setWords(all);
    if (!nextWords(STORY, w).length) setMade([...made, all.join(" ")]);
  };
  const byLot = () => {
    const bag = options.flatMap((o) => Array<string>(o.n).fill(o.word));
    add(bag[Math.floor(Math.random() * bag.length)]);
  };
  const ended = words.length > 0 && !options.length;
  return (
    <div className="rise">
      <p className={HEADING}>이제 AI가 한 낱말씩 글을 써요</p>
      <p className="mt-1 break-keep text-slate-600">첫 낱말을 고르고, 다음 말을 어떻게 고를지 정해 주세요.</p>
      <p aria-live="polite" className="mt-3 flex min-h-16 items-center rounded-2xl bg-slate-100 px-4 text-xl font-bold text-ink">
        {words.length ? `${words.join(" ")}${ended ? "." : " …"}` : "…"}
      </p>
      {!words.length && (
        <div className="mt-3 grid grid-cols-3 gap-2">
          {firstWords(STORY).map((w) => (
            <button key={w} onClick={() => add(w)} className={`${CHOICE} text-center`}>
              {w}
            </button>
          ))}
        </div>
      )}
      {options.length > 0 && (
        <>
          <div className="mt-3 rounded-2xl border border-slate-200 px-4 py-3">
            <Bars word={words.at(-1)!} />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Button variant="ghost" onClick={() => add(options[0].word)} className="min-h-14 break-keep !px-2">
              가장 많이 나온 말
            </Button>
            <Button variant="ghost" onClick={byLot} className="flex min-h-14 items-center justify-center gap-1.5 break-keep !px-2">
              <Dices size={18} className="shrink-0" /> 제비뽑기로
            </Button>
          </div>
        </>
      )}
      {ended && (
        <Note ok>
          {STORY.includes(words.join(" ")) ? "읽은 글에 있던 문장이 그대로 나왔어요." : "읽은 글에 없던 새 문장이에요! 한 낱말씩 이었더니 새로운 말이 됐어요."}
          {made.length === 1 && " 제비뽑기로 하면 할 때마다 달라질 수 있어요."}
        </Note>
      )}
      {ended && (
        <div className="mt-3 flex gap-2">
          <Button variant="ghost" onClick={() => (click(), setWords([]))} className="flex min-h-14 flex-1 items-center justify-center gap-1.5">
            <RotateCcw size={18} /> 다시 쓰기
          </Button>
          <Button onClick={onNext} className="min-h-14 flex-1 text-lg">
            다음
          </Button>
        </div>
      )}
    </div>
  );
}

/** The machine read only true sentences. Which of its own are true? */
export function MixLesson({ onDone }: ActivityProps) {
  const list = useMemo(() => shuffle(everySentence(FACTS)).slice(0, MIX_ROUNDS), []);
  const [at, setAt] = useState(-1);
  const [said, setSaid] = useState<boolean | null>(null);
  if (at < 0)
    return (
      <div>
        <Read text={FACTS} />
        <p className="mt-3 break-keep leading-relaxed text-slate-700">모두 맞는 말이에요. AI가 이 글만 읽고 새 문장을 써요. 맞는 말인지, 지어낸 말인지 가려 주세요.</p>
        <Button onClick={() => (click(), setAt(0))} className="mt-4 min-h-14 w-full text-lg">
          AI에게 글 쓰게 하기
        </Button>
      </div>
    );
  if (at >= list.length) return <LastStep q={LAST.mix} onDone={onDone} />;

  const sentence = list[at];
  const glued = gluedFrom(FACTS, sentence);
  const pick = (isTrue: boolean) => {
    (isTrue === !glued ? good : bad)();
    setSaid(isTrue);
  };
  return (
    <div>
      <Count now={at + 1} all={list.length} />
      <p className="flex min-h-20 items-center rounded-2xl bg-slate-100 px-4 py-3 text-xl font-bold text-ink">
        AI: {sentence}.
      </p>
      {said === null ? (
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button data-true="1" onClick={() => pick(true)} className={`${CHOICE} text-center`}>
            맞는 말
          </button>
          <button data-true="0" onClick={() => pick(false)} className={`${CHOICE} text-center`}>
            지어낸 말
          </button>
        </div>
      ) : (
        <>
          <Note ok={said === !glued}>
            <p className="font-bold">{said === !glued ? "맞았어요!" : "아쉬워요."} {glued ? "지어낸 말이에요." : "읽은 글에 있던 맞는 말이에요."}</p>
            {glued && (
              <p className="mt-1">
                &ldquo;{glued[0]}&rdquo;의 앞쪽과 &ldquo;{glued[1]}&rdquo;의 뒤쪽이 붙었어요. 두 문장에 똑같이 &ldquo;{sentence.split(" ")[1]}&rdquo;이 있어서 길이 섞인 거예요.
              </p>
            )}
          </Note>
          <Button
            onClick={() => {
              click();
              setAt(at + 1);
              setSaid(null);
            }}
            className="mt-3 min-h-14 w-full text-lg"
          >
            다음
          </Button>
        </>
      )}
    </div>
  );
}
