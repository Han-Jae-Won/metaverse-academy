"use client";

import { useState } from "react";
import { mixed, type Order, type Sort, type SortSet } from "@/lib/extras/sorts";
import { clashes, codeOf, drawable, lit, oddDots, startOf, shift, usedIn, type Code, type Figure, type Grid, type Rule } from "@/lib/extras/logic";
import type { LinkSet } from "@/lib/extras/words";
import { shuffle } from "@/lib/cookRecipes";
import { Feedback, tock, useAnswer } from "../cookParts";
import { Button } from "../Modal";
import { Ask, CheckNext, Next, Options, tile, type AskProps } from "./parts";

const yes = (on: boolean) => (on ? "True" : "False");

export function BulbAsk({ item: rule, last, next }: AskProps<Rule>) {
  const { misses, verdict, answer, done } = useAnswer();
  const [on, setOn] = useState(() => startOf(rule));
  const names = usedIn(rule);
  const now = names.map((n) => `${n}=${yes(on[n])}`).join(", ");
  return (
    <>
      <Ask emoji={done ? "💡" : "🌑"} small="이 조건이 참(True)이면 불이 켜져요">
        <code className="font-mono text-xl" lang="en">
          {codeOf(rule)}
        </code>
      </Ask>
      <div className={`mt-4 grid gap-2 ${names.length === 3 ? "grid-cols-3" : names.length === 2 ? "grid-cols-2" : ""}`}>
        {names.map((n) => (
          <button
            key={n}
            role="switch"
            aria-checked={on[n]}
            disabled={done}
            onClick={() => {
              tock(on[n] ? 380 : 560);
              setOn({ ...on, [n]: !on[n] });
            }}
            className={`flex min-h-20 flex-col items-center justify-center rounded-2xl border-2 font-bold transition ${on[n] ? "border-amber-500 bg-amber-100 text-amber-900" : "border-slate-200 bg-slate-100 text-slate-700"}`}
          >
            <span className="text-xl">{n}</span>
            <span className="text-sm">{on[n] ? "켜짐 True" : "꺼짐 False"}</span>
          </button>
        ))}
      </div>
      <Feedback verdict={verdict} idle="and는 둘 다 참일 때, or는 하나만 참이어도, not은 반대일 때 참이에요. 괄호 안을 먼저 봐요." />
      <CheckNext last={last} done={done} onCheck={() => answer(lit(rule, on) ? { ok: true, say: `불이 켜졌어요! ${now}이면 조건이 True가 돼요.` } : { ok: false, say: `아직 어두워요. ${now}이면 조건이 False예요. and로 이어진 쪽을 하나씩 살펴보세요.` })} onNext={() => next(misses)} />
    </>
  );
}

const BITS = [16, 8, 4, 2, 1];
export function CipherAsk({ item, last, next }: AskProps<Code>) {
  const { misses, verdict, answer, done } = useAnswer();
  const [by, setBy] = useState(0);
  const [bits, setBits] = useState<number[]>([]);
  if (item.kind === "bits") {
    const sum = bits.reduce((a, b) => a + b, 0);
    return (
      <>
        <Ask emoji="🔢" small="컴퓨터는 켜짐과 꺼짐, 두 가지로 수를 적어요">
          글자 {item.letter}: 알파벳의 {item.n}번째예요. 전구를 켜서 합을 {item.n}에 맞춰 보세요.
        </Ask>
        <div className="mt-4 grid grid-cols-5 gap-1.5 sm:gap-2">
          {BITS.map((b) => {
            const on = bits.includes(b);
            return (
              <button
                key={b}
                aria-pressed={on}
                aria-label={`${b}짜리 전구 ${on ? "켜짐" : "꺼짐"}`}
                disabled={done}
                onClick={() => {
                  tock(on ? 380 : 560);
                  setBits(on ? bits.filter((x) => x !== b) : [...bits, b]);
                }}
                className={`flex min-h-24 flex-col items-center justify-center rounded-2xl border-2 font-bold ${on ? "border-amber-500 bg-amber-100 text-amber-900" : "border-slate-200 bg-slate-100 text-slate-700"}`}
              >
                <span className="text-2xl">{on ? "💡" : "⚫"}</span>
                <span className="tabular-nums">{b}</span>
                <span className="text-sm font-semibold tabular-nums">{on ? 1 : 0}</span>
              </button>
            );
          })}
        </div>
        <Feedback verdict={verdict} idle="큰 수부터 넣을 수 있는지 따져 보면 쉬워요." />
        <CheckNext
          last={last}
          done={done}
          disabled={!bits.length}
          onCheck={() => answer(sum === item.n ? { ok: true, say: `맞아요! 이진수 ${BITS.map((b) => (bits.includes(b) ? 1 : 0)).join("")} = ${item.n}, 글자로는 ${item.letter}.` } : { ok: false, say: `지금 켠 전구의 합: ${sum}. ${sum < item.n ? "더 필요해요." : "너무 많아요."}` })}
          onNext={() => next(misses)}
        />
      </>
    );
  }
  const read = shift(item.secret, -by);
  return (
    <>
      <Ask emoji="🔐" small={`힌트: ${item.hint}`}>
        글자를 똑같은 칸수만큼 뒤로 밀어 쓴 암호예요. 몇 칸 되돌리면 읽힐까요?
      </Ask>
      <div className="mt-3 overflow-x-auto rounded-2xl bg-slate-100 px-2 py-3 text-center" lang="en">
        <div className="font-mono text-xl font-bold tracking-[0.35em] text-slate-600">{item.secret}</div>
        <div className="mt-1 text-sm text-slate-600" lang="ko">
          {by}칸 되돌리면
        </div>
        <div className={`mt-1 font-mono text-3xl font-bold tracking-[0.35em] ${done ? "text-emerald-700" : "text-ink"}`}>{read}</div>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Button variant="ghost" disabled={done} onClick={() => setBy((by + 25) % 26)} className="min-h-14">
          한 칸 덜
        </Button>
        <Button variant="ghost" disabled={done} onClick={() => setBy((by + 1) % 26)} className="min-h-14">
          한 칸 더 되돌리기
        </Button>
      </div>
      <Feedback verdict={verdict} idle="옛날 로마의 카이사르도 이렇게 비밀 편지를 썼다고 전해요." />
      <CheckNext last={last} done={done} disabled={by === 0} onCheck={() => answer(read === item.word ? { ok: true, say: `풀었어요! ${item.word} (${item.ko}). ${item.by}칸 밀어 쓴 암호였어요.` } : { ok: false, say: "아직 낱말로 읽히지 않아요. 암호판을 더 돌려 보세요." })} onNext={() => next(misses)} />
    </>
  );
}

/** Food chains and stories: press the steps in order. */
export function OrderAsk({ item, last, next, food }: AskProps<Order> & { food?: boolean }) {
  const { misses, verdict, answer, done } = useAnswer();
  const [mix] = useState(() => mixed(item.steps));
  const [at, setAt] = useState(0);
  const press = (s: string) => {
    if (s !== item.steps[at]) return answer({ ok: false, say: food ? (at ? "방금 놓은 것을 먹는 쪽은 누구일까요?" : "스스로 양분을 만들거나 남이 먹기만 하는 것부터 찾아보세요.") : "그보다 먼저 일어난 일이 있어요." });
    setAt(at + 1);
    if (at + 1 === item.steps.length) answer({ ok: true, say: item.why });
    else tock(480 + at * 60);
  };
  return (
    <>
      <Ask emoji={food ? "🌿" : "📜"} small={food ? "먹히는 쪽부터 차례대로" : "먼저 일어난 일부터 차례대로"}>
        {item.title}
      </Ask>
      <ol className="mt-3 grid gap-1.5" aria-label="놓은 차례">
        {item.steps.slice(0, at).map((s, i) => (
          <li key={s} className="flex min-h-11 items-center gap-3 rounded-xl bg-emerald-50 px-4 py-1.5 font-semibold text-emerald-900">
            <span className="tabular-nums">{i + 1}</span>
            <span className="break-keep">{s}</span>
          </li>
        ))}
      </ol>
      {!done && (
        <div className="mt-2 grid gap-2">
          {mix
            .filter((s) => !item.steps.slice(0, at).includes(s))
            .map((s) => (
              <button key={s} onClick={() => press(s)} className="min-h-12 break-keep rounded-xl bg-slate-100 px-4 py-2 text-left font-semibold text-ink hover:bg-slate-200">
                {s}
              </button>
            ))}
        </div>
      )}
      <Feedback verdict={verdict} idle={`${at + 1}번째 차례를 골라 보세요.`} />
      <Next last={last} ready={done} onClick={() => next(misses * 0.7)} />
    </>
  );
}
export const ChainAsk = (p: AskProps<Order>) => <OrderAsk {...p} food />;

/** Facts and opinions, training data, relics by age. */
export function SortAsk({ item: { set, one, label }, last, next }: AskProps<{ set: SortSet; one: Sort; label: string }>) {
  const { misses, verdict, answer, done } = useAnswer();
  return (
    <>
      <Ask emoji={one.emoji} small={label}>
        {one.text}
      </Ask>
      <Options two={set.boxes.length !== 3} keep options={set.boxes.map((b, i) => ({ text: b, ok: i === one.box, say: i === one.box ? one.why : "다시 살펴봐요. 다른 곳에 더 어울려요." }))} done={done} answer={answer} />
      <Feedback verdict={verdict} idle="알맞은 곳을 골라 보세요." />
      <Next last={last} ready={done} onClick={() => next(set.boxes.length === 2 ? misses * 2 : misses)} />
    </>
  );
}

export function SudokuAsk({ item, last, next }: AskProps<{ start: Grid; answer: Grid }>) {
  const { verdict, answer, done } = useAnswer();
  const [grid, setGrid] = useState(item.start);
  const [hints, setHints] = useState(0);
  const bad = clashes(grid);
  const put = (g: Grid) => {
    setGrid(g);
    if (g.every((n, i) => n === item.answer[i])) answer({ ok: true, say: "완성! 가로, 세로, 네모에 1부터 4까지 한 번씩 들어갔어요." });
    else tock();
  };
  const empty = grid.map((n, i) => (n !== item.answer[i] ? i : -1)).filter((i) => i >= 0);
  return (
    <>
      <div className="mx-auto grid w-full max-w-72 grid-cols-4 overflow-hidden rounded-2xl border-[3px] border-slate-700 short:max-w-56">
        {grid.map((n, i) => {
          const fixed = item.start[i] > 0;
          return (
            <button
              key={i}
              disabled={fixed || done}
              aria-label={`${(i >> 2) + 1}째 줄 ${(i % 4) + 1}째 칸, ${n || "빈칸"}`}
              onClick={() => put(grid.with(i, (n + 1) % 5))}
              className={`flex aspect-square items-center justify-center border-slate-300 text-2xl font-bold tabular-nums ${i % 4 === 1 ? "border-r-[3px] border-r-slate-700" : i % 4 < 3 ? "border-r" : ""} ${i >> 2 === 1 ? "border-b-[3px] border-b-slate-700" : i < 12 ? "border-b" : ""} ${bad[i] ? "bg-rose-100 text-rose-800" : fixed ? "bg-slate-100 text-ink" : "bg-white text-accent hover:bg-slate-50"}`}
            >
              {n || ""}
            </button>
          );
        })}
      </div>
      <Feedback verdict={verdict} idle={bad.some(Boolean) ? "붉은 칸은 같은 수가 겹쳐요." : "빈칸을 누를 때마다 1, 2, 3, 4로 바뀌어요. 한 줄에 빈칸이 하나뿐인 곳부터 찾아보세요."} />
      {!done && (
        <Button
          variant="ghost"
          className="mt-1 w-full"
          onClick={() => {
            setHints(hints + 1);
            const i = shuffle(empty)[0];
            put(grid.with(i, item.answer[i]));
          }}
        >
          한 칸 알려 주기
        </Button>
      )}
      <Next last={last} ready={done} onClick={() => next(hints * 0.5)} />
    </>
  );
}

export function StrokeAsk({ item: f, last, next }: AskProps<Figure>) {
  const { misses, verdict, answer, done } = useAnswer();
  const [path, setPath] = useState<number[]>([]);
  const same = ([a, b]: number[], x: number, y: number) => (a === x && b === y) || (a === y && b === x);
  const drawn = (l: number[], p = path) => p.some((d, i) => i > 0 && same(l, p[i - 1], d));
  const at = path.at(-1);
  const left = f.lines.filter((l) => !drawn(l));
  const stuck = path.length > 1 && left.length > 0 && !left.some((l) => l.includes(at!));
  const can = drawable(f);
  const odd = oddDots(f).length;
  const why = can ? (odd ? "선이 홀수 개 모이는 점이 두 개라서, 한쪽에서 시작하면 다른 쪽에서 끝나요." : "모든 점에 선이 짝수 개 모여서 어디서 시작해도 처음 자리로 돌아와요.") : `선이 홀수 개 모이는 점이 ${odd}개예요. 두 개보다 많으면 한 번에 그릴 수 없어요.`;
  const go = (i: number) => {
    if (done || i === at) return;
    if (at === undefined) {
      tock();
      return setPath([i]);
    }
    if (!left.some((l) => same(l, at, i))) return;
    const p = [...path, i];
    setPath(p);
    if (f.lines.every((l) => drawn(l, p))) answer({ ok: true, say: `한 번에 다 그렸어요! ${why}` });
    else tock(420 + p.length * 40);
  };
  return (
    <>
      <Ask small={f.name}>한 번에 그릴 수 있을까요?</Ask>
      <svg viewBox="-6 -6 112 112" className="mx-auto mt-2 block w-full max-w-72 touch-manipulation short:max-w-52" role="group" aria-label={f.name}>
        {f.lines.map(([a, b]) => (
          <line key={`${a}-${b}`} x1={f.dots[a][0]} y1={f.dots[a][1]} x2={f.dots[b][0]} y2={f.dots[b][1]} strokeWidth={drawn([a, b]) ? 3.4 : 1.6} strokeLinecap="round" className={drawn([a, b]) ? "stroke-accent" : "stroke-slate-400"} />
        ))}
        {f.dots.map(([x, y], i) => (
          <g
            key={i}
            role="button"
            tabIndex={0}
            aria-label={`${i + 1}번 점`}
            onClick={() => go(i)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                go(i);
              }
            }}
            className="cursor-pointer"
          >
            <circle cx={x} cy={y} r={9} fill="transparent" />
            <circle cx={x} cy={y} r={i === at ? 5.4 : 4} strokeWidth={1.4} className={i === at ? "fill-accent stroke-white" : "fill-white stroke-slate-700"} />
          </g>
        ))}
      </svg>
      {!done && (
        <div className="mt-2 grid grid-cols-2 gap-2">
          <Button variant="ghost" disabled={!path.length} onClick={() => setPath([])}>
            처음부터 다시
          </Button>
          <Button variant="ghost" onClick={() => answer(can ? { ok: false, say: odd ? "그릴 수 있어요. 선이 홀수 개 모이는 점에서 시작해 보세요." : "그릴 수 있어요. 아무 점에서나 다시 시작해 보세요." } : { ok: true, say: `맞아요! ${why}` })}>
            그릴 수 없어요
          </Button>
        </div>
      )}
      <Feedback verdict={stuck && !done ? { ok: false, say: "더 갈 곳이 없어요. 처음부터 다시 그려 볼까요?" } : verdict} idle={path.length ? `남은 선 ${left.length}개` : "시작할 점을 눌러 보세요."} />
      <Next last={last} ready={done} onClick={() => next(misses * 1.5)} />
    </>
  );
}

export function LinkAsk({ item, last, next }: AskProps<LinkSet>) {
  const { misses, verdict, answer, done, clear } = useAnswer();
  const [left, setLeft] = useState(() => shuffle(item.groups.flatMap((g) => g.words)));
  const [on, setOn] = useState<string[]>([]);
  const found = item.groups.filter((g) => !left.includes(g.words[0]));
  const check = () => {
    const g = item.groups.find((g) => on.every((w) => g.words.includes(w)));
    if (!g) {
      const near = item.groups.some((g) => on.filter((w) => g.words.includes(w)).length === 3);
      return answer({ ok: false, say: near ? "아까워요. 하나만 바꾸면 돼요." : "이 네 낱말은 한 묶음이 아니에요." });
    }
    const rest = left.filter((w) => !on.includes(w));
    setLeft(rest);
    setOn([]);
    if (!rest.length) return answer({ ok: true, say: "네 묶음을 모두 찾았어요!" });
    clear();
    tock(660);
  };
  return (
    <>
      <div className="grid gap-1.5">
        {found.map((g) => (
          <div key={g.name} className="break-keep rounded-xl bg-emerald-50 px-4 py-2 text-emerald-900">
            <b>{g.name}</b>: {g.words.join(", ")}
            <div className="text-sm">{g.why}</div>
          </div>
        ))}
      </div>
      <div className="mt-2 grid grid-cols-4 gap-1.5 max-[360px]:grid-cols-3">
        {left.map((w) => (
          <button
            key={w}
            aria-pressed={on.includes(w)}
            onClick={() => setOn(on.includes(w) ? on.filter((x) => x !== w) : on.length < 4 ? [...on, w] : on)}
            className={`${tile(on.includes(w))} min-h-14 !px-1 text-[15px] leading-tight tracking-tight max-sm:text-sm`}
          >
            {w}
          </button>
        ))}
      </div>
      <Feedback verdict={verdict} idle={`낱말 네 개를 골라요. 지금 ${on.length}개를 골랐어요.`} />
      <CheckNext last={last} done={done} disabled={on.length !== 4} onCheck={check} onNext={() => next(misses * 0.4)} />
    </>
  );
}
