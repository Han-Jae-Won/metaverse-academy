"use client";

/**
 * Runs Pyodide (Python WebAssembly) inside a dedicated Web Worker so 3D WebGL/WebGPU
 * rendering stays smooth and infinite loops (e.g. `while True:`) can be terminated safely.
 * Falls back to main-thread execution only if Web Workers are unavailable.
 */

const RUN_TIMEOUT_MS = 5000;
/** Downloading Python can take a while on a slow connection, so it has its own limit. */
const LOAD_TIMEOUT_MS = 90_000;
const LOAD_ERROR = "파이썬 실행기를 불러오지 못했어요. 인터넷 연결을 확인하고 다시 실행해 주세요.";

type WorkerResp = { id: number; output?: string; error?: string | null; ok?: boolean };

let worker: Worker | null = null;
let seq = 0;
const pending = new Map<number, { resolve: (r: WorkerResp) => void; reject: (e: Error) => void; timer: ReturnType<typeof setTimeout> }>();

function getWorker(): Worker | null {
  if (typeof window === "undefined" || typeof Worker === "undefined") return null;
  if (!worker) {
    worker = new Worker("/pyodide-worker.js", { type: "module" });
    worker.onmessage = (e: MessageEvent<WorkerResp>) => {
      const data = e.data;
      const entry = pending.get(data.id);
      if (!entry) return;
      clearTimeout(entry.timer);
      pending.delete(data.id);
      entry.resolve(data);
    };
    worker.onerror = () => {
      resetWorker("파이썬 실행 워커에 문제가 생겨 다시 시작했어요.");
    };
  }
  return worker;
}

function resetWorker(reason: string) {
  if (worker) {
    worker.terminate();
    worker = null;
  }
  for (const [, p] of pending) {
    clearTimeout(p.timer);
    p.resolve({ id: 0, output: "", error: reason });
  }
  pending.clear();
}

let warm: { worker: Worker; done: Promise<WorkerResp> } | null = null;

/** Loads Python ahead of time. Resolves once the worker is ready to run code. */
export function warmupPyodide(): Promise<WorkerResp> {
  const w = getWorker();
  if (!w) return Promise.resolve({ id: 0, ok: true });
  if (warm?.worker === w) return warm.done;
  const id = ++seq;
  const done = new Promise<WorkerResp>((resolve) => {
    const timer = setTimeout(() => resetWorker(LOAD_ERROR), LOAD_TIMEOUT_MS);
    pending.set(id, { timer, resolve, reject: (e) => resolve({ id, ok: false, error: e.message }) });
    w.postMessage({ id, type: "warmup" });
  }).then((r) => {
    if (!r.ok && warm?.worker === w) warm = null; // let the next try load again
    return r;
  });
  warm = { worker: w, done };
  return done;
}

export async function runPython(code: string): Promise<{ output: string; error: string | null }> {
  if (!getWorker()) return runMainThread(code);
  // The 5-second limit is for the student's code, so start it only after Python has loaded.
  const ready = await warmupPyodide();
  const w = getWorker();
  if (!ready.ok || !w) return { output: "", error: LOAD_ERROR };

  const id = ++seq;
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      pending.delete(id);
      resetWorker("실행 시간이 5초를 넘어 자동으로 멈췄어요. 무한 반복(while True 등)이 있는지 확인해 보세요.");
      resolve({ output: "", error: "실행 시간이 5초를 넘어 자동으로 멈췄어요. 무한 반복(while True 등)이 있는지 확인해 보세요." });
    }, RUN_TIMEOUT_MS);
    pending.set(id, {
      timer,
      resolve: (r) => resolve({ output: r.output ?? "", error: r.error ?? null }),
      reject: (err) => resolve({ output: "", error: err.message }),
    });
    w.postMessage({ id, type: "run", code });
  });
}

// ── Main-thread fallback (only when Worker is unsupported) ──────────────────
type PyodideApi = {
  runPythonAsync: (code: string) => Promise<unknown>;
  setStdout: (o: { batched: (s: string) => void }) => void;
  setStderr: (o: { batched: (s: string) => void }) => void;
  setStdin: (o: { stdin: () => string }) => void;
};

declare global {
  interface Window {
    loadPyodide?: (opts: { indexURL: string }) => Promise<PyodideApi>;
  }
}

let mainLoading: Promise<PyodideApi> | null = null;

async function runMainThread(code: string): Promise<{ output: string; error: string | null }> {
  if (!mainLoading) {
    mainLoading = (async () => {
      if (!window.loadPyodide) {
        await new Promise<void>((resolve, reject) => {
          const s = document.createElement("script");
          s.src = "/pyodide/pyodide.js";
          s.onload = () => resolve();
          s.onerror = () => reject(new Error("파이썬 실행기를 불러오지 못했어요."));
          document.head.appendChild(s);
        });
      }
      const py = await window.loadPyodide!({ indexURL: "/pyodide/" });
      py.setStdin({ stdin: () => "20" });
      return py;
    })();
    mainLoading.catch(() => (mainLoading = null));
  }
  const py = await mainLoading;
  const out: string[] = [];
  py.setStdout({ batched: (s) => out.push(s) });
  py.setStderr({ batched: (s) => out.push(s) });
  try {
    await py.runPythonAsync(`__ns = {}\nexec(compile(${JSON.stringify(code)}, "<학생 코드>", "exec"), __ns)`);
    return { output: out.join("\n"), error: null };
  } catch (e) {
    const msg = String((e as Error).message ?? e);
    const lines = msg.trim().split("\n");
    const idx = lines.findIndex((l) => l.includes("<학생 코드>"));
    return { output: out.join("\n"), error: (idx >= 0 ? lines.slice(idx) : lines.slice(-3)).join("\n") };
  }
}

export function sameOutput(actual: string, expected: string) {
  const norm = (s: string) =>
    s
      .trim()
      .split("\n")
      .map((l) => l.trim())
      .join("\n");
  return norm(actual) === norm(expected);
}
