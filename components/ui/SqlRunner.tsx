"use client";

import { useEffect, useState } from "react";
import { sameOutput, warmupPyodide } from "@/lib/pyodide";
import { runSql } from "@/lib/sqlRunner";
import { ZOO_TABLES, explainSql, lastRows, type SqlRun, type SqlTable } from "@/lib/zooDb";
import { CodeArea } from "./CodeArea";
import { Button } from "./Modal";

/** An SQL editor on the zoo database, with the answers as tables. With `expected`, the last table is graded. */
export function SqlRunner({ initial, expected }: { initial: string; expected?: string }) {
  const [code, setCode] = useState(initial);
  const [ran, setRan] = useState<(SqlRun & { trouble?: string }) | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    void warmupPyodide();
  }, []);

  const run = async () => {
    if (busy) return;
    setBusy(true);
    setRan(null);
    setRan(await runSql(code));
    setBusy(false);
  };
  const failed = ran?.error || ran?.trouble;
  const passed = !!ran && !failed && expected !== undefined && sameOutput(lastRows(ran.steps), expected);

  return (
    <div data-sql className="overflow-hidden rounded-2xl border border-slate-700 bg-slate-900">
      <CodeArea code={code} onChange={setCode} onRun={run} label="SQL 코드" rows={3} />
      <div className="flex items-center justify-between gap-2 border-t border-slate-700 bg-slate-800 px-3 py-2">
        <span className="break-keep text-xs text-slate-300">
          <span className="pointer-coarse:hidden">Ctrl+Enter로 실행 · </span>처음 실행은 몇 초 걸려요
        </span>
        <div className="flex shrink-0 gap-2 whitespace-nowrap">
          <Button variant="ghost" onClick={() => setCode(initial)} className="!py-1 text-sm">
            되돌리기
          </Button>
          <Button variant="success" onClick={run} disabled={busy} className="!py-1 text-sm">
            {busy ? "실행 중..." : "실행"}
          </Button>
        </div>
      </div>
      {ran && (
        <div aria-live="polite" className="space-y-3 border-t border-slate-700 bg-white p-3">
          {ran.steps.map((s, i) =>
            "rows" in s ? (
              <Table key={i} t={s} />
            ) : (
              <p key={i} className="text-sm font-semibold text-slate-700">
                {s.changed}줄이 바뀌었어요
              </p>
            ),
          )}
          {!failed && !ran.steps.length && <p className="text-sm text-slate-700">실행했어요. 표를 보려면 SELECT 문장을 써 보세요.</p>}
          {ran.trouble && <p className="break-keep rounded-xl bg-rose-50 px-3 py-2.5 text-sm text-rose-950">{ran.trouble}</p>}
          {ran.error && (
            <div className="break-keep rounded-xl bg-amber-50 px-3 py-2.5 text-sm text-amber-950">
              <p className="font-semibold">{explainSql(ran.error)}</p>
              <p className="mt-1 break-all font-mono text-xs">{ran.error}</p>
            </div>
          )}
        </div>
      )}
      {ran && !failed && expected !== undefined && (
        <div className={`break-keep px-4 py-2.5 text-sm font-semibold text-white ${passed ? "bg-emerald-700" : "bg-rose-700"}`}>
          {passed ? "정답이에요! 실습 통과" : <>마지막 표가 이렇게 나와야 해요: {expected.split("\n").join(", ")}</>}
        </div>
      )}
    </div>
  );
}

function Table({ t }: { t: SqlTable }) {
  return (
    <div>
      <div className="max-h-72 overflow-auto rounded-xl border border-slate-200">
        <table className="w-full text-left text-sm">
          <thead>
            <tr>
              {t.columns.map((c, i) => (
                <th key={i} scope="col" className="sticky top-0 whitespace-nowrap bg-slate-100 px-3 py-2 font-semibold text-slate-700">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {t.rows.map((r, i) => (
              <tr key={i} className="border-t border-slate-100">
                {r.map((v, j) => (
                  <td key={j} className={`whitespace-nowrap px-3 py-1.5 ${v === null ? "italic text-slate-500" : "text-ink"} ${typeof v === "number" ? "tabular-nums" : ""}`}>
                    {v ?? "NULL"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-1 text-xs text-slate-600">{t.rows.length ? `${t.rows.length}줄${t.more ? "까지만 보여요" : ""}` : "맞는 줄이 없어요"}</p>
    </div>
  );
}

/** What is in the database, to look up while writing. */
export function ZooTables() {
  return (
    <details className="rounded-2xl bg-slate-100 px-4 py-3">
      <summary className="min-h-7 cursor-pointer font-bold text-ink">동물원에 있는 표 보기</summary>
      <div className="mt-2 space-y-3">
        {ZOO_TABLES.map((t) => (
          <div key={t.name}>
            <p className="font-semibold text-ink">
              <code className="font-mono">{t.name}</code> {t.ko}
            </p>
            <ul className="mt-1 flex flex-wrap gap-1.5 text-sm">
              {t.columns.map(([c, ko]) => (
                <li key={c} className="rounded-lg bg-white px-2 py-1 text-slate-700">
                  <code className="font-mono text-ink">{c}</code> {ko}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </details>
  );
}
