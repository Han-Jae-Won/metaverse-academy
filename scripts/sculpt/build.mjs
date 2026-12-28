// node scripts/sculpt/build.mjs [name ...]   writes public/creatures/<name>.bin and <name>-far.bin
import { mkdirSync, writeFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads";
import { sculpt } from "./core.mjs";
import { CREATURES } from "./list.mjs";

const out = new URL("../../public/creatures/", import.meta.url);
if (isMainThread) {
  mkdirSync(out, { recursive: true });
  const asked = process.argv.slice(2);
  const unknown = asked.filter((n) => !CREATURES[n]);
  if (unknown.length) throw new Error(`no such creature: ${unknown.join(", ")}`);
  const todo = asked.length ? asked : Object.keys(CREATURES);
  for (let i = 0; i < Math.min(todo.length, availableParallelism()); i++) {
    const w = new Worker(new URL(import.meta.url), { workerData: 0 });
    const next = () => {
      const name = todo.shift();
      if (name) w.postMessage(name);
      else void w.terminate();
    };
    w.on("message", (line) => (console.log(line), next()));
    w.on("error", (e) => (console.error(e), (process.exitCode = 1)));
    next();
  }
} else {
  void workerData;
  parentPort.on("message", async (name) => {
    const t = Date.now();
    const { near, far, raw } = await sculpt(CREATURES[name](), { near: 9000, far: 2400 });
    writeFileSync(new URL(`${name}.bin`, out), near);
    writeFileSync(new URL(`${name}-far.bin`, out), far);
    parentPort.postMessage(`${name}: ${raw} triangles sculpted, ${(near.length / 1024) | 0} KB near, ${(far.length / 1024) | 0} KB far, ${Date.now() - t} ms`);
  });
}
