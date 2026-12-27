"use client";

import { FOODS, type FoodId, type Heat } from "@/lib/cookRecipes";

const FLAMES: Record<Heat, number> = { low: 0.55, mid: 0.85, high: 1.2 };

/** A stove burner with a pan or a pot on it. `color` is the food inside; `boil` counts the bubbles. */
export function Stove({ vessel, color, heat, boil = 0 }: { vessel: "pan" | "pot"; color: string; heat: Heat | null; boil?: number }) {
  return (
    <svg viewBox="0 0 320 190" className="mx-auto block max-h-52 w-full short:max-h-44" aria-hidden>
      {vessel === "pan" ? (
        <>
          <rect x={232} y={82} width={78} height={13} rx={6.5} fill="#5b4330" />
          <path d="M74 80h172l-14 42a14 14 0 0 1-13 9H101a14 14 0 0 1-13-9Z" fill="#39434a" />
          <ellipse cx={160} cy={80} rx={88} ry={22} fill="#4b575f" />
          <ellipse cx={160} cy={81} rx={76} ry={17} fill="#2b3338" />
          {/* the food sits proud of the pan */}
          <ellipse cx={160} cy={82} rx={58} ry={12} fill={color} style={{ filter: "brightness(.82)", transition: "fill .4s" }} />
          <ellipse cx={160} cy={78} rx={58} ry={12} fill={color} style={{ transition: "fill .4s" }} />
        </>
      ) : (
        <>
          <rect x={62} y={76} width={26} height={12} rx={6} fill="#39434a" />
          <rect x={232} y={76} width={26} height={12} rx={6} fill="#39434a" />
          <path d="M82 54h156v64a14 14 0 0 1-14 14H96a14 14 0 0 1-14-14Z" fill="#b8402c" />
          <path d="M82 54h22v78H96a14 14 0 0 1-14-14Z" fill="#cf5a44" />
          <ellipse cx={160} cy={54} rx={78} ry={17} fill="#8f2f1f" />
          <ellipse cx={160} cy={56} rx={70} ry={13} fill={color} style={{ transition: "fill .4s" }} />
        </>
      )}
      {Array.from({ length: Math.min(boil, 6) }, (_, i) => (
        <circle key={i} cx={122 + ((i * 47) % 78)} cy={(vessel === "pan" ? 75 : 53) + ((i * 5) % 9)} r={3 + (i % 3)} fill="#fff" fillOpacity={0.45} stroke="#fff" strokeOpacity={0.8} />
      ))}
      {boil > 1 &&
        [130, 160, 190].map((x) => <path key={x} d={`M${x} 34c-8-9 8-14 0-24`} fill="none" stroke="#94a3b8" strokeWidth={4} strokeLinecap="round" opacity={0.55} />)}
      {/* burner */}
      <rect x={92} y={136} width={136} height={7} rx={3.5} fill="#39434a" />
      {heat && (
        <g style={{ transition: "transform .3s" }}>
          {[108, 134, 160, 186, 212].map((x) => (
            <g key={x} transform={`translate(${x} 176) scale(${FLAMES[heat]})`}>
              <path d="M0-30C9-18 11-12 11-6A11 9 0 0 1-11-6C-11-12-6-16 0-30Z" fill="#e8742a" />
              <path d="M0-17C5-10 6-7 6-4A6 5 0 0 1-6-4C-6-7-3-10 0-17Z" fill="#ffd166" />
            </g>
          ))}
        </g>
      )}
      <rect x={56} y={176} width={208} height={10} rx={5} fill="#cbd5e1" />
    </svg>
  );
}

/** A board or bowl with the food on it. Chopping splits it into more and more pieces. */
export function Worktop({ look, food, done, n }: { look: "wash" | "chop" | "stir" | "roll"; food: FoodId; done: number; n: number }) {
  const { emoji } = FOODS[food];
  const part = done / n;
  const pieces = look === "chop" ? 1 + done : 1;
  return (
    <div
      aria-hidden
      className={`relative mx-auto flex h-40 w-full max-w-sm items-center justify-center overflow-hidden rounded-3xl short:h-36 ${look === "wash" ? "bg-sky-100" : look === "chop" ? "bg-[#e2c194]" : "bg-orange-50"}`}
    >
      {look === "stir" && <span className="absolute h-32 w-32 rounded-full border-[10px] border-white bg-amber-100 shadow-md short:h-28 short:w-28" />}
      {look === "wash" &&
        Array.from({ length: done * 3 }, (_, i) => <span key={i} className="absolute h-3 w-3 rounded-full border border-sky-300 bg-white/70" style={{ left: `${22 + ((i * 37) % 56)}%`, top: `${18 + ((i * 23) % 62)}%` }} />)}
      <span className="relative flex flex-wrap items-center justify-center gap-x-1 px-6 leading-none transition-transform duration-200" style={{ transform: look === "stir" ? `rotate(${done * 72}deg)` : look === "roll" ? `rotate(${done * 45}deg) scale(${1 - part * 0.15})` : undefined }}>
        {Array.from({ length: pieces }, (_, i) => (
          <span key={i} style={{ fontSize: look === "chop" ? Math.max(26, 72 - done * 8) : 72 }}>
            {emoji}
          </span>
        ))}
      </span>
    </div>
  );
}

/** The finished dish on a plate. */
export function Plate({ emoji, small }: { emoji: string; small?: boolean }) {
  return (
    <span
      aria-hidden
      className={`inline-flex shrink-0 items-center justify-center rounded-full border-white bg-orange-50 leading-none shadow-md ring-1 ring-slate-200 ${small ? "h-14 w-14 border-4 text-[30px]" : "h-32 w-32 border-[10px] text-[64px] short:h-24 short:w-24 short:text-5xl"}`}
    >
      {emoji}
    </span>
  );
}
