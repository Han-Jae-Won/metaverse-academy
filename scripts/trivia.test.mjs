import test from "node:test";
import assert from "node:assert/strict";
import { useTsImports } from "./ts-imports.mjs";

useTsImports();
const { CARDS, FAKE, FIELDS, REAL, ROUND_CARDS, cardsIn, knownIn, newRound, noteRound } = await import("../lib/triviaCards.ts");
const { GUESSES, GUESS_ROUND, LINES, LINE_ROUND, judgeGuess, newGuesses, newLines, startAt } = await import("../lib/triviaGuess.ts");
const { HALLS } = await import("../lib/halls.ts");

const unique = (list) => new Set(list).size === list.length;

test("96 cards: twelve in each field and as many true rumours as false ones", () => {
  // The tagline of the hall and README.md say 96.
  assert.equal(CARDS.length, 96);
  assert.ok(HALLS.trivia.tagline.includes("96"));
  for (const f of FIELDS) assert.equal(cardsIn(f.id).length, f.id === "rumor" ? 24 : 12, f.id);
  const rumors = cardsIn("rumor");
  assert.equal(rumors.filter((c) => c.options[0] === REAL).length, 12);
  assert.equal(rumors.filter((c) => c.options[0] === FAKE).length, 12);
});

test("every card has one id, different options, a reason and an English line", () => {
  assert.ok(unique(CARDS.map((c) => c.id)));
  assert.ok(unique(CARDS.map((c) => c.q)));
  for (const c of CARDS) {
    assert.ok(unique(c.options) && c.options.every(Boolean), c.id);
    assert.ok(c.why && c.ko && /[.!?]$/.test(c.en), c.id);
  }
});

test("a round asks missed cards first, then new ones", () => {
  const pool = cardsIn("body");
  for (let k = 0; k < 30; k++) {
    const again = [pool[3].id, pool[7].id];
    const known = pool.slice(0, 6).map((c) => c.id);
    const round = newRound(pool, { known, again }).map((c) => c.id);
    assert.equal(round.length, ROUND_CARDS);
    assert.ok(unique(round));
    for (const id of again) assert.ok(round.includes(id));
    for (const c of pool.slice(6)) assert.ok(round.includes(c.id), "new cards come before known ones");
  }
});

test("only a first-try answer earns the card, and a miss is kept until it is put right", () => {
  const [a, b] = cardsIn("world");
  const first = noteRound({ known: [], again: [] }, [a, b], [0, 1]);
  assert.deepEqual(first, { known: [a.id], again: [b.id] });
  assert.deepEqual(noteRound(first, [b], [0]), { known: [a.id, b.id], again: [] });
  assert.deepEqual(noteRound(first, [a], [2]), { known: [a.id], again: [b.id, a.id] }, "a card once earned stays");
  assert.equal(knownIn("world", first.known), 1);
});

test("guesses can be reached on the slider, and closer is better", () => {
  assert.ok(unique(GUESSES.map((g) => g.id)));
  for (const g of GUESSES) {
    assert.ok(g.min < g.answer && g.answer < g.max, g.id);
    const nearest = g.min + Math.round((g.answer - g.min) / g.step) * g.step;
    assert.equal(judgeGuess(g, nearest).misses, 0, g.id);
    assert.ok(judgeGuess(g, startAt(g)).misses > 0, `${g.id}: leaving the slider alone must not win`);
    if (g.unit !== "%") assert.equal(judgeGuess(g, g.max).misses, 3, g.id);
  }
  assert.equal(newGuesses().length, GUESS_ROUND);
});

test("things to line up come mixed", () => {
  assert.ok(unique(LINES.map((l) => l.id)));
  for (const l of LINES) assert.ok(l.things.length === 4 && unique(l.things.map((t) => t.name)), l.id);
  for (let k = 0; k < 40; k++) {
    const round = newLines();
    assert.equal(round.length, LINE_ROUND);
    for (const { line, mixed } of round) assert.ok(mixed.some((t, i) => t !== line.things[i]), line.id);
  }
});
