// The hands-on yard: every hall has at least two activities, and every puzzle can be solved in the way its answer says.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { useTsImports } from "./ts-imports.mjs";

useTsImports();
const { EXTRAS, extrasOf } = await import("../lib/extras/list.ts");
const { HALL_IDS } = await import("../lib/halls.ts");
const talks = await import("../lib/extras/talks.ts");
const clues = await import("../lib/extras/clues.ts");
const sorts = await import("../lib/extras/sorts.ts");
const words = await import("../lib/extras/words.ts");
const logic = await import("../lib/extras/logic.ts");
const t = await import("../lib/extras/trials.ts");
const { PATHS, endingsOf } = await import("../lib/extras/paths.ts");
const { COUNTRIES } = await import("../lib/countries.ts");

const unique = (list) => new Set(list).size === list.length;

test("every hall has two activities, and each has a window", () => {
  assert.ok(unique(EXTRAS.map((e) => e.id)));
  assert.ok(unique(EXTRAS.map((e) => e.name)));
  for (const id of HALL_IDS) assert.ok(extrasOf(id).length >= 2, id);
  const panel = readFileSync(new URL("../components/ui/extras/ExtraPanel.tsx", import.meta.url), "utf8");
  for (const { id } of EXTRAS) assert.match(panel, new RegExp(`^ {2}${id}: `, "m"), id);
});

test("scenes offer three different answers and say why", () => {
  assert.ok(talks.SAFETY.length >= 12 && talks.TRIP_SCENES.length >= 8 && talks.ROLE_SCENES.length >= 3);
  for (const turn of [...talks.ROLE_SCENES.flatMap((s) => s.turns), ...talks.TRIP_SCENES, ...talks.SAFETY]) {
    assert.equal(turn.options.length, 3, turn.ko);
    assert.ok(unique(turn.options.map((o) => o.text)) && turn.options.every((o) => o.say), turn.ko);
  }
});

test("riddles have three clues that do not give the name away, and one right name", () => {
  for (const r of [...clues.animalRound(99), ...clues.peopleRound(99), ...clues.nationRound(99)]) {
    assert.equal(r.clues.length, 3, r.name);
    for (const c of r.clues) {
      assert.ok(!c.text.includes(r.name), `${r.name}: ${c.text}`);
      if (c.en) assert.ok(!c.en.toLowerCase().includes(r.en), `${r.name}: ${c.en}`);
    }
    assert.equal(r.options.length, 6);
    assert.equal(r.options.filter((o) => o.name === r.name).length, 1, r.name);
    assert.ok(unique(r.options.map((o) => o.name)));
  }
});

test("sorting rounds use every box, and things in order come mixed", () => {
  for (const set of [sorts.FACTS, sorts.DATA_CARDS, sorts.RELICS]) {
    assert.ok(unique(set.items.map((i) => i.text)));
    for (let k = 0; k < 20; k++) {
      const round = sorts.sortRound(set);
      assert.equal(round.length, sorts.BOX_ROUND);
      assert.ok(unique(round.map((i) => i.text)));
      assert.equal(new Set(round.map((i) => i.box)).size, set.boxes.length);
    }
  }
  for (const o of [...sorts.CHAINS, ...sorts.PLOTS]) {
    assert.ok(unique(o.steps) && o.steps.length >= 3, o.title);
    assert.notDeepEqual(sorts.mixed(o.steps), o.steps);
  }
});

test("a word belongs to one group only", () => {
  for (const l of words.LINKS) assert.ok(l.groups.length === 4 && unique(l.groups.flatMap((g) => g.words)));
});

test("first sounds are read from the word, and each question has one answer", () => {
  assert.equal(words.initialsOf("무지개"), "ㅁㅈㄱ");
  assert.equal(words.initialsOf("별똥별"), "ㅂㄸㅂ");
  assert.ok(unique(words.INITIALS.map((i) => i.word)));
  for (const i of words.INITIALS) {
    assert.ok(words.initialRight(i, ` ${i.word} `.normalize("NFD")), i.word);
    assert.ok(!i.hint.includes(i.word), i.word);
  }
});

test("each news story answers all six questions once", () => {
  for (const s of words.STORIES) assert.deepEqual(s.parts.flatMap((p) => p.ask ?? []).sort(), [...words.ASKS].sort(), s.title);
});

test("every rule can be both lit and unlit, and is written as Python reads it", () => {
  for (const r of logic.RULES) {
    const ways = logic.allWays(r);
    const on = ways.filter((w) => logic.lit(r, w));
    assert.ok(on.length > 0 && on.length < ways.length, logic.codeOf(r));
    assert.equal(logic.lit(r, logic.startOf(r)), false);
    // the same words mean the same in JavaScript
    const js = logic.codeOf(r).replaceAll("and", "&&").replaceAll("or", "||").replaceAll("not", "!");
    for (const w of ways) assert.equal(!!new Function("A", "B", "C", `return ${js}`)(w.A, w.B, w.C), logic.lit(r, w), js);
  }
});

test("ciphers turn back into their word", () => {
  for (let k = 0; k < 40; k++)
    for (const c of logic.cipherRound()) {
      if (c.kind === "dial") assert.equal(logic.shift(c.secret, -c.by), c.word);
      else assert.ok(c.n >= 1 && c.n <= 26 && c.letter === String.fromCharCode(64 + c.n));
    }
});

test("small sudokus have exactly one answer", () => {
  for (let k = 0; k < 60; k++) {
    const { start, answer } = logic.sudoku(6 + (k % 6));
    assert.deepEqual(logic.solutions(start, 5), [answer]);
    assert.ok(logic.clashes(answer).every((c) => !c));
    assert.ok(start.filter((n) => !n).length >= 6);
  }
});

test("a drawing can be done in one stroke exactly when we say so", () => {
  const walk = (f, at, left) => !left.length || left.some((l, i) => l.includes(at) && walk(f, l[0] === at ? l[1] : l[0], left.filter((_, j) => j !== i)));
  for (const f of logic.FIGURES) assert.equal(f.dots.some((_, i) => walk(f, i, f.lines)), logic.drawable(f), f.name);
  for (let k = 0; k < 20; k++) assert.equal(logic.strokeRound().filter((f) => !logic.drawable(f)).length, 1);
});

test("clock questions have one right answer all year round", () => {
  for (const day of ["2026-01-15T03:00:00Z", "2026-07-15T03:00:00Z"]) {
    const now = new Date(day);
    for (const c of COUNTRIES) for (const h of [8, 13, 22]) {
      const q = t.clockQ(c, h, "time", now);
      assert.ok(unique(q.options), `${c.name}: ${q.options}`);
      if (q.gap) assert.ok(q.options.length >= 3, c.name);
    }
  }
  assert.equal(t.sayHour(15 * 60 - 8 * 60), "오전 7시");
  assert.equal(t.sayHour(8 * 60 - 14 * 60), "어제 저녁 6시");
  assert.equal(t.sayHour(12 * 60), "낮 12시");
  assert.equal(t.sayHour(24 * 60 + 30), "내일 새벽 0시 30분");
});

test("charts: a fixed one starts at zero, and values fit", () => {
  assert.ok(t.TRICKS.some((x) => x.id.startsWith("honest")));
  for (const x of t.TRICKS) {
    assert.ok(unique(x.options) && x.options.length === 3, x.id);
    for (const b of [x.bars, x.fair].filter(Boolean)) assert.ok(b.labels.length === b.values.length && b.values.every((v) => v <= b.to && v >= (b.from ?? 0)), x.id);
    assert.equal(x.fair?.from ?? 0, 0);
  }
});

test("every spreading task starts unsolved and can be solved with the sliders", () => {
  for (const task of t.SPREAD_TASKS) {
    assert.ok(!task.ok(task.from), task.ask);
    const free = (k, all) => (task.fixed.includes(k) ? [task.from[k]] : all);
    let found = 0;
    for (const tell of free("tell", [1, 2, 3, 4, 5, 6])) for (const chance of free("chance", [10, 20, 30, 40, 50, 60, 70, 80, 90, 100])) for (const start of free("start", [1, 2, 3, 4, 5, 6, 7, 8, 9, 10])) if (task.ok({ tell, chance, start })) found++;
    assert.ok(found > 0, task.ask);
  }
  for (const d of t.runSpread({ tell: 6, chance: 100, start: 10 })) assert.ok(d.known <= t.PEOPLE);
});

test("every guest can be served, and amounts can be measured", () => {
  for (const g of t.GUESTS) {
    const plate = Object.keys(t.GROUP_NAMES).map((k) => t.DISHES.find((d) => d.group === k && !d.tags.some((x) => g.no.includes(x))));
    assert.ok(plate.every(Boolean), g.name);
    assert.equal(t.checkPlate(g, plate), null);
    assert.ok(t.checkPlate(g, plate.slice(1)));
  }
  for (const [what, ml] of t.MEASURES) {
    let best = 99;
    for (let c = 0; c <= 3; c++) for (let b = 0; b <= 30; b++) { const rest = ml - c * 200 - b * 15; if (rest >= 0 && rest % 5 === 0) best = Math.min(best, c + b + rest / 5); }
    assert.equal(t.fewest(ml), best, what);
  }
});

test("lines: moving away from the best place is worse, and mistakes always remain somewhere", () => {
  for (const s of t.SIEVE_TASKS) {
    const right = t.LINES.filter((l) => t.lineRight(s, l));
    assert.ok(right.length >= 1 && right.length <= 3, `${s.title}: ${right}`);
    assert.ok(!right.includes(50), `${s.title}: leaving the slider alone must not win`);
    assert.ok(t.bestCost(s) > 0, s.title);
  }
});

test("sellers take their lowest price and never less", () => {
  for (let k = 0; k < 40; k++)
    for (const d of t.dealRound(5)) {
      assert.ok(d.floor < d.tag && d.floor % 500 === 0);
      assert.equal(t.haggle(d, d.floor).kind, "deal");
      assert.notEqual(t.haggle(d, d.floor - 500).kind, "deal");
      assert.equal(t.haggle(d, Math.floor(d.floor * 0.5)).kind, "hurt");
      assert.equal(t.dealMisses(d, d.floor), 0);
      assert.ok(t.dealMisses(d, d.tag) > 0);
    }
});

test("every budget has one best plan that includes what is urgent", () => {
  for (const y of t.YEARS) {
    const best = t.bestPlans(y);
    assert.equal(t.judgePlans(y, best), null, y.news);
    assert.ok(y.plans.some((p) => p.urgent) && best.length < y.plans.length);
    assert.ok(t.judgePlans(y, []));
    assert.ok(t.costOf(y.plans) > y.budget);
  }
});

test("forked stories: every page is reached, every choice leads somewhere, and all endings differ", () => {
  for (const p of PATHS) {
    const seen = new Set();
    const visit = (id) => {
      if (seen.has(id)) return;
      seen.add(id);
      const page = p.pages[id];
      assert.ok(page, `${p.id}: ${id}`);
      assert.ok(!!page.end !== !!page.go?.length, `${p.id}: ${id}`);
      page.go?.forEach((g) => visit(g.to));
    };
    visit("start");
    assert.equal(seen.size, Object.keys(p.pages).length, p.id);
    assert.ok(endingsOf(p) >= 3);
    assert.ok(unique(Object.values(p.pages).flatMap((x) => x.end ?? [])));
  }
});
