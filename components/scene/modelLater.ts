import { BufferAttribute, BufferGeometry } from "three";
import { buildModel, builtModel, keepModel } from "./shapeKit";

// apart from shapeKit.ts because the worker loads that file: opening the worker from there would go round in a circle
type Made = { script: string; far: boolean; parts: [name: string, array: Float32Array, size: number][] };
/** undefined until first needed, null where the browser has no workers */
let worker: Worker | null | undefined;
const asked = new Set<string>();

function open(): Worker | null {
  try {
    const w = new Worker(new URL("./model.worker.ts", import.meta.url), { type: "module" });
    w.onmessage = ({ data: { script, far, parts } }: MessageEvent<Made>) => {
      asked.delete(`${far}${script}`);
      const g = new BufferGeometry();
      for (const [name, array, size] of parts) g.setAttribute(name, new BufferAttribute(array, size));
      g.computeBoundingSphere();
      g.computeBoundingBox();
      keepModel(script, far, g);
    };
    // it did not load: build on the page from now on
    w.onerror = () => {
      worker = null;
      asked.clear();
    };
    return w;
  } catch {
    return null;
  }
}

/** The model if it is ready, or null while a worker builds it: ask again on a later frame. */
export function modelLater(script: string, far: boolean): BufferGeometry | null {
  const key = `${far}${script}`;
  const hit = builtModel(script, far);
  if (hit) return hit;
  if (worker === undefined) worker = open();
  if (!worker) return buildModel(script, far);
  // only a few at a time, so that what is nearest now does not wait behind what was nearest before
  if (!asked.has(key) && asked.size < 3) {
    asked.add(key);
    worker.postMessage({ script, far });
  }
  return null;
}
