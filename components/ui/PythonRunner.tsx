"use client";

import { useEffect, useRef, useState } from "react";
import { runPython, sameOutput, warmupPyodide } from "@/lib/pyodide";
import { CodeKeys } from "./CodeKeys";
import { Button } from "./Modal";
import { PyHint } from "./PyHint";

/** A small code editor + console. With `expected`, the run is graded against the expected output. */
export function PythonRunner({
  initial,
  expected,
  onPass,
}: {
  initial: string;
  expected?: string;
  onPass?: () => void;
}) {
  const [code, setCode] = useState(initial);
  const [out, setOut] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [ran, setRan] = useState("");
  const [busy, setBusy] = useState(false);
  const [verdict, setVerdict] = useState<"pass" | "fail" | null>(null);

  useEffect(() => {
    warmupPyodide();
  }, []);

  const run = async () => {
    setBusy(true);
    setVerdict(null);
    setOut(null);
    setErr(null);
    setRan(code);
    try {
      const r = await runPython(code);
      setOut(r.output);
      setErr(r.error);
      if (expected !== undefined) {
        const ok = !r.error && sameOutput(r.output, expected);
        setVerdict(ok ? "pass" : "fail");
        if (ok) onPass?.();
      }
    } catch (e) {
      setErr(String((e as Error).message ?? e));
    } finally {
      setBusy(false);
    }
  };

  const area = useRef<HTMLTextAreaElement>(null);

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-700 bg-slate-900">
      <textarea
        ref={area}
        value={code}
        onChange={(e) => setCode(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Tab") {
            e.preventDefault();
            const t = e.currentTarget;
            const s = t.selectionStart;
            const v = code.slice(0, s) + "    " + code.slice(t.selectionEnd);
            setCode(v);
            requestAnimationFrame(() => (t.selectionStart = t.selectionEnd = s + 4));
          }
          if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) run();
        }}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        autoComplete="off"
        rows={Math.max(4, code.split("\n").length + 1)}
        className="w-full resize-y bg-slate-900 p-4 font-mono text-base leading-6 text-emerald-200 outline-none pointer-fine:text-sm"
      />
      <CodeKeys area={area} onChange={setCode} />
      <div className="flex items-center justify-between gap-2 border-t border-slate-700 bg-slate-800 px-3 py-2">
        <span className="text-xs text-slate-400">
          <span className="pointer-coarse:hidden">Ctrl+Enter로 실행 · </span>처음 실행은 몇 초 걸려요
        </span>
        <div className="flex shrink-0 gap-2 whitespace-nowrap">
          <Button variant="ghost" onClick={() => setCode(initial)} className="!py-1 text-sm">
            되돌리기
          </Button>
          <Button variant="success" onClick={run} disabled={busy} className="!py-1 text-sm">
            {busy ? "실행 중..." : "▶ 실행"}
          </Button>
        </div>
      </div>
      {err && <PyHint error={err} code={ran} />}
      {(out !== null || err) && (
        <pre className="max-h-48 overflow-auto whitespace-pre-wrap border-t border-slate-700 bg-black p-4 font-mono text-sm text-slate-100">
          {out}
          {err && <span className="text-rose-400">{(out ? "\n" : "") + err}</span>}
        </pre>
      )}
      {verdict && (
        <div className={`px-4 py-2 text-sm font-semibold ${verdict === "pass" ? "bg-emerald-600 text-white" : "bg-rose-600 text-white"}`}>
          {verdict === "pass" ? "✅ 정답! 실습 통과" : `❌ 기대한 출력: ${expected}`}
        </div>
      )}
    </div>
  );
}
