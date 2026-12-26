import test from "node:test";
import assert from "node:assert/strict";
import { canPayToday, nextDailyPaid, payoutWithDailyCap } from "../lib/reward.ts";

test("daily cap resets on a new day and stops payout once reached", () => {
  assert.equal(canPayToday(undefined, "2026-12-26", 2), true);
  assert.equal(canPayToday({ date: "2026-12-25", count: 99 }, "2026-12-26", 2), true);
  assert.equal(canPayToday({ date: "2026-12-26", count: 2 }, "2026-12-26", 2), false);

  const got = [];
  const pay = (n, reason) => got.push({ n, reason });

  const first = payoutWithDailyCap({ paid: undefined, today: "2026-12-26", cap: 1, amount: 10, reason: "test", pay });
  assert.equal(first.rewarded, true);
  assert.deepEqual(first.paid, { date: "2026-12-26", count: 1 });

  const second = payoutWithDailyCap({ paid: first.paid, today: "2026-12-26", cap: 1, amount: 10, reason: "test", pay });
  assert.equal(second.rewarded, false);
  assert.equal(got.length, 1);

  assert.deepEqual(nextDailyPaid({ date: "2026-12-25", count: 5 }, "2026-12-26"), { date: "2026-12-26", count: 1 });
});
