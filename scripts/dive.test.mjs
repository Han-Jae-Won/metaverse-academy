import test from "node:test";
import assert from "node:assert/strict";
import { DIVE_ANIMALS, DIVE_PLACES, DIVE_R, SNAP_REACH, animalAt, deepBookCount, floorAt, gauge, nearestAnimal, newSub, solidAt, stepSub } from "../lib/dive.ts";
import { DIVE_SPOT, SUB_BERTH, SUB_ENTRY } from "../lib/sea.ts";
import { onLand } from "../lib/world/map.ts";

const still = { turn: 0, go: 0, rise: 0 };

test("the deep book has 20 animals, each with its words, in all five places", () => {
  assert.equal(DIVE_ANIMALS.length, 20);
  for (const key of ["id", "name", "en"]) assert.equal(new Set(DIVE_ANIMALS.map((a) => a[key])).size, 20, key);
  for (const a of DIVE_ANIMALS) {
    assert.ok(a.sentence.en && a.sentence.ko && a.fact && a.coins > 0, a.id);
    assert.match(a.sentence.en, /^[A-Z].*[.!?]$/, a.id);
  }
  for (const place of Object.keys(DIVE_PLACES)) assert.ok(DIVE_ANIMALS.some((a) => a.place === place), place);
  assert.equal(deepBookCount({ [DIVE_ANIMALS[0].id]: 2, nobody: 1 }), 1);
});

test("the autopilot brings you within reach of every animal, clear of the rocks", () => {
  for (const a of DIVE_ANIMALS) {
    const s = newSub();
    s.goal = a.id;
    let there = false;
    for (let t = 0; t < 40 && !there; t += 1 / 30) {
      stepSub(s, still, 1 / 30);
      assert.ok(s.y > solidAt(s.x, s.z) + 1, `${a.id}: into the ground`);
      const n = nearestAnimal(s);
      there = n.animal.id === a.id && n.dist <= SNAP_REACH;
    }
    assert.ok(there, a.id);
  }
});

test("however it is steered, the submarine stays in the water", () => {
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const s = newSub();
  let helm = still;
  for (let i = 0; i < 60000; i++) {
    if (i % 45 === 0) helm = { turn: rnd() * 2 - 1, go: rnd() * 1.6 - 0.6, rise: rnd() * 2 - 1 };
    stepSub(s, helm, 1 / 30);
    assert.ok(Math.hypot(s.x, s.z) <= DIVE_R + 0.01 && s.y <= -2.5 && s.y > solidAt(s.x, s.z) + 0.9, JSON.stringify(s));
  }
});

test("animals swim in the water, not in the sand", () => {
  for (const a of DIVE_ANIMALS)
    for (let t = 0; t < 200; t += 3) {
      const p = animalAt(a, t);
      assert.ok(p.y < 0 && p.y > floorAt(p.x, p.z), `${a.id} at ${t}`);
    }
});

test("the depth gauge only grows on the way down", () => {
  for (let y = -1; y > -45; y--) assert.ok(gauge(y - 1) > gauge(y), String(y));
});

test("you board from the jetty, the submarine lies in the water, and the dive is far from every island", () => {
  assert.ok(onLand(...SUB_ENTRY));
  assert.ok(!onLand(...SUB_BERTH));
  assert.ok(!onLand(...DIVE_SPOT));
});
