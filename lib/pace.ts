/**
 * Decides how hard the 3D view may work the device. Fed the frame rate of every couple of seconds, it steps the
 * level down while the picture stutters and tries one step back up after a long smooth stretch.
 * Level 0 is the full picture; what each level leaves out is in graphics.ts.
 */
export type Pace = {
  level: number;
  /** Slow windows in a row. */
  bad: number;
  /** Smooth windows in a row. */
  good: number;
  /** Where the current run of steps down began, and how fast it was there. */
  from: { level: number; fps: number } | null;
  /** The lowest level it may go back up to: the one above has stuttered. */
  floor: number;
  /** Making the picture lighter did not help here (say, a phone saving battery at 30 a second), so leave it be unless it gets worse than this. */
  stuck: number | null;
  /** This level is a try at going back up. */
  retried: boolean;
};

export const newPace = (level = 0): Pace => ({ level, bad: 0, good: 0, from: null, floor: 0, stuck: null, retried: false });

/** Seconds in one window. */
export const WINDOW = 2;
const BAD = 2;
const GOOD = 13;

/** One window of `fps`; `want` is the least that counts as smooth, `max` the last level there is. */
export function stepPace(p: Pace, fps: number, want: number, max: number): Pace {
  if (fps >= want) {
    const good = p.good + 1;
    if (good >= GOOD && p.level > p.floor) return { ...p, level: p.level - 1, retried: true, good: 0, bad: 0, from: null, stuck: null };
    return { ...p, good, bad: 0, from: null, stuck: null };
  }
  if (p.stuck !== null && fps > p.stuck * 0.75) return { ...p, good: 0, bad: 0 };
  const bad = p.bad + 1;
  if (bad < BAD) return { ...p, bad, good: 0 };
  const from = p.from ?? { level: p.level, fps };
  // two steps lighter and no faster, at the 30 of a device saving power: the drawing is not what holds it up
  if (fps > 27 && p.level - from.level >= 2 && fps < from.fps * 1.1) return { ...p, level: from.level, bad: 0, good: 0, from: null, stuck: fps };
  if (p.level >= max) return { ...p, bad: 0, good: 0, from: null, stuck: fps };
  // a level that stuttered after being tried again is not tried a third time
  return { ...p, level: p.level + 1, floor: p.retried ? p.level + 1 : p.floor, retried: false, bad: 0, good: 0, from, stuck: null };
}

/** Frame rate over a window, leaving out the odd long frame: those come from loading, and a lighter picture does not cure them. */
export function rateOf(gaps: number[]): number {
  if (!gaps.length) return 60;
  const s = [...gaps].sort((a, b) => a - b);
  const keep = s.slice(0, Math.max(1, Math.ceil(s.length * 0.92)));
  return 1000 / (keep.reduce((a, b) => a + b, 0) / keep.length);
}
