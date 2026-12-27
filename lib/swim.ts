/**
 * Open-water buoy swim race: tap in rhythm when the stroke ring enters the green zone for a strong glide,
 * and steer left or right through six buoy gates while riding golden currents and dodging slow jellyfish.
 * Pure rules with no browser or Three.js dependencies, so virtual swimmers can test difficulty.
 */
export const GATE_COUNT = 6;
export const GATE_STEP = 28;
export const COURSE_LEN = GATE_COUNT * GATE_STEP + 16;
export const LANE_HALF = 8.5;
export const GATE_HALF = 2.7;
export const SWIM_MAX_SECONDS = 65;

/** Stroke cycle runs 0..1; pressing inside [SWEET_FROM, SWEET_TO] gives a strong freestyle burst. */
export const SWEET_FROM = 0.52;
export const SWEET_TO = 0.92;

export const POINTS = { gate: 45, current: 20, perfect: 8 };
/** Points for 1, 2 and 3 stars. Higher score = faster finish + clean gates, so bestSwim merges with Math.max. */
export const SWIM_STAR_LINES = [220, 420, 580];

export type SwimGate = { z: number; x: number; passed: boolean; missed: boolean };
export type SwimHazard = { kind: "current" | "jelly"; z: number; x: number; hit: boolean };

export type SwimRace = {
  t: number;
  /** Distance swum along the course (0..COURSE_LEN). */
  z: number;
  /** Side offset across the lane (-LANE_HALF..LANE_HALF). */
  x: number;
  vx: number;
  speed: number;
  /** 0..1 rhythm phase for the next arm stroke. */
  cycle: number;
  /** Seconds of slow wobble left after brushing a jellyfish. */
  slow: number;
  /** Seconds of extra current boost left. */
  boost: number;
  gates: SwimGate[];
  gatesPassed: number;
  perfects: number;
  score: number;
  hazards: SwimHazard[];
  over: boolean;
  finished: boolean;
  lastStroke: "perfect" | "ok" | null;
};

export type SwimEvent = "perfect" | "stroke" | "gate" | "current" | "jelly" | "finish";

export function newSwim(rnd: () => number = Math.random): SwimRace {
  const gates: SwimGate[] = [];
  const hazards: SwimHazard[] = [];
  let gx = 0;
  for (let i = 0; i < GATE_COUNT; i++) {
    const z = (i + 1) * GATE_STEP;
    gx = Math.max(-5.2, Math.min(5.2, gx + (rnd() - 0.5) * 6.4));
    if (i === 0) gx *= 0.4;
    gates.push({ z, x: gx, passed: false, missed: false });

    const midZ = z - GATE_STEP * 0.48;
    const curX = Math.max(-6, Math.min(6, gx * 0.6 + (rnd() - 0.5) * 3));
    hazards.push({ kind: "current", z: midZ, x: curX, hit: false });
    const side = curX > 0 ? -1 : 1;
    const jellyX = Math.max(-6.8, Math.min(6.8, curX + side * (2.9 + rnd() * 1.8)));
    hazards.push({ kind: "jelly", z: midZ + (rnd() - 0.5) * 4, x: jellyX, hit: false });
  }
  return {
    t: 0,
    z: 0,
    x: 0,
    vx: 0,
    speed: 0.8,
    cycle: 0.62,
    slow: 0,
    boost: 0,
    gates,
    gatesPassed: 0,
    perfects: 0,
    score: 0,
    hazards,
    over: false,
    finished: false,
    lastStroke: null,
  };
}

/** One stroke button press. Always helps you move forward; timing in the green zone gives a big glide. */
export function strokeSwim(r: SwimRace): SwimEvent | null {
  if (r.over) return null;
  const sweet = r.cycle >= SWEET_FROM && r.cycle <= SWEET_TO;
  if (sweet) {
    r.speed = Math.min(11.2, Math.max(r.speed, 4.2) + 3.8);
    r.perfects++;
    r.score += POINTS.perfect;
    r.lastStroke = "perfect";
    r.cycle = 0;
    return "perfect";
  }
  // Early press still pulls water, just with a smaller push so frantic mashing isn't faster than rhythm.
  const gain = r.cycle < 0.22 ? 0.8 : 1.6;
  r.speed = Math.min(7.5, Math.max(r.speed, 3.6) + gain);
  r.lastStroke = "ok";
  r.cycle = 0.08;
  return "stroke";
}

export function stepSwim(r: SwimRace, steer: number, dt: number): SwimEvent[] {
  const out: SwimEvent[] = [];
  if (r.over) return out;

  r.t += dt;
  r.slow = Math.max(0, r.slow - dt);
  r.boost = Math.max(0, r.boost - dt);

  // Stroke gauge refills smoothly; if left past 1.0 it wraps back into the ready window gently.
  r.cycle += dt * 0.92;
  if (r.cycle > 1.05) r.cycle = SWEET_FROM + 0.06;

  // Mild ocean drift when resting; you need strokes to finish the course.
  const base = 0.8;
  const drag = r.slow > 0 ? 2.4 : 1.15;
  r.speed = base + (r.speed - base) * Math.exp(-drag * dt);
  const effectiveSpeed = r.speed * (r.slow > 0 ? 0.68 : 1) + (r.boost > 0 ? 2.6 : 0);

  const clampedSteer = Math.max(-1, Math.min(1, steer));
  r.vx += (clampedSteer * 7.2 - r.vx) * Math.min(1, dt * 9);
  r.x = Math.max(-LANE_HALF, Math.min(LANE_HALF, r.x + r.vx * dt));

  const prevZ = r.z;
  r.z = Math.min(COURSE_LEN, r.z + effectiveSpeed * dt);

  for (const g of r.gates) {
    if (g.passed || g.missed) continue;
    if (prevZ < g.z && r.z >= g.z) {
      if (Math.abs(r.x - g.x) <= GATE_HALF) {
        g.passed = true;
        r.gatesPassed++;
        r.score += POINTS.gate;
        r.boost = Math.max(r.boost, 0.8);
        out.push("gate");
      } else {
        g.missed = true;
      }
    }
  }

  for (const h of r.hazards) {
    if (h.hit) continue;
    if (Math.abs(r.z - h.z) < 1.55 && Math.abs(r.x - h.x) < (h.kind === "current" ? 1.85 : 1.35)) {
      h.hit = true;
      if (h.kind === "current") {
        r.boost = 1.6;
        r.speed = Math.min(11.4, r.speed + 1.8);
        r.score += POINTS.current;
        out.push("current");
      } else if (r.boost <= 0) {
        r.slow = 1.3;
        out.push("jelly");
      }
    }
  }

  if (r.z >= COURSE_LEN || r.t >= SWIM_MAX_SECONDS) {
    r.over = true;
    r.finished = r.z >= COURSE_LEN;
    if (r.finished) {
      const timeBonus = Math.max(20, Math.round((58 - r.t) * 8));
      r.score += timeBonus;
    }
    out.push("finish");
  }
  return out;
}

export const swimStars = (score: number) => SWIM_STAR_LINES.filter((n) => score >= n).length;
