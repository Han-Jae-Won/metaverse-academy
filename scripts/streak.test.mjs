import test from "node:test";
import assert from "node:assert/strict";
import { addLearnDay, learnReward, learnStreak, learnWeek } from "../lib/streak.ts";

test("days in a row are counted across months, and today may still be empty", () => {
  const days = ["2026-11-29", "2026-11-30", "2026-12-01"];
  assert.equal(learnStreak(days, "2026-12-01"), 3);
  assert.equal(learnStreak(days, "2026-12-02"), 3);
  assert.equal(learnStreak(days, "2026-12-03"), 0);
  assert.equal(learnStreak([], "2026-12-01"), 0);
});
test("the order of the days doesn't matter (two devices joined)", () => assert.equal(learnStreak(["2026-12-03", "2026-12-01", "2026-12-02"], "2026-12-03"), 3));
test("a day is added once and the list stays short", () => {
  assert.deepEqual(addLearnDay(["2026-12-01"], "2026-12-01"), ["2026-12-01"]);
  const long = Array.from({ length: 400 }, (_, i) => new Date(Date.UTC(2025, 0, 1 + i)).toISOString().slice(0, 10));
  const next = addLearnDay(long, "2026-12-01");
  assert.equal(next.length, 400);
  assert.equal(next.at(-1), "2026-12-01");
});
test("the week runs from Monday to Sunday", () => {
  // 2026-12-26 is a Saturday, 2026-12-27 a Sunday
  const week = learnWeek(["2026-12-20", "2026-12-21", "2026-12-26"], "2026-12-26");
  assert.deepEqual(week.map((d) => d.learned), [true, false, false, false, false, true, false]);
  assert.deepEqual(week.map((d) => d.when), ["past", "past", "past", "past", "past", "today", "later"]);
  assert.equal(learnWeek([], "2026-12-27")[6].when, "today");
});
test("every seventh day pays more", () => assert.deepEqual([1, 6, 7, 8, 14].map(learnReward), [5, 5, 30, 5, 30]));
