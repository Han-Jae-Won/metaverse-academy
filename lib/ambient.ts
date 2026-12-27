"use client";

/** Sounds made on the fly with Web Audio, so nothing has to be downloaded. */
let ctx: AudioContext | null = null;

export function audio() {
  if (!ctx) ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
  // "interrupted" is what iPhones call it after a phone call
  if (ctx.state !== "running") void ctx.resume();
  return ctx;
}

function noise(c: AudioContext, seconds = 4, brown = false) {
  const buf = c.createBuffer(1, c.sampleRate * seconds, c.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < d.length; i++) {
    const w = Math.random() * 2 - 1;
    if (brown) {
      last = (last + 0.02 * w) / 1.02;
      d[i] = last * 3.5;
    } else d[i] = w;
  }
  const src = c.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  return src;
}

/** One soft strike of a singing bowl. */
export function bell(when = 0, gain = 0.25) {
  const c = audio();
  const t = c.currentTime + when;
  const out = c.createGain();
  out.gain.setValueAtTime(0, t);
  out.gain.linearRampToValueAtTime(gain, t + 0.02);
  out.gain.exponentialRampToValueAtTime(0.0001, t + 6);
  out.connect(c.destination);
  for (const [f, g] of [
    [220, 1],
    [528, 0.5],
    [880, 0.25],
    [1320, 0.12],
  ]) {
    const o = c.createOscillator();
    const og = c.createGain();
    o.frequency.value = f;
    og.gain.value = g;
    o.connect(og).connect(out);
    o.start(t);
    o.stop(t + 6.2);
  }
}

/** A short plop in the water. */
export function splash(gain = 0.25) {
  try {
    const c = audio();
    const t = c.currentTime;
    const src = noise(c, 0.5);
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(2400, t);
    lp.frequency.exponentialRampToValueAtTime(260, t + 0.3);
    const g = c.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
    src.connect(lp).connect(g).connect(c.destination);
    src.start(t);
    src.stop(t + 0.45);
  } catch {
    // no sound on this device
  }
}

/** The far-off thump of a firework, with a little crackle after it. */
export function boom(gain = 0.25) {
  try {
    const c = audio();
    const t = c.currentTime + 0.12;
    const thump = noise(c, 1);
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(420, t);
    lp.frequency.exponentialRampToValueAtTime(60, t + 0.7);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain * 2, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);
    thump.connect(lp).connect(g).connect(c.destination);
    thump.start(t);
    thump.stop(t + 0.9);
    const spit = noise(c, 1);
    const hp = c.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 3200;
    const cg = c.createGain();
    cg.gain.setValueAtTime(0, t);
    for (let i = 0; i < 14; i++) {
      const at = t + 0.35 + i * 0.07 + Math.random() * 0.04;
      cg.gain.setValueAtTime(gain * 0.18 * Math.random(), at);
      cg.gain.setValueAtTime(0, at + 0.018);
    }
    spit.connect(hp).connect(cg).connect(c.destination);
    spit.start(t);
    spit.stop(t + 1.6);
  } catch {
    // no sound on this device
  }
}

/** A short wooden knock: a club on a ball, a ball on a post. */
export function tap(freq = 520, gain = 0.3, when = 0) {
  try {
    const c = audio();
    const t = c.currentTime + when;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = "triangle";
    o.frequency.setValueAtTime(freq * 1.5, t);
    o.frequency.exponentialRampToValueAtTime(freq, t + 0.04);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    o.connect(g).connect(c.destination);
    o.start(t);
    o.stop(t + 0.18);
  } catch {
    // no sound on this device
  }
}

/** A short beep like an old game machine. */
export function blip(freq: number, seconds = 0.08, { to = freq, when = 0, gain = 0.05, type = "square" as OscillatorType } = {}) {
  try {
    const c = audio();
    const t = c.currentTime + when;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + seconds);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
    o.connect(g).connect(c.destination);
    o.start(t);
    o.stop(t + seconds + 0.02);
  } catch {
    // no sound on this device
  }
}

/** Soft steady rain into `out`, until the source it returns is stopped. */
export function rain(out: AudioNode) {
  const c = audio();
  const n = noise(c);
  const hp = c.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 600;
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 7000;
  const g = c.createGain();
  g.gain.value = 0.5;
  n.connect(hp).connect(lp).connect(g).connect(out);
  n.start();
  return n;
}

/** One soft round note that rings out, for a stepping stone. */
export function tone(freq: number, gain = 0.12) {
  try {
    const c = audio();
    const t = c.currentTime;
    const g = c.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
    g.connect(c.destination);
    for (const [k, v] of [[1, 1], [2, 0.25]]) {
      const o = c.createOscillator();
      const og = c.createGain();
      o.frequency.value = freq * k;
      og.gain.value = v;
      o.connect(og).connect(g);
      o.start(t);
      o.stop(t + 2.5);
    }
  } catch {
    // no sound on this device
  }
}

let guide: GainNode | null = null;
/** Hushes the breath sound, when you stop in the middle of one. */
export function stopBreath() {
  if (guide) guide.gain.setTargetAtTime(0, guide.context.currentTime, 0.08);
  guide = null;
}

/** A hum with a little air that rises for as long as you breathe in and sinks while you breathe out, to follow with closed eyes. */
export function breathSound(move: "in" | "out", seconds: number, gain = 0.1) {
  try {
    stopBreath();
    const c = audio();
    const t = c.currentTime;
    const end = t + seconds;
    const [from, to] = move === "in" ? [196, 294] : [294, 196];
    const out = c.createGain();
    guide = out;
    out.connect(c.destination);
    const swell = c.createGain();
    swell.gain.setValueAtTime(0, t);
    swell.gain.linearRampToValueAtTime(gain, t + seconds * (move === "in" ? 0.7 : 0.25));
    swell.gain.linearRampToValueAtTime(0, end);
    swell.connect(out);
    for (const k of [1, 1.5]) {
      const o = c.createOscillator();
      const og = c.createGain();
      og.gain.value = k === 1 ? 1 : 0.35;
      o.frequency.setValueAtTime(from * k, t);
      o.frequency.linearRampToValueAtTime(to * k, end);
      o.connect(og).connect(swell);
      o.start(t);
      o.stop(end + 0.1);
    }
    const air = noise(c, 2);
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.value = 0.8;
    bp.frequency.setValueAtTime(move === "in" ? 500 : 1100, t);
    bp.frequency.linearRampToValueAtTime(move === "in" ? 1100 : 400, end);
    const ag = c.createGain();
    ag.gain.value = 0.25;
    air.connect(bp).connect(ag).connect(swell);
    air.start(t);
    air.stop(end + 0.1);
  } catch {
    // no sound on this device
  }
}
