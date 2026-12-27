"use client";

import { useState } from "react";
import { Check, Plus } from "lucide-react";
import { ASK_TASKS, CHECK_CASES, SECRET_CARDS, askLevel } from "@/lib/aiLessons";
import { CHOICE, Count, HEADING, Note, bad, click, good, type ActivityProps } from "./AiParts";
import { Button } from "./Modal";

/** Add things to an ask and see the answer change, until it fits what was wanted. */
export function AskLesson({ onDone }: ActivityProps) {
  const [at, setAt] = useState(0);
  const [added, setAdded] = useState<number[]>([]);
  const [sent, setSent] = useState<number[] | null>(null);
  const task = ASK_TASKS[at];
  const level = sent && askLevel(task, sent);
  const idle = sent?.some((i) => !task.extras[i].need);
  const next = () => {
    click();
    if (at + 1 === ASK_TASKS.length) return onDone();
    setAt(at + 1);
    setAdded([]);
    setSent(null);
  };
  return (
    <div>
      <Count now={at + 1} all={ASK_TASKS.length} />
      <p className={HEADING}>{task.goal}</p>
      <p className="mt-1 break-keep text-sm text-slate-600">덧붙일 말을 골라 보내 보세요. 답은 진짜 AI가 아니라 미리 적어 둔 보기예요.</p>
      <p className="mt-3 break-keep rounded-2xl bg-accent/10 px-4 py-3 font-semibold leading-relaxed text-ink">
        {task.ask} {added.map((i) => task.extras[i].text).join(", ")}
      </p>
      {level !== 3 && (
        <div className="mt-2 grid gap-1.5">
          {task.extras.map((e, i) => {
            const on = added.includes(i);
            return (
              <button
                key={e.text}
                data-extra={i}
                aria-pressed={on}
                onClick={() => {
                  click();
                  setAdded(on ? added.filter((x) => x !== i) : [...added, i]);
                }}
                className={`flex min-h-12 items-center gap-2 break-keep rounded-xl border px-3 py-1.5 text-left font-semibold transition ${on ? "border-accent bg-accent/10 text-ink" : "border-slate-200 text-slate-700 hover:bg-slate-50"}`}
              >
                {on ? <Check size={18} className="shrink-0 text-accent" /> : <Plus size={18} className="shrink-0 text-slate-400" />}
                {e.text}
              </button>
            );
          })}
          <Button
            onClick={() => {
              (askLevel(task, added) === 3 ? good : click)();
              setSent(added);
            }}
            className="mt-1 min-h-14 w-full text-lg"
          >
            보내기
          </Button>
        </div>
      )}
      {sent && level !== null && (
        <>
          <div aria-live="polite" className="rise mt-3 rounded-2xl bg-slate-100 px-4 py-3">
            <p className="text-sm font-semibold text-slate-600">답 (보기)</p>
            <p className="mt-1 whitespace-pre-line break-keep leading-relaxed text-ink">{task.answers[level]}</p>
          </div>
          <Note ok={level === 3}>
            {level === 3 ? "바라던 답이에요! 누가 쓸지, 어떤 모양이 좋은지 알려 준 덕분이에요." : task.hints[level]}
            {idle && ` "${task.extras.find((e) => !e.need)!.text}"는 무엇이 필요한지 알려 주는 말이 아니라서 답이 달라지지 않았어요.`}
          </Note>
          {level === 3 && (
            <Button onClick={next} className="mt-3 min-h-14 w-full text-lg">
              {at + 1 < ASK_TASKS.length ? "다음 부탁" : "마치기"}
            </Button>
          )}
        </>
      )}
    </div>
  );
}

/** One sentence in each answer is wrong. */
export function CheckLesson({ onDone }: ActivityProps) {
  const [at, setAt] = useState(0);
  const [tried, setTried] = useState<number[]>([]);
  const c = CHECK_CASES[at];
  const found = tried.includes(c.wrong);
  return (
    <div>
      <Count now={at + 1} all={CHECK_CASES.length} />
      <p className="break-keep rounded-2xl bg-accent/10 px-4 py-3 font-semibold text-ink">{c.ask}</p>
      <p className={`${HEADING} mt-3`}>틀린 문장을 하나 찾아 누르세요</p>
      <p className="text-sm text-slate-600">연습하려고 미리 적어 둔 답이에요.</p>
      <div className="mt-2 grid gap-2">
        {c.lines.map((line, i) => (
          <button
            key={line}
            data-line={i}
            disabled={found || tried.includes(i)}
            onClick={() => {
              (i === c.wrong ? good : bad)();
              setTried([...tried, i]);
            }}
            className={`min-h-14 break-keep rounded-2xl px-4 py-2.5 text-left font-semibold transition ${
              found && i === c.wrong ? "bg-rose-50 text-rose-900 line-through" : tried.includes(i) ? "bg-emerald-50 text-emerald-900" : `bg-slate-100 text-ink ${found ? "" : "hover:bg-slate-200"}`
            }`}
          >
            {line}
          </button>
        ))}
      </div>
      {tried.length > 0 && !found && <Note ok={false}>그 문장은 사실이에요. 다른 문장을 살펴봐요.</Note>}
      {found && (
        <>
          <Note ok>
            <p className="font-bold">찾았어요! {c.truth}</p>
            <p className="mt-1">{c.how}</p>
          </Note>
          <Button
            onClick={() => {
              click();
              if (at + 1 === CHECK_CASES.length) return onDone();
              setAt(at + 1);
              setTried([]);
            }}
            className="mt-3 min-h-14 w-full text-lg"
          >
            {at + 1 < CHECK_CASES.length ? "다음 답" : "마치기"}
          </Button>
        </>
      )}
    </div>
  );
}

/** Is this fine to tell an AI? */
export function SecretLesson({ onDone }: ActivityProps) {
  const [at, setAt] = useState(0);
  const [said, setSaid] = useState<boolean | null>(null);
  const card = SECRET_CARDS[at];
  const pick = (ok: boolean) => {
    (ok === card.ok ? good : bad)();
    setSaid(ok);
  };
  return (
    <div>
      <Count now={at + 1} all={SECRET_CARDS.length} />
      <p className={HEADING}>AI에게 이렇게 말해도 될까요?</p>
      <p className="mt-3 flex min-h-20 items-center break-keep rounded-2xl bg-slate-100 px-4 py-3 text-lg font-semibold leading-relaxed text-ink">{card.text}</p>
      {said === null ? (
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button data-ok="1" onClick={() => pick(true)} className={`${CHOICE} text-center`}>
            말해도 돼요
          </button>
          <button data-ok="0" onClick={() => pick(false)} className={`${CHOICE} text-center`}>
            말하지 않아요
          </button>
        </div>
      ) : (
        <>
          <Note ok={said === card.ok}>
            <b>{said === card.ok ? "맞아요!" : "다시 생각해 봐요."}</b> {card.why}
          </Note>
          <Button
            onClick={() => {
              click();
              if (at + 1 === SECRET_CARDS.length) return onDone();
              setAt(at + 1);
              setSaid(null);
            }}
            className="mt-3 min-h-14 w-full text-lg"
          >
            {at + 1 < SECRET_CARDS.length ? "다음" : "마치기"}
          </Button>
        </>
      )}
    </div>
  );
}
