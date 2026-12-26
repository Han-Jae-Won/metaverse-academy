import test from "node:test";
import assert from "node:assert/strict";
import { easyRate, lifeQuestions, outfitFor } from "../lib/lifeQuestions.ts";

const SKIES = ["clear", "cloud", "fog", "rain", "snow", "storm"];
const RATES = [["USD", 1437.2], ["JPY", 9.24], ["EUR", 1688], ["CNY", 201.4], ["GBP", 1935], ["AUD", 951], ["CAD", 1049], ["CHF", 1812], ["THB", 45.9]].map(([code, krw]) => ({ code, krw, flag: "🏳️" }));
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const world = () =>
  Array.from({ length: 12 }, (_, i) => {
    const temp = Math.round(rnd() * 55 - 15);
    const sky = temp > 6 && rnd() < 0.5 ? "clear" : SKIES[Math.floor(rnd() * 6)];
    return { city: `도시${i}`, flag: "🏳️", temp, sky, badge: `${temp}°` };
  });

test("any weather and any rate gives three questions with one right answer each", () => {
  const kinds = new Set();
  for (let n = 0; n < 3000; n++) {
    const w = world();
    const qs = lifeQuestions(`2026-01-${n}`, w, RATES);
    assert.equal(qs.length, 3);
    assert.equal(qs[0].kind, "dress");
    assert.equal(qs[2].kind, "money");
    for (const q of qs) {
      kinds.add(q.kind);
      assert.ok(q.options.length >= 3 && q.options.length <= 4);
      assert.equal(new Set(q.options.map((o) => o.text)).size, q.options.length);
      assert.ok(q.answer >= 0 && q.answer < q.options.length);
      assert.doesNotMatch(JSON.stringify(q), /NaN|undefined/);
    }
    if (qs[1].kind === "who") {
      const right = w.find((c) => qs[1].options[qs[1].answer].text.includes(`${c.city} `));
      for (const [i, o] of qs[1].options.entries()) {
        const c = w.find((x) => o.text.includes(`${x.city} `));
        if (i !== qs[1].answer) assert.notEqual(outfitFor(c), outfitFor(right));
      }
    }
  }
  assert.equal(kinds.size, 3);
});

test("the money answer is price times rate", () => {
  for (let n = 0; n < 500; n++) {
    const q = lifeQuestions(`d${n}`, world(), RATES)[2];
    const nums = (s) => [...s.matchAll(/[\d,.]+/g)].map((m) => Number(m[0].replaceAll(",", "").replace(/\.$/, "")));
    const [per, each] = nums(q.facts);
    const [price] = nums(q.prompt);
    assert.equal(nums(q.options[q.answer].text)[0], Math.round((price / per) * each), q.prompt);
  }
  assert.equal(easyRate(1437.2), 1400);
  assert.equal(easyRate(924), 920);
});

test("the same day asks the same, and missing feeds ask nothing", () => {
  const w = world();
  assert.deepEqual(lifeQuestions("2026-12-26", w, RATES), lifeQuestions("2026-12-26", w, RATES));
  assert.equal(lifeQuestions("2026-12-26", [], RATES), null);
  assert.equal(lifeQuestions("2026-12-26", w, []), null);
});
