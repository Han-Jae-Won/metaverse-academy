import test from "node:test";
import assert from "node:assert/strict";
import { useTsImports } from "./ts-imports.mjs";

useTsImports();
const { SHELVES, STORIES, lineAt, sentencesOf } = await import("../lib/libraryStories.ts");
const { BOOKS_TO_SHELVE, CLASSES, ORDER_SETS, ROUND, SEARCHES, compareLabels, label, newOrderRound, newSearchRound, newShelveRound } = await import("../lib/librarian.ts");
const { GENRES, GUESS_ROUND, GUIDE, bookOfDay, newGuessRound } = await import("../lib/bookGuide.ts");
const { mergeSaves } = await import("../lib/account/merge.ts");

const unique = (list) => new Set(list).size === list.length;

test("twelve stories, four on each shelf, whole in both languages", () => {
  assert.equal(STORIES.length, 12);
  assert.ok(unique(STORIES.map((s) => s.id)));
  for (const shelf of SHELVES) assert.equal(STORIES.filter((s) => s.shelf === shelf.id).length, 4, shelf.name);
  for (const s of STORIES) {
    assert.ok(s.pages.length >= 6, s.id);
    for (const p of s.pages) {
      assert.match(p.ko, /[가-힣].*[.!?”’]$/, s.id);
      assert.match(p.en, /^[^가-힣]+[.!?”’]$/, s.id);
    }
  }
});

test("each story has an order and three kinds of question with four different answers", () => {
  for (const s of STORIES) {
    assert.ok(unique(s.order) && s.order.length === 4, s.id);
    assert.deepEqual(s.questions.map((q) => q.kind), ["fact", "why", "word"], s.id);
    for (const q of s.questions) assert.ok(unique(q.options) && q.options.length === 4 && q.why && q.q.endsWith("?"), `${s.id}: ${q.q}`);
    assert.ok(s.think.endsWith("?") || s.think.endsWith("."), s.id);
  }
});

test("a word question asks about a word the story uses", () => {
  // stems of the words between quotes, since endings change: 여미다 → 여몄, 의좋은 → 의좋은
  const stems = { wind: "여몄", lion: "은혜를 갚", brothers: "똑같이", crow: "실컷", ant: "눈치채지", persimmon: "외양간", rabbit: "태연하게", millstone: "맷돌", emperor: "시늉만", prince: "초라해진", magi: "턱없이", leaf: "걸작" };
  for (const s of STORIES) assert.ok(s.pages.some((p) => p.ko.includes(stems[s.id])), s.id);
});

test("sentences add up to the page, keep speech whole, and an underline finds its way back", () => {
  for (const s of STORIES)
    s.pages.forEach((p, n) => {
      const list = sentencesOf(p.ko);
      assert.equal(list.join(" "), p.ko);
      for (const [i, line] of list.entries()) {
        assert.equal((line.match(/“/g) ?? []).length, (line.match(/”/g) ?? []).length, line);
        assert.equal(lineAt(s.id, `${n}.${i}`), line);
      }
    });
  assert.equal(lineAt("crow", ""), null);
  assert.equal(lineAt("crow", "99.0"), null);
  assert.equal(lineAt("gone", "0.0"), null);
});

test("books stand on the shelf their number says", () => {
  assert.equal(CLASSES.length, 10);
  assert.ok(unique(BOOKS_TO_SHELVE.map((b) => b.title)));
  for (const b of BOOKS_TO_SHELVE) assert.equal(Math.floor(Number(b.at) / 100) * 100, b.n, b.title);
  for (const c of CLASSES) assert.ok(BOOKS_TO_SHELVE.some((b) => b.n === c.n), c.ko);
  assert.equal(label(0), "000");
});

test("labels are in shelf order", () => {
  for (const { labels } of ORDER_SETS) assert.deepEqual([...labels].sort(compareLabels), labels);
});

test("a hundred rounds are always playable", () => {
  for (let i = 0; i < 100; i++) {
    const shelve = newShelveRound();
    assert.equal(shelve.length, ROUND.shelve);
    for (const q of shelve) assert.ok(q.options.length === 4 && unique(q.options) && q.options.some((c) => c.n === q.book.n));
    const order = newOrderRound();
    assert.equal(order.length, ROUND.order);
    for (const q of order) assert.notDeepEqual(q.shown, q.set.labels);
    assert.equal(newSearchRound().length, ROUND.search);
  }
  for (const q of SEARCHES) assert.ok(unique(q.options) && q.why, q.q);
});

test("two devices keep the better score, both diaries, and what was erased stays erased", () => {
  const a = { id: "a", title: "가" };
  const b = { id: "b", title: "나" };
  const c = { id: "c", title: "다" };
  const base = { library: { best: { crow: 60 }, lines: { crow: "0.1" }, diary: [a] } };
  const local = { library: { best: { crow: 90 }, lines: { crow: "" }, diary: [b] } };
  const remote = { library: { best: { crow: 70 }, lines: { crow: "0.1" }, diary: [c, a] } };
  const { library } = mergeSaves(base, local, remote);
  assert.equal(library.best.crow, 90);
  assert.equal(library.lines.crow, "");
  assert.deepEqual(library.diary.map((e) => e.id).sort(), ["b", "c"]);
});

test("nine genres of six books, whose introductions keep the title and the writer to themselves", () => {
  assert.equal(GENRES.length, 9);
  for (const g of GENRES) assert.equal(GUIDE.filter((b) => b.genre === g.id).length, 6, g.name);
  assert.ok(unique(GUIDE.map((b) => b.id)) && unique(GUIDE.map((b) => b.title)));
  const flat = (s) => s.replace(/\s/g, "");
  for (const b of GUIDE) {
    assert.ok(!flat(b.intro).includes(flat(b.title)), b.title);
    assert.ok(!b.intro.includes(b.by.split(" ").at(-1)), b.title);
    assert.ok(/[.?]$/.test(b.intro) && b.forWhom && b.when, b.title);
    assert.ok(b.title.length <= 40);
  }
});

test("the book of the day goes round every book, and guessing always has one right answer", () => {
  const days = Array.from({ length: GUIDE.length }, (_, i) => new Date(Date.UTC(2026, 11, 28 + i)).toISOString().slice(0, 10));
  assert.equal(new Set(days.map((d) => bookOfDay(d).id)).size, GUIDE.length);
  for (let i = 0; i < 100; i++) {
    const round = newGuessRound();
    assert.equal(round.length, GUESS_ROUND);
    for (const q of round) assert.ok(q.options.length === 4 && unique(q.options) && q.options.includes(q.book));
  }
});
