"use client";

import type { RefObject } from "react";

const KEYS = ["    ", "(", ")", '"', ":", "=", "[", "]", "_", "+", "*", "<", ">", "#", ",", "{", "}"];

/** Symbols that code needs but phone keyboards hide two taps deep. Shown on touch screens only. */
export function CodeKeys({ area, onChange }: { area: RefObject<HTMLTextAreaElement | null>; onChange: (code: string) => void }) {
  const type = (key: string) => {
    const t = area.current;
    if (!t) return;
    const at = t.selectionStart + key.length;
    onChange(t.value.slice(0, t.selectionStart) + key + t.value.slice(t.selectionEnd));
    requestAnimationFrame(() => {
      t.focus({ preventScroll: true });
      t.setSelectionRange(at, at);
    });
  };
  return (
    <div className="hidden gap-1.5 overflow-x-auto bg-slate-800 p-2 pointer-coarse:flex" role="group" aria-label="코드 기호">
      {KEYS.map((k) => (
        <button
          key={k}
          type="button"
          // keep the caret and the keyboard where they are
          onPointerDown={(e) => e.pointerType === "mouse" && e.preventDefault()}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => type(k)}
          className="h-10 min-w-10 shrink-0 rounded-lg bg-slate-700 px-2 font-mono text-base font-semibold text-slate-100"
          aria-label={k.trim() ? undefined : "들여쓰기"}
        >
          {k.trim() ? k : "들여쓰기"}
        </button>
      ))}
    </div>
  );
}
