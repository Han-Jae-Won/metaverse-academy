"use client";

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { X } from "lucide-react";
import { useStore } from "@/lib/store";
import { windowLock } from "@/lib/windowLock";

/** `locked` says what to press instead of closing, for a window that must not be lost by a stray tap (see lib/windowLock). */
export function Modal({ title, children, wide, locked }: { title: ReactNode; children: ReactNode; wide?: boolean; locked?: string }) {
  const setPanel = useStore((s) => s.setPanel);
  // On touch screens the title can be pulled down to close the window.
  const from = useRef<number | null>(null);
  const [pull, setPull] = useState(0);
  useEffect(() => {
    windowLock.current = locked ?? null;
    return () => {
      windowLock.current = null;
    };
  }, [locked]);
  const grab = (e: PointerEvent) => {
    if (locked || e.pointerType === "mouse" || (e.target as HTMLElement).closest("button")) return;
    from.current = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const drag = (e: PointerEvent) => from.current !== null && setPull(Math.max(0, e.clientY - from.current));
  const drop = (close: boolean) => {
    from.current = null;
    setPull(0);
    if (close) setPanel(null);
  };
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-ink/45 pb-[var(--kb,0px)] pt-[var(--vt,0px)] backdrop-blur-[3px] sm:items-center sm:px-4">
      <div
        role="dialog"
        aria-modal="true"
        className={`rise flex max-h-[min(90dvh,calc(100dvh-var(--kb,0px)-var(--vt,0px)-0.5rem))] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl ${
          wide ? "max-w-4xl" : "max-w-2xl"
        } short:max-h-[calc(100dvh-var(--kb,0px)-var(--vt,0px)-0.5rem)]`}
        style={pull ? { transform: `translateY(${pull}px)` } : undefined}
      >
        <div
          className="relative flex touch-none items-center justify-between gap-2 px-5 pb-2 pt-4 sm:px-7 sm:pt-6 short:pb-0 short:pt-2"
          onPointerDown={grab}
          onPointerMove={drag}
          onPointerUp={() => drop(pull > 90)}
          onPointerCancel={() => drop(false)}
        >
          {!locked && <span aria-hidden className="absolute left-1/2 top-2 hidden h-1 w-10 -translate-x-1/2 rounded-full bg-ink/20 pointer-coarse:block" />}
          <h2 className="min-w-0 break-keep text-[22px] font-bold tracking-tight text-ink max-sm:text-xl short:text-lg">{title}</h2>
          {!locked && (
            <button
              onClick={() => setPanel(null)}
              className="-mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-ink"
              aria-label="닫기"
            >
              <X size={22} />
            </button>
          )}
        </div>
        <div className="overflow-y-auto overscroll-contain px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-3 sm:px-7 sm:pb-7">{children}</div>
      </div>
    </div>
  );
}

export function ProgressBar({ value, color = "bg-accent" }: { value: number; color?: string }) {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-ink/10">
      <div className={`h-full rounded-full ${color} transition-all`} style={{ width: `${Math.round(value * 100)}%` }} />
    </div>
  );
}

/** The one rule for buttons in every hall: what to press next is filled with the hall's colour and bold, everything else is pale. */
export function Button({
  children,
  onClick,
  variant = "primary",
  disabled,
  className = "",
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "ghost";
  disabled?: boolean;
  className?: string;
}) {
  const styles = {
    primary: "bg-accent font-bold text-white enabled:hover:brightness-110",
    ghost: "bg-slate-100 font-semibold text-slate-700 enabled:hover:bg-slate-200",
  }[variant];
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`min-h-11 rounded-xl px-5 py-2 transition disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-600 ${styles} ${className}`}
    >
      {children}
    </button>
  );
}
