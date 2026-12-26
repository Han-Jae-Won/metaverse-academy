"use client";

import { audio } from "./ambient";
import { BARS, EIGHTH_MS, freqOf, stepAt, type InstrumentId } from "./bandNotes";

/** The sounds of the plaza band, made on the fly with Web Audio. */

let bus: { ctx: AudioContext; out: GainNode; noise: AudioBuffer } | null = null;
/** One output for everything, with a limiter so a full stage does not crackle. */
function stage() {
  const ctx = audio();
  if (bus?.ctx !== ctx) {
    const out = ctx.createGain();
    out.gain.value = 0.7;
    const limit = ctx.createDynamicsCompressor();
    limit.threshold.value = -14;
    limit.ratio.value = 8;
    limit.release.value = 0.15;
    out.connect(limit).connect(ctx.destination);
    const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    bus = { ctx, out, noise };
  }
  return bus!;
}

/** Browsers stay silent until the first tap or key. Notes from friends before that are skipped, not saved up. */
export const canHear = () => typeof navigator !== "undefined" && (navigator.userActivation?.hasBeenActive ?? true);

/** Volume that starts at once and fades to nothing. */
function fade(t: number, peak: number, seconds: number, attack = 0.004) {
  const { ctx, out } = stage();
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  g.connect(out);
  return g;
}
function tone(to: AudioNode, type: OscillatorType, f: number, t: number, seconds: number, slideTo?: number) {
  const { ctx } = stage();
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + seconds * 0.6);
  o.connect(to);
  o.start(t);
  o.stop(t + seconds + 0.02);
  return o;
}
function hiss(to: AudioNode, type: BiquadFilterType, f: number, t: number, seconds: number, q = 0.7) {
  const { ctx, noise } = stage();
  const src = ctx.createBufferSource();
  src.buffer = noise;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = f;
  filter.Q.value = q;
  src.connect(filter).connect(to);
  src.start(t, Math.random() * 0.5);
  src.stop(t + seconds + 0.02);
}

/** A plucked string: a burst of noise going round and round, a little softer each time. */
const strings = new Map<string, { buffer: AudioBuffer; rate: number }>();
function pluck(f: number, soft: number, seconds: number) {
  const { ctx } = stage();
  const key = `${f.toFixed(1)}:${soft}:${ctx.sampleRate}`;
  let s = strings.get(key);
  if (!s) {
    const n = Math.round(ctx.sampleRate / f);
    const buffer = ctx.createBuffer(1, Math.round(ctx.sampleRate * seconds), ctx.sampleRate);
    const d = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < n; i++) d[i] = last = last * soft + (Math.random() * 2 - 1) * (1 - soft);
    const top = d.subarray(0, n).reduce((a, x) => Math.max(a, Math.abs(x)), 0.01);
    for (let i = 0; i < n; i++) d[i] /= top;
    for (let i = n; i < d.length; i++) d[i] = 0.4985 * (d[i - n] + d[Math.max(0, i - n - 1)]);
    // averaging two samples makes the loop half a sample longer
    s = { buffer, rate: (f * (n + 0.5)) / ctx.sampleRate };
    strings.set(key, s);
  }
  return s;
}

function drum(key: number, t: number, v: number) {
  switch (key) {
    case 0: // bass drum
      return void tone(fade(t, v, 0.38), "sine", 130, t, 0.38, 46);
    case 1: // snare
      hiss(fade(t, v * 0.55, 0.18), "highpass", 1500, t, 0.18);
      return void tone(fade(t, v * 0.5, 0.12), "triangle", 210, t, 0.12, 150);
    case 2: // closed hi-hat
      return hiss(fade(t, v * 0.4, 0.06), "highpass", 7500, t, 0.06);
    case 3: // cymbal
      return hiss(fade(t, v * 0.45, 1.1), "highpass", 5200, t, 1.1);
    case 4:
    case 5: {
      const f = key === 4 ? 120 : 195;
      return void tone(fade(t, v * 0.9, 0.34), "sine", f * 1.35, t, 0.34, f);
    }
    case 6: // hand clap: three hands, not quite together
      for (const d of [0, 0.012, 0.026]) hiss(fade(t + d, v * 0.6, d ? 0.13 : 0.03), "bandpass", 1500, t + d, 0.13, 1.2);
      return;
    default: // tambourine
      for (const d of [0, 0.05]) hiss(fade(t + d, v * 0.32, 0.16), "bandpass", 9000, t + d, 0.16, 3);
  }
}

/** When a note last sounded here, for things that keep quiet meanwhile. */
let notedAt = -Infinity;
export const notesPlaying = () => performance.now() - notedAt < 2500;

/** Plays one key. `delay` is in seconds from now, `volume` 0 to 1. */
export function playNote(inst: InstrumentId, key: number, volume = 1, delay = 0) {
  if (volume <= 0.01) return;
  notedAt = performance.now();
  try {
    const { ctx, out } = stage();
    const t = ctx.currentTime + delay;
    const f = freqOf(inst, key);
    const v = volume * 0.5;
    switch (inst) {
      case "drum":
        return drum(key, t, volume * 0.9);
      case "xylophone":
        tone(fade(t, v, 0.9), "sine", f, t, 0.9);
        tone(fade(t, v * 0.35, 0.16), "sine", f * 4, t, 0.16);
        return;
      case "piano":
        tone(fade(t, v * 0.75, 1.5), "triangle", f, t, 1.5);
        tone(fade(t, v * 0.3, 0.8), "sine", f * 2, t, 0.8);
        tone(fade(t, v * 0.12, 0.35), "sine", f * 3.01, t, 0.35);
        return;
      case "guitar":
      case "gayageum": {
        const korean = inst === "gayageum";
        const s = pluck(f, korean ? 0.25 : 0.55, 1.8);
        const src = ctx.createBufferSource();
        src.buffer = s.buffer;
        if (korean) {
          // the string is pressed after the pluck, so the note sinks in and trembles
          src.playbackRate.setValueAtTime(s.rate * 1.025, t);
          src.playbackRate.exponentialRampToValueAtTime(s.rate, t + 0.09);
          for (let i = 1; i <= 6; i++) src.playbackRate.linearRampToValueAtTime(s.rate * (i % 2 ? 1.009 : 0.995), t + 0.25 + i * 0.085);
          src.playbackRate.linearRampToValueAtTime(s.rate, t + 0.86);
        } else src.playbackRate.value = s.rate;
        const g = ctx.createGain();
        g.gain.setValueAtTime(volume * 0.7, t);
        g.gain.setValueAtTime(volume * 0.7, t + 1.1);
        g.gain.linearRampToValueAtTime(0, t + 1.7);
        src.connect(g).connect(out);
        src.start(t);
        src.stop(t + 1.72);
        return;
      }
      case "flute": {
        const g = held(t, v * 0.7, 0.05, 0.55);
        const o = tone(g, "sine", f, t, 0.6);
        const wave = ctx.createOscillator();
        const depth = ctx.createGain();
        wave.frequency.value = 5.2;
        depth.gain.setValueAtTime(0, t);
        depth.gain.linearRampToValueAtTime(f * 0.007, t + 0.35);
        wave.connect(depth).connect(o.frequency);
        wave.start(t);
        wave.stop(t + 0.6);
        tone(held(t, v * 0.1, 0.05, 0.5), "sine", f * 2, t, 0.55);
        hiss(fade(t, v * 0.12, 0.14, 0.02), "bandpass", f * 2, t, 0.14, 2);
        return;
      }
      case "trumpet": {
        const lp = ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.Q.value = 1.5;
        lp.frequency.setValueAtTime(f * 1.5, t);
        lp.frequency.linearRampToValueAtTime(f * 6, t + 0.06);
        lp.frequency.linearRampToValueAtTime(f * 3.4, t + 0.4);
        lp.connect(held(t, v * 0.42, 0.03, 0.45));
        tone(lp, "sawtooth", f, t, 0.5);
        return;
      }
    }
  } catch {
    // no sound on this device
  }
}

/** Volume of something blown: swells, stays, and lets go. */
function held(t: number, peak: number, attack: number, seconds: number) {
  const { ctx, out } = stage();
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(peak, t + attack);
  g.gain.linearRampToValueAtTime(peak * 0.75, t + seconds * 0.7);
  g.gain.linearRampToValueAtTime(0, t + seconds);
  g.connect(out);
  return g;
}

/** Starts the soft backing band; call the result to stop it. It joins in wherever the shared beat is now. */
export function startBacking() {
  let next = stepAt(Date.now()) + 1;
  const run = () => {
    const now = Date.now();
    // after the tab slept, carry on from now instead of catching up
    next = Math.max(next, stepAt(now));
    for (; next * EIGHTH_MS < now + 260; next++) {
      try {
        const { ctx } = stage();
        const t = ctx.currentTime + Math.max(0, (next * EIGHTH_MS - now) / 1000);
        const at = next % 8;
        const bar = BARS[Math.floor(next / 8) % BARS.length];
        if (at === 0 || at === 4) drum(0, t, 0.34);
        if (at === 2 || at === 6) drum(6, t, 0.13);
        if (at % 2) drum(2, t, 0.22);
        if (at === 0 || at === 3 || at === 4) tone(fade(t, 0.2, 0.42, 0.01), "triangle", 130.813 * 2 ** (bar.root / 12), t, 0.42);
        if (at % 2 === 0) tone(fade(t, 0.05, 0.5, 0.01), "triangle", 261.626 * 2 ** (bar.chord[(at / 2) % 3] / 12), t, 0.5);
      } catch {
        // no sound on this device
      }
    }
  };
  run();
  const timer = setInterval(run, 90);
  return () => clearInterval(timer);
}
