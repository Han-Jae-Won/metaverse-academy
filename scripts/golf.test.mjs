import test from "node:test";
import assert from "node:assert/strict";
import { HALF_HOLE, HOLES, MAX_STROKES, OB_PENALTY, TOTAL_PAR, WATER_PENALTY, aimPoint, cupOf, dropPoint, hit, holeCoins, newBall, offLine, rangeFrom, scoreName, stepBall, swing, teeOf, yawTo } from "../lib/golf.ts";

function seeded(seed) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const gauss = (rnd) => (rnd() + rnd() + rnd() - 1.5) * 1.15;

test("a full course: nine holes, par 33, all on the grass and clear of each other", () => {
  assert.equal(HOLES.length, 9);
  assert.equal(TOTAL_PAR, 33);
  HOLES.forEach((h, i) => {
    for (const p of h.line) assert.ok(Math.hypot(...p) + HALF_HOLE < 61, `hole ${i + 1} ${p} is on the beach`);
    for (const [x, z] of [...(h.trees ?? []), ...(h.sand ?? []), ...(h.water ?? [])]) assert.ok(offLine(h, [x, z]) < HALF_HOLE, `hole ${i + 1} hazard outside`);
  });
  const along = (h) => h.line.slice(1).flatMap((b, i) => Array.from({ length: 31 }, (_, k) => [h.line[i][0] + ((b[0] - h.line[i][0]) * k) / 30, h.line[i][1] + ((b[1] - h.line[i][1]) * k) / 30]));
  for (let i = 0; i < 9; i++)
    for (let j = i + 1; j < 9; j++) {
      const gap = Math.min(...along(HOLES[i]).map((p) => offLine(HOLES[j], p)));
      assert.ok(gap > HALF_HOLE * 2 + 0.1, `holes ${i + 1} and ${j + 1} are ${gap.toFixed(1)} apart`);
    }
});

/** Plays a hole the way the screen helps you to: turn toward the target, let go near the mark. */
function play(h, rnd, yawError, powerError) {
  const b = newBall(teeOf(h));
  let strokes = 0;
  while (strokes < MAX_STROKES) {
    const at = [b.x, b.z];
    const target = aimPoint(h, at);
    let yaw = yawTo(at, target);
    // step around whatever stands on the line
    const block = [...(h.trees ?? []).map((t) => [...t, 0.9]), ...(h.water ?? []), ...(h.sand ?? [])].find(([x, z, r]) => {
      const d = Math.hypot(x - at[0], z - at[1]);
      const off = Math.sin(yawTo(at, [x, z]) - yaw) * d;
      return d < Math.hypot(target[0] - at[0], target[1] - at[1]) && Math.abs(off) < r + 0.3 && d > 0.5 && Math.cos(yawTo(at, [x, z]) - yaw) > 0;
    });
    if (block) yaw += (Math.sin(yawTo(at, block) - yaw) > 0 ? -1 : 1) * Math.min(0.5, (block[2] + 0.6) / Math.hypot(block[0] - at[0], block[1] - at[1]));
    const range = rangeFrom(at, target);
    const power = Math.min(1, Math.hypot(target[0] - at[0], target[1] - at[1]) / range + 0.03 + gauss(rnd) * powerError);
    hit(b, ...swing(yaw + gauss(rnd) * yawError, Math.max(0.05, power) * range, rnd));
    strokes++;
    for (let i = 0; i < 120 * 20 && b.state === "rolling"; i++) stepBall(b, h, 1 / 120);
    assert.notEqual(b.state, "rolling", "the ball always stops");
    if (b.state === "in") return strokes;
    if (b.state === "ob" || b.state === "water") {
      strokes += b.state === "ob" ? OB_PENALTY : WATER_PENALTY;
      const [x, z] = dropPoint(h, b);
      assert.ok(offLine(h, [x, z]) < HALF_HOLE);
      Object.assign(b, newBall([x, z]));
    }
  }
  return MAX_STROKES;
}

test("the course is fair: careful play lands near par, sloppy play costs strokes but still finishes", () => {
  const careful = [];
  const sloppy = [];
  HOLES.forEach((h, i) => {
    const mean = (y, p) => {
      let sum = 0;
      for (let n = 1; n <= 300; n++) sum += play(h, seeded(n * 7919 + i), y, p);
      return sum / 300;
    };
    careful.push(mean(0.02, 0.05));
    sloppy.push(mean(0.07, 0.14));
  });
  const report = `careful ${careful.map((n) => n.toFixed(1))} / sloppy ${sloppy.map((n) => n.toFixed(1))}`;
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  console.log(report, sum(careful).toFixed(1), sum(sloppy).toFixed(1));
  HOLES.forEach((h, i) => {
    assert.ok(careful[i] > h.par - 2 && careful[i] < h.par + 0.8, `hole ${i + 1}: ${report}`);
    assert.ok(sloppy[i] < h.par + 3, `hole ${i + 1}: ${report}`);
  });
});

test("a ball that is hit straight at the cup drops in, and one hit too hard runs past", () => {
  const h = HOLES[0];
  const b = newBall([25, -4]);
  hit(b, yawTo([25, -4], cupOf(h)), 4.6);
  while (b.state === "rolling") stepBall(b, h, 1 / 120);
  assert.equal(b.state, "in");
  const fast = newBall([25, -4]);
  hit(fast, yawTo([25, -4], cupOf(h)), 14);
  while (fast.state === "rolling") stepBall(fast, h, 1 / 120);
  assert.notEqual(fast.state, "in");
});

test("score names and coins", () => {
  assert.equal(scoreName(1, 3), "홀인원");
  assert.equal(scoreName(3, 4), "버디");
  assert.equal(scoreName(4, 4), "파");
  assert.ok(holeCoins(1, 3) > holeCoins(2, 3) && holeCoins(3, 3) > holeCoins(5, 3));
});
