import test from "node:test";
import assert from "node:assert/strict";
import { getTreasureHint } from "../lib/treasureHint.ts";

test("treasure hint reports very close, close, mid, and far tiers in English", () => {
  assert.equal(getTreasureHint([0, 0], [3, 4]).tier, "very-close");
  assert.equal(getTreasureHint([0, 0], [10, 0]).tier, "close");
  assert.equal(getTreasureHint([0, 0], [0, -25]).tier, "mid");
  assert.equal(getTreasureHint([0, 0], [50, 50]).tier, "far");
  assert.match(getTreasureHint([0, 0], [10, 0]).en, /east/i);
  assert.match(getTreasureHint([0, 0], [0, -25]).en, /north/i);
});
