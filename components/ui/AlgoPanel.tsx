"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Pause, Play, SkipForward } from "lucide-react";
import {
  FLAG, GRID_H, GRID_W, HOME, SHOWS, SORTS, STARTS, byHalves, findWay, oneByOne, randomWalls, sortMoments, startOrder,
  type ShowId, type SortId, type StartId,
} from "@/lib/algoShow";
import { SHOW_REWARD, useCodeNotes } from "@/lib/codeNotes";
import { LastStep, Note } from "./AiParts";
import { Button, Modal } from "./Modal";

/** Sorting, searching and finding a way, played out step by step. */
export function AlgoPanel() {
  const [tab, setTab] = useState<ShowId>("sort");
  const done = useCodeNotes((s) => s.shows);
  return (
    <Modal title="눈으로 보는 알고리즘" wide>
      <div className="mb-4 grid grid-cols-3 gap-1 rounded-2xl bg-slate-100 p-1" role="tablist">
        {SHOWS.map((s) => (
          <button
            key={s.id}
            role="tab"
            aria-selected={tab === s.id}
            onClick={() => setTab(s.id)}
            className={`flex min-h-11 items-center justify-center gap-1 rounded-xl text-[15px] font-semibold ${tab === s.id ? "bg-white text-ink shadow-sm" : "text-slate-600 hover:text-ink"}`}
          >
            {done.includes(s.id) && <Check size={15} strokeWidth={3} aria-label="문제 맞힘" />}
            {s.name}
          </button>
        ))}
      </div>
      {tab === "sort" ? <SortShow /> : tab === "search" ? <SearchShow /> : <WayShow />}
      <Ask key={tab} id={tab} />
    </Modal>
  );
}

/** Counts from 0 to `last` on its own while playing. Changing `key` starts over. */
function useSteps(last: number, ms: number, key: unknown) {
  const [at, setAt] = useState(0);
  const [on, setOn] = useState(false);
  useEffect(() => {
    setAt(0);
    setOn(false);
  }, [key]);
  useEffect(() => {
    if (!on) return;
    const t = setInterval(() => setAt((n) => Math.min(last, n + 1)), ms);
    return () => clearInterval(t);
  }, [on, ms, last]);
  useEffect(() => {
    if (at >= last) setOn(false);
  }, [at, last]);
  const ended = at >= last;
  return {
    at: Math.min(at, last),
    on,
    ended,
    toggle: () => {
      if (ended) setAt(0);
      setOn(ended || !on);
    },
    next: () => (setOn(false), setAt(Math.min(last, at + 1))),
  };
}

function Controls({ s, label = "시작" }: { s: ReturnType<typeof useSteps>; label?: string }) {
  return (
    <div className="mt-3 flex gap-2">
      <Button onClick={s.toggle} className="flex min-w-32 items-center justify-center gap-1.5">
        {s.on ? <Pause size={17} /> : <Play size={17} />}
        {s.on ? "멈추기" : s.ended ? "다시 보기" : s.at ? "이어 보기" : label}
      </Button>
      <Button variant="ghost" onClick={s.next} disabled={s.ended} className="flex items-center gap-1.5">
        <SkipForward size={17} /> 한 단계
      </Button>
    </div>
  );
}

const pill = (on: boolean) => `min-h-10 rounded-full px-3.5 text-sm font-semibold pointer-coarse:min-h-11 ${on ? "bg-ink text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`;
const BARS = 14;

function SortShow() {
  const [kind, setKind] = useState<SortId>("bubble");
  const [order, setOrder] = useState<StartId>("mixed");
  const [start, setStart] = useState(() => startOrder("mixed", BARS));
  const all = useMemo(() => Object.fromEntries(SORTS.map((s) => [s.id, sortMoments(s.id, start)])) as Record<SortId, ReturnType<typeof sortMoments>>, [start]);
  const moments = all[kind];
  const s = useSteps(moments.length - 1, 170, moments);
  const now = moments[s.at];
  const sort = SORTS.find((x) => x.id === kind)!;
  return (
    <div className="gap-6 sm:grid sm:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
      <div>
        <div className="relative h-48 overflow-hidden rounded-2xl bg-slate-100 sm:h-60 short:h-36" role="img" aria-label={`막대 순서: ${now.nums.join(", ")}`}>
          {/* each bar keeps its own element, so it glides to its new place */}
          {Array.from({ length: BARS }, (_, i) => i + 1).map((n) => {
            const i = now.nums.indexOf(n);
            const tone = s.ended ? "bg-emerald-600" : now.hot.includes(i) ? "bg-accent" : "bg-slate-400";
            return (
              <div
                key={n}
                className={`absolute bottom-0 rounded-t-md transition-[left,background-color] duration-150 motion-reduce:transition-none ${tone}`}
                style={{ left: `${(i / BARS) * 96 + 2.4}%`, width: `${96 / BARS - 1}%`, height: `${(n / BARS) * 90 + 4}%` }}
              />
            );
          })}
        </div>
        <Controls s={s} label="정렬 시작" />
      </div>
      <div className="mt-4 sm:mt-0">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="방법">
          {SORTS.map((x) => (
            <button key={x.id} onClick={() => setKind(x.id)} aria-pressed={kind === x.id} className={pill(kind === x.id)}>
              {x.name}
            </button>
          ))}
        </div>
        <p className="mt-3 break-keep text-[15px] text-slate-700">{sort.line}</p>
        <p className="mt-2 text-lg font-bold tabular-nums text-ink">
          견주기 {now.compares}번 · 옮기기 {now.moves}번
        </p>
        <p className="mb-1.5 mt-4 text-sm font-semibold text-slate-700">막대 놓기</p>
        <div className="flex flex-wrap gap-1.5">
          {STARTS.map((x) => (
            <button
              key={x.id}
              onClick={() => {
                setOrder(x.id);
                setStart(startOrder(x.id, BARS));
              }}
              aria-pressed={order === x.id}
              className={pill(order === x.id)}
            >
              {x.name}
            </button>
          ))}
        </div>
        {s.ended && (
          <table className="rise mt-4 w-full text-left text-sm">
            <caption className="mb-1 text-left font-semibold text-slate-700">같은 막대에서 견주는 횟수</caption>
            <tbody>
              {SORTS.map((x) => (
                <tr key={x.id} className={x.id === kind ? "font-bold text-ink" : "text-slate-700"}>
                  <td className="py-0.5">{x.name}</td>
                  <td className="text-right tabular-nums">{all[x.id].at(-1)!.compares}번</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

const MOST = 100;
function SearchShow() {
  const [target, setTarget] = useState(77);
  const looks = useMemo(() => ({ one: oneByOne(MOST, target), half: byHalves(MOST, target) }), [target]);
  // both take one look at the same moment, until the slower one is there too
  const s = useSteps(Math.max(looks.one.length, looks.half.length), 260, looks);
  return (
    <div>
      <label className="flex flex-wrap items-center gap-x-3 gap-y-1 font-semibold text-ink">
        숨긴 숫자 <span className="w-9 text-lg tabular-nums text-accent">{target}</span>
        <input type="range" min={1} max={MOST} value={target} onChange={(e) => setTarget(+e.target.value)} className="h-11 min-w-40 flex-1 accent-[var(--color-accent)]" />
      </label>
      <div className="mt-2 grid gap-5 sm:grid-cols-2">
        {([["하나씩 차례로", looks.one], ["반씩 줄이기", looks.half]] as const).map(([name, list]) => {
          const n = Math.min(s.at, list.length);
          const look = n ? list[n - 1] : null;
          const found = n === list.length && n > 0;
          const seen = new Set(list.slice(0, n).map((l) => l.at));
          return (
            <div key={name}>
              <p className="mb-1.5 flex justify-between font-bold text-ink">
                {name}
                <span className={`tabular-nums ${found ? "text-emerald-700" : "text-slate-600"}`}>{found ? `${n}번 만에 찾음` : `${n}번`}</span>
              </p>
              <div className="grid grid-cols-10 gap-[3px]" aria-hidden>
                {Array.from({ length: MOST }, (_, i) => i + 1).map((c) => {
                  const out = look && (c < look.low || c > look.high);
                  const tone = c === look?.at ? (found ? "bg-emerald-600 text-white" : "bg-accent text-white") : seen.has(c) ? "bg-slate-300 text-slate-600" : out ? "bg-slate-50 text-slate-300" : "bg-slate-100 text-slate-600";
                  return (
                    <span key={c} className={`flex h-6 items-center justify-center rounded text-[11px] font-semibold tabular-nums sm:h-7 short:h-5 ${tone}`}>
                      {c}
                    </span>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      <Controls s={s} label="찾기 시작" />
    </div>
  );
}

function WayShow() {
  const [walls, setWalls] = useState<ReadonlySet<number>>(() => randomWalls());
  const ways = useMemo(() => ({ bfs: findWay(walls, "bfs"), dfs: findWay(walls, "dfs") }), [walls]);
  const s = useSteps(Math.max(ways.bfs.seen.length, ways.dfs.seen.length), 110, walls);
  const flip = (c: number) => {
    if (c === HOME || c === FLAG) return;
    const next = new Set(walls);
    if (!next.delete(c)) next.add(c);
    setWalls(next);
  };
  return (
    <div>
      <p className="mb-3 break-keep text-[15px] text-slate-700">집에서 깃발까지 가는 길을 두 방법이 함께 찾아요. 왼쪽 지도의 칸을 누르면 벽을 세우거나 치울 수 있어요.</p>
      <div className="grid gap-5 sm:grid-cols-2">
        {([["가까운 곳부터 (BFS)", ways.bfs], ["한 길로 끝까지 (DFS)", ways.dfs]] as const).map(([name, way], side) => {
          const n = Math.min(s.at, way.seen.length);
          const seen = new Set(way.seen.slice(0, n));
          const over = n === way.seen.length;
          const path = new Set(over ? way.path : []);
          return (
            <div key={name}>
              <p className="mb-1.5 flex justify-between gap-2 font-bold text-ink">
                {name}
                <span className={`shrink-0 tabular-nums ${over && way.path ? "text-emerald-700" : "text-slate-600"}`}>{!over ? `${n}칸 살핌` : way.path ? `${way.path.length - 1}걸음` : "길이 없어요"}</span>
              </p>
              <div className="grid gap-[3px]" style={{ gridTemplateColumns: `repeat(${GRID_W}, minmax(0, 1fr))` }}>
                {Array.from({ length: GRID_W * GRID_H }, (_, c) => {
                  const tone = walls.has(c) ? "bg-slate-600" : path.has(c) ? "bg-emerald-600" : seen.has(c) ? "bg-amber-200" : "bg-slate-100";
                  const cell = `flex aspect-square items-center justify-center rounded text-base leading-none ${tone}`;
                  const what = c === HOME ? "🏠" : c === FLAG ? "🚩" : "";
                  return side ? (
                    <span key={c} className={cell} aria-hidden>
                      {what}
                    </span>
                  ) : (
                    <button key={c} onClick={() => flip(c)} disabled={!!what} aria-label={what ? (c === HOME ? "집" : "깃발") : `${Math.floor(c / GRID_W) + 1}줄 ${(c % GRID_W) + 1}칸 ${walls.has(c) ? "벽" : "빈칸"}`} className={cell}>
                      {what}
                    </button>
                  );
                })}
              </div>
              <p className="mt-1.5 text-sm text-slate-600">{over ? `${way.seen.length}칸을 살펴봤어요` : "\u00a0"}</p>
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap items-end gap-2">
        <Controls s={s} label="길 찾기 시작" />
        <Button variant="ghost" onClick={() => setWalls(randomWalls())}>
          새 지도
        </Button>
      </div>
    </div>
  );
}

function Ask({ id }: { id: ShowId }) {
  const q = SHOWS.find((s) => s.id === id)!;
  const done = useCodeNotes((s) => s.shows.includes(id));
  const [coins, setCoins] = useState(0);
  return (
    <div className="mt-6 border-t border-slate-200 pt-5">
      {done ? (
        <Note ok>
          <b>{q.ask}</b>
          <br />
          {q.choices[q.answer]}. {q.learned}
          {coins > 0 && <b> 코인 +{coins}</b>}
        </Note>
      ) : (
        <>
          <LastStep q={q} onDone={() => setCoins(useCodeNotes.getState().finishShow(id))} />
          <p className="mt-2 text-sm text-slate-600">처음 맞히면 코인 {SHOW_REWARD}개를 받아요.</p>
        </>
      )}
    </div>
  );
}
