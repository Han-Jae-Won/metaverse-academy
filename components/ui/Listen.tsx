"use client";

import { useState, type ReactNode } from "react";
import { Eye, EyeOff, Turtle } from "lucide-react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { speakEn } from "@/lib/speech";

export const SLOW_RATE = 0.55;

/** Whether English sentences are covered, for practising by ear. One choice for every window, kept on this device. */
export const useListen = create<{ hidden: boolean }>()(persist(() => ({ hidden: false as boolean }), { name: "metaverse-academy-listen-v1" }));

const BUTTON = "inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap rounded-full border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 max-sm:px-2.5 hover:bg-slate-50 pointer-coarse:min-h-11";

export function TextToggle({ className = BUTTON }: { className?: string }) {
  const hidden = useListen((s) => s.hidden);
  const Icon = hidden ? Eye : EyeOff;
  return (
    <button type="button" onClick={() => useListen.setState({ hidden: !hidden })} data-listen="text" title="영어 문장을 가리고 소리만 들어요" className={className}>
      <Icon size={17} className="shrink-0 text-accent" /> {hidden ? "영어 켜기" : "영어 끄기"}
    </button>
  );
}

/** The same two buttons under every English listening: hear `text` again slowly, and cover or show the English. */
export function ListenBar({ text, className = "" }: { text: string; className?: string }) {
  return (
    <div className={`flex flex-wrap gap-1.5 sm:gap-2 ${className}`}>
      <button type="button" onClick={() => speakEn(text, SLOW_RATE)} data-listen="slow" className={BUTTON}>
        <Turtle size={17} className="shrink-0 text-accent" /> 천천히 다시
      </button>
      <TextToggle />
    </div>
  );
}

/** English that the button above can cover. It keeps its size, so nothing jumps. */
export function English({ children }: { children: ReactNode }) {
  const hidden = useListen((s) => s.hidden);
  if (!hidden) return <span lang="en">{children}</span>;
  return (
    <>
      <span className="sr-only">가려 둔 영어 문장</span>
      <span aria-hidden className="select-none rounded bg-slate-300/70 box-decoration-clone text-transparent">
        {children}
      </span>
    </>
  );
}

/** Sentences to hear one by one. "천천히 다시" repeats the one heard last. */
export function PhraseList({ items }: { items: { en: string; ko: string }[] }) {
  const [last, setLast] = useState(items[0]?.en ?? "");
  return (
    <>
      <ul className="space-y-2">
        {items.map((p) => (
          <li key={p.en} className="flex items-start gap-3">
            <button
              onClick={() => {
                setLast(p.en);
                speakEn(p.en);
              }}
              className="mt-0.5 shrink-0 rounded-full bg-white px-2 py-1 text-sm shadow hover:bg-slate-100 pointer-coarse:h-11 pointer-coarse:w-11"
              aria-label="발음 듣기"
            >
              🔊
            </button>
            <div>
              <div className="font-semibold text-slate-800">
                <English>{p.en}</English>
              </div>
              <div className="text-sm text-slate-500">{p.ko}</div>
            </div>
          </li>
        ))}
      </ul>
      <ListenBar text={last} className="mt-3" />
    </>
  );
}
