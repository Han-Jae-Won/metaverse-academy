"use client";

/* Loads the Pyodide runtime that scripts/copy-pyodide.mjs places in public/pyodide. */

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

let loading: Promise<PyodideApi> | null = null;

function loadScript(src: string) {
  return new Promise<void>((resolve, reject) => {
    if (window.loadPyodide) return resolve();
    const s = document.createElement("script");
    s.src = src;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("파이썬 실행기를 불러오지 못했어요."));
    document.head.appendChild(s);
  });
}

export function getPyodide(): Promise<PyodideApi> {
  if (!loading) {
    loading = (async () => {
      await loadScript("/pyodide/pyodide.js");
      const py = await window.loadPyodide!({ indexURL: "/pyodide/" });
      py.setStdin({ stdin: () => "20" }); // input() returns a fixed answer in practice mode
      return py;
    })();
    loading.catch(() => (loading = null));
  }
  return loading;
}

export async function runPython(code: string): Promise<{ output: string; error: string | null }> {
  const py = await getPyodide();
  const out: string[] = [];
  py.setStdout({ batched: (s) => out.push(s) });
  py.setStderr({ batched: (s) => out.push(s) });
  try {
    // Fresh namespace for every run so lessons don't leak variables into each other.
    await py.runPythonAsync(`__ns = {}\nexec(compile(${JSON.stringify(code)}, "<학생 코드>", "exec"), __ns)`);
    return { output: out.join("\n"), error: null };
  } catch (e) {
    const msg = String((e as Error).message ?? e);
    const lines = msg.trim().split("\n");
    // Keep only the part of the traceback that points at the student's code.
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
