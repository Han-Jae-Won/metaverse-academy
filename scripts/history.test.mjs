import test from "node:test";
import assert from "node:assert/strict";
import { useTsImports } from "./ts-imports.mjs";

useTsImports();
const { TRIPS } = await import("../lib/historyTrips.ts");
const { EVENTS, LINES, LINE_CARDS, lineStars, newLine, placeIn, yearOf } = await import("../lib/historyEvents.ts");
const { RELICS, SIZES, isWhole, newPieces, relicStars, swapped } = await import("../lib/historyRelics.ts");
const { LANDMARKS } = await import("../lib/landmarks.ts");

const unique = (list) => new Set(list).size === list.length;
const sound = (q, where) => {
  assert.ok(q.q.endsWith("?") && q.why, where);
  assert.ok(q.options[q.right] && q.options.length === 3 && unique(q.options), where);
};

test("twelve trips, each with two things out of place and two questions", () => {
  assert.equal(TRIPS.length, 12);
  assert.ok(unique(TRIPS.map((t) => t.id)));
  for (const t of TRIPS) {
    assert.equal(t.things.length, 6, t.id);
    assert.equal(t.things.filter((x) => x.odd).length, 2, t.id);
    assert.ok(unique(t.things.map((x) => x.name)) && t.things.every((x) => x.note), t.id);
    assert.equal(t.questions.length, 2, t.id);
    for (const q of t.questions) sound(q, `${t.id}: ${q.q}`);
    assert.match(t.en, /[.!?]$/, t.id);
    if (t.landmark) assert.ok(LANDMARKS.some((l) => l.id === t.landmark), `${t.id}: ${t.landmark}`);
  }
});

test("no two cards of the timeline share a year, so every order has one answer", () => {
  assert.deepEqual(EVENTS.map((e) => e.year).filter((y, i, all) => all.indexOf(y) !== i), []);
  assert.ok(unique(EVENTS.map((e) => e.name)));
  // the name must not give the year away
  for (const e of EVENTS) assert.ok(e.note && !e.name.includes(String(Math.abs(e.year))), e.name);
  assert.equal(yearOf({ year: -37 }), "기원전 37년");
  assert.equal(yearOf({ year: 1455, about: true }), "1455년쯤");
});

test("a round of cards placed by the rule ends up in order", () => {
  for (const { id } of LINES)
    for (let k = 0; k < 30; k++) {
      const cards = newLine(id);
      assert.equal(cards.length, LINE_CARDS + 1);
      assert.ok(unique(cards));
      if (id === "mixed") assert.equal(cards.filter((c) => c.deck === "korea").length, 4);
      else assert.ok(cards.every((c) => c.deck === id));
      let line = [];
      for (const c of cards) {
        const at = placeIn(line, c);
        line = [...line.slice(0, at), c, ...line.slice(at)];
      }
      const years = line.map((c) => c.year);
      assert.deepEqual(years, [...years].sort((a, b) => a - b));
    }
  assert.deepEqual([7, 6, 5, 4, 3, 0].map(lineStars), [3, 3, 2, 2, 1, 1]);
});

test("nine relics, three of each size, that can always be put together", () => {
  assert.ok(unique(RELICS.map((r) => r.id)));
  for (const s of SIZES) assert.equal(RELICS.filter((r) => r.n === s.n).length, 3, s.name);
  for (const r of RELICS) sound(r.question, r.id);
  for (const { n } of SIZES)
    for (let k = 0; k < 40; k++) {
      let order = newPieces(n);
      assert.ok(!isWhole(order));
      let swaps = 0;
      while (!isWhole(order)) {
        const cell = order.findIndex((p, i) => p !== i);
        order = swapped(order, cell, order.indexOf(cell));
        swaps++;
      }
      assert.ok(swaps < n * n);
      assert.equal(relicStars(0, n), 3);
      assert.equal(relicStars(99, n), 1);
    }
});
