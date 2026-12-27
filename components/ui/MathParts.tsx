"use client";

import type { ReactNode } from "react";
import { Delete } from "lucide-react";
import { NEXT, tock } from "./cookParts";
import { Button } from "./Modal";

/** Every question calls `onNext` once, with how many misses came first. */
export type StepProps<Q> = { q: Q; onNext: (misses: number) => void };

export const KEY = "min-h-12 rounded-xl bg-slate-100 text-lg font-bold tabular-nums text-ink transition enabled:hover:bg-slate-200 disabled:opacity-40 short:min-h-10";

/** Upright: picture above, controls below. On a phone on its side, or anywhere wide with `wide`, they stand next to each other. */
export function Split({ picture, children, wide }: { picture: ReactNode; children: ReactNode; wide?: boolean }) {
  return (
    <div className={`mt-3 sm:mt-4 short:mt-2 short:grid short:grid-cols-[46%_1fr] short:items-start short:gap-x-5 ${wide ? "sm:grid sm:grid-cols-2 sm:items-start sm:gap-x-5" : ""}`}>
      <div className="min-w-0">{picture}</div>
      <div className={`mt-3 min-w-0 short:mt-0 ${wide ? "sm:mt-0" : ""}`}>{children}</div>
    </div>
  );
}

export function Ask({ children }: { children: ReactNode }) {
  return <p className="break-keep text-lg font-bold leading-snug text-ink short:text-base">{children}</p>;
}

/** Digits to tap, so the phone keyboard never covers the picture. */
export function NumberPad({ value, onChange, disabled, digits = 4 }: { value: string; onChange: (v: string) => void; disabled?: boolean; digits?: number }) {
  const press = (d: string) => {
    tock(560);
    onChange(value === "0" ? d : (value + d).slice(0, digits));
  };
  return (
    <div className="mt-3 grid grid-cols-6 gap-1.5 short:mt-1.5" role="group" aria-label="숫자 누르기">
      {["1", "2", "3", "4", "5"].map((d) => (
        <button key={d} disabled={disabled} onClick={() => press(d)} className={KEY}>
          {d}
        </button>
      ))}
      <button disabled={disabled || !value} onClick={() => onChange(value.slice(0, -1))} aria-label="한 자리 지우기" className={`${KEY} row-span-2 flex items-center justify-center`}>
        <Delete size={22} />
      </button>
      {["6", "7", "8", "9", "0"].map((d) => (
        <button key={d} disabled={disabled} onClick={() => press(d)} className={KEY}>
          {d}
        </button>
      ))}
    </div>
  );
}

/** The number typed so far, where the answer goes. */
export function Blank({ value, ok }: { value: string; ok?: boolean }) {
  return (
    <span
      className={`inline-flex h-11 min-w-14 items-center justify-center rounded-xl border-2 px-2 align-middle text-xl font-bold tabular-nums ${ok ? "border-emerald-700 bg-emerald-50 text-emerald-900" : "border-accent bg-white text-ink"}`}
      aria-label={value ? `내 답 ${value}` : "빈칸"}
    >
      {value || "?"}
    </span>
  );
}

/** "확인" until the answer is right, then "다음". */
export function CheckButton({ done, disabled, onCheck, onNext }: { done: boolean; disabled: boolean; onCheck: () => void; onNext: () => void }) {
  return done ? (
    <Button onClick={onNext} className={NEXT}>
      다음
    </Button>
  ) : (
    <Button onClick={onCheck} disabled={disabled} className={NEXT}>
      확인
    </Button>
  );
}
