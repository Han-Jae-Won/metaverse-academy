import assert from "node:assert/strict";
import test from "node:test";
import { SHOW_SECONDS, SLOTS, friendFireworks, makeShow, scheduledShow, sparkDir, useFireworks } from "../lib/fireworks.ts";

test("a show is the same for everyone with the same seed, and ends in time", () => {
  assert.deepEqual(makeShow(7), makeShow(7));
  assert.notDeepEqual(makeShow(7), makeShow(8));
  for (let seed = 0; seed < 200; seed++) {
    const shells = makeShow(seed);
    shells.forEach((s, i) => {
      assert.ok(s.at + s.rise + s.burn <= SHOW_SECONDS);
      assert.ok(i === 0 || s.at >= shells[i - 1].at, "launched in order");
      const next = shells[i + SLOTS];
      assert.ok(!next || next.at >= s.at + s.rise + s.burn, "a slot is free again before it is reused");
    });
  }
});

test("sparks stay within the burst", () => {
  for (const kind of ["peony", "ring", "heart", "star", "willow", "palm"])
    for (let j = 0; j < 54; j++) assert.ok(Math.hypot(...sparkDir(kind, j, 54)) < 1.25, kind);
});

test("scheduled shows run only in the evening, at set minutes", () => {
  const at = (m, s) => (m * 60 + s) * 1000;
  assert.equal(scheduledShow("day", at(10, 5)), null);
  assert.equal(scheduledShow("night", at(0, 5)), null);
  assert.equal(scheduledShow("night", at(10, 5)).t, 5);
  assert.equal(scheduledShow("sunset", at(55, 50)), null);
});

test("friends can start at most one show a minute", () => {
  const clear = () => useFireworks.setState({ show: null });
  friendFireworks("x", "A", 0);
  assert.equal(useFireworks.getState().show, null);
  friendFireworks(1, "A", 1000);
  assert.equal(useFireworks.getState().show.seed, 1);
  clear();
  friendFireworks(2, "A", 30_000);
  assert.equal(useFireworks.getState().show, null);
  friendFireworks(3, "A", 62_000);
  assert.equal(useFireworks.getState().show.seed, 3);
  clear();
});
