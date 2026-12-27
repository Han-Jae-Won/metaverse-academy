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

const P = await import("../lib/tradePort.ts");
const M = await import("../lib/monthPlan.ts");
const S = await import("../lib/myShop.ts");
const N = await import("../lib/econNews.ts");
const { BLANK, WORD_ROUNDS, newsRounds, wordsUsed } = await import("../lib/newsRounds.ts");
const seeded = (seed) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};
const plansOf = () => P.ISLE_IDS.flatMap((isle) => P.OUT_IDS.flatMap((out) => P.ISLES[isle].back.map((back) => ({ isle, out, back }))));

test("every voyage has money to make, poor choices to avoid, and adds up", () => {
  const ways = new Set();
  for (const id of ["none", "strong", "weak", "tariff", "storm", "harvest", "craze"])
    for (let seed = 1; seed < 80; seed++) {
      const v = P.newVoyage(id, seeded(seed * 97));
      const top = P.bestPlan(v);
      const best = P.sail(v, top);
      assert.ok(best.profit > 5000, `${id} ${best.profit}`);
      assert.equal(best.profit, best.out + best.back - best.fare);
      const all = plansOf().map((p) => P.sail(v, p).profit);
      assert.ok(Math.min(...all) < best.profit * 0.5, id);
      assert.ok(all.every((n) => n <= best.profit));
      assert.equal(P.seasonScore([{ voyage: v, plan: top }]), 100);
      assert.ok(P.newsLine(v).length > 5 && P.tradeLesson(v, top).say);
      ways.add(top.isle);
    }
  assert.equal(ways.size, 2, "neither island is always the answer");
});

test("the news does what it says", () => {
  const same = (id, seed) => [P.newVoyage("none", seeded(seed)), P.newVoyage(id, seeded(seed))];
  for (let seed = 1; seed < 40; seed++) {
    let [a, b] = same("strong", seed);
    const { isle } = b.event;
    for (const g of P.OUT_IDS) assert.ok(P.outWon(b, isle, g) > P.outWon(a, isle, g));
    for (const g of P.ISLES[isle].back) assert.ok(P.backWon(b, isle, g) > P.backWon(a, isle, g));
    [a, b] = same("weak", seed);
    for (const g of P.ISLES[isle].back) assert.ok(P.backWon(b, isle, g) < P.backWon(a, isle, g));
    [a, b] = same("tariff", seed);
    near(P.outWon(b, isle, b.event.out), Math.round(P.outWon(a, isle, b.event.out) * (1 - P.TARIFF)));
    [a, b] = same("storm", seed);
    assert.equal(b.fare[isle], a.fare[isle] * 3);
  }
  for (let seed = 1; seed < 20; seed++) {
    const season = P.newSeason(seeded(seed));
    assert.equal(season.length, P.VOYAGES);
    assert.ok(unique(season.map((v) => v.event.id)));
  }
});

test("a careful month gets full marks whatever happens, and money never goes missing", () => {
  const plan = { save: 25, rainy: 30, fun: 40 };
  assert.equal(M.purseSum(plan), M.LEFT);
  for (let seed = 1; seed < 200; seed++) {
    const days = M.newMonth(seeded(seed));
    assert.equal(days.length, 6);
    assert.ok(unique(days.map((d) => d.id)));
    let careful = M.startMonth(plan);
    let wild = M.startMonth({ save: 0, rainy: 0, fun: M.LEFT });
    let broke = M.startMonth({ save: M.LEFT, rainy: 0, fun: 0 });
    for (const d of days) {
      careful = M.pay(careful, d, d.options.find((o) => !o.skip && !o.debt && (d.purse === "rainy" || o.cost > 0)) ?? d.options[0]).month;
      const dear = [...d.options].sort((a, b) => b.cost + (b.debt ?? 0) - a.cost - (a.debt ?? 0))[0];
      for (const m of [wild, broke]) {
        const { month, took } = M.pay(m, d, dear);
        assert.equal(took.reduce((s, t) => s + t.n, 0), dear.cost);
        assert.equal(M.purseSum(m.purses) - m.debt - dear.cost - (dear.debt ?? 0), M.purseSum(month.purses) - month.debt);
        assert.ok(Object.values(month.purses).every((n) => n >= 0));
      }
      wild = M.pay(wild, d, dear).month;
      broke = M.pay(broke, d, dear).month;
    }
    assert.equal(M.monthScore(careful), 100);
    assert.ok(starsOf(M.monthScore(wild)) < 3);
    assert.ok(starsOf(M.monthScore(broke)) < 3, "with no rainy-day envelope the savings are broken into");
  }
  assert.equal(M.monthHabits(M.startMonth(plan)).reduce((s, h) => s + h.max, 0), 100);
});

test("headlines of the economy leave a blank with one right answer", () => {
  const titles = ["한국은행 기준금리 동결, 대출 금리는?", "환율 1400원대…수출 기업 웃었다", "코스피 상승 마감, 주가 최고", "물가 2% 올라", "올해 3분기 영업이익 흑자 전환", "소상공인 대출 늘린다"];
  const items = titles.map((title, i) => ({ id: String(i), title }));
  for (let seed = 1; seed < 60; seed++) {
    const rounds = newsRounds(items, N.ECON_NEWS_WORDS, seeded(seed));
    assert.equal(rounds.length, WORD_ROUNDS);
    for (const { word, choices, news } of rounds) {
      assert.equal(choices.length, 3);
      assert.ok(choices.includes(word));
      for (const c of choices) if (c !== word) assert.ok(!c.ko.includes(word.ko) && !word.ko.includes(c.ko), `${c.ko} / ${word.ko}`);
      if (news) assert.ok(news.blanked.includes(BLANK) && !word.find.test(news.blanked));
    }
  }
  assert.deepEqual(wordsUsed("기준금리 동결", N.ECON_NEWS_WORDS).map((w) => w.ko), ["기준금리"]);
  assert.deepEqual(wordsUsed("소비자물가 상승", N.ECON_NEWS_WORDS).map((w) => w.ko), ["물가"]);
  assert.deepEqual(wordsUsed("물가 오르자", N.ECON_NEWS_WORDS).map((w) => w.ko), ["물가"]);
  for (const w of N.ECON_NEWS_WORDS) assert.ok(w.find.test(w.ko), w.ko);
});

test("the cart only wears parts that are open", async () => {
  const { ECON_GAMES } = await import("../lib/econ.ts");
  const most = ECON_GAMES.length * 3;
  const all = S.SHOP_SLOTS.flatMap((slot) => S.SHOP_PARTS[slot].parts);
  assert.equal(Math.max(...all.map((p) => p.need)), most, "the last part needs every star, and every star is enough");
  assert.equal(S.partsBetween(-1, most).length, all.length);
  assert.equal(S.nextPart(most), undefined);
  assert.deepEqual(S.shopWith({ awning: "gold", sign: "nothing", side: "pots", lights: "none" }, 4), { ...S.PLAIN_SHOP, side: "pots" });
  assert.deepEqual(S.shopWith(undefined, 0), S.PLAIN_SHOP);
  for (const slot of S.SHOP_SLOTS) assert.ok(unique(S.SHOP_PARTS[slot].parts.map((p) => p.id)));
  for (const p of S.SHOP_PARTS.awning.parts) assert.match(S.AWNINGS[p.id], /^#/);
});
