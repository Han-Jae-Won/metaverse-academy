import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

// the app's imports leave out ".ts" and use "@/" for the project root
registerHooks({
  resolve(id, ctx, next) {
    if (id.startsWith("@/")) id = new URL(`../${id.slice(2)}`, import.meta.url).href;
    try {
      return next(id, ctx);
    } catch {
      return next(`${id}.ts`, ctx);
    }
  },
});
const { LOOP, FIRST_STOP, ROAD_WIDTH, lastStop, movingSolids, pushOut, roadPoint, stepCars, stepShuttle } = await import("../lib/traffic.ts");
const { CARS, SHIPS, TRAINS, another } = await import("../lib/rides.ts");
const { PROMENADE_R, RAIL_LINES } = await import("../lib/world/map.ts");
const { SOLIDS } = await import("../components/scene/villagePlan.ts");

const newCars = () => CARS.map((_, i) => ({ s: (i / CARS.length) * LOOP, v: 0, half: 2.3 }));

test("the road is one smooth loop that stays on the promenade and clear of everything solid", () => {
  for (let s = 0; s < LOOP; s += 0.25) {
    const a = roadPoint(s);
    const b = roadPoint(s + 0.25);
    const step = Math.hypot(b.x - a.x, b.z - a.z);
    assert.ok(step > 0.2 && step < 0.26, `jump of ${step} at ${s}`);
    assert.ok(Math.cos(Math.atan2(b.x - a.x, b.z - a.z) - a.yaw) > 0.97, `heading at ${s}`);
    assert.ok(Math.abs(Math.hypot(a.x, a.z) - PROMENADE_R) + 0.85 < ROAD_WIDTH / 2 + 0.01);
    for (const [x, z, r] of SOLIDS) assert.ok(Math.hypot(a.x - x, a.z - z) > r + 0.95, `hits ${x},${z}`);
  }
});

test("cars never touch each other and all keep moving", () => {
  const cars = newCars();
  const driven = cars.map(() => 0);
  for (let t = 0; t < 400; t += 0.05) {
    const before = cars.map((c) => c.s);
    stepCars(cars, [], 0.05);
    cars.forEach((c, i) => {
      driven[i] += (c.s - before[i] + LOOP) % LOOP;
      const o = cars[(i + 1) % cars.length];
      assert.ok(((o.s - c.s + LOOP) % LOOP) - c.half - o.half > 0, "bumped");
    });
  }
  assert.ok(Math.min(...driven) > LOOP * 2);
});

test("cars stop in front of someone standing in the road, even the ones behind, and go on afterwards", () => {
  const cars = newCars();
  const p = roadPoint(80);
  for (let t = 0; t < 200; t += 0.05) {
    stepCars(cars, [[p.x, p.z]], 0.05);
    for (const c of cars) for (const e of [-1, 0, 1]) {
      const q = roadPoint(c.s + e * c.half);
      assert.ok(Math.hypot(q.x - p.x, q.z - p.z) > 1, "ran into the walker");
    }
  }
  assert.ok(cars.filter((c) => c.v === 0).length > 3);
  for (let t = 0; t < 10; t += 0.05) stepCars(cars, [], 0.05);
  assert.ok(cars.some((c) => c.v > 4));
});

test("trains shuttle between the platforms of every line and wait when held", () => {
  for (const l of RAIL_LINES) {
    const d = Math.hypot(l.to[0] - l.from[0], l.to[1] - l.from[1]);
    const t = { s: FIRST_STOP, dir: 1, wait: 0 };
    let calls = 0;
    for (let k = 0; k < 4000 && calls < 2; k++) {
      calls += stepShuttle(t, d, 0.05) ? 1 : 0;
      assert.ok(t.s >= FIRST_STOP && t.s <= lastStop(d));
    }
    assert.equal(calls, 2);
    t.wait = 0;
    const s = t.s;
    stepShuttle(t, d, 1, true);
    assert.equal(t.s, s);
  }
});

test("walkers are pushed out of a vehicle", () => {
  movingSolids.set("t", [[0, 0, 1]]);
  const [x, z] = pushOut(0.4, 0);
  assert.ok(Math.hypot(x, z) >= 1.49);
  assert.deepEqual(pushOut(5, 5), [5, 5]);
  movingSolids.clear();
});

test("the surprise ride is never the same twice in a row", () => {
  for (const list of [CARS, TRAINS, SHIPS]) {
    let last = null;
    const seen = new Set();
    for (let i = 0; i < 300; i++) {
      const k = another(list, last);
      assert.notEqual(k, last);
      seen.add((last = k));
    }
    assert.equal(seen.size, list.length);
  }
});
