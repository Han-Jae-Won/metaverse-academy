"use client";

import { useState } from "react";
import { Lightbulb, RotateCcw, Undo2 } from "lucide-react";
import { checkMake, checkScale, combine, makeHint, moveScale, panText, type MakeQ, type MakeStep as Made, type Op, type Pan, type ScaleMove, type ScaleQ } from "@/lib/mathGames";
import { Feedback, NEXT, bad, tock, useAnswer } from "./cookParts";
import { Ask, Blank, CheckButton, KEY, NumberPad, Split, type StepProps } from "./MathParts";
import { Button } from "./Modal";

const OP_NAME: Record<Op, string> = { "+": "더하기", "−": "빼기", "×": "곱하기", "÷": "나누기" };
const TOOL = "inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-slate-700 enabled:hover:bg-slate-100 disabled:opacity-40";

type Card = { id: number; n: number };

/** Two cards and a sign become one card, until a single card is left. */
export function MakeStep({ q, onNext }: StepProps<MakeQ>) {
  const { misses, verdict, answer, clear, done } = useAnswer();
  const [past, setPast] = useState<{ cards: Card[]; steps: Made[] }[]>([{ cards: q.cards.map((n, id) => ({ id, n })), steps: [] }]);
  const [first, setFirst] = useState<number | null>(null);
  const [op, setOp] = useState<Op | null>(null);
  const [note, setNote] = useState("");
  const { cards, steps } = past[past.length - 1];
  const stuck = cards.length === 1 && !done;

  const back = (to: number) => {
    setPast(past.slice(0, to));
    setFirst(null);
    setOp(null);
    setNote("");
    if (cards.length === 1) clear();
  };
  const tap = (c: Card) => {
    setNote("");
    const a = cards.find((x) => x.id === first);
    if (!a || !op || a.id === c.id) {
      tock(520);
      return setFirst(a?.id === c.id && !op ? null : c.id);
    }
    const got = combine(a.n, op, c.n);
    if ("why" in got) {
      bad();
      setOp(null);
      setFirst(null);
      return setNote(got.why);
    }
    tock(700);
    const made: Card = { id: 10 + steps.length, n: got.r };
    const left = cards.flatMap((x) => (x.id === c.id ? [made] : x.id === a.id ? [] : [x]));
    setPast([...past, { cards: left, steps: [...steps, { a: a.n, op, b: c.n, r: got.r }] }]);
    setOp(null);
    setFirst(left.length > 1 ? made.id : null);
    if (left.length === 1) answer(checkMake(q, got.r, misses));
    else clear();
  };
  const idle = note || (first === null ? "먼저 숫자 카드 하나를 눌러요." : !op ? "이제 기호를 골라요." : "계산할 다른 카드를 눌러요.");

  return (
    <Split
      picture={
        <div className="rounded-3xl bg-fuchsia-50 px-4 py-4 text-center short:py-2">
          <p className="text-sm font-semibold text-slate-700">카드를 모두 한 번씩 써서</p>
          <p className="text-5xl font-bold tabular-nums text-accent short:text-4xl">{q.target}</p>
          <ul className="mt-2 min-h-[4.5rem] text-[15px] font-semibold tabular-nums leading-6 text-slate-700 short:min-h-0" aria-label="지금까지 계산">
            {steps.map((s, i) => (
              <li key={i}>
                {s.a} {s.op} {s.b} = {s.r}
              </li>
            ))}
          </ul>
        </div>
      }
    >
      <div className="grid grid-cols-4 gap-2" role="group" aria-label="숫자 카드">
        {cards.map((c) => (
          <button
            key={c.id}
            data-card={c.id}
            disabled={done || stuck}
            onClick={() => tap(c)}
            aria-pressed={first === c.id}
            className={`h-20 rounded-2xl border-2 text-3xl font-bold tabular-nums transition short:h-14 ${done ? "border-emerald-700 bg-emerald-50 text-emerald-900" : first === c.id ? "border-accent bg-accent text-white" : "border-slate-300 bg-white text-ink enabled:hover:border-accent"}`}
          >
            {c.n}
          </button>
        ))}
      </div>
      <div className="mt-2 grid grid-cols-4 gap-2" role="group" aria-label="기호">
        {q.ops.map((o) => (
          <button
            key={o}
            data-op={o}
            disabled={done || stuck || first === null}
            onClick={() => {
              tock();
              setOp(o);
            }}
            aria-pressed={op === o}
            aria-label={OP_NAME[o]}
            className={op === o ? `${KEY} !bg-ink !text-white` : `${KEY} text-2xl`}
          >
            {o}
          </button>
        ))}
      </div>
      <Feedback verdict={verdict} idle={idle} />
      {done ? (
        <Button onClick={() => onNext(misses)} className={NEXT}>
          다음
        </Button>
      ) : (
        <div className="mt-1 flex flex-wrap justify-between">
          <button disabled={past.length < 2} onClick={() => back(past.length - 1)} className={TOOL}>
            <Undo2 size={18} /> 한 번 되돌리기
          </button>
          <button disabled={past.length < 2} onClick={() => back(1)} className={TOOL}>
            <RotateCcw size={18} /> 처음으로
          </button>
          <button
            onClick={() => {
              back(1);
              answer({ ok: false, say: makeHint(q) });
            }}
            className={TOOL}
          >
            <Lightbulb size={18} /> 힌트
          </button>
        </div>
      )}
    </Split>
  );
}

/** Weights as they lie on a pan: fives and ones. */
function PanArt({ pan, x }: { pan: Pan; x: number }) {
  const things = [...Array<string>(pan.box).fill("□"), ...Array<string>(Math.floor(pan.one / 5)).fill("5"), ...Array<string>(pan.one % 5).fill("1")];
  const rows: string[][] = [];
  for (let i = 0; i < things.length; i += 5) rows.push(things.slice(i, i + 5));
  return (
    <g transform={`translate(${x} 0)`}>
      {rows.map((row, r) =>
        row.map((t, i) => {
          const cx = (i - (row.length - 1) / 2) * 25;
          const cy = 104 - r * 25;
          return t === "□" ? (
            <g key={`${r}${i}`}>
              <rect x={cx - 11.5} y={cy - 11.5} width={23} height={23} rx={3} fill="#c98a4b" stroke="#8d5a2b" strokeWidth={1.5} />
              <text x={cx} y={cy + 5.5} textAnchor="middle" fontSize={15} fontWeight={700} fill="#fff">
                ?
              </text>
            </g>
          ) : (
            <g key={`${r}${i}`}>
              <circle cx={cx} cy={cy} r={t === "5" ? 11.5 : 9} fill={t === "5" ? "#46606e" : "#7d95a1"} />
              <text x={cx} y={cy + 4.5} textAnchor="middle" fontSize={12.5} fontWeight={700} fill="#fff">
                {t}
              </text>
            </g>
          );
        }),
      )}
      <path d="M-68 118H68L56 128H-56Z" fill="#b98a3c" />
    </g>
  );
}

const rowsOn = (p: Pan) => Math.max(1, Math.ceil((p.box + Math.floor(p.one / 5) + (p.one % 5)) / 5));

/** `rows` is the height at the start of the question, so the picture keeps its size while things are taken off. */
function ScaleArt({ left, right, rows }: { left: Pan; right: Pan; rows: number }) {
  const top = 88 - (rows - 1) * 25;
  return (
    <svg viewBox={`0 ${top} 320 ${162 - top}`} className="mx-auto block w-full max-w-md" role="img" aria-label={`저울이 평평해요. 왼쪽 ${panText(left)}, 오른쪽 ${panText(right)}`}>
      <PanArt pan={left} x={80} />
      <PanArt pan={right} x={240} />
      <path d="M80 128V138H240V128" fill="none" stroke="#6b4f1d" strokeWidth={6} strokeLinejoin="round" />
      <path d="M160 134L174 154H146Z" fill="#6b4f1d" />
      <rect x={118} y={153} width={84} height={7} rx={4} fill="#6b4f1d" />
    </svg>
  );
}

export function ScaleStep({ q, onNext }: StepProps<ScaleQ>) {
  const { misses, verdict, answer, clear, done } = useAnswer();
  const [pans, setPans] = useState({ left: q.left, right: q.right });
  const [note, setNote] = useState("");
  const [value, setValue] = useState("");
  const move = (m: ScaleMove) => {
    const got = moveScale(pans, m);
    clear();
    if ("why" in got) {
      bad();
      return setNote(got.why);
    }
    tock(620);
    setNote("");
    setPans(got);
  };
  const moves: [string, ScaleMove][] = [
    ["추 −1", { take: "one", n: 1 }],
    ["추 −5", { take: "one", n: 5 }],
    ...(q.right.box ? [["상자 −1", { take: "box", n: 1 }] as [string, ScaleMove]] : []),
    ...(q.left.box > 1 ? [2, 3, 4].map((n): [string, ScaleMove] => [`÷ ${n}`, { split: n }]) : []),
  ];
  const alone = pans.left.box === 1 && !pans.left.one && !pans.right.box;
  return (
    <Split
      picture={
        <div className="rounded-3xl bg-fuchsia-50 px-3 py-3 short:py-1">
          <ScaleArt {...pans} rows={Math.max(rowsOn(q.left), rowsOn(q.right))} />
          <p className="mt-1 text-center text-lg font-bold tabular-nums text-ink">
            {panText(pans.left)} = {panText(pans.right)}
          </p>
        </div>
      }
    >
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-600">양쪽에서 똑같이</span>
        <button
          disabled={done || pans.left === q.left}
          onClick={() => {
            setPans({ left: q.left, right: q.right });
            setNote("");
            clear();
          }}
          className={TOOL}
        >
          <RotateCcw size={18} /> 처음으로
        </button>
      </div>
      <div className="flex gap-1.5" role="group" aria-label="양쪽에서 똑같이">
        {moves.map(([name, m]) => (
          <button key={name} data-move={name} disabled={done} onClick={() => move(m)} className={`${KEY} min-w-0 flex-1 whitespace-nowrap px-0.5 !text-[13px] sm:!text-base short:!text-[13px]`}>
            {name}
          </button>
        ))}
      </div>
      <p className="mt-2 flex items-center gap-2 text-lg font-bold text-ink">
        상자 하나의 무게는 <Blank value={value} ok={done} />
      </p>
      <NumberPad
        value={value}
        onChange={(v) => {
          setValue(v);
          clear();
        }}
        disabled={done}
      />
      <Feedback verdict={verdict} idle={note || (alone ? "상자가 하나만 남았어요. 반대쪽 추를 모두 더해 봐요." : "상자 하나만 남을 때까지 덜어 내 봐요.")} />
      <CheckButton done={done} disabled={!value || !!verdict} onCheck={() => answer(checkScale(q, Number(value), misses))} onNext={() => onNext(misses)} />
    </Split>
  );
}
