/* Dedicated Web Worker for running Pyodide (Python WebAssembly) off the main 3D rendering thread.
   Loaded as a module worker: current Pyodide refuses to start in a classic one. */
let pyPromise = null;

async function ensurePyodide() {
  if (!pyPromise) {
    pyPromise = (async () => {
      const { loadPyodide } = await import("/pyodide/pyodide.mjs");
      const py = await loadPyodide({ indexURL: "/pyodide/" });
      py.setStdin({ stdin: () => "20" });
      return py;
    })();
    pyPromise.catch(() => {
      pyPromise = null;
    });
  }
  return pyPromise;
}

self.onmessage = async (e) => {
  const { id, type, code } = e.data || {};
  if (type === "warmup") {
    try {
      await ensurePyodide();
      self.postMessage({ id, ok: true });
    } catch (err) {
      self.postMessage({ id, ok: false, error: String(err?.message ?? err) });
    }
    return;
  }
  if (type === "run") {
    try {
      const py = await ensurePyodide();
      const out = [];
      py.setStdout({ batched: (s) => out.push(s) });
      py.setStderr({ batched: (s) => out.push(s) });
      await py.runPythonAsync(`__ns = {}\nexec(compile(${JSON.stringify(code)}, "<학생 코드>", "exec"), __ns)`);
      self.postMessage({ id, output: out.join("\n"), error: null });
    } catch (err) {
      const msg = String(err?.message ?? err);
      const lines = msg.trim().split("\n");
      const idx = lines.findIndex((l) => l.includes("<학생 코드>"));
      self.postMessage({ id, output: "", error: (idx >= 0 ? lines.slice(idx) : lines.slice(-3)).join("\n") });
    }
  }
};
