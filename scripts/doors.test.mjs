import test from "node:test";
import assert from "node:assert/strict";
import { useTsImports } from "./ts-imports.mjs";

useTsImports();
const { HALLS } = await import("../lib/halls.ts");
const { resolveCollision, setHallLayout } = await import("../components/scene/layout.ts");
const { doorAhead, doors, outside, touches } = await import("../components/scene/doors.ts");

/** Walk straight on from a point, and say which door you end up entering. */
function walkFrom([x, z], dx, dz, steps = 80) {
  for (let i = 0; i < steps; i++) {
    [x, z] = resolveCollision(x + dx * 0.09, z + dz * 0.09);
    const d = doorAhead(x, z, dx, dz);
    if (d) return d;
  }
  return null;
}

test("walking up to any door of any hall takes you in there", () => {
  for (const hall of Object.values(HALLS)) {
    setHallLayout(hall);
    for (const d of doors()) {
      const [sx, sz] = [d.at[0] + d.out[0] * 3, d.at[1] + d.out[1] * 3];
      for (const side of [-0.6, 0, 0.6]) {
        const from = [sx - d.out[1] * side, sz + d.out[0] * side];
        assert.equal(walkFrom(from, -d.out[0], -d.out[1])?.id, d.id, `${hall.id}: ${d.id} at ${side}`);
      }
    }
  }
});

test("nobody walks through a building at its door", () => {
  setHallLayout(Object.values(HALLS)[0]);
  for (const d of doors()) {
    let [x, z] = [d.at[0] + d.out[0] * 2, d.at[1] + d.out[1] * 2];
    for (let i = 0; i < 80; i++) [x, z] = resolveCollision(x - d.out[0] * 0.09, z - d.out[1] * 0.09);
    assert.ok((x - d.at[0]) * d.out[0] + (z - d.at[1]) * d.out[1] > -0.7, d.id);
  }
});

test("coming out leaves you clear of the door, on open ground", () => {
  for (const hall of Object.values(HALLS)) {
    setHallLayout(hall);
    for (const d of doors()) {
      const [x, z] = outside(d);
      assert.ok(!touches(d, x, z), d.id);
      const [rx, rz] = resolveCollision(x, z);
      assert.ok(Math.hypot(rx - x, rz - z) < 0.01, `${hall.id}: ${d.id}`);
    }
  }
});

test("standing at a door, walking away from it or past it does not open it", () => {
  setHallLayout(Object.values(HALLS)[0]);
  for (const d of doors()) {
    assert.equal(doorAhead(...d.at, 0, 0), null, d.id);
    assert.equal(doorAhead(...d.at, ...d.out), null, d.id);
    assert.equal(doorAhead(...d.at, -d.out[1], d.out[0]), null, d.id);
  }
});
