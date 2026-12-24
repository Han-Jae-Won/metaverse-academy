"use client";

import { runPython, sameOutput } from "./pyodide";
import type { CodeStep } from "./fieldMissions";

export type CaseResult = { output: string; error: string | null; ok: boolean };

/** Runs the code once per case with that case's variables, and catches errors so line numbers match the student's code. */
const HARNESS = `
import io, json, contextlib
def __check(src, cases):
    res = []
    for vars in cases:
        buf, err = io.StringIO(), None
        try:
            with contextlib.redirect_stdout(buf):
                exec(compile(src, "<mission>", "exec"), dict(vars))
        except SyntaxError as e:
            err = f"{e.lineno}번째 줄: {type(e).__name__}: {e.msg}"
        except BaseException as e:
            line, tb = None, e.__traceback__
            while tb:
                if tb.tb_frame.f_code.co_filename == "<mission>":
                    line = tb.tb_lineno
                tb = tb.tb_next
            err = (f"{line}번째 줄: " if line else "") + f"{type(e).__name__}: {e}"
        res.append({"output": buf.getvalue()[:2000], "error": err})
    print(json.dumps(res))
`;

export async function runCases(code: string, cases: CodeStep["cases"]): Promise<{ results: CaseResult[]; error: string | null }> {
  // JSON text is passed as a Python string literal, so nothing in the student's code can break out of it.
  const lit = (v: unknown) => JSON.stringify(JSON.stringify(v));
  const r = await runPython(`${HARNESS}\n__check(json.loads(${lit(code)}), json.loads(${lit(cases.map((c) => c.vars))}))`);
  if (r.error) return { results: [], error: r.error };
  try {
    const raw = JSON.parse(r.output.trim().split("\n").pop() ?? "") as { output: string; error: string | null }[];
    return { results: raw.map((x, i) => ({ ...x, ok: !x.error && sameOutput(x.output, cases[i].expect) })), error: null };
  } catch {
    return { results: [], error: "결과를 읽지 못했어요. 다시 실행해 주세요." };
  }
}
