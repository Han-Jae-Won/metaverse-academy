"use client";

import { useRef, useState, type PointerEvent } from "react";
import { Check, X } from "lucide-react";
import { PAIRS, guess, sketch, type Drawing, type Example, type Point } from "@/lib/aiDraw";
import { FRUIT_CARDS, FRUIT_PICKS, FRUIT_TEST, LAST, learnFruit, nameFruit, tellRule, type Fruit, type Rule } from "@/lib/aiLessons";
import { josa } from "@/lib/labScience";
import { CHOICE, HEADING, LastStep, Note, bad, click, good, type ActivityProps } from "./AiParts";
import { Button } from "./Modal";

/* ---------------- 그림 가르치기 ---------------- */

const EACH = 3;
const TESTS = 3;
/** 세모 → "라고", 별 → "이라고" */
const quote = (word: string) => josa(word, "이라고", "라고").slice(word.length);
const path = (stroke: Point[]) => (stroke.length > 1 ? stroke : [...stroke, ...stroke]).map(([x, y], i) => `${i ? "L" : "M"}${(x * 100).toFixed(1)} ${(y * 100).toFixed(1)}`).join("");

function Strokes({ drawing, width = 4 }: { drawing: Drawing; width?: number }) {
  return (
    <>
      {drawing.map((s, i) => (
        <path key={i} d={path(s)} fill="none" stroke="#16211f" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
      ))}
    </>
  );
}

/** A square to draw in with a finger, pen or mouse. */
function Pad({ drawing, onChange, label }: { drawing: Drawing; onChange: (d: Drawing) => void; label: string }) {
  const pen = useRef<number | null>(null);
  const at = (e: PointerEvent): Point => {
    const box = e.currentTarget.getBoundingClientRect();
    const clamp = (v: number) => Math.max(0, Math.min(1, v));
    return [clamp((e.clientX - box.left) / box.width), clamp((e.clientY - box.top) / box.height)];
  };
  const lift = (e: PointerEvent) => {
    if (pen.current === e.pointerId) pen.current = null;
  };
  return (
    <svg
      viewBox="0 0 100 100"
      role="img"
      aria-label={label}
      data-pad
      className="mx-auto block aspect-square w-full max-w-64 cursor-crosshair touch-none rounded-2xl border-2 border-slate-300 bg-white short:max-w-44"
      onPointerDown={(e) => {
        if (pen.current !== null) return;
        pen.current = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);
        onChange([...drawing, [at(e)]]);
      }}
      onPointerMove={(e) => {
        if (pen.current !== e.pointerId || !drawing.length) return;
        onChange([...drawing.slice(0, -1), [...drawing.at(-1)!, at(e)]]);
      }}
      onPointerUp={lift}
      onPointerCancel={lift}
    >
      <Strokes drawing={drawing} />
    </svg>
  );
}

/** Teach two shapes, test them, then draw something the AI never saw. */
export function DrawLesson({ onDone }: ActivityProps) {
  const [pair, setPair] = useState<(typeof PAIRS)[number] | null>(null);
  const [examples, setExamples] = useState<Example[]>([]);
  const [drawing, setDrawing] = useState<Drawing>([]);
  const [answer, setAnswer] = useState<{ label: number; sure: number } | null>(null);
  const [tests, setTests] = useState<boolean[]>([]);
  /** The AI got one wrong and is shown what it really was. */
  const [fixing, setFixing] = useState(false);
  const [stage, setStage] = useState<"teach" | "test" | "strange" | "last">("teach");
  const [testShape, setTestShape] = useState(0);

  if (!pair)
    return (
      <div>
        <p className={HEADING}>AI에게 어떤 그림을 가르칠까요?</p>
        <p className="mt-1 break-keep text-slate-600">이 AI는 아직 아무것도 몰라요. 두 가지를 {EACH}장씩 그려서 보여 줘요. 그림은 이 창 안에서만 쓰고, 닫으면 사라져요.</p>
        <div className="mt-3 grid gap-2">
          {PAIRS.map((p) => (
            <button key={p.id} onClick={() => (click(), setPair(p))} className={CHOICE}>
              {josa(p.names[0], "과", "와")} {p.names[1]}
            </button>
          ))}
        </div>
      </div>
    );
  if (stage === "last") return <LastStep q={LAST.draw} onDone={onDone} />;

  const name = (i: number) => pair.names[i];
  const teaching = examples.length < EACH ? 0 : 1;
  const next = () => {
    setDrawing([]);
    setAnswer(null);
    setFixing(false);
  };
  const teach = () => {
    click();
    const all = [...examples, { label: teaching, drawing }];
    setExamples(all);
    setDrawing([]);
    if (all.length === EACH * 2) setStage("test");
  };
  const judge = (right: boolean) => {
    (right ? good : bad)();
    setTests([...tests, right]);
    if (right) after(tests.length + 1);
    else setFixing(true);
  };
  const after = (n: number) => {
    next();
    setTestShape((s) => 1 - s);
    if (n >= TESTS) setStage("strange");
  };
  const learnMore = () => {
    click();
    setExamples([...examples, { label: 1 - answer!.label, drawing }]);
    after(tests.length);
  };
  const forMe = () => {
    click();
    setDrawing(sketch(stage === "strange" ? "square" : pair.shapes[stage === "teach" ? teaching : testShape]));
  };

  return (
    <div className="short:grid short:grid-cols-[auto_1fr] short:gap-x-5">
      <div className="short:col-start-2">
        {stage === "teach" && (
          <>
            <p className={HEADING}>
              {josa(name(teaching), "을", "를")} 그려서 보여 주세요 ({(examples.length % EACH) + 1}/{EACH})
            </p>
            <p className="mt-1 break-keep text-slate-600">조금씩 다르게 그려도 좋아요.</p>
          </>
        )}
        {stage === "test" && (
          <>
            <p className={HEADING}>
              이제 시험이에요 ({Math.min(tests.length + (fixing ? 0 : 1), TESTS)}/{TESTS})
            </p>
            <p className="mt-1 break-keep text-slate-600">{josa(name(0), "이나", "나")} {name(1)} 가운데 하나를 그리면 AI가 알아맞혀요.</p>
          </>
        )}
        {stage === "strange" && (
          <>
            <p className={HEADING}>가르치지 않은 네모를 그려 봐요</p>
            <p className="mt-1 break-keep text-slate-600">AI는 뭐라고 답할까요?</p>
          </>
        )}
      </div>

      <div className="mt-3 short:col-start-1 short:row-span-3 short:row-start-1 short:mt-0 short:w-44">
        {answer ? (
          <svg viewBox="0 0 100 100" role="img" aria-label="내가 그린 그림" className="mx-auto block aspect-square w-full max-w-44 rounded-2xl border-2 border-slate-200 bg-slate-50">
            <Strokes drawing={drawing} />
          </svg>
        ) : (
          <Pad drawing={drawing} onChange={setDrawing} label="그림 그리는 칸" />
        )}
      </div>

      <div className="short:col-start-2">
        {!answer && (
          <>
            <div className="mx-auto mt-3 flex max-w-sm gap-2">
              <Button variant="ghost" onClick={() => setDrawing([])} disabled={!drawing.length} className="flex-1 !px-2">
                지우기
              </Button>
              <Button variant="ghost" onClick={forMe} className="flex-1 whitespace-nowrap !px-2">
                대신 그려 줘
              </Button>
            </div>
            <Button
              disabled={!drawing.length}
              onClick={() => {
                if (stage === "teach") return teach();
                click();
                setAnswer(guess(examples, drawing));
              }}
              className="mt-2 min-h-14 w-full text-lg"
            >
              {stage === "teach" ? `"${name(teaching)}"${quote(name(teaching))} 가르치기` : "AI에게 보여 주기"}
            </Button>
          </>
        )}

        {answer && (
          <Note ok={stage === "test" && !fixing}>
            <p className="text-lg font-bold">
              AI: {name(answer.label)} 같아요! <span className="text-base font-semibold tabular-nums">({Math.floor(answer.sure * 100)}% 확신)</span>
            </p>
            {fixing && <p className="mt-1">틀렸네요. 이 그림의 이름을 알려 주면 AI가 보기 하나를 더 배워요.</p>}
            {stage === "strange" && <p className="mt-1">{answer.sure > 0.75 ? "틀렸는데도 자신만만해요." : "네모인데도 배운 것 가운데 하나로 답했어요."}</p>}
          </Note>
        )}
        {answer && stage === "test" && !fixing && (
          <div className="mt-3 flex gap-2">
            <Button variant="ghost" onClick={() => judge(false)} className="min-h-14 flex-1 text-lg">
              틀렸어요
            </Button>
            <Button onClick={() => judge(true)} className="min-h-14 flex-1 text-lg">
              맞아요
            </Button>
          </div>
        )}
        {answer && fixing && (
          <Button onClick={learnMore} className="mt-3 min-h-14 w-full text-lg">
            "{name(1 - answer.label)}"{quote(name(1 - answer.label))} 다시 가르치기
          </Button>
        )}
        {answer && stage === "strange" && (
          <Button onClick={() => setStage("last")} className="mt-3 min-h-14 w-full text-lg">
            왜 그럴까요?
          </Button>
        )}

        {examples.length > 0 && (
          <div className="mt-4">
            <p className="text-sm font-semibold text-slate-600">AI가 배운 그림</p>
            <ul className="mt-1.5 flex flex-wrap gap-1.5">
              {examples.map((e, i) => (
                <li key={i} className="w-12 text-center">
                  <svg viewBox="0 0 100 100" aria-hidden className="block aspect-square w-full rounded-lg bg-slate-100">
                    <Strokes drawing={e.drawing} width={7} />
                  </svg>
                  <span className="text-[11px] text-slate-600">{name(e.label)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------- 과일 가르치기 ---------------- */

const HUES = { 빨간: ["#d2453d", "#a92f2b"], 초록: ["#7fae45", "#5b862c"], 노란: ["#efc23a", "#b88a1c"] } as const;

function FruitPicture({ f }: { f: Fruit }) {
  const fill = HUES[f.hue][0];
  const line = HUES[f.hue][1];
  return (
    <svg viewBox="0 0 60 48" aria-hidden className="mx-auto block w-full max-w-20">
      {f.kind === "사과" ? (
        <>
          <path d="M30 14c-5-5-18-4-18 10 0 11 8 19 13 19 2 0 3-1 5-1s3 1 5 1c5 0 13-8 13-19 0-14-13-15-18-10Z" fill={fill} stroke={line} strokeWidth="1.500" />
          <path d="M30 14c0-4 1-7 4-10" stroke="#6b4a2f" strokeWidth="2.500" strokeLinecap="round" fill="none" />
          <path d="M33 9c4-5 9-5 12-4-2 4-7 7-12 4Z" fill="#5f8f3f" />
          <path d="M18 21c1-3 3-4 5-4" stroke="#fff" strokeOpacity="0.6" strokeWidth="2.500" strokeLinecap="round" fill="none" />
        </>
      ) : (
        <>
          <path d="M9 11c4 14 17 24 40 21 3 0 5 3 3 5C36 47 8 38 4 13c0-3 4-4 5-2Z" fill={fill} stroke={line} strokeWidth="1.500" strokeLinejoin="round" />
          <path d="M9 11 8 5" stroke="#6b4a2f" strokeWidth="4" strokeLinecap="round" />
          <path d="M10 20c6 11 18 17 34 16" stroke={line} strokeWidth="1.300" fill="none" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

/** Pick the pictures the AI learns from. It only gets everything right when the pictures are varied. */
export function FruitLesson({ onDone }: ActivityProps) {
  const [picked, setPicked] = useState<string[]>([]);
  const [rule, setRule] = useState<Rule | null>(null);
  const [last, setLast] = useState(false);
  if (last) return <LastStep q={LAST.fruit} onDone={onDone} />;

  const shown = FRUIT_CARDS.filter((f) => picked.includes(f.id));
  if (rule) {
    const results = FRUIT_TEST.map((f) => ({ f, said: nameFruit(rule, f) }));
    const score = results.filter((r) => r.said === r.f.kind).length;
    const all = score === FRUIT_TEST.length;
    return (
      <div className="rise">
        <p className={HEADING}>
          시험 결과: {FRUIT_TEST.length}장 가운데 {score}장을 맞혔어요
        </p>
        <ul className="mt-3 grid grid-cols-3 gap-2">
          {results.map(({ f, said }) => {
            const ok = said === f.kind;
            return (
              <li key={f.id} className={`rounded-2xl px-2 py-2.5 text-center ${ok ? "bg-emerald-50" : "bg-rose-50"}`}>
                <FruitPicture f={f} />
                <span className={`mt-1 flex items-center justify-center gap-1 text-sm font-bold ${ok ? "text-emerald-800" : "text-rose-800"}`}>
                  {ok ? <Check size={16} aria-label="맞음" /> : <X size={16} aria-label="틀림" />}
                  {said}
                </span>
              </li>
            );
          })}
        </ul>
        <Note ok={all}>
          <p>
            <b>AI가 배운 것:</b> {tellRule(rule)}
          </p>
          {!all && <p className="mt-1">색이 같은데 다른 과일을 함께 보여 주면 어떻게 될까요?</p>}
        </Note>
        <Button
          onClick={() => {
            click();
            if (all) return setLast(true);
            setRule(null);
          }}
          className="mt-3 min-h-14 w-full text-lg"
        >
          {all ? "왜 다 맞혔을까요?" : "사진을 바꿔 다시 가르치기"}
        </Button>
      </div>
    );
  }

  const oneKind = new Set(shown.map((f) => f.kind)).size < 2;
  const full = picked.length === FRUIT_PICKS;
  return (
    <div>
      <p className={HEADING}>AI에게 보여 줄 사진을 {FRUIT_PICKS}장 골라요</p>
      <p className="mt-1 break-keep text-slate-600">AI는 이 사진만 보고 사과와 바나나를 배워요. 그다음 처음 보는 사진 {FRUIT_TEST.length}장으로 시험을 봐요.</p>
      <div className="mt-3 grid grid-cols-4 gap-2 max-[359px]:grid-cols-3">
        {FRUIT_CARDS.map((f) => {
          const on = picked.includes(f.id);
          return (
            <button
              key={f.id}
              data-fruit={f.id}
              aria-pressed={on}
              aria-label={`${f.hue} ${f.kind}`}
              disabled={full && !on}
              onClick={() => {
                click();
                setPicked(on ? picked.filter((x) => x !== f.id) : [...picked, f.id]);
              }}
              className={`relative rounded-2xl px-1.5 py-2.5 transition disabled:opacity-40 ${on ? "bg-accent/15 ring-2 ring-accent" : "bg-slate-100 hover:bg-slate-200"}`}
            >
              <FruitPicture f={f} />
              <span className="mt-1 block text-sm font-semibold text-ink">{f.kind}</span>
              {on && (
                <span className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-accent text-white">
                  <Check size={14} strokeWidth={3} />
                </span>
              )}
            </button>
          );
        })}
      </div>
      <p aria-live="polite" className="mt-3 min-h-6 text-sm font-semibold text-slate-600">
        {full && oneKind ? "사과와 바나나를 모두 보여 줘야 배울 수 있어요." : `${picked.length} / ${FRUIT_PICKS}장 골랐어요`}
      </p>
      <Button
        disabled={!full || oneKind}
        onClick={() => {
          const r = learnFruit(shown);
          (FRUIT_TEST.every((f) => nameFruit(r, f) === f.kind) ? good : click)();
          setRule(r);
        }}
        className="mt-1 min-h-14 w-full text-lg"
      >
        가르치고 시험 보기
      </Button>
    </div>
  );
}
