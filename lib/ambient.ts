"use client";

/** Nature sounds made on the fly with Web Audio, so nothing has to be downloaded. */
export type SoundId = "rain" | "waves" | "bowl" | "forest" | "campfire";

let ctx: AudioContext | null = null;
let stopCurrent: (() => void) | null = null;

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

export function playAmbient(id: SoundId, volume = 0.6) {
  stopAmbient();
  const c = audio();
  const master = c.createGain();
  master.gain.setValueAtTime(0, c.currentTime);
  master.gain.linearRampToValueAtTime(volume, c.currentTime + 1.5);
  master.connect(c.destination);
  const nodes: AudioScheduledSourceNode[] = [];
  let timer: ReturnType<typeof setInterval> | undefined;

  if (id === "rain") {
    const n = noise(c);
    const hp = c.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 600;
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 7000;
    const g = c.createGain();
    g.gain.value = 0.35;
    n.connect(hp).connect(lp).connect(g).connect(master);
    n.start();
    nodes.push(n);
  } else if (id === "waves") {
    const n = noise(c, 6, true);
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 900;
    const g = c.createGain();
    g.gain.value = 0.5;
    const lfo = c.createOscillator();
    lfo.frequency.value = 0.09; // one wave every ~11 s
    const depth = c.createGain();
    depth.gain.value = 0.45;
    lfo.connect(depth).connect(g.gain);
    n.connect(lp).connect(g).connect(master);
    n.start();
    lfo.start();
    nodes.push(n, lfo);
  } else if (id === "forest") {
    const n = noise(c, 5, true);
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 400;
    const g = c.createGain();
    g.gain.value = 0.25;
    n.connect(bp).connect(g).connect(master);
    n.start();
    nodes.push(n);
    const chirp = () => {
      const t = c.currentTime + Math.random() * 2;
      const o = c.createOscillator();
      const og = c.createGain();
      const base = 2200 + Math.random() * 1800;
      o.frequency.setValueAtTime(base, t);
      o.frequency.exponentialRampToValueAtTime(base * 1.4, t + 0.08);
      o.frequency.exponentialRampToValueAtTime(base * 0.9, t + 0.16);
      og.gain.setValueAtTime(0, t);
      og.gain.linearRampToValueAtTime(0.06, t + 0.02);
      og.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
      o.connect(og).connect(master);
      o.start(t);
      o.stop(t + 0.25);
    };
    timer = setInterval(() => {
      if (Math.random() < 0.6) for (let i = 0; i < 1 + Math.floor(Math.random() * 3); i++) chirp();
    }, 1800);
  } else if (id === "bowl") {
    const drone = c.createOscillator();
    drone.frequency.value = 110;
    const dg = c.createGain();
    dg.gain.value = 0.05;
    drone.connect(dg).connect(master);
    drone.start();
    nodes.push(drone);
    bell(0.2, 0.22);
    timer = setInterval(() => bell(0, 0.18), 9000);
  } else if (id === "campfire") {
    // Warm low-frequency flame rumble + random crackling wood pops
    const rumble = noise(c, 5, true);
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 260;
    const rg = c.createGain();
    rg.gain.value = 0.45;
    rumble.connect(lp).connect(rg).connect(master);
    rumble.start();
    nodes.push(rumble);

    const crackle = () => {
      const t = c.currentTime + Math.random() * 0.25;
      const len = Math.floor(c.sampleRate * 0.03);
      const buf = c.createBuffer(1, len, c.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.25));
      }
      const src = c.createBufferSource();
      src.buffer = buf;
      const bp = c.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 1400 + Math.random() * 2800;
      bp.Q.value = 2.5;
      const g = c.createGain();
      g.gain.value = 0.12 + Math.random() * 0.22;
      src.connect(bp).connect(g).connect(master);
      src.start(t);
    };
    timer = setInterval(() => {
      if (Math.random() < 0.78) crackle();
      if (Math.random() < 0.35) crackle();
    }, 240);
  }

  stopCurrent = () => {
    clearInterval(timer);
    const t = c.currentTime;
    master.gain.cancelScheduledValues(t);
    master.gain.setValueAtTime(master.gain.value, t);
    master.gain.linearRampToValueAtTime(0, t + 0.8);
    for (const n of nodes) n.stop(t + 0.9);
  };
}

/** True while playAmbient() is on. */
export const ambientOn = () => stopCurrent !== null;

export function stopAmbient() {
  stopCurrent?.();
  stopCurrent = null;
}
