import { PROMENADE_GAP, PROMENADE_R, type Vec2 } from "./world/map";

/**
 * Cars on the village promenade and trains between islands. Nothing here depends on three.js.
 * The promenade is not a full circle, so cars drive to its end on the right-hand lane, turn round and come back.
 */
export const ROAD_WIDTH = 4.2;
const LANE = 1;
const A0 = ((PROMENADE_GAP[1] + 4) * Math.PI) / 180;
const A1 = ((360 + PROMENADE_GAP[0] - 4) * Math.PI) / 180;
const INNER = (PROMENADE_R - LANE) * (A1 - A0);
const OUTER = (PROMENADE_R + LANE) * (A1 - A0);
const TURN = Math.PI * LANE;
export const LOOP = INNER + OUTER + 2 * TURN;

/** Place on the loop `s` units from its start, and the heading there. */
export function roadPoint(s: number) {
  s = ((s % LOOP) + LOOP) % LOOP;
  const at = (a: number, along: number, out: number, dirAlong: number, dirOut: number) => {
    const [c, n] = [Math.cos(a), Math.sin(a)];
    return {
      x: c * (PROMENADE_R + out) - n * along,
      z: n * (PROMENADE_R + out) + c * along,
      yaw: Math.atan2(c * dirOut - n * dirAlong, n * dirOut + c * dirAlong),
    };
  };
  if (s < INNER) return at(A0 + s / (PROMENADE_R - LANE), 0, -LANE, 1, 0);
  s -= INNER;
  if (s < TURN) return at(A1, Math.sin(s / LANE) * LANE, -Math.cos(s / LANE) * LANE, Math.cos(s / LANE), Math.sin(s / LANE));
  s -= TURN;
  if (s < OUTER) return at(A1 - s / (PROMENADE_R + LANE), 0, LANE, -1, 0);
  s -= OUTER;
  return at(A0, -Math.sin(s / LANE) * LANE, Math.cos(s / LANE) * LANE, -Math.cos(s / LANE), -Math.sin(s / LANE));
}
const turning = (s: number) => {
  s = ((s % LOOP) + LOOP) % LOOP;
  return (s > INNER - 3 && s < INNER + TURN + 1) || s > LOOP - TURN - 3 || s < 1;
};

export type RoadCar = { s: number; v: number; half: number };
const CRUISE = 5;

/** Move every car a little. They keep their distance and stop for anyone on the road ahead. */
export function stepCars(cars: RoadCar[], people: Vec2[], dt: number) {
  for (const c of cars) {
    let want = turning(c.s) ? 2 : CRUISE;
    for (const o of cars) {
      if (o === c) continue;
      const gap = ((o.s - c.s + LOOP) % LOOP) - o.half - c.half;
      if (gap < 1.2) want = 0;
      else if (gap < 6) want = Math.min(want, gap - 1);
    }
    for (let d = 0.5; d <= 4.5 && want; d += 0.8) {
      const p = roadPoint(c.s + c.half + d);
      if (people.some(([x, z]) => Math.hypot(x - p.x, z - p.z) < 1.5)) want = d < 2.5 ? 0 : Math.min(want, 1.5);
    }
    c.v = want < c.v ? Math.max(want, c.v - 14 * dt) : Math.min(want, c.v + 3 * dt);
    c.s = (c.s + c.v * dt) % LOOP;
  }
}

/** A train going back and forth on one line. `s` is where the engine's middle is. */
export type Shuttle = { s: number; dir: 1 | -1; wait: number };
export const CAR_GAP = 4.4;
/** The engine leads two coaches, which must still be on the rails at the start. */
export const FIRST_STOP = 12;
export const lastStop = (length: number) => length - 1;
const REST = 9;
const TOP_SPEED = 24;

/** Returns true when it has just pulled in. `held` keeps it still, for someone on the track. */
export function stepShuttle(t: Shuttle, length: number, dt: number, held = false) {
  if (held) return false;
  if (t.wait > 0) {
    t.wait -= dt;
    return false;
  }
  const near = Math.min(t.s - FIRST_STOP, lastStop(length) - t.s);
  t.s += t.dir * Math.min(TOP_SPEED, 1.5 + Math.max(0, near) * 0.5) * dt;
  const done = t.dir > 0 ? t.s >= lastStop(length) : t.s <= FIRST_STOP;
  if (!done) return false;
  t.s = t.dir > 0 ? lastStop(length) : FIRST_STOP;
  t.dir = t.dir > 0 ? -1 : 1;
  t.wait = REST;
  return true;
}

/** Round shapes of whatever is moving, as [x, z, radius], kept up to date by the scene. */
export const movingSolids = new Map<string, [number, number, number][]>();
/** Keep a walker from passing through a car or a train. */
export function pushOut(x: number, z: number, r = 0.5): Vec2 {
  for (const list of movingSolids.values())
    for (const [sx, sz, sr] of list) {
      const d = Math.hypot(x - sx, z - sz);
      if (d >= sr + r || d < 1e-6) continue;
      x = sx + ((x - sx) / d) * (sr + r);
      z = sz + ((z - sz) / d) * (sr + r);
    }
  return [x, z];
}
