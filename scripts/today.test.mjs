import test from "node:test";
import assert from "node:assert/strict";
import { nextLesson, pickToday } from "../lib/today.ts";

const course = (id, ...lessons) => ({ id, lessons: lessons.map((l) => ({ id: l })) });
const courses = { english: course("english", "e1", "e2"), "english-talk": course("english-talk", "t1", "t2") };
const ids = ["english", "english-talk"];
const next = (done) => {
  const n = nextLesson(courses, ids, Object.fromEntries(done.map((d) => [d, true])));
  return n && `${n.courseId}/${n.lesson.id}`;
};

test("a newcomer starts with the first lesson of the main course", () => assert.equal(next([]), "english/e1"));
test("a course already begun is finished before another is opened", () => {
  assert.equal(next(["t1"]), "english-talk/t2");
  assert.equal(next(["e1", "e2"]), "english-talk/t1");
});
test("nothing is left when every lesson is done", () => assert.equal(next(["e1", "e2", "t1", "t2"]), null));

const lesson = { courseId: "english", lesson: { id: "e1" } };
const kind = (o) => pickToday({ monsters: 0, lesson, heardToday: false, plantWaits: false, treasuresLeft: 6, ...o })?.kind;
test("review comes first, then a lesson, then the plant, then treasure", () => {
  assert.equal(kind({ monsters: 2 }), "monster");
  assert.equal(kind({}), "lesson");
  assert.equal(kind({ plantWaits: true }), "lesson");
  assert.equal(kind({ heardToday: true, plantWaits: true }), "plant");
  assert.equal(kind({ heardToday: true }), "treasure");
  assert.equal(kind({ heardToday: true, treasuresLeft: 0 }), "lesson");
  assert.equal(kind({ lesson: null, treasuresLeft: 0 }), undefined);
});
