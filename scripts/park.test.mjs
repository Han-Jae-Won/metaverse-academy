import test from "node:test";
import assert from "node:assert/strict";
import { MAZE, MAZE_CELL, MAZE_IN, MAZE_OUT, PITCH, bounce, inMaze, keepers, mazeWalls, parkCollision, stepFootball } from "../lib/park.ts";
import { HOLES, HALF_HOLE, offLine } from "../lib/golf.ts";
import { BRIDGE, clampToLand, modeBetween, onLand, ZONES } from "../lib/world/map.ts";

test("every day's maze can be walked through, bumping into hedges like a player does", () => {
  for (let d = 1; d <= 60; d++) {
    const day = `2027-01-${d}`;
    const seen = new Set();
    // flood fill in small steps, using the same collision as walking
    const queue = [[MAZE_IN[0] - 1, MAZE_IN[1]]];
    let out = false;
    while (queue.length && !out) {
      const [x, z] = queue.pop();
      const key = `${Math.round(x / 0.2)},${Math.round(z / 0.2)}`;
      if (seen.has(key)) continue;
      seen.add(key);
      if (Math.hypot(x - MAZE_OUT[0], z - MAZE_OUT[1] - 0.6) < 0.7) out = true;
      if (!inMaze(x, z, 0.8) && x > MAZE_IN[0] - 0.5) continue;
      if (x < MAZE_IN[0] - 1.2 || Math.abs(z - MAZE_IN[1]) > 25) continue;
      for (const [dx, dz] of [[0.4, 0], [-0.4, 0], [0, 0.4], [0, -0.4]]) queue.push(parkCollision(x + dx, z + dz, 0.5, day));
    }
    assert.ok(out, day);
  }
  assert.notDeepEqual(mazeWalls("2027-01-01"), mazeWalls("2027-01-02"));
});

test("hedges stop a runner", () => {
  const [x, z] = parkCollision(MAZE[0], MAZE[1] - 4 * MAZE_CELL + 0.3, 0.5, "2027-01-01");
  assert.ok(Math.abs(z - (MAZE[1] - 4 * MAZE_CELL)) >= 0.74, `${x},${z}`);
});

test("the pitch and the maze stay clear of the golf course and on the grass", () => {
  const far = (cx, cz, hx, hz) => {
    for (const ex of [-1, 0, 1])
      for (const ez of [-1, 0, 1]) {
        const p = [cx + ex * hx, cz - 160 + ez * hz];
        assert.ok(Math.hypot(...p) < 60, `${p} on the beach`);
        for (const h of HOLES) assert.ok(offLine(h, p) > HALF_HOLE + 1, `${p} on a hole`);
      }
  };
  far(...PITCH.pos, PITCH.halfX + 1.5, PITCH.halfZ);
  far(...MAZE, 4 * MAZE_CELL, 4 * MAZE_CELL);
});

test("a shot into the corner is a goal, a shot at the keeper is not", () => {
  const shoot = (z, keeper) => {
    const b = { x: 5, z, vx: 14, vz: 0 };
    for (let i = 0; i < 600; i++) {
      const g = stepFootball(b, 1 / 120, [0, keeper]);
      if (g) return g;
      assert.ok(Math.abs(b.z) <= PITCH.halfZ && Math.abs(b.x) <= PITCH.halfX + 1);
    }
    return 0;
  };
  assert.equal(shoot(1.5, -1), 1);
  assert.equal(shoot(0, 0), 0);
  assert.equal(shoot(4, 0), 0);
  for (let t = 0; t < 60; t += 0.1) for (const z of keepers(t)) assert.ok(Math.abs(z) < PITCH.goalHalf);
});

test("bounces go up and come back down to the mat", () => {
  let top = 0;
  for (let t = 0; t < 20; t += 0.02) {
    const { y } = bounce(t);
    assert.ok(y > 0.5 && y < 5.5);
    top = Math.max(top, y);
  }
  assert.ok(top > 3);
});

test("you can walk from the village to the play island over the bridge, and only there", () => {
  let p = [0.5, 60];
  while (p[1] < 105) {
    const q = clampToLand(p[0], p[1] + 0.3);
    assert.ok(q[1] > p[1] + 0.2, `stuck at ${p}`);
    assert.ok(onLand(...q), `in the sea at ${q}`);
    p = q;
  }
  assert.ok(!onLand(8, (BRIDGE.from + BRIDGE.to) / 2 + 1));
  assert.ok(Math.abs(clampToLand(3, 84)[0]) <= BRIDGE.half);
  const [a, b] = ZONES;
  assert.ok(Math.hypot(b.pos[0] - a.pos[0], b.pos[1] - a.pos[1]) > (a.r + b.r) * 1.05);
  assert.equal(modeBetween("park", "asia"), "train");
  assert.equal(modeBetween("africa", "park"), "plane");
  assert.equal(modeBetween("park", "village"), "car");
});
