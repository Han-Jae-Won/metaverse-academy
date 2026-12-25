/** Small gestures a character does by itself while standing still, picked at random. */
export type Pose = {
  /** arm swing and spread, left and right */
  al: number;
  ar: number;
  alz: number;
  arz: number;
  /** body lift, lean, turn, tilt */
  by: number;
  bx: number;
  bry: number;
  bz: number;
  /** leg swing, left and right */
  ll: number;
  lr: number;
};

export const REST: Readonly<Pose> = { al: 0, ar: 0, alz: 0.15, arz: -0.15, by: 0, bx: 0, bry: 0, bz: 0, ll: 0, lr: 0 };

type Gesture = { dur: number; pose: (t: number) => Partial<Pose> };
const { sin, abs, PI } = Math;

export const GESTURES: Record<string, Gesture> = {
  stretch: { dur: 3, pose: (t) => ({ al: -PI + 0.15, ar: -PI + 0.15, alz: -0.12, arz: 0.12, bz: sin(t * 2.1) * 0.2, by: 0.04 }) },
  lookAround: { dur: 3.2, pose: (t) => ({ bry: sin(t * 1.96) * 0.75, bx: 0.04 }) },
  wave: { dur: 2, pose: (t) => ({ ar: -PI + 0.2, arz: -0.4 + sin(t * 13) * 0.35, bz: 0.06 }) },
  scratchHead: { dur: 2.4, pose: (t) => ({ ar: -2.75 + sin(t * 16) * 0.1, arz: 0.5, bz: -0.12, bx: 0.06 }) },
  hop: { dur: 1.6, pose: (t) => ({ by: abs(sin(t * 3.93)) * 0.45, al: -0.5, ar: -0.5, alz: 0.8, arz: -0.8 }) },
  tapFoot: { dur: 2.8, pose: (t) => ({ lr: -abs(sin(t * 7)) * 0.4, al: 0.35, ar: 0.35, alz: 0.4, arz: -0.4, bz: 0.05 }) },
  yawn: { dur: 2.6, pose: (t) => ({ ar: -2.2, arz: 0.55, al: 0.1, bx: -0.16 * sin((t / 2.6) * PI) }) },
  sway: { dur: 3.6, pose: (t) => ({ bz: sin(t * 5.2) * 0.13, bry: sin(t * 2.6) * 0.3, al: sin(t * 5.2) * 0.6, ar: -sin(t * 5.2) * 0.6, by: abs(sin(t * 5.2)) * 0.05 }) },
  kick: { dur: 1.8, pose: (t) => ({ lr: sin(t * 7) * 0.65, al: -sin(t * 7) * 0.35, bx: -0.05 }) },
};
const NAMES = Object.keys(GESTURES);

/** Seconds of standing still before a gesture: [shortest, longest]. */
export const IDLE_PACE = {
  player: [6, 13],
  /** Classmates only stop for a few seconds, so they start sooner. */
  npc: [0.4, 3],
} as const;
export type IdlePace = keyof typeof IDLE_PACE;

export type IdleState = { wait: number; name: string | null; last: string | null; t: number; weight: number };
export const newIdle = (pace: IdlePace, rnd = Math.random): IdleState => ({ wait: pause(pace, rnd), name: null, last: null, t: 0, weight: 0 });

function pause(pace: IdlePace, rnd: () => number) {
  const [a, b] = IDLE_PACE[pace];
  return a + rnd() * (b - a);
}

/** Advance the idle timer and write the blended pose into `out`. `still` is false while walking or emoting. */
export function stepIdle(s: IdleState, dt: number, still: boolean, pace: IdlePace, out: Pose, rnd = Math.random): Pose {
  if (!s.name && still && (s.wait -= dt) <= 0) {
    const options = NAMES.filter((n) => n !== s.last);
    s.name = options[Math.floor(rnd() * options.length)];
    s.last = s.name;
    s.t = 0;
  }
  if (!still && !s.name) s.wait = pause(pace, rnd);
  Object.assign(out, REST);
  if (!s.name) return out;
  const g = GESTURES[s.name];
  s.t += dt;
  const playing = still && s.t < g.dur - 0.3;
  s.weight = Math.min(1, Math.max(0, s.weight + (playing ? dt / 0.3 : -dt / (still ? 0.3 : 0.12))));
  if (!playing && s.weight === 0) {
    s.name = null;
    s.wait = pause(pace, rnd);
    return out;
  }
  const w = s.weight * s.weight * (3 - 2 * s.weight);
  const p = g.pose(Math.min(s.t, g.dur));
  for (const k in p) {
    const key = k as keyof Pose;
    out[key] += (p[key]! - out[key]) * w;
  }
  return out;
}
