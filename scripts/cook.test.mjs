import test from "node:test";
import assert from "node:assert/strict";
import { useTsImports } from "./ts-imports.mjs";

useTsImports();
const { FOODS, HEATS, LEVELS, RECIPES, TOOLS, checkBasket, checkMeasure, checkWait, josa, listEn, scoreOf, shuffle, starsOf } = await import("../lib/cookRecipes.ts");
const { ITEMS, ROUND, SAFETY, SHELVES, newSafetyRound, newShelfRound } = await import("../lib/kitchenSense.ts");

const acts = (kind) => RECIPES.flatMap((r) => r.steps.filter((s) => s.act.kind === kind).map((s) => [r.id, s.act, s]));
const unique = (list) => new Set(list).size === list.length;

test("twelve dishes, four at each level, with ids of their own", () => {
  assert.equal(RECIPES.length, 12);
  assert.ok(unique(RECIPES.map((r) => r.id)));
  for (const l of LEVELS) assert.equal(RECIPES.filter((r) => r.level === l.id).length, 4, l.name);
});

test("a shopping list can be bought, and nothing on it is also a trap", () => {
  for (const r of RECIPES) {
    assert.ok(unique([...r.list, ...r.extra]), r.id);
    for (const id of [...r.list, ...r.extra]) assert.ok(FOODS[id], `${r.id}: ${id}`);
    assert.ok(checkBasket(r, shuffle(r.list)).ok, r.id);
    assert.ok(!checkBasket(r, r.list.slice(1)).ok);
    assert.ok(!checkBasket(r, [...r.list, r.extra[0]]).ok);
  }
  assert.equal(listEn(["rice", "tuna", "seaweed"]), "We need rice, canned tuna and seaweed.");
});

test("every step can be finished, and a wrong answer says why", () => {
  for (const r of RECIPES) assert.ok(r.steps.length >= 5 && r.steps.every((s) => s.ko && s.en.endsWith(".")), r.id);
  for (const [id, a, s] of acts("measure")) {
    assert.ok(checkMeasure(a, a.tool, a.n).ok, id);
    for (const t of Object.keys(TOOLS)) if (t !== a.tool) assert.ok(!checkMeasure(a, t, a.n).ok);
    assert.ok(!checkMeasure(a, a.tool, a.n + 1).ok);
    assert.ok(a.n <= 12, "the buttons stop at 12");
    // the words above the spoons give the answer away in both languages
    assert.ok(s.ko.includes(`${a.n}${TOOLS[a.tool].ko}`), `${id}: ${s.ko}`);
    assert.ok(s.en.includes(TOOLS[a.tool].en), `${id}: ${s.en}`);
  }
  for (const [id, a, s] of acts("heat")) {
    for (const h of HEATS) if (h.id !== a.right) assert.ok(a.miss[h.id], `${id}: ${h.id}`);
    assert.ok(s.en.includes(HEATS.find((h) => h.id === a.right).en), `${id}: ${s.en}`);
  }
  for (const [id, a] of acts("wait")) {
    const [from, to] = a.good;
    assert.ok(from > 0 && to >= from && to < a.looks.length - 1, `${id}: can be too early and too late`);
    a.looks.forEach((_, t) => assert.equal(checkWait(a, t).ok, t >= from && t <= to, `${id} ${t}`));
  }
  for (const [id, a] of acts("choose")) assert.ok(a.options[a.right] && unique(a.options) && a.why, id);
  for (const r of RECIPES) assert.ok(r.taste.options[r.taste.right] && unique(r.taste.options), r.id);
});

test("amounts in the cookbook agree with the class", () => {
  for (const [id, a] of acts("measure")) {
    const row = RECIPES.find((r) => r.id === id).amounts.find(([what]) => what.startsWith(a.what));
    assert.ok(row, `${id}: ${a.what}`);
    // bibimbap uses more of its sesame oil later on
    if (id !== "bibimbap") assert.ok(row[1].startsWith(`${a.n}${TOOLS[a.tool].ko}`), `${id}: ${a.what} ${row[1]}`);
  }
});

test("scores: no misses is three stars, and a finished dish always earns one", () => {
  assert.equal(starsOf(scoreOf([0, 0, 0])), 3);
  assert.equal(starsOf(scoreOf([1, 0, 1, 0])), 2);
  assert.equal(starsOf(scoreOf([9, 9, 9])), 1);
});

test("kitchen sense: rounds mix all three shelves, and answers have reasons", () => {
  assert.ok(unique(ITEMS.map((i) => i.ko)));
  for (let k = 0; k < 40; k++) {
    const round = newShelfRound();
    assert.equal(round.length, ROUND.shelf);
    for (const s of SHELVES) assert.equal(round.filter((i) => i.shelf === s.id).length, 3);
    assert.ok(unique(newSafetyRound().map((q) => q.q)));
  }
  assert.equal(newSafetyRound().length, ROUND.safety);
  for (const q of SAFETY) assert.ok(q.options[q.right] && unique(q.options) && q.why && q.en, q.q);
});

test("particles fit the word", () => {
  assert.equal(josa("초콜릿", "은", "는"), "초콜릿은");
  assert.equal(josa("감자", "은", "는"), "감자는");
});
