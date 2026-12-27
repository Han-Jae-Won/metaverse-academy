"use client";

import { runPython } from "./pyodide";
import { TURTLE_DRIVER } from "./turtleDriver";
import type { Op } from "./turtle";

export type Drawn = { ops: Op[]; error: string | null; output: string };

/** Runs the learner's code and returns what the turtle did. The drawing itself happens afterwards, from the list. */
export async function runTurtle(code: string): Promise<Drawn> {
  // JSON text inside a Python string literal, so nothing the student types can break out of it
  const r = await runPython(`${TURTLE_DRIVER}\n__draw(${JSON.stringify(JSON.stringify(code))})`);
  if (r.error) return { ops: [], output: "", error: r.error };
  try {
    return JSON.parse(r.output.trim().split("\n").pop() ?? "") as Drawn;
  } catch {
    return { ops: [], output: "", error: "결과를 읽지 못했어요. 다시 실행해 주세요." };
  }
}
