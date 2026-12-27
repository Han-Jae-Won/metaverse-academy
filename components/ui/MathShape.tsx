"use client";

import { useState } from "react";
import { checkCount, checkMirror, checkView, isGivenSide, type BlocksQ, type MirrorQ } from "@/lib/mathGames";
import { Feedback, tock, useAnswer } from "./cookParts";
import { Ask, Blank, CheckButton, NumberPad, Split, type StepProps } from "./MathParts";

const MIRROR_ASK = { side: "왼쪽 그림이 거울에 비치면?", up: "위쪽 그림이 물에 비치면?", both: "거울 두 장에 비치면?" };

export function MirrorStep({ q, onNext }: StepProps<MirrorQ>) {
  const { misses, verdict, answer, clear, done } = useAnswer();
  const [painted, setPainted] = useState<number[]>([]);
  const cells = Array.from({ length: q.cols * q.rows }, (_, i) => i);
  // after a second miss the cells that are wrong are marked
  const show = misses >= 2 && !!verdict && !done;
  return (
    <Split
      picture={
        <div className="relative mx-auto w-full" style={{ maxWidth: `min(100%, ${q.cols * 3.25}rem, calc((100dvh - 23rem) * ${q.cols / q.rows}))`, minWidth: `${q.cols * 2.25}rem` }}>
          <div className="grid gap-[3px]" style={{ gridTemplateColumns: `repeat(${q.cols}, minmax(0, 1fr))` }} role="group" aria-label={`${q.rows}줄 ${q.cols}칸 모눈`}>
            {cells.map((c) => {
              const name = `${Math.floor(c / q.cols) + 1}줄 ${(c % q.cols) + 1}칸`;
              if (isGivenSide(q, c)) return <span key={c} className={`aspect-square rounded-md ${q.given.includes(c) ? "bg-accent" : "bg-slate-200/70"}`} />;
              const on = painted.includes(c);
              const wrong = show && on !== q.want.includes(c);
              return (
                <button
                  key={c}
                  data-cell={c}
                  disabled={done}
                  aria-pressed={on}
                  aria-label={name}
                  onClick={() => {
                    tock(on ? 380 : 560);
                    setPainted(on ? painted.filter((x) => x !== c) : [...painted, c]);
                    clear();
                  }}
                  className={`aspect-square rounded-md border transition-colors ${on ? "border-fuchsia-700 bg-fuchsia-400" : "border-slate-300 bg-white enabled:hover:bg-fuchsia-100"} ${wrong ? "ring-[3px] ring-inset ring-amber-500" : ""}`}
                />
              );
            })}
          </div>
          {q.axis !== "up" && <span aria-hidden className="absolute -inset-y-1.5 left-1/2 -translate-x-1/2 border-l-[3px] border-dashed border-ink" />}
          {q.axis !== "side" && <span aria-hidden className="absolute -inset-x-1.5 top-1/2 -translate-y-1/2 border-t-[3px] border-dashed border-ink" />}
        </div>
      }
    >
      <Ask>{MIRROR_ASK[q.axis]}</Ask>
      <Feedback verdict={verdict} idle="흰 칸을 눌러 칠해요. 다시 누르면 지워져요." />
      <CheckButton done={done} disabled={!painted.length || !!verdict} onCheck={() => answer(checkMirror(q, painted))} onNext={() => onNext(misses)} />
    </Split>
  );
}

const W = 30;
const HALF = W * 0.55;
const TALL = 32;

/** Cubes drawn from the front right corner, back ones first. */
function BlocksArt({ q, layers }: { q: BlocksQ; layers: boolean }) {
  const n = q.heights.length;
  const at = (x: number, y: number, z: number): [number, number] => [(x - y) * W, (x + y) * HALF - z * TALL];
  const poly = (...p: [number, number][]) => p.map((c) => c.join(",")).join(" ");
  const top = (x: number, y: number, z: number) => poly(at(x, y, z), at(x + 1, y, z), at(x + 1, y + 1, z), at(x, y + 1, z));
  const order = q.heights.flatMap((row, y) => row.map((h, x) => ({ x, y, h }))).sort((a, b) => a.x + a.y - b.x - b.y);
  const high = Math.max(...q.heights.flat());
  const y0 = -high * TALL - 6;
  const y1 = n * 2 * HALF + 26;
  const half = n * W + 14;
  const sides = q.ask !== "count";
  return (
    <svg viewBox={`${-half} ${y0} ${half * 2} ${y1 - y0}`} className="mx-auto block max-h-[26dvh] sm:max-h-[34dvh] w-full short:max-h-[60dvh]" role="img" aria-label="쌓기나무 그림">
      {order.map(({ x, y }) => (
        <polygon key={`f${x}${y}`} points={top(x, y, 0)} fill="#f3edf5" stroke="#b9a9bf" strokeWidth={1} />
      ))}
      {order.map(({ x, y, h }) => (
        <g key={`${x}${y}`} stroke="#6d4a1f" strokeWidth={1.4} strokeLinejoin="round">
          {Array.from({ length: h }, (_, z) => (
            <g key={z}>
              <polygon points={poly(at(x, y + 1, z), at(x + 1, y + 1, z), at(x + 1, y + 1, z + 1), at(x, y + 1, z + 1))} fill="#d9a25c" />
              <polygon points={poly(at(x + 1, y, z), at(x + 1, y + 1, z), at(x + 1, y + 1, z + 1), at(x + 1, y, z + 1))} fill="#b87f3d" />
              <polygon points={top(x, y, z + 1)} fill="#f2cd92" />
            </g>
          ))}
        </g>
      ))}
      {layers &&
        order
          .filter((c) => c.h)
          .map(({ x, y, h }) => {
            const [cx, cy] = at(x + 0.5, y + 0.5, h);
            return (
              <text key={`n${x}${y}`} x={cx} y={cy + 6} textAnchor="middle" fontSize={17} fontWeight={800} fill="#5b2350">
                {h}
              </text>
            );
          })}
      {sides &&
        (["front", "side"] as const).map((s) => {
          const [cx, cy] = s === "front" ? at(n / 2, n, 0) : at(n, n / 2, 0);
          const e = s === "front" ? -1 : 1;
          const on = q.ask === s;
          return (
            <text key={s} x={cx + e * 14} y={cy + 20} textAnchor={e < 0 ? "end" : "start"} fontSize={14} fontWeight={on ? 800 : 500} fill={on ? "#9b3d86" : "#64748b"}>
              {s === "front" ? "앞 ↗" : "↖ 옆"}
            </text>
          );
        })}
    </svg>
  );
}

export function BlocksStep(p: StepProps<BlocksQ>) {
  return p.q.ask === "count" ? <CountStep {...p} /> : <ViewStep {...p} />;
}

function CountStep({ q, onNext }: StepProps<BlocksQ>) {
  const { misses, verdict, answer, clear, done } = useAnswer();
  const [value, setValue] = useState("");
  return (
    <Split
      picture={
        <div className="rounded-3xl bg-fuchsia-50 p-3">
          <BlocksArt q={q} layers={done || misses > 1} />
        </div>
      }
    >
      <p className="flex flex-wrap items-center gap-2 text-lg font-bold text-ink">
        쌓기나무는 모두 <Blank value={value} ok={done} /> 개
      </p>
      <NumberPad
        value={value}
        onChange={(v) => {
          setValue(v);
          clear();
        }}
        disabled={done}
      />
      <Feedback verdict={verdict} idle="아래에 가려진 나무도 세요. 빈자리는 바닥이 보여요." />
      <CheckButton done={done} disabled={!value || !!verdict} onCheck={() => answer(checkCount(q, Number(value), misses))} onNext={() => onNext(misses)} />
    </Split>
  );
}

function ViewStep({ q, onNext }: StepProps<BlocksQ>) {
  const { misses, verdict, answer, clear, done } = useAnswer();
  const n = q.heights.length;
  const [view, setView] = useState<number[]>(() => Array(n).fill(0));
  const name = q.ask === "front" ? "앞" : "오른쪽 옆";
  return (
    <Split
      picture={
        <div className="rounded-3xl bg-fuchsia-50 p-3">
          <BlocksArt q={q} layers={done || misses > 1} />
        </div>
      }
    >
      <div className="flex items-center gap-4">
        <div className="min-w-0 flex-1">
          <Ask>
            <span className="text-accent">{name}</span>에서 보면 어떤 모양일까요?
          </Ask>
          <p className="mt-1 break-keep text-sm text-slate-600">칸을 누르면 그 높이까지 쌓여요. 맨 위 칸을 다시 누르면 한 층 내려가요.</p>
        </div>
        <div className="grid w-36 shrink-0 gap-1" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }} role="group" aria-label={`${name}에서 본 모양`}>
          {[3, 2, 1].flatMap((level) =>
            view.map((h, col) => (
              <button
                key={`${level}${col}`}
                data-view={`${col}-${level}`}
                disabled={done}
                aria-pressed={h >= level}
                aria-label={`${col + 1}번째 줄 ${level}층`}
                onClick={() => {
                  tock(400 + level * 80);
                  setView(view.map((v, i) => (i === col ? (v === level ? level - 1 : level) : v)));
                  clear();
                }}
                className={`h-11 rounded-md border-2 transition-colors ${h >= level ? "border-[#6d4a1f] bg-[#d9a25c]" : "border-slate-300 bg-white enabled:hover:bg-fuchsia-100"}`}
              />
            )),
          )}
        </div>
      </div>
      <Feedback verdict={verdict} idle="줄마다 가장 높은 곳이 몇 층인지 봐요." />
      <CheckButton done={done} disabled={!view.some(Boolean) || !!verdict} onCheck={() => answer(checkView(q, view, misses))} onNext={() => onNext(misses)} />
    </Split>
  );
}
