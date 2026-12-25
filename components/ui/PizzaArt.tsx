"use client";

import type { ReactNode } from "react";
import type { Frac as FracValue, Topping } from "@/lib/pizzaMath";

/** A fraction set the way it is written by hand: top, line, bottom. */
export function Frac({ n, d, big }: FracValue & { big?: boolean }) {
  return (
    <span role="img" aria-label={`${d}분의 ${n}`} className={`mx-0.5 inline-flex flex-col items-center align-middle font-bold leading-none tabular-nums ${big ? "text-[22px]" : "text-[0.92em]"}`}>
      <span className="px-1 pb-[2px]">{n}</span>
      <span className="w-full border-t-2 border-current px-1 pt-[2px] text-center">{d}</span>
    </span>
  );
}

/** Text with every "3/4" set as a fraction. */
export function MathText({ children, big }: { children: string; big?: boolean }) {
  return (
    <>
      {children.split(/(\d+\/\d+)/).map((part, i): ReactNode => {
        if (i % 2 === 0) return part;
        const [n, d] = part.split("/").map(Number);
        return <Frac key={i} n={n} d={d} big={big} />;
      })}
    </>
  );
}

const at = (deg: number, r: number): [number, number] => [Math.sin((deg * Math.PI) / 180) * r, -Math.cos((deg * Math.PI) / 180) * r];
const wedge = (a: number, b: number, r: number) => {
  const [x0, y0] = at(a, r);
  const [x1, y1] = at(b, r);
  return `M0 0L${x0} ${y0}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${x1} ${y1}Z`;
};

function ToppingMark({ kind, x, y, turn }: { kind: Topping; x: number; y: number; turn: number }) {
  if (kind === "pepperoni")
    return (
      <g transform={`translate(${x} ${y})`}>
        <circle r={10} fill="#a93226" />
        <circle r={8} fill="#c8432f" />
        <circle cx={-3} cy={-2} r={1.4} fill="#e27a5c" />
        <circle cx={3} cy={3} r={1.2} fill="#e27a5c" />
      </g>
    );
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      <path d="M-3 0h6v8a3 3 0 0 1-6 0Z" fill="#f7efe0" stroke="#8a6a4c" strokeWidth={1.4} />
      <path d="M-11 2C-11-7-5-10 0-10S11-7 11 2C6 4-6 4-11 2Z" fill="#c9a37c" stroke="#8a6a4c" strokeWidth={1.4} />
    </g>
  );
}

function toppingSpots(from: number, width: number): [number, number, number][] {
  const row = (count: number, r: number) =>
    Array.from({ length: count }, (_, i) => {
      const deg = from + (width * (i + 0.5)) / count;
      return [...at(deg, r), deg] as [number, number, number];
    });
  return [...row(Math.max(1, Math.floor(width / 30)), 70), ...row(Math.max(1, Math.floor(width / 60)), 39)];
}

/**
 * The pizza from above. `slices` says what is on each piece, null for none.
 * With `topped`, the whole pizza already has pepperoni. Chosen pieces slide outward: they go in the box.
 */
export function PizzaPicture({ cut, slices, topped, onSlice }: { cut: number; slices: (Topping | null)[]; topped: boolean; onSlice?: (i: number) => void }) {
  const n = cut || 1;
  const width = 360 / n;
  return (
    <svg viewBox="-122 -122 244 244" className="mx-auto block h-[min(30dvh,270px)] w-full max-w-[300px] touch-manipulation select-none short:h-[min(70dvh,270px)]" role="group" aria-label={cut ? `${cut}조각으로 자른 피자` : "아직 자르지 않은 피자"}>
      <circle r={118} fill="#e2c9a4" />
      <circle r={118} fill="none" stroke="#c7a878" strokeWidth={3} />
      {Array.from({ length: n }, (_, i) => {
        const from = i * width;
        const chosen = slices[i] ?? null;
        const [dx, dy] = cut ? at(from + width / 2, chosen ? 11 : 3) : [0, 0];
        const show = topped ? "pepperoni" : chosen;
        const toggle = onSlice && cut ? () => onSlice(i) : undefined;
        return (
          <g
            key={`${n}-${i}`}
            style={{ transform: `translate(${dx}px, ${dy}px)`, transition: "transform .16s ease-out" }}
            onClick={toggle}
            {...(toggle && {
              role: "button",
              tabIndex: 0,
              "aria-pressed": !!chosen,
              "aria-label": `${i + 1}번째 조각`,
              className: "cursor-pointer outline-none [&:focus-visible>path:first-child]:stroke-ink",
              onKeyDown: (e: React.KeyboardEvent) => {
                if (e.key !== "Enter" && e.key !== " ") return;
                e.preventDefault();
                toggle();
              },
            })}
          >
            {cut ? <path d={wedge(from, from + width, 100)} fill="#c98a45" stroke="#a86c30" strokeWidth={2} strokeLinejoin="round" /> : <circle r={100} fill="#c98a45" stroke="#a86c30" strokeWidth={2} />}
            {cut ? <path d={wedge(from, from + width, 88)} fill="#f3c04b" /> : <circle r={88} fill="#f3c04b" />}
            {show && toppingSpots(from, width).map(([x, y, turn], k) => <ToppingMark key={k} kind={show} x={x} y={y} turn={turn} />)}
            {chosen && <path d={wedge(from, from + width, 100)} fill="none" stroke="#157347" strokeWidth={5} strokeLinejoin="round" />}
          </g>
        );
      })}
    </svg>
  );
}

const PEOPLE = [
  { skin: "#f3c9a5", hair: "#3b2a22", shirt: "#4b7f9e", long: false },
  { skin: "#e8b48a", hair: "#6b3f24", shirt: "#c8553d", long: true },
  { skin: "#f6d5b8", hair: "#c9c4bb", shirt: "#5c7a55", long: false },
  { skin: "#a8734d", hair: "#241a17", shirt: "#d99a2b", long: true },
  { skin: "#f3c9a5", hair: "#8a4a2b", shirt: "#7a6bb0", long: false },
];
export type Mood = "ask" | "happy" | "puzzled";
export function Customer({ i, mood }: { i: number; mood: Mood }) {
  const p = PEOPLE[i % PEOPLE.length];
  return (
    <svg viewBox="0 0 80 80" className="h-14 w-14 shrink-0 rounded-2xl bg-slate-100 sm:h-20 sm:w-20 short:hidden" aria-hidden>
      {p.long && <path d="M17 38C17 14 63 14 63 38V62H17Z" fill={p.hair} />}
      <path d="M12 80C12 62 26 58 40 58S68 62 68 80Z" fill={p.shirt} />
      <rect x={34} y={50} width={12} height={12} rx={5} fill={p.skin} />
      <circle cx={40} cy={38} r={19} fill={p.skin} />
      <path d="M20 37C19 16 33 13 41 14C54 14 62 22 60 37C55 33 52 28 50 25C42 31 30 32 20 37Z" fill={p.hair} />
      {mood === "happy" ? (
        <g stroke="#33241d" strokeWidth={2.4} fill="none" strokeLinecap="round">
          <path d="M30 40q3-4 6 0M44 40q3-4 6 0" />
          <path d="M33 46q7 8 14 0" fill="#fff" />
        </g>
      ) : (
        <g fill="#33241d">
          <circle cx={33} cy={39} r={2.4} />
          <circle cx={47} cy={39} r={2.4} />
          <path d={mood === "puzzled" ? "M35 49q5-4 10 0" : "M35 47q5 4 10 0"} stroke="#33241d" strokeWidth={2.4} fill="none" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}

const NOTE: Record<number, string> = { 10000: "bg-[#cfe3c4] border-[#5f8a4c] text-[#2f4f22]", 5000: "bg-[#f3dcae] border-[#b98a35] text-[#6a4a10]", 1000: "bg-[#cbdcee] border-[#5a7fa8] text-[#25425f]" };
/** A banknote or a coin. */
export function Money({ value, onClick, label, small, disabled }: { value: number; onClick?: () => void; label: string; small?: boolean; disabled?: boolean }) {
  const coin = value < 1000;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className={`flex shrink-0 items-center justify-center border-2 font-bold tabular-nums transition active:scale-95 disabled:pointer-events-none ${
        coin ? "rounded-full border-[#8b9198] bg-[#dfe3e6] text-[#3a4046]" : `rounded-lg ${NOTE[value]}`
      } ${small ? (coin ? "h-10 w-10 text-xs" : "h-10 w-[4.1rem] text-sm") : coin ? "h-14 w-14 text-sm sm:text-base short:h-12 short:w-12 short:text-sm" : "h-14 w-full text-[13px] sm:text-base short:text-[13px]"}`}
    >
      {value.toLocaleString("ko-KR")}
    </button>
  );
}
