"use client";

import { audio, rain } from "./ambient";
import { MIX_SOUNDS, type Mix, type MixId, type MixSound } from "./mindRoom";
import { loadClip } from "./soundscape";

/** Plays several sounds together for the sound room. Each has its own volume and can come and go while the rest play on. */
type Layer = { gain: GainNode; stop: () => void };
const layers = new Map<MixId, Layer>();
let master: GainNode | null = null;

function start(s: MixSound, out: AudioNode): () => void {
  const c = audio();
  let off = false;
  let src: AudioBufferSourceNode | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  if (!s.clip) src = rain(out);
  else {
    const [a, b] = s.every ?? [0, 0];
    void loadClip(s.clip, !s.every).then((buffer) => {
      if (off || !buffer) return;
      const play = () => {
        src = c.createBufferSource();
        src.buffer = buffer;
        src.loop = !s.every;
        src.connect(out);
        src.start(0, s.every ? 0 : Math.random() * buffer.duration);
        if (s.every) timer = setTimeout(play, (a + Math.random() * (b - a)) * 1000);
      };
      play();
    });
  }
  return () => {
    off = true;
    clearTimeout(timer);
    src?.stop(c.currentTime + 1);
  };
}

/** Makes what you hear match `mix`. An empty mix fades everything out. */
export function playMix(mix: Mix) {
  try {
    const c = audio();
    if (master?.context !== c) {
      master = c.createGain();
      const limit = c.createDynamicsCompressor();
      limit.threshold.value = -12;
      limit.ratio.value = 8;
      master.connect(limit).connect(c.destination);
    }
    for (const [id, layer] of layers) {
      if (mix[id] !== undefined) continue;
      layers.delete(id);
      layer.gain.gain.setTargetAtTime(0, c.currentTime, 0.25);
      layer.stop();
      setTimeout(() => layer.gain.disconnect(), 1300);
    }
    for (const s of MIX_SOUNDS) {
      const volume = mix[s.id];
      if (volume === undefined) continue;
      let layer = layers.get(s.id);
      if (!layer) {
        const gain = c.createGain();
        gain.gain.value = 0;
        gain.connect(master);
        layer = { gain, stop: start(s, gain) };
        layers.set(s.id, layer);
      }
      layer.gain.gain.setTargetAtTime(volume * s.gain, c.currentTime, 0.3);
    }
  } catch {
    // no sound on this device
  }
}

export const stopMix = () => {
  if (layers.size) playMix({});
};
/** For automated checks. */
export const mixNow = () => [...layers.keys()];
