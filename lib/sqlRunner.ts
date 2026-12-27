"use client";

import { runPython } from "./pyodide";
import { SQL_DRIVER, ZOO_SQL, type SqlRun } from "./zooDb";

export async function runSql(code: string): Promise<SqlRun & { trouble?: string }> {
  // JSON text inside a Python string literal, so nothing the student types can break out of it
  const lit = (v: string) => JSON.stringify(JSON.stringify(v));
  const r = await runPython(`${SQL_DRIVER}\n__sql(${lit(ZOO_SQL)}, ${lit(code)})`);
  // not the learner's SQL: the runner itself did not start or was stopped
  if (r.error) return { steps: [], error: null, trouble: r.error };
  try {
    return JSON.parse(r.output.trim().split("\n").pop() ?? "") as SqlRun;
  } catch {
    return { steps: [], error: null, trouble: "결과를 읽지 못했어요. 다시 실행해 주세요." };
  }
}
