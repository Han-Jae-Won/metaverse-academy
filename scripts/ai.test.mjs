import test from "node:test";
import assert from "node:assert/strict";
import { PAIRS, guess, look, sketch } from "../lib/aiDraw.ts";
import {
  AI_MISSIONS, AI_ROOMS, ASK_TASKS, CHECK_CASES, FACTS, FRUIT_CARDS, FRUIT_PICKS, FRUIT_TEST, LAST, SECRET_CARDS, STORY, STORY_ROUNDS,
  MIX_ROUNDS, askLevel, everySentence, gluedFrom, learnFruit, nameFruit, nextWords,
} from "../lib/aiLessons.ts";

const random = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;

test("the drawing AI learns either pair from three drawings each", () => {
  for (const { id, shapes } of PAIRS) {
    let right = 0;
    for (let seed = 1; seed <= 100; seed++) {
      const rnd = random(seed * 7919);
      const taught = [0, 1].flatMap((label) => [0, 1, 2].map(() => ({ label, drawing: sketch(shapes[label], rnd) })));
      const g = guess(taught, sketch(shapes[seed % 2], rnd));
      assert.ok(g.sure >= 0.5 && g.sure <= 0.99);
      if (g.label === seed % 2) right++;
    }
    assert.ok(right >= 95, `${id}: ${right}/100`);
  }
});

test("size and place of a drawing do not matter, and a dot or nothing does not break it", () => {
  const d = sketch("star", random(5));
  const moved = d.map((s) => s.map(([x, y]) => [x * 0.3 + 0.6, y * 0.3]));
  look(d).forEach((v, i) => assert.ok(Math.abs(v - look(moved)[i]) < 1e-6));
  for (const x of [[], [[[0.5, 0.5]]]]) assert.ok(look(x).every(Number.isFinite));
});

const picks = (n, from = 0) => (n === 0 ? [[]] : FRUIT_CARDS.slice(from).flatMap((c, i) => picks(n - 1, from + i + 1).map((r) => [c, ...r])));

test("the fruit AI gets everything right only after seeing one colour on both fruits", () => {
  const all = [2, 3, FRUIT_PICKS].flatMap((n) => picks(n)).filter((p) => new Set(p.map((f) => f.kind)).size === 2);
  let solved = 0;
  for (const shown of all) {
    const rule = learnFruit(shown);
    const mixed = shown.some((a) => shown.some((b) => a.hue === b.hue && a.kind !== b.kind));
    const perfect = FRUIT_TEST.every((f) => nameFruit(rule, f) === f.kind);
    assert.equal(perfect, mixed, shown.map((f) => f.hue + f.kind).join());
    if (perfect) solved++;
  }
  assert.ok(solved > 0 && solved < all.length);
});

test("every round of the sentence AI has one clear favourite and another choice", () => {
  for (const w of STORY_ROUNDS) {
    const n = nextWords(STORY, w);
    assert.ok(n.length > 1 && n[0].n > n[1].n, w);
  }
  assert.deepEqual(nextWords(STORY, "자요"), []);
});

test("the machine makes the four facts and four glued sentences, and says where they came from", () => {
  const all = everySentence(FACTS);
  assert.equal(all.length, 8);
  assert.equal(new Set(all).size, 8);
  const made = all.filter((s) => !FACTS.includes(s));
  assert.deepEqual(made.sort(), ["고래는 넓은 초원에 살아요", "북극곰은 추운 남극에 살아요", "사자는 넓은 바다에 살아요", "펭귄은 추운 북극에 살아요"]);
  for (const s of made) {
    const [a, b] = gluedFrom(FACTS, s);
    assert.ok(a !== b && a.split(" ")[0] === s.split(" ")[0] && b.split(" ")[2] === s.split(" ")[2]);
  }
  assert.equal(gluedFrom(FACTS, FACTS[0]), null);
  assert.ok(MIX_ROUNDS > 4 && MIX_ROUNDS <= 8, "at least one of each kind");
});

test("asks need exactly their two useful extras", () => {
  for (const t of ASK_TASKS) {
    const need = t.extras.flatMap((e, i) => (e.need ? [i] : []));
    const idle = t.extras.findIndex((e) => !e.need);
    assert.equal(need.length, 2, t.id);
    assert.deepEqual([[], [need[0]], [need[1]], need, [idle], [idle, ...need]].map((a) => askLevel(t, a)), [0, 1, 2, 3, 0, 3]);
    assert.equal(new Set(t.answers).size, 4);
  }
});

test("activities, rooms and questions fit together", () => {
  assert.equal(new Set(AI_MISSIONS.map((m) => m.id)).size, 11);
  for (const m of AI_MISSIONS) assert.ok(AI_ROOMS[m.room], m.id);
  for (const q of Object.values(LAST)) assert.ok(q.choices[q.answer]);
  for (const c of CHECK_CASES) assert.ok(c.lines[c.wrong]);
  assert.ok(SECRET_CARDS.some((c) => c.ok) && SECRET_CARDS.some((c) => !c.ok));
});
