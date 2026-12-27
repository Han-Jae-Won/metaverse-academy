"use client";

import { useRef } from "react";
import { CodeKeys } from "./CodeKeys";

/** The dark box you type code into: Tab indents, Enter keeps the indent, Ctrl+Enter runs. */
export function CodeArea({ code, onChange, onRun, label, rows = 4 }: { code: string; onChange: (code: string) => void; onRun: () => void; label: string; rows?: number }) {
  const area = useRef<HTMLTextAreaElement>(null);
  const put = (text: string) => {
    const t = area.current!;
    const at = t.selectionStart + text.length;
    onChange(code.slice(0, t.selectionStart) + text + code.slice(t.selectionEnd));
    requestAnimationFrame(() => t.setSelectionRange(at, at));
  };
  return (
    <>
      <textarea
        ref={area}
        value={code}
        // phones like to turn quotes into curly ones
        onChange={(e) => onChange(e.target.value.replace(/[“”]/g, '"').replace(/[‘’]/g, "'"))}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing) return;
          if (e.key === "Tab" && !e.shiftKey) {
            e.preventDefault();
            put("    ");
          } else if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            onRun();
          } else if (e.key === "Enter") {
            const line = code.slice(0, e.currentTarget.selectionStart).split("\n").pop()!;
            const indent = line.match(/^ */)![0] + (/:\s*$/.test(line) ? "    " : "");
            if (!indent) return;
            e.preventDefault();
            put(`\n${indent}`);
          }
        }}
        aria-label={label}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        autoComplete="off"
        wrap="off"
        rows={Math.max(rows, code.split("\n").length + 1)}
        className="block w-full resize-y bg-slate-900 p-4 font-mono text-base leading-6 text-emerald-200 outline-none pointer-fine:text-sm"
      />
      <CodeKeys area={area} onChange={onChange} />
    </>
  );
}
