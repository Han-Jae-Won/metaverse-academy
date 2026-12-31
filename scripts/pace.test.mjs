import test from "node:test";
import assert from "node:assert/strict";
import { newPace, rateOf, stepPace } from "../lib/pace.ts";

const run = (p, n, fps, want = 48, max = 4) => {
  for (let i = 0; i < n; i++) p = stepPace(p, typeof fps === "function" ? fps(p.level) : fps, want, max);
  return p;
};

test("부드러우면 그대로, 느리면 부드러워질 때까지만 가벼워져요", () => {
  assert.equal(run(newPace(), 50, 60).level, 0);
  assert.equal(run(newPace(), 10, (l) => 30 + l * 10).level, 2);
});
test("한 번 느린 것으로는 바뀌지 않아요", () => assert.equal(stepPace(newPace(), 20, 48, 4).level, 0));
test("가볍게 해도 빨라지지 않으면 원래 그림으로 돌아가 머물러요", () => {
  const p = run(newPace(), 40, 30);
  assert.equal(p.level, 0);
  assert.equal(p.stuck, 30);
});
test("오래 부드러우면 한 단계 올려 보고, 다시 느려지면 더는 올리지 않아요", () => {
  const p = run(newPace(2), 200, (l) => (l >= 1 ? 60 : 35));
  assert.equal(p.level, 1);
  assert.equal(p.floor, 1);
});
test("불러오느라 생긴 긴 장면 하나는 빼고 재요", () => assert.ok(rateOf([...Array(60).fill(16.7), 700]) > 58));
test("그보다도 느리면 끝까지 가볍게 해요", () => assert.equal(run(newPace(), 40, 18).level, 4));
