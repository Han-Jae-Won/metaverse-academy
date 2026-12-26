import test from "node:test";
import assert from "node:assert/strict";
import { nextStop, roadOf, stopKey } from "../lib/roadmap.ts";

const course = (id, ...lessons) => ({ id, lessons: lessons.map((l) => ({ id: l })) });
const courses = [course("english", "e1", "e2"), course("python", "p1", "p2")];
const next = (done, certs = {}) => {
  const s = nextStop(courses.map((c) => roadOf(c, Object.fromEntries(done.map((d) => [d, true])), certs)));
  return s && stopKey(s);
};

test("a newcomer starts at the first lesson of the first course", () => assert.equal(next([]), "english/e1"));
test("a course already begun comes first, and its exam before another course", () => {
  assert.equal(next(["p1"]), "python/p2");
  assert.equal(next(["p1", "p2"]), "python/exam");
  assert.equal(next(["p1", "p2"], { python: {} }), "english/e1");
});
test("a skipped lesson is still waiting", () => assert.equal(next(["e2"]), "english/e1"));
test("nothing is left once every exam is passed", () => assert.equal(next(["e1", "e2", "p1", "p2"], { english: {}, python: {} }), null));
test("the exam opens when every lesson is done", () => {
  assert.equal(roadOf(courses[0], { e1: true }, {}).stops.at(-1).open, false);
  assert.equal(roadOf(courses[0], { e1: true, e2: true }, {}).stops.at(-1).open, true);
});
