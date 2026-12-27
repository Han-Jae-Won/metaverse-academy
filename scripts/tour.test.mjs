import test from "node:test";
import assert from "node:assert/strict";
import { useTsImports } from "./ts-imports.mjs";

useTsImports();
const { COUNTRIES, countryQuiz, kmBetween, standsIn, timeGap } = await import("../lib/countries.ts");
const { BAG_SIZE, packingCards, packingStars } = await import("../lib/packing.ts");
const { LANDMARKS } = await import("../lib/landmarks.ts");

test("every landmark has its country, and every country a landmark", () => {
  for (const l of LANDMARKS) assert.ok(COUNTRIES.some((c) => standsIn(l, c)), `${l.name} (${l.city}) has no country`);
  for (const c of COUNTRIES) assert.ok(LANDMARKS.some((l) => l.flag === c.flag), `${c.name} has no landmark`);
  assert.equal(new Set(COUNTRIES.map((c) => c.id)).size, COUNTRIES.length);
  const names = (id) => COUNTRIES.filter((c) => standsIn(LANDMARKS.find((l) => l.id === id), c)).map((c) => c.name).sort();
  assert.deepEqual(names("niagara"), ["미국", "캐나다"]);
  assert.deepEqual(names("borabora"), ["프랑스령 폴리네시아"]);
  assert.deepEqual(names("edinburgh"), ["영국"]);
});

test("time zones, places and distances make sense", () => {
  const winter = new Date("2026-01-15T03:00:00Z");
  const of = (id) => COUNTRIES.find((c) => c.id === id);
  assert.equal(timeGap(of("FR").tz, winter), "한국보다 8시간 느려요");
  assert.equal(timeGap(of("FR").tz, new Date("2026-07-15T03:00:00Z")), "한국보다 7시간 느려요");
  assert.equal(timeGap(of("NP").tz, winter), "한국보다 3시간 15분 느려요");
  assert.equal(timeGap(of("NZ").tz, winter), "한국보다 4시간 빨라요");
  assert.equal(timeGap(of("JP").tz, winter), "한국과 시각이 같아요");
  for (const c of COUNTRIES) {
    assert.doesNotMatch(timeGap(c.tz, winter), /NaN/);
    // the sun and the clock agree within a few hours, so no longitude has the wrong sign
    const hours = Number(new Intl.DateTimeFormat("en-US", { timeZone: c.tz, timeZoneName: "longOffset" }).formatToParts(winter).find((p) => p.type === "timeZoneName").value.match(/[+-]\d+/)?.[0] ?? 0);
    assert.ok(Math.abs(hours - c.at[1] / 15) < 3.5, `${c.name}: ${c.at[1]} and ${hours}`);
  }
  assert.ok(Math.abs(kmBetween(of("FR").at) - 8970) < 60);
  assert.ok(Math.abs(kmBetween(of("JP").at) - 1160) < 30);
});

test("country questions have one right answer", () => {
  for (const c of COUNTRIES)
    for (let n = 0; n < 60; n++) {
      const q = countryQuiz(c);
      assert.equal(new Set(q.options).size, 3);
      const right = [c.capital, c.food[0], `${c.hello[0]} (${c.hello[1]})`];
      assert.equal(q.options.filter((o) => right.includes(o)).length, 1, `${q.prompt} ${q.options}`);
      assert.ok(right.includes(q.options[q.answer]));
    }
});

test("in any weather four of eight different things belong in the bag", () => {
  for (const sky of ["clear", "cloud", "fog", "rain", "snow", "storm"])
    for (let temp = -30; temp <= 45; temp++) {
      const cards = packingCards({ temp, sky });
      assert.equal(new Set(cards.map((x) => x.id)).size, 8);
      assert.equal(cards.filter((x) => x.fits).length, BAG_SIZE);
    }
  assert.deepEqual([0, 1, 2, 3, 4].map(packingStars), [3, 2, 2, 1, 1]);
});
