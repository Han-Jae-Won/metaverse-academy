import test from "node:test";
import assert from "node:assert/strict";
import { ANIMALS } from "../lib/animals.ts";
import { MIND_CARDS, mindToday } from "../lib/mindCards.ts";
import { ZOO_CARDS, zooQuiz } from "../lib/zooCards.ts";

test("every animal has a card whose pictures are four different animals", () => {
  const ids = ANIMALS.map((a) => a.id);
  assert.deepEqual(Object.keys(ZOO_CARDS).sort(), [...ids].sort());
  for (const id of ids) {
    const c = ZOO_CARDS[id];
    assert.equal(new Set([id, ...c.others]).size, 4, id);
    assert.ok(c.others.every((o) => ids.includes(o)));
    assert.doesNotMatch(c.clue.en.toLowerCase(), new RegExp(`\\b${ANIMALS.find((a) => a.id === id).en}`), "the clue must not name the animal");
    const q = zooQuiz(id, (x) => ANIMALS.find((a) => a.id === x).name);
    assert.equal(q.choices[q.answer], ANIMALS.find((a) => a.id === id).name);
  }
});

test("one mind card a day, a missed day changes nothing, and the seventh ends the walk", () => {
  assert.equal(MIND_CARDS.length, 7);
  assert.deepEqual(mindToday([], "2026-12-26"), { done: 0, doneToday: false, finished: false, open: 0 });
  assert.deepEqual(mindToday(["2026-12-26"], "2026-12-26"), { done: 1, doneToday: true, finished: false, open: 0 });
  assert.deepEqual(mindToday(["2026-12-26"], "2026-12-29"), { done: 1, doneToday: false, finished: false, open: 1 });
  const week = Array.from({ length: 7 }, (_, i) => `2026-12-1${i}`);
  assert.deepEqual(mindToday(week, "2026-12-16"), { done: 7, doneToday: true, finished: true, open: 6 });
  assert.equal(mindToday(week, "2026-12-20").finished, true);
});
