import test from "node:test";
import assert from "node:assert/strict";
import { FLAG, GRID_W, HOME, SHOWS, SORTS, byHalves, findWay, oneByOne, randomWalls, sortMoments, startOrder } from "../lib/algoShow.ts";

const random = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;

test("every way of sorting ends sorted and never loses a bar", () => {
  for (const { id } of SORTS)
    for (let seed = 1; seed < 40; seed++) {
      const start = startOrder("mixed", 14, random(seed * 7919));
      const m = sortMoments(id, start);
      assert.deepEqual(m[0].nums, start);
      assert.deepEqual(m.at(-1).nums, startOrder("mixed", 14, () => 0.9999), id);
      for (const x of m) assert.equal(new Set(x.nums).size, 14, id);
    }
});

test("the question about nearly sorted bars has the right answer", () => {
  const n = Object.fromEntries(SORTS.map(({ id }) => [id, sortMoments(id, startOrder("nearly", 14)).at(-1).compares]));
  const best = Object.entries(n).sort((a, b) => a[1] - b[1]).slice(0, 2).map(([id]) => id).sort();
  assert.deepEqual(best, ["bubble", "insert"], JSON.stringify(n));
  assert.match(SHOWS[0].choices[SHOWS[0].answer], /버블.*삽입/);
});

test("halving finds every number up to 100 in at most seven looks", () => {
  let most = 0;
  for (let t = 1; t <= 100; t++) {
    const h = byHalves(100, t);
    assert.equal(h.at(-1).at, t);
    assert.equal(oneByOne(100, t).length, t);
    most = Math.max(most, h.length);
  }
  assert.equal(most, 7);
});

test("both ways reach the flag, near-first is never longer, and is often shorter", () => {
  let shorter = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const walls = randomWalls(random(seed * 104729));
    const [b, d] = [findWay(walls, "bfs"), findWay(walls, "dfs")];
    for (const { path } of [b, d]) {
      assert.equal(path[0], HOME);
      assert.equal(path.at(-1), FLAG);
      path.forEach((c, i) => i && assert.ok(!walls.has(c) && [1, GRID_W].includes(Math.abs(c - path[i - 1]))));
    }
    assert.ok(b.path.length <= d.path.length);
    if (b.path.length < d.path.length) shorter++;
  }
  assert.ok(shorter > 60, `${shorter}`);
  assert.equal(findWay(new Set([HOME + 1, HOME + GRID_W, HOME - GRID_W]), "bfs").path, null);
});
