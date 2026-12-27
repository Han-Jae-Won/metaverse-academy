import test from "node:test";
import assert from "node:assert/strict";
import { useTsImports } from "./ts-imports.mjs";

useTsImports();
const L = await import("../lib/lemonade.ts");
const T = await import("../lib/tenYears.ts");
const W = await import("../lib/econWords.ts");
const { starsOf } = await import("../lib/cookRecipes.ts");
const { mergeSaves } = await import("../lib/account/merge.ts");

const unique = (list) => new Set(list).size === list.length;
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} ≠ ${b}`);
/** Runs a week with one way of choosing. */
function week(days, choose) {
  let money = L.START_MONEY;
  return days.map((day) => {
    if (money < L.LOAN) money += L.LOAN;
    const start = money;
    const { price, cups } = choose(day, money);
    const sale = L.sell(day, price, Math.min(cups, L.cupsFor(day, money)));
    money += sale.profit;
    assert.ok(money >= 0, "the money box is never below zero");
    return { day, sale, money: start };
  });
}

test("a dearer cup never brings more customers, and a day adds up", () => {
  for (const weather of Object.keys(L.WEATHER))
    for (const event of Object.keys(L.EVENTS)) {
      const day = { weather, event };
      let last = Infinity;
      for (let p = L.PRICES.min; p <= L.PRICES.max; p += L.PRICES.step) {
        const n = L.wanted(day, p);
        assert.ok(n <= last && n >= 0);
        last = n;
      }
      const s = L.sell(day, 1200, 20);
      assert.equal(s.profit, s.sold * 1200 - 20 * L.cupCost(day) - L.RENT);
      const best = L.bestSale(day);
      assert.ok(best.profit > 0, `${weather} ${event} can be won`);
      assert.ok(best.cups < L.CUPS.max, "the most cups is not what holds the best day back");
    }
});

test("three stars at the stall take thinking, one star takes none", () => {
  for (let i = 0; i < 200; i++) {
    const days = L.newWeek();
    assert.equal(days.length, L.DAYS);
    assert.equal(L.weekScore(week(days, (d, m) => L.bestSale(d, m))), 100);
    assert.ok(starsOf(L.weekScore(week(days, () => ({ price: 1000, cups: 50 })))) < 3);
    assert.equal(L.weekScore(week(days, () => ({ price: 300, cups: 90 }))), 0);
    // reading the weather and the news, without any arithmetic
    const guess = { hot: [1800, 35], sunny: [1600, 25], cloudy: [1400, 15], rainy: [1200, 10] };
    const good = week(days, (d) => {
      const [price, cups] = guess[d.weather];
      return { price: d.event === "rival" ? 1500 : price, cups: d.event === "sports" ? Math.round((cups * 1.5) / 5) * 5 : cups };
    });
    assert.equal(starsOf(L.weekScore(good)), 3, JSON.stringify(days));
  }
});

test("every kind of day has something to learn", () => {
  const seen = new Set();
  for (const weather of Object.keys(L.WEATHER))
    for (const event of Object.keys(L.EVENTS))
      for (const price of [300, 1000, 1500, 2000, 3000]) for (const cups of [0, 10, 25, 60]) seen.add(L.lessonOf({ weather, event }, L.sell({ weather, event }, price, cups)).word);
  assert.deepEqual([...seen].sort(), ["경쟁", "고정비", "공급", "수요", "원가", "이익"].sort());
});

test("a year adds savings, shares them out and pays the bill from the deposit first", () => {
  const y = { deposit: 10, fund: 0, stock: -50, prices: 2, bill: null };
  const r = T.playYear(T.NOTHING, { deposit: 5, fund: 3, stock: 2 }, y);
  near(r.end.deposit, 55);
  near(r.end.fund, 30);
  near(r.end.stock, 10);
  const b = T.playYear(r.end, { deposit: 2, fund: 4, stock: 4 }, { ...y, stock: 0, bill: "!" });
  near(T.totalOf(b.end), 195 + 195 * 0.02 - T.BILL);
  near(b.end.deposit, 0);
  assert.ok(b.sold > 0);
  near(b.end.fund, b.end.stock);
});

test("a hundred decades: two bills, and no basket always wins", () => {
  const wins = { deposit: 0, fund: 0, stock: 0 };
  for (let i = 0; i < 400; i++) {
    const years = T.newDecade();
    assert.equal(years.length, T.YEARS);
    assert.equal(years.filter((y) => y.bill).length, 2);
    assert.ok(!years[0].bill && !years[1].bill);
    for (const y of years) assert.ok(T.newsOf(y).every(Boolean));
    const ends = Object.keys(wins).map((id) => [T.alone(id, years).at(-1), id]);
    assert.ok(ends.every(([n]) => n >= 0));
    wins[ends.sort((a, b) => b[0] - a[0])[0][1]]++;
    assert.equal(T.pricesLine(years).length, T.YEARS);
  }
  for (const [id, n] of Object.entries(wins)) assert.ok(n > 20, `${id} is best in ${n} of 400`);
});

test("stars are for habits: all in the bank is fine, all in one company is not", () => {
  const years = T.newDecade();
  const run = (split) => {
    let m = T.NOTHING;
    return years.map((y) => {
      const result = T.playYear(m, split, y);
      m = result.end;
      return { split, result };
    });
  };
  const score = (split, right) => T.habitsOf(run(split), right).reduce((s, h) => s + h.points, 0);
  assert.equal(score({ deposit: 10, fund: 0, stock: 0 }, 3), 100);
  assert.equal(score({ deposit: 0, fund: 0, stock: 10 }, 0), 0);
  assert.equal(T.habitsOf(run(T.FIRST_SPLIT), 3).reduce((s, h) => s + h.max, 0), 100);
});

test("24 words with their own meaning, and rounds that can be answered", () => {
  assert.equal(W.WORDS.length, 24);
  for (const key of ["id", "ko", "en", "mean", "scene"]) assert.ok(unique(W.WORDS.map((w) => w[key])), key);
  for (const w of W.WORDS) assert.ok(!w.scene.includes(w.ko), `${w.ko} gives itself away`);
  for (const g of W.GROUPS) assert.equal(W.WORDS.filter((w) => w.group === g.id).length, 6);
  for (let i = 0; i < 100; i++) {
    const have = W.WORDS.slice(0, 20).map((w) => w.id);
    const round = W.newWordRound(have);
    assert.equal(round.length, W.ROUND.words);
    // the four that are missing come first
    assert.ok(round.slice(0, 4).every((q) => !have.includes(q.word.id)));
    for (const q of round) assert.ok(q.options.length === 4 && unique(q.options) && q.options[0] === q.word.ko);
    assert.equal(W.newSafeRound().length, W.ROUND.safe);
  }
  for (const q of W.SAFE) assert.ok(q.options.length === 3 && unique(q.options) && q.why);
});

test("weeks to a goal", () => {
  assert.equal(W.weeksLeft(50000, 0, 5000), 10);
  assert.equal(W.weeksLeft(50000, 48000, 5000), 1);
  assert.equal(W.weeksLeft(50000, 50000, 5000), 0);
  assert.equal(W.weeksLeft(50000, 0, 0), Infinity);
});

test("two devices keep the better week, all the words, and money saved on both", () => {
  const goal = { name: "자전거", price: 100000, weekly: 5000, saved: 10000 };
  const base = { econ: { best: { stall: 60 }, profit: 9000, words: ["tax"], goal } };
  const local = { econ: { best: { stall: 90 }, profit: 30000, words: ["tax", "bond"], goal: { ...goal, saved: 15000 } } };
  const remote = { econ: { best: { stall: 70, safe: 100 }, profit: 20000, words: ["tax", "loan"], goal: { ...goal, saved: 20000 } } };
  const { econ } = mergeSaves(base, local, remote);
  assert.deepEqual(econ.best, { stall: 90, safe: 100 });
  assert.equal(econ.profit, 30000);
  assert.deepEqual([...econ.words].sort(), ["bond", "loan", "tax"]);
  assert.equal(econ.goal.saved, 25000);
});
