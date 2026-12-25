/**
 * Surfing: one button. Press to stand up as the wave lifts you, then hold to climb the wave and let go to slide down.
 * Heights run from 0 (foot of the wave) to 1 (its lip). Pure rules, so they can be tested.
 */
export const RIDE_SECONDS = 45;
export const HEARTS = 3;
/** Seconds until the wave is under the board, and how far off your press may be. */
export const SWELL = 2.8;
export const CATCH = 0.55;
export const AIR_SECONDS = 1;
export const POINTS = { star: 10, big: 30, air: 10 };
/** Points for one, two and three stars. */
export const STAR_LINES = [120, 350, 620];

export type Thing = { kind: "star" | "big" | "buoy"; /** How far ahead of you. */ x: number; h: number; hit: boolean };
export type Ride = {
  t: number;
  h: number;
  vh: number;
  /** Seconds in the air, or -1 on the wave. */
  air: number;
  speed: number;
  dist: number;
  score: number;
  stars: number;
  airs: number;
  hearts: number;
  /** Seconds left of wobbling after a buoy, when nothing else can hit you. */
  safe: number;
  things: Thing[];
  /** Seconds to the next group. */
  next: number;
  over: boolean;
};
export type SurfEvent = "star" | "big" | "buoy" | "takeoff" | "land" | "over";

export const newRide = (): Ride => ({ t: 0, h: 0.45, vh: 0, air: -1, speed: 9, dist: 0, score: 0, stars: 0, airs: 0, hearts: HEARTS, safe: 0, things: [], next: 1.2, over: false });

/** Height including the jump, which goes above the lip. */
export const heightOf = (r: Ride) => (r.air < 0 ? r.h : 1 + Math.sin((r.air / AIR_SECONDS) * Math.PI) * 0.62);

/** Things come from this far ahead. */
export const AHEAD = 30;
const REACH = 0.95;

function spawn(r: Ride, rnd: () => number) {
  const k = rnd();
  const row = (kind: Thing["kind"], x: number, h: number) => r.things.push({ kind, x: AHEAD + x, h, hit: false });
  if (k < 0.4) {
    // a line of stars that drifts up or down
    const from = 0.15 + rnd() * 0.7;
    const to = Math.max(0.1, Math.min(0.9, from + (rnd() - 0.5) * 0.7));
    for (let i = 0; i < 4; i++) row("star", i * 2.3, from + ((to - from) * i) / 3);
  } else if (k < 0.62) {
    // a big star over the lip: only a jump gets it
    row("big", 0, 1.5);
  } else {
    // a buoy, and later on a star on the free side to lure you
    const low = rnd() < 0.5;
    row("buoy", 0, low ? 0.2 + rnd() * 0.15 : 0.65 + rnd() * 0.2);
    if (rnd() < 0.7) row("star", 0.6, low ? 0.78 : 0.22);
  }
}

export function stepRide(r: Ride, hold: boolean, dt: number, rnd: () => number = Math.random): SurfEvent[] {
  const out: SurfEvent[] = [];
  if (r.over) return out;
  r.t += dt;
  r.safe = Math.max(0, r.safe - dt);
  r.speed = 9 + 5 * Math.min(1, r.t / RIDE_SECONDS);
  r.dist += r.speed * dt;
  if (r.air >= 0) {
    r.air += dt;
    if (r.air >= AIR_SECONDS) {
      r.air = -1;
      r.h = 0.92;
      r.vh = -0.35;
      r.airs++;
      r.score += POINTS.air;
      out.push("land");
    }
  } else {
    r.vh += (hold ? 3 : -2.6) * dt;
    r.vh *= Math.exp(-1.5 * dt);
    r.h += r.vh * dt;
    if (r.h <= 0) {
      r.h = 0;
      r.vh = Math.max(0, r.vh);
    } else if (r.h >= 1) {
      // over the lip with speed is a jump; creeping up only rests on top
      if (r.vh > 0.72) {
        r.air = 0;
        out.push("takeoff");
      }
      r.h = 1;
      r.vh = 0;
    }
  }
  const h = heightOf(r);
  for (const o of r.things) {
    const was = o.x;
    o.x -= r.speed * dt;
    if (o.hit || o.x > REACH || was < -REACH) continue;
    if (o.kind === "buoy") {
      if (r.safe || Math.abs(o.h - h) > 0.17) continue;
      o.hit = true;
      r.hearts--;
      r.safe = 1.5;
      out.push("buoy");
    } else if (Math.abs(o.h - h) < (o.kind === "big" ? 0.38 : 0.2)) {
      o.hit = true;
      r.score += POINTS[o.kind];
      r.stars++;
      out.push(o.kind);
    }
  }
  r.things = r.things.filter((o) => o.x > -14);
  if (r.t < RIDE_SECONDS - 3) {
    r.next -= dt;
    if (r.next <= 0) {
      spawn(r, rnd);
      r.next = 1.55 - 0.4 * (r.t / RIDE_SECONDS) + rnd() * 0.35;
    }
  }
  if (r.hearts <= 0 || r.t >= RIDE_SECONDS) {
    r.over = true;
    out.push("over");
  }
  return out;
}

export const surfStars = (score: number) => STAR_LINES.filter((n) => score >= n).length;
