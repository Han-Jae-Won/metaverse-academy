"use client";

import { useState, type PointerEvent } from "react";
import { ArrowDownUp } from "lucide-react";
import type { FeedItem } from "@/lib/feeds";

const num = (n: number, digits = n < 100 ? 2 : 0) => n.toLocaleString("ko-KR", { maximumFractionDigits: digits });
const shortDay = (d: string) => `${Number(d.slice(5, 7))}월 ${Number(d.slice(8))}일`;

/** A currency calculator, the last month as a line, and the list to choose from. */
export function MoneyView({ items }: { items: FeedItem[] }) {
  const [n, setN] = useState(0);
  const [toWon, setToWon] = useState(true);
  const [typed, setTyped] = useState("10");
  const it = items[n] ?? items[0];
  const rate = it.rate;
  if (!rate) return null;
  const amount = Number(typed) || 0;
  const name = it.title.replace(/^\S+ /, "");
  const flip = () => {
    setToWon(!toWon);
    setTyped(toWon ? "10000" : "10");
  };
  const per = rate.code === "JPY" ? 100 : 1;
  return (
    <div className="grid gap-4 md:grid-cols-[17rem_1fr]">
      <div className="grid grid-cols-3 content-start gap-1.5 md:grid-cols-1">
        {items.map((x, i) => (
          <button
            key={x.title}
            onClick={() => setN(i)}
            aria-pressed={i === n}
            className={`min-h-14 rounded-xl border-2 px-2.5 py-1.5 text-left transition md:flex md:min-h-11 md:items-center md:justify-between ${i === n ? "border-accent bg-accent/5" : "border-slate-200 hover:border-slate-300"}`}
          >
            <span className="block truncate text-xs font-semibold text-slate-600 md:text-sm">
              {x.title}
              {x.rate?.code === "JPY" && " 100"}
            </span>
            <span className="block font-bold tabular-nums text-ink">{x.sub?.split("= ")[1]}</span>
          </button>
        ))}
      </div>
      <section className="min-w-0">
        <div className="rounded-2xl bg-slate-100 p-4">
          <label className="block text-sm font-semibold text-slate-600" htmlFor="money-amount">
            {toWon ? `${name} → 원` : `원 → ${name}`}
          </label>
          <div className="mt-1 flex items-center gap-2">
            <input
              id="money-amount"
              inputMode="decimal"
              value={typed}
              onChange={(e) => setTyped(e.target.value.replace(/[^\d.]/g, "").slice(0, 10))}
              className="min-h-12 w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3 text-xl font-bold tabular-nums text-ink"
            />
            <span className="w-11 shrink-0 font-bold text-ink">{toWon ? rate.code : "원"}</span>
            <button onClick={flip} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-accent hover:bg-slate-50" aria-label="거꾸로 바꾸기">
              <ArrowDownUp size={20} />
            </button>
          </div>
          <p aria-live="polite" className="mt-3 text-3xl font-bold tabular-nums tracking-tight text-ink [overflow-wrap:anywhere]">
            {toWon ? `${num(amount * rate.krw)}원` : `${num(amount / rate.krw)} ${rate.code}`}
          </p>
        </div>
        {it.history && it.history.length > 5 && <MonthLine key={rate.code} points={it.history.map((p) => ({ date: p.date, won: p.krw * per }))} label={`${per === 1 ? "1" : per} ${rate.code}`} />}
      </section>
    </div>
  );
}

const W = 520;
const H = 150;
const PAD = { l: 6, r: 6, t: 26, b: 24 };

/** One line, so its title names it; touch or hover reads a day. */
function MonthLine({ points, label }: { points: { date: string; won: number }[]; label: string }) {
  const [at, setAt] = useState<number | null>(null);
  const values = points.map((p) => p.won);
  const [min, max] = [Math.min(...values), Math.max(...values)];
  const x = (i: number) => PAD.l + (i / (points.length - 1)) * (W - PAD.l - PAD.r);
  const y = (v: number) => PAD.t + (1 - (v - min) / (max - min || 1)) * (H - PAD.t - PAD.b);
  const last = points.length - 1;
  const read = (e: PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const share = (((e.clientX - box.left) / box.width) * W - PAD.l) / (W - PAD.l - PAD.r);
    setAt(Math.max(0, Math.min(last, Math.round(share * last))));
  };
  const now = points[at ?? last];
  const change = points[last].won - points[0].won;
  const percent = Math.abs((change / points[0].won) * 100);
  return (
    <figure className="mt-4">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-3">
        <span className="font-bold text-ink">최근 한 달, {label}의 값</span>
        <span className="text-sm tabular-nums text-slate-600">
          {shortDay(now.date)} <b className="text-ink">{num(now.won)}원</b>
        </span>
      </figcaption>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="mt-1 w-full touch-pan-y select-none"
        role="img"
        aria-label={`${shortDay(points[0].date)} ${num(points[0].won)}원에서 ${shortDay(points[last].date)} ${num(points[last].won)}원. 가장 낮을 때 ${num(min)}원, 가장 높을 때 ${num(max)}원`}
        onPointerMove={read}
        onPointerDown={read}
        onPointerLeave={() => setAt(null)}
      >
        {[max, min].map((v, i) => (
          <g key={i}>
            <line x1={PAD.l} x2={W - PAD.r} y1={y(v)} y2={y(v)} stroke="#e2e8f0" />
            <text x={PAD.l} y={y(v) + (i ? 17 : -8)} fontSize="13" fill="#475569">
              {i ? "가장 낮을 때" : "가장 높을 때"} {num(v)}원
            </text>
          </g>
        ))}
        <polyline points={points.map((p, i) => `${x(i)},${y(p.won)}`).join(" ")} fill="none" stroke="var(--color-accent)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        {at !== null && <line x1={x(at)} x2={x(at)} y1={PAD.t} y2={H - PAD.b} stroke="#94a3b8" />}
        <circle cx={x(at ?? last)} cy={y(now.won)} r="5" fill="var(--color-accent)" stroke="#fff" strokeWidth="2" />
      </svg>
      <p className="break-keep text-sm text-slate-600">
        {percent < 0.1 ? "한 달 전과 거의 같아요." : `한 달 전보다 ${percent.toFixed(1)}% ${change > 0 ? "올랐어요. 여행 가서 쓰기에는 조금 비싸졌어요." : "내렸어요. 여행 가서 쓰기에는 조금 싸졌어요."}`}
      </p>
    </figure>
  );
}
