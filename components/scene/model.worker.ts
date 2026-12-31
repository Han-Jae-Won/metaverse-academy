import type { BufferAttribute } from "three";
import { buildModel } from "./shapeKit";

/** Builds landmark models away from the page, so the picture keeps moving meanwhile. See modelLater.ts. */
self.onmessage = ({ data: { script, far } }: MessageEvent<{ script: string; far: boolean }>) => {
  const geo = buildModel(script, far, false);
  const parts = Object.entries(geo.attributes).map(([name, a]) => [name, (a as BufferAttribute).array as Float32Array, a.itemSize] as const);
  (self as unknown as Worker).postMessage({ script, far, parts }, parts.map(([, a]) => a.buffer));
};
