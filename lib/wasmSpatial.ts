/**
 * High-speed WebAssembly (WASM) spatial engine for:
 *  1) Batch landmark distance culling & nearest-landmark lookup (replaces 114 per-frame React hooks)
 *  2) Player collision resolution against buildings (AABB), circular obstacles, and world boundary
 *
 * Emits a tiny, self-contained WebAssembly binary module at runtime (no network fetch needed,
 * Vercel/Edge safe) and falls back transparently to identical JS math if WebAssembly is unavailable.
 */

export const MAX_BOXES = 32;
export const MAX_CIRCLES = 256;
export const MAX_LANDMARKS = 256;

// Linear memory layout (1 page = 65536 bytes):
// 0..511      : AABB boxes [minX, maxX, minZ, maxZ] * 32 (f32)
// 1024..4095  : Circles [cx, cz, r] * 256 (f32)
// 4096..8191  : Landmarks [lx, lz, vx, vz] * 256 (f32)
// 8192..8447  : Landmark flags [u8] * 256 (0=hidden, 1=model, 2=model+ring, 3=model+ring+label)
// 8704..8711  : Resolved player output [nx, nz] (f32)
const BOX_OFFSET = 0;
const CIR_OFFSET = 1024;
const LM_OFFSET = 4096;
const FLAG_OFFSET = 8192;
const OUT_OFFSET = 8704;

type WasmExports = {
  memory: WebAssembly.Memory;
  resolve: (x: number, z: number, r: number, nBox: number, nCir: number, worldR: number) => void;
  cull: (
    camX: number,
    camZ: number,
    px: number,
    pz: number,
    nLm: number,
    showModelSq: number,
    showRingSq: number,
    showLabelSq: number,
    nearSq: number,
  ) => number;
};

// ── Minimal WASM binary encoder ────────────────────────────────────────────
function uleb(v: number): number[] {
  const out: number[] = [];
  let n = v >>> 0;
  do {
    let b = n & 0x7f;
    n >>>= 7;
    if (n !== 0) b |= 0x80;
    out.push(b);
  } while (n !== 0);
  return out;
}
function sleb(v: number): number[] {
  const out: number[] = [];
  let n = v | 0;
  let more = true;
  while (more) {
    let b = n & 0x7f;
    n >>= 7;
    if ((n === 0 && (b & 0x40) === 0) || (n === -1 && (b & 0x40) !== 0)) more = false;
    else b |= 0x80;
    out.push(b);
  }
  return out;
}
function f32Bytes(v: number): number[] {
  const b = new ArrayBuffer(4);
  new DataView(b).setFloat32(0, v, true);
  return Array.from(new Uint8Array(b));
}
function strBytes(s: string): number[] {
  const b = Array.from(s, (c) => c.charCodeAt(0));
  return [...uleb(b.length), ...b];
}
function section(id: number, body: number[]): number[] {
  return [id, ...uleb(body.length), ...body];
}

const I32 = 0x7f;
const F32 = 0x7d;
const VOID = 0x40;

const OP = {
  BLOCK: 0x02,
  LOOP: 0x03,
  IF: 0x04,
  ELSE: 0x05,
  END: 0x0b,
  BR: 0x0c,
  BR_IF: 0x0d,
  LOCAL_GET: 0x20,
  LOCAL_SET: 0x21,
  LOCAL_TEE: 0x22,
  F32_LOAD: 0x2a,
  I32_STORE8: 0x3a,
  F32_STORE: 0x38,
  I32_CONST: 0x41,
  F32_CONST: 0x43,
  I32_LT_S: 0x48,
  I32_GE_S: 0x4e,
  F32_LT: 0x5d,
  F32_GT: 0x5e,
  I32_ADD: 0x6a,
  I32_SHL: 0x74,
  I32_MUL: 0x6c,
  F32_SQRT: 0x91,
  F32_ADD: 0x92,
  F32_SUB: 0x93,
  F32_MUL: 0x94,
  F32_DIV: 0x95,
  F32_MIN: 0x96,
} as const;

const get = (i: number) => [OP.LOCAL_GET, ...uleb(i)];
const set = (i: number) => [OP.LOCAL_SET, ...uleb(i)];
const tee = (i: number) => [OP.LOCAL_TEE, ...uleb(i)];
const i32c = (v: number) => [OP.I32_CONST, ...sleb(v)];
const f32c = (v: number) => [OP.F32_CONST, ...f32Bytes(v)];
const loadF32 = (off: number) => [OP.F32_LOAD, 0x02, ...uleb(off)];
const storeF32 = (off: number) => [OP.F32_STORE, 0x02, ...uleb(off)];
const storeU8 = (off: number) => [OP.I32_STORE8, 0x00, ...uleb(off)];

function buildSpatialWasm(): Uint8Array {
  // Type 0: resolve(f32 x, f32 z, f32 r, i32 nBox, i32 nCir, f32 worldR) -> ()
  const t0 = [0x60, 6, F32, F32, F32, I32, I32, F32, 0];
  // Type 1: cull(f32 camX, f32 camZ, f32 px, f32 pz, i32 nLm, f32 showModelSq, f32 showRingSq, f32 showLabelSq, f32 nearSq) -> i32
  const t1 = [0x60, 9, F32, F32, F32, F32, I32, F32, F32, F32, F32, 1, I32];

  // Func 0: resolve(f32 x, f32 z, f32 r, i32 nBox, i32 nCir, f32 worldR)
  // AABB push-out + circle push-out + world radius clamp
  const resolveBody: number[] = [
    2,
    2, I32, // 6=i, 7=ptr
    13, F32, // 8=minX, 9=maxX, 10=minZ, 11=maxZ, 12=dl, 13=dr, 14=dt, 15=db, 16=m, 17=dx, 18=dz, 19=d, 20=rr
    // Loop boxes
    ...i32c(0), ...set(6),
    OP.BLOCK, VOID,
    OP.LOOP, VOID,
      ...get(6), ...get(3), OP.I32_GE_S, OP.BR_IF, 1,
      ...get(6), ...i32c(4), OP.I32_SHL, ...i32c(BOX_OFFSET), OP.I32_ADD, ...set(7),
      ...get(7), ...loadF32(0), ...get(2), OP.F32_SUB, ...set(8),
      ...get(7), ...loadF32(4), ...get(2), OP.F32_ADD, ...set(9),
      ...get(7), ...loadF32(8), ...get(2), OP.F32_SUB, ...set(10),
      ...get(7), ...loadF32(12), ...get(2), OP.F32_ADD, ...set(11),
      ...get(0), ...get(8), OP.F32_GT,
      OP.IF, VOID,
        ...get(0), ...get(9), OP.F32_LT,
        OP.IF, VOID,
          ...get(1), ...get(10), OP.F32_GT,
          OP.IF, VOID,
            ...get(1), ...get(11), OP.F32_LT,
            OP.IF, VOID,
              ...get(0), ...get(8), OP.F32_SUB, ...set(12),
              ...get(9), ...get(0), OP.F32_SUB, ...set(13),
              ...get(1), ...get(10), OP.F32_SUB, ...set(14),
              ...get(11), ...get(1), OP.F32_SUB, ...set(15),
              ...get(12), ...get(13), OP.F32_MIN, ...get(14), ...get(15), OP.F32_MIN, OP.F32_MIN, ...set(16),
              // if (dl <= m) x = minX; else if (dr <= m) x = maxX; else if (dt <= m) z = minZ; else z = maxZ
              ...get(12), ...get(16), OP.F32_GT,
              OP.IF, VOID,
                ...get(13), ...get(16), OP.F32_GT,
                OP.IF, VOID,
                  ...get(14), ...get(16), OP.F32_GT,
                  OP.IF, VOID,
                    ...get(11), ...set(1),
                  OP.ELSE,
                    ...get(10), ...set(1),
                  OP.END,
                OP.ELSE,
                  ...get(9), ...set(0),
                OP.END,
              OP.ELSE,
                ...get(8), ...set(0),
              OP.END,
            OP.END,
          OP.END,
        OP.END,
      OP.END,
      ...get(6), ...i32c(1), OP.I32_ADD, ...set(6),
      OP.BR, 0,
    OP.END,
    OP.END,

    // Loop circles (stride = 12 bytes: cx, cz, rad)
    ...i32c(0), ...set(6),
    OP.BLOCK, VOID,
    OP.LOOP, VOID,
      ...get(6), ...get(4), OP.I32_GE_S, OP.BR_IF, 1,
      ...get(6), ...i32c(12), OP.I32_MUL, ...i32c(CIR_OFFSET), OP.I32_ADD, ...set(7),
      ...get(0), ...get(7), ...loadF32(0), OP.F32_SUB, ...set(17), // dx
      ...get(1), ...get(7), ...loadF32(4), OP.F32_SUB, ...set(18), // dz
      ...get(7), ...loadF32(8), ...get(2), OP.F32_ADD, ...set(20), // rr = cr + r
      // d2 = dx*dx + dz*dz
      ...get(17), ...get(17), OP.F32_MUL, ...get(18), ...get(18), OP.F32_MUL, OP.F32_ADD, ...tee(19),
      ...get(20), ...get(20), OP.F32_MUL, OP.F32_LT,
      OP.IF, VOID,
        ...get(19), ...f32c(0.0000001), OP.F32_GT,
        OP.IF, VOID,
          ...get(19), OP.F32_SQRT, ...set(19), // d = sqrt(d2)
          ...get(7), ...loadF32(0), ...get(17), ...get(19), OP.F32_DIV, ...get(20), OP.F32_MUL, OP.F32_ADD, ...set(0),
          ...get(7), ...loadF32(4), ...get(18), ...get(19), OP.F32_DIV, ...get(20), OP.F32_MUL, OP.F32_ADD, ...set(1),
        OP.END,
      OP.END,
      ...get(6), ...i32c(1), OP.I32_ADD, ...set(6),
      OP.BR, 0,
    OP.END,
    OP.END,

    // World radius clamp
    ...get(0), ...get(0), OP.F32_MUL, ...get(1), ...get(1), OP.F32_MUL, OP.F32_ADD, ...tee(19),
    ...get(5), ...get(5), OP.F32_MUL, OP.F32_GT,
    OP.IF, VOID,
      ...get(19), OP.F32_SQRT, ...set(19),
      ...get(0), ...get(19), OP.F32_DIV, ...get(5), OP.F32_MUL, ...set(0),
      ...get(1), ...get(19), OP.F32_DIV, ...get(5), OP.F32_MUL, ...set(1),
    OP.END,

    // Write outputs to OUT_OFFSET
    ...i32c(OUT_OFFSET), ...get(0), ...storeF32(0),
    ...i32c(OUT_OFFSET), ...get(1), ...storeF32(4),
    OP.END,
  ];

  // Func 1: cull(camX=0, camZ=1, px=2, pz=3, nLm=4, showModelSq=5, showRingSq=6, showLabelSq=7, nearSq=8) -> i32
  // Locals:
  //   i32: 9=i, 10=ptr, 11=flag, 12=nearest
  //   f32: 13=dx, 14=dz, 15=d2, 16=bestNearSq
  const cullBody: number[] = [
    2,
    4, I32,
    4, F32,
    ...i32c(0), ...set(9),
    ...i32c(-1), ...set(12),
    ...get(8), ...set(16), // bestNearSq = nearSq
    OP.BLOCK, VOID,
    OP.LOOP, VOID,
      ...get(9), ...get(4), OP.I32_GE_S, OP.BR_IF, 1,
      ...get(9), ...i32c(4), OP.I32_SHL, ...i32c(LM_OFFSET), OP.I32_ADD, ...set(10),
      // Camera distance squared to landmark pos (lx, lz)
      ...get(0), ...get(10), ...loadF32(0), OP.F32_SUB, ...set(13),
      ...get(1), ...get(10), ...loadF32(4), OP.F32_SUB, ...set(14),
      ...get(13), ...get(13), OP.F32_MUL, ...get(14), ...get(14), OP.F32_MUL, OP.F32_ADD, ...set(15),
      ...i32c(0), ...set(11),
      ...get(15), ...get(5), OP.F32_LT,
      OP.IF, VOID,
        ...i32c(1), ...set(11),
        ...get(15), ...get(7), OP.F32_LT,
        OP.IF, VOID,
          ...i32c(3), ...set(11),
        OP.ELSE,
          ...get(15), ...get(6), OP.F32_LT,
          OP.IF, VOID,
            ...i32c(2), ...set(11),
          OP.END,
        OP.END,
      OP.END,
      // Store flag byte at FLAG_OFFSET + i
      ...get(9), ...i32c(FLAG_OFFSET), OP.I32_ADD, ...get(11), ...storeU8(0),

      // Player distance squared to viewpoint (vx, vz)
      ...get(2), ...get(10), ...loadF32(8), OP.F32_SUB, ...set(13),
      ...get(3), ...get(10), ...loadF32(12), OP.F32_SUB, ...set(14),
      ...get(13), ...get(13), OP.F32_MUL, ...get(14), ...get(14), OP.F32_MUL, OP.F32_ADD, ...tee(15),
      ...get(16), OP.F32_LT,
      OP.IF, VOID,
        ...get(15), ...set(16),
        ...get(9), ...set(12),
      OP.END,

      ...get(9), ...i32c(1), OP.I32_ADD, ...set(9),
      OP.BR, 0,
    OP.END,
    OP.END,
    ...get(12),
    OP.END,
  ];

  const typeSec = section(1, [2, ...t0, ...t1]);
  const funcSec = section(3, [2, 0, 1]);
  const memSec = section(5, [1, 0x00, 1]); // 1 page = 64KB
  const exportSec = section(7, [
    3,
    ...strBytes("memory"), 0x02, 0,
    ...strBytes("resolve"), 0x00, 0,
    ...strBytes("cull"), 0x00, 1,
  ]);
  const codeSec = section(10, [
    2,
    ...uleb(resolveBody.length), ...resolveBody,
    ...uleb(cullBody.length), ...cullBody,
  ]);

  return new Uint8Array([
    0x00, 0x61, 0x73, 0x6d, // \0asm
    0x01, 0x00, 0x00, 0x00, // version 1
    ...typeSec,
    ...funcSec,
    ...memSec,
    ...exportSec,
    ...codeSec,
  ]);
}

class SpatialEngine {
  private exports: WasmExports | null = null;
  private f32: Float32Array | null = null;
  private u8: Uint8Array | null = null;
  private nBox = 0;
  private nCir = 0;
  private nLm = 0;
  // JS fallback buffers
  private jsBoxes = new Float32Array(MAX_BOXES * 4);
  private jsCircles = new Float32Array(MAX_CIRCLES * 3);
  private jsLandmarks = new Float32Array(MAX_LANDMARKS * 4);
  readonly flags = new Uint8Array(MAX_LANDMARKS);
  ready = false;
  backend: "wasm" | "js" = "js";

  constructor() {
    this.init();
  }

  private init() {
    if (typeof WebAssembly === "undefined") return;
    try {
      const bytes = buildSpatialWasm();
      const mod = new WebAssembly.Module(bytes as BufferSource);
      const inst = new WebAssembly.Instance(mod);
      const exp = inst.exports as unknown as WasmExports;
      this.exports = exp;
      this.f32 = new Float32Array(exp.memory.buffer);
      this.u8 = new Uint8Array(exp.memory.buffer);
      this.ready = true;
      this.backend = "wasm";
    } catch {
      // Fallback safely to JS math (e.g. strict CSP without wasm-unsafe-eval)
      this.backend = "js";
    }
  }

  setObstacles(
    boxes: { minX: number; maxX: number; minZ: number; maxZ: number }[],
    circles: { x: number; z: number; r: number }[],
  ) {
    this.nBox = Math.min(boxes.length, MAX_BOXES);
    this.nCir = Math.min(circles.length, MAX_CIRCLES);
    const f = this.f32;
    for (let i = 0; i < this.nBox; i++) {
      const b = boxes[i];
      const o = i * 4;
      this.jsBoxes[o] = b.minX;
      this.jsBoxes[o + 1] = b.maxX;
      this.jsBoxes[o + 2] = b.minZ;
      this.jsBoxes[o + 3] = b.maxZ;
      if (f) {
        const wo = (BOX_OFFSET >> 2) + o;
        f[wo] = b.minX;
        f[wo + 1] = b.maxX;
        f[wo + 2] = b.minZ;
        f[wo + 3] = b.maxZ;
      }
    }
    for (let i = 0; i < this.nCir; i++) {
      const c = circles[i];
      const o = i * 3;
      this.jsCircles[o] = c.x;
      this.jsCircles[o + 1] = c.z;
      this.jsCircles[o + 2] = c.r;
      if (f) {
        const wo = (CIR_OFFSET >> 2) + o;
        f[wo] = c.x;
        f[wo + 1] = c.z;
        f[wo + 2] = c.r;
      }
    }
  }

  setLandmarks(items: { lx: number; lz: number; vx: number; vz: number }[]) {
    this.nLm = Math.min(items.length, MAX_LANDMARKS);
    const f = this.f32;
    for (let i = 0; i < this.nLm; i++) {
      const it = items[i];
      const o = i * 4;
      this.jsLandmarks[o] = it.lx;
      this.jsLandmarks[o + 1] = it.lz;
      this.jsLandmarks[o + 2] = it.vx;
      this.jsLandmarks[o + 3] = it.vz;
      if (f) {
        const wo = (LM_OFFSET >> 2) + o;
        f[wo] = it.lx;
        f[wo + 1] = it.lz;
        f[wo + 2] = it.vx;
        f[wo + 3] = it.vz;
      }
    }
  }

  resolve(x: number, z: number, r: number, worldR: number): [number, number] {
    if (this.exports && this.f32) {
      this.exports.resolve(x, z, r, this.nBox, this.nCir, worldR);
      const o = OUT_OFFSET >> 2;
      return [this.f32[o], this.f32[o + 1]];
    }
    // Identical JS fallback
    for (let i = 0; i < this.nBox; i++) {
      const o = i * 4;
      const minX = this.jsBoxes[o] - r;
      const maxX = this.jsBoxes[o + 1] + r;
      const minZ = this.jsBoxes[o + 2] - r;
      const maxZ = this.jsBoxes[o + 3] + r;
      if (x > minX && x < maxX && z > minZ && z < maxZ) {
        const dl = x - minX;
        const dr = maxX - x;
        const dt = z - minZ;
        const db = maxZ - z;
        const m = Math.min(dl, dr, dt, db);
        if (m === dl) x = minX;
        else if (m === dr) x = maxX;
        else if (m === dt) z = minZ;
        else z = maxZ;
      }
    }
    for (let i = 0; i < this.nCir; i++) {
      const o = i * 3;
      const dx = x - this.jsCircles[o];
      const dz = z - this.jsCircles[o + 1];
      const rr = this.jsCircles[o + 2] + r;
      const d2 = dx * dx + dz * dz;
      if (d2 < rr * rr && d2 > 1e-7) {
        const d = Math.sqrt(d2);
        x = this.jsCircles[o] + (dx / d) * rr;
        z = this.jsCircles[o + 1] + (dz / d) * rr;
      }
    }
    const w2 = x * x + z * z;
    if (w2 > worldR * worldR) {
      const w = Math.sqrt(w2);
      x = (x / w) * worldR;
      z = (z / w) * worldR;
    }
    return [x, z];
  }

  /**
   * Computes visibility flags for all landmarks in one pass and returns the index
   * of the nearest landmark within `nearDist` of the player (or -1).
   */
  cullLandmarks(
    camX: number,
    camZ: number,
    px: number,
    pz: number,
    showModel: number,
    showRing: number,
    showLabel: number,
    nearDist: number,
  ): number {
    const m2 = showModel * showModel;
    const r2 = showRing * showRing;
    const l2 = showLabel * showLabel;
    const n2 = nearDist * nearDist;
    if (this.exports && this.u8) {
      const nearest = this.exports.cull(camX, camZ, px, pz, this.nLm, m2, r2, l2, n2);
      this.flags.set(this.u8.subarray(FLAG_OFFSET, FLAG_OFFSET + this.nLm));
      return nearest;
    }
    let nearest = -1;
    let best = n2;
    for (let i = 0; i < this.nLm; i++) {
      const o = i * 4;
      const dx = camX - this.jsLandmarks[o];
      const dz = camZ - this.jsLandmarks[o + 1];
      const d2 = dx * dx + dz * dz;
      this.flags[i] = d2 < l2 ? 3 : d2 < r2 ? 2 : d2 < m2 ? 1 : 0;
      const vx = px - this.jsLandmarks[o + 2];
      const vz = pz - this.jsLandmarks[o + 3];
      const v2 = vx * vx + vz * vz;
      if (v2 < best) {
        best = v2;
        nearest = i;
      }
    }
    return nearest;
  }
}

export const spatial = new SpatialEngine();
