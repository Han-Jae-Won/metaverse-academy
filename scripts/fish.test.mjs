import test from "node:test";
import assert from "node:assert/strict";
import { CATCHES, FISH, RARITY, pickCatch, pickSize, shouldHold, startReel, stepReel } from "../lib/fish.ts";

function seeded(seed) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

test("every fish can be caught at some time of day, and only at its own times", () => {
  const rnd = seeded(11);
  const seen = new Set();
  for (const phase of ["morning", "day", "sunset", "night"])
    for (let i = 0; i < 8000; i++) {
      const f = pickCatch(phase, rnd);
      assert.ok(!f.when || f.when.includes(phase), `${f.id} at ${phase}`);
      const cm = pickSize(f, rnd);
      assert.ok(cm >= f.size[0] && cm <= f.size[1]);
      seen.add(f.id);
    }
  assert.equal(seen.size, CATCHES.length);
  assert.equal(FISH.length, 15);
});

/** A player who looks at the bar every 0.2 seconds and aims for the fish. */
function winRate(rarity, holds) {
  let wins = 0;
  for (let n = 1; n <= 300; n++) {
    const rnd = seeded(n * 7919);
    const r = startReel(rarity);
    let hold = false;
    for (let i = 0; i < 60 * 60 && r.progress > 0 && r.progress < 1; i++) {
      if (i % 12 === 0) hold = holds(r, rnd);
      stepReel(r, rarity, hold, 1 / 60, rnd);
    }
    if (r.progress >= 1) wins++;
  }
  return wins / 300;
}

test("someone who only follows the button, half a second late, still lands the fish they learn on", () => {
  for (const fight of ["practice", "guided"]) {
    let wins = 0;
    for (let n = 1; n <= 300; n++) {
      const rnd = seeded(n * 7919);
      const r = startReel(fight);
      const seen = Array(30).fill(false);
      for (let i = 0; i < 60 * 40 && r.progress > 0 && r.progress < 1; i++) {
        seen.push(shouldHold(r));
        stepReel(r, fight, seen.shift(), 1 / 60, rnd);
      }
      if (r.progress >= 1) wins++;
    }
    assert.ok(wins / 300 > 0.95, `${fight} ${wins / 300}`);
  }
});

test("fights are fair: easy fish almost always, the legend often, doing nothing never", () => {
  const aim = shouldHold;
  const rates = Object.fromEntries(Object.keys(RARITY).map((k) => [k, winRate(k, aim)]));
  assert.equal(winRate("practice", aim), 1);
  // someone young: a slower eye, and a quarter of the looks are plain guesses
  const child = (r, rnd) => (rnd() < 0.25 ? rnd() < 0.5 : r.zone < r.fish);
  assert.ok(winRate("common", child) > 0.8);
  assert.ok(rates.common > 0.95);
  assert.ok(rates.rare > 0.7);
  assert.ok(rates.legend > 0.5);
  for (const k of ["common", "rare", "legend"]) assert.ok(winRate(k, () => false) < 0.25, k);
  for (const k of ["common", "rare", "legend"]) assert.ok(winRate(k, () => true) < 0.25, k);
});
