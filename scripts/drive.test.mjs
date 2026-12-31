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

const { PARKING, PARKING_LOT, carOfStatus, driveStatus, stepCar } = await import("../lib/drive.ts");
const { CARS, useRides } = await import("../lib/rides.ts");
const { PROMENADE_R, PROMENADE_GAP, villageLanes } = await import("../lib/world/map.ts");
const { SOLIDS } = await import("../components/scene/villagePlan.ts");

const open = (x, z) => [x, z];
const go = (over = {}) => ({ turn: 0, go: 1, fast: false, ...over });
const at = (over = {}) => ({ x: 0, z: 0, yaw: 0, v: 0, steer: 0, ...over });
const run = (c, p, sec, clear = open, half = 2.2) => {
  let hit = 0;
  for (let t = 0; t < sec; t += 1 / 60) hit = Math.max(hit, stepCar(c, p, 1 / 60, half, clear));
  return hit;
};

test("up drives ahead, Shift is faster, down brakes and then backs up", () => {
  const slow = at();
  run(slow, go(), 4);
  assert.ok(slow.z > 20 && Math.abs(slow.x) < 1e-6);
  const fast = at();
  run(fast, go({ fast: true }), 4);
  assert.ok(fast.v > slow.v + 3);
  run(fast, go({ go: -1 }), 0.8);
  assert.ok(fast.v < 3, "brakes within a second");
  run(fast, go({ go: -1 }), 2);
  assert.ok(fast.v < -2, "then goes backwards");
});

test("right turns right as seen from behind, also at walking pace, and it can turn on the road", () => {
  const c = at();
  run(c, go({ turn: 1 }), 0.8);
  assert.ok(c.yaw < 0 && c.x < 0, "heading +z, right is -x");
  let wide = 0;
  const t = at();
  for (let i = 0; i < 900; i++) {
    stepCar(t, go({ turn: 1, go: 0.5 }), 1 / 60, 2.2, open);
    wide = Math.max(wide, Math.hypot(t.x, t.z));
  }
  assert.ok(wide < 13, `turning circle ${wide}`);
  const still = at();
  run(still, go({ turn: 1, go: 0 }), 1);
  assert.equal(still.yaw, 0, "does not spin on the spot");
});

test("a wall stops it without passing through, and it can drive away again", () => {
  const wall = (x, z, r) => [x, Math.min(z, 12 - r)];
  const c = at();
  const hit = run(c, go({ fast: true }), 5, wall);
  assert.ok(hit > 3);
  assert.ok(c.z + 2.2 <= 12.01, `nose at ${c.z + 2.2}`);
  assert.ok(Math.abs(c.v) < 3);
  run(c, go({ go: -1 }), 2, wall);
  assert.ok(c.z < 7);
});

test("the parking place is free of houses, lanes and the traffic", () => {
  const [x0, x1, z0, z1] = PARKING_LOT;
  assert.ok(PARKING.x > x0 && PARKING.x < x1 && PARKING.z > z0 && PARKING.z < z1);
  for (let x = x0; x <= x1; x += 0.5)
    for (let z = z0; z <= z1; z += 0.5) {
      for (const [sx, sz, r] of SOLIDS) assert.ok(Math.hypot(x - sx, z - sz) > r);
      const deg = (Math.atan2(z, x) * 180) / Math.PI;
      if (deg < PROMENADE_GAP[0] || deg > PROMENADE_GAP[1]) assert.ok(PROMENADE_R - Math.hypot(x, z) > 0, `${x},${z} on the promenade`);
    }
  for (const pond of [true, false])
    for (const lane of villageLanes(pond)) for (const [x, z] of lane) assert.ok(Math.hypot(x - PARKING.x, z - PARKING.z) > 4);
});

test("friends see the right car from the status", () => {
  for (const { id } of CARS) {
    useRides.setState({ car: id });
    assert.equal(carOfStatus(driveStatus()), id);
  }
  assert.equal(carOfStatus("⛵ 항해 중"), null);
  assert.equal(carOfStatus(undefined), null);
});
