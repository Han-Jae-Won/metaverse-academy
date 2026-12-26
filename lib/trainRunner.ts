"use client";

import { runPython } from "./pyodide";
import { TRAIN_DRIVER } from "./trainDriver";
import type { Run, Signal, TrainCommand } from "./trainPlay";

type Raw = { commands: TrainCommand[]; error: string | null; output: string };

/** Runs one line for both signal colours. The train itself moves afterwards, from the commands that come back. */
export async function runTrainLine(code: string, signal: Signal): Promise<{ run: Run | null; output: string; error: string | null }> {
  // JSON text inside a Python string literal, so nothing the student types can break out of it
  const r = await runPython(`${TRAIN_DRIVER}\n__drive(${JSON.stringify(JSON.stringify(code))})`);
  if (r.error) return { run: null, output: "", error: r.error };
  try {
    const raw = JSON.parse(r.output.trim().split("\n").pop() ?? "") as Record<Signal, Raw>;
    const now = raw[signal];
    if (now.error) return { run: null, output: now.output, error: now.error };
    return { run: { code, now: now.commands, red: raw.red.commands, green: raw.green.commands }, output: now.output, error: null };
  } catch {
    return { run: null, output: "", error: "결과를 읽지 못했어요. 다시 실행해 주세요." };
  }
}
