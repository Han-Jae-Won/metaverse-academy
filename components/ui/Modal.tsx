"use client";

import type { ReactNode } from "react";
import { X } from "lucide-react";
import { useStore } from "@/lib/store";

export function Modal({ title, children, wide }: { title: ReactNode; children: ReactNode; wide?: boolean }) {
  const setPanel = useStore((s) => s.setPanel);
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-ink/45 backdrop-blur-[3px] sm:items-center sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        className={`rise flex max-h-[90dvh] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl ${
          wide ? "max-w-4xl" : "max-w-2xl"
        }`}
      >
        <div className="flex items-center justify-between px-5 pb-2 pt-4 sm:px-7 sm:pt-6">
          <h2 className="text-[22px] font-bold tracking-tight text-ink">{title}</h2>
          <button
            onClick={() => setPanel(null)}
            className="-mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-ink"
            aria-label="닫기"
          >
            <X size={22} />
          </button>
        </div>
        <div className="overflow-y-auto px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-3 sm:px-7 sm:pb-7">{children}</div>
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

export function Button({
  children,
  onClick,
  variant = "primary",
  disabled,
  className = "",
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "ghost" | "success";
  disabled?: boolean;
  className?: string;
}) {
  const styles = {
    primary: "bg-accent text-white hover:brightness-110",
    success: "bg-emerald-700 text-white hover:bg-emerald-600",
    ghost: "bg-slate-100 text-slate-700 hover:bg-slate-200",
  }[variant];
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`min-h-11 rounded-xl px-5 py-2 font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${styles} ${className}`}
    >
      {children}
    </button>
  );
}
