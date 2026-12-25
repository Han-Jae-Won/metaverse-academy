import test from "node:test";
import assert from "node:assert/strict";
import { BOOKS, asQuiz, bookStars } from "../lib/bookStories.ts";

const scene = (p) => JSON.stringify(p.scene);

for (const b of BOOKS)
  test(`${b.title}: every question has one right picture`, () => {
    assert.ok(b.pages.length >= 5 && b.say.length === 3);
    for (const { options } of b.picks) {
      assert.equal(options.length, 4);
      for (const key of [scene, (o) => o.en, (o) => o.ko]) assert.equal(new Set(options.map(key)).size, 4, options[0].en);
      const ok = options[0];
      const quiz = asQuiz({ options });
      assert.equal(quiz.choices[quiz.answer], ok.ko);
      assert.ok(quiz.q.includes(ok.en));
    }
    for (const p of [...b.pages, ...b.picks.flatMap((q) => q.options)]) {
      assert.match(p.en, /[.!?”]$/);
      assert.match(p.ko, /[가-힣]/);
      for (const t of p.scene.things) assert.ok(t.x >= 0 && t.x <= 320 && t.y >= 0 && t.y <= 200, `${p.en}: ${t.is}`);
    }
  });

test("books and questions never share an id", () => {
  assert.equal(new Set(BOOKS.map((b) => b.id)).size, BOOKS.length);
  const asked = BOOKS.flatMap((b) => b.picks.map((p) => p.options[0].en));
  assert.equal(new Set(asked).size, asked.length);
});

test("reading to the end is always worth a star, and only a clean run earns three", () => {
  assert.deepEqual([0, 1, 2, 3, 4].map((n) => bookStars(n, 4)), [1, 1, 1, 2, 3]);
});
