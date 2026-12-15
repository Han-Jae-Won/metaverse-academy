"use client";

import type { ReactNode } from "react";
import { useStore } from "@/lib/store";

export function Modal({ title, children, wide }: { title: ReactNode; children: ReactNode; wide?: boolean }) {
  const setPanel = useStore((s) => s.setPanel);
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/40 p-3 backdrop-blur-sm">
      <div
        className={`flex max-h-[92vh] w-full flex-col overflow-hidden rounded-3xl bg-white shadow-2xl ${
          wide ? "max-w-4xl" : "max-w-2xl"
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
          <h2 className="text-xl font-bold text-slate-800">{title}</h2>
          <button
            onClick={() => setPanel(null)}
            className="rounded-full px-3 py-1 text-sm font-semibold text-slate-500 hover:bg-slate-100"
            aria-label="닫기"
          >
            나가기 ✕
          </button>
        </div>
        <div className="overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
}

export function ProgressBar({ value, color = "bg-sky-500" }: { value: number; color?: string }) {
  return (
    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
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
    primary: "bg-sky-500 text-white hover:bg-sky-600",
    success: "bg-emerald-500 text-white hover:bg-emerald-600",
    ghost: "bg-slate-100 text-slate-700 hover:bg-slate-200",
  }[variant];
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`rounded-xl px-4 py-2 font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${styles} ${className}`}
    >
      {children}
    </button>
  );
}
