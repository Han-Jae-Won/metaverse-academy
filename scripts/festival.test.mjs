import test from "node:test";
import assert from "node:assert/strict";
import { useTsImports } from "./ts-imports.mjs";

const disk = new Map();
globalThis.localStorage = { getItem: (k) => disk.get(k) ?? null, setItem: (k, v) => disk.set(k, v), removeItem: (k) => disk.delete(k) };
globalThis.window = globalThis;

useTsImports();
const { FESTIVALS, PIECES, PIECE_REWARD, QUIZ_COINS, QUIZ_LENGTH, STAMPS_FOR_GIFT, daysLeft, daysUntil, editionOf, festivalOf, festivalOn, newQuiz, nextFestival } = await import("../lib/festival.ts");
const { useFestival, costumesOf, foundToday, giftOf, onSale, stampsNow } = await import("../lib/festivalNotes.ts");
const { useStore } = await import("../lib/store.ts");
const { LANDMARKS } = await import("../lib/landmarks.ts");
const { festivalSpots } = await import("../components/scene/festivalSpots.ts");
const { SOLIDS } = await import("../components/scene/villagePlan.ts");

const days = Array.from({ length: 366 }, (_, i) => new Date(Date.UTC(2028, 0, 1 + i)).toISOString().slice(0, 10)); // a leap year

test("festivals open and close on their days, also over New Year", () => {
  const on = (d) => festivalOn(d)?.id ?? null;
  assert.deepEqual(["2027-03-19", "2027-03-20", "2027-04-20", "2027-04-21"].map(on), [null, "blossom", "blossom", null]);
  assert.deepEqual(["2027-10-14", "2027-10-31", "2027-11-01"].map(on), [null, "halloween", null]);
  assert.deepEqual(["2026-12-14", "2026-12-15", "2027-01-01", "2027-01-31", "2027-02-01"].map(on), [null, "snow", "snow", "snow", null]);
  for (const d of days) assert.ok(FESTIVALS.filter((f) => (f.from <= f.to ? d.slice(5) >= f.from && d.slice(5) <= f.to : d.slice(5) >= f.from || d.slice(5) <= f.to)).length <= 1, d);
});

test("counting days, and one edition from December to January", () => {
  const snow = festivalOf("snow");
  assert.equal(daysLeft(snow, "2026-12-27"), 35);
  assert.equal(daysLeft(snow, "2027-01-31"), 0);
  assert.equal(editionOf(snow, "2026-12-27"), "snow-2026");
  assert.equal(editionOf(snow, "2027-01-20"), "snow-2026");
  assert.equal(editionOf(snow, "2027-12-20"), "snow-2027");
  assert.equal(nextFestival("2027-02-01").id, "blossom");
  assert.equal(daysUntil(festivalOf("blossom"), "2027-03-19"), 1);
  assert.equal(daysUntil(festivalOf("blossom"), "2026-12-27"), 83);
});

test("each festival has its words, places and costumes", () => {
  for (const f of FESTIVALS) {
    assert.equal(f.words.length, PIECES, f.id);
    assert.equal(new Set(f.words.map((w) => w.ko)).size, PIECES, f.id);
    for (const p of f.places) assert.ok(LANDMARKS.some((l) => l.id === p.id), p.id);
    const items = costumesOf(f.id);
    assert.deepEqual([items.length, items.filter((i) => i.gift).length], [3, 1], f.id);
    assert.ok(items.every((i) => i.gift ? i.price === 0 : i.price > 0));
  }
});

test("the quiz asks different words with one right answer each", () => {
  for (let i = 0; i < 200; i++) {
    const qs = newQuiz(FESTIVALS[i % 3]);
    assert.equal(new Set(qs.map((q) => q.word.en)).size, QUIZ_LENGTH);
    for (const q of qs) {
      assert.equal(new Set(q.choices).size, 3);
      assert.ok(q.choices.includes(q.word.ko));
    }
  }
});

test("every day has all its pieces, apart from each other and on open ground", () => {
  for (const d of days) {
    const spots = festivalSpots(d);
    assert.equal(spots.length, PIECES, d);
    spots.forEach(([x, z], i) => {
      assert.ok(spots.every(([a, b], j) => i === j || Math.hypot(a - x, b - z) > 7), d);
      assert.ok(SOLIDS.every(([a, b, r]) => Math.hypot(a - x, b - z) > r + 1), d);
    });
  }
});

test("limited costumes are sold only during their festival, gifts never", () => {
  const [antlers] = costumesOf("snow");
  assert.equal(onSale(antlers, "2026-12-27"), true);
  assert.equal(onSale(antlers, "2027-03-25"), false);
  assert.equal(onSale(giftOf("snow"), "2026-12-27"), false);
});

test("pieces, quiz and stamps pay once a day; the third stamp brings the gift", (t) => {
  t.mock.timers.enable({ apis: ["Date", "setTimeout"], now: new Date(2026, 11, 30, 12) });
  const coins = () => useStore.getState().coins;
  const { collect, passQuiz } = useFestival.getState();
  useStore.setState({ coins: 0, owned: [] });
  passQuiz();
  assert.equal(stampsNow(useFestival.getState()).length, 0, "no stamp before the words are found");
  for (let day = 0; day < 3; day++) {
    t.mock.timers.setTime(new Date(2026, 11, 30 + day, 12).getTime());
    assert.equal(foundToday(useFestival.getState()).length, 0, "a new day starts over");
    const before = coins();
    for (let i = 0; i < PIECES; i++) {
      collect(i);
      collect(i);
    }
    assert.equal(coins() - before, PIECES * PIECE_REWARD);
    passQuiz();
    const after = coins();
    assert.ok(after - before >= PIECES * PIECE_REWARD + QUIZ_COINS);
    passQuiz();
    assert.equal(coins(), after);
    assert.equal(stampsNow(useFestival.getState()).length, day + 1);
    assert.equal(useStore.getState().owned.includes(giftOf("snow").id), day + 1 >= STAMPS_FOR_GIFT);
  }
  t.mock.timers.setTime(new Date(2027, 1, 10, 12).getTime());
  const before = coins();
  collect(0);
  assert.equal(coins(), before, "nothing to find between festivals");
});
