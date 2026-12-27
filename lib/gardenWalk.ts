"use client";

import { create } from "zustand";
import { bell, tone } from "./ambient";
import { STONES, WALK_START, walkDone, walkStep, type WalkState } from "./mindGarden";
import { useStore } from "./store";

/** A pentatonic scale going up, one note for each stone. */
const NOTES = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880, 1047, 1175];

/** The walk round the pond. `at` changes once a stone; the light of the stone you stand on is in `walk`, read every frame. */
export const useGardenWalk = create<{ on: boolean; at: number; standing: boolean }>(() => ({ on: false, at: 0, standing: false }));
export const walk: { now: WalkState } = { now: WALK_START };

export function startWalk() {
  walk.now = WALK_START;
  useGardenWalk.setState({ on: true, at: 0, standing: false });
  try {
    bell(0, 0.15);
  } catch {}
}

export const stopWalk = () => useGardenWalk.setState({ on: false, standing: false });

/** Call every frame while the walk is on. */
export function stepWalk(x: number, z: number, dt: number) {
  const before = walk.now;
  walk.now = walkStep(before, x, z, dt);
  const standing = walk.now !== before;
  const moved = walk.now.at !== before.at;
  if (standing !== useGardenWalk.getState().standing || moved) useGardenWalk.setState({ standing, at: Math.min(walk.now.at, STONES.length - 1) });
  if (moved) tone(NOTES[before.at]);
  if (!walkDone(walk.now)) return;
  stopWalk();
  try {
    bell(0.3, 0.25);
  } catch {}
  useStore.getState().logMeditation(1);
}
