// Every question must be answerable: distinct choices, a right one, and the English it talks about.
import test from "node:test";
import assert from "node:assert/strict";
import { useTsImports } from "./ts-imports.mjs";

useTsImports();
const { COURSE_LIST, courseKind } = await import("../lib/courses/index.ts");
const { DEFAULT_CONTENT, validateContent } = await import("../lib/content.ts");
const { scriptLines } = await import("../lib/script.ts");

const sets = COURSE_LIST.flatMap((c) => [[`${c.id} exam`, c.finalExam], ...c.lessons.map((l) => [l.id, l.quiz])]);

test("the built-in courses pass the admin page's own check", () => assert.deepEqual(validateContent(DEFAULT_CONTENT), []));

test("choices differ from each other", () => {
  for (const [where, qs] of sets) for (const q of qs) assert.equal(new Set(q.choices).size, q.choices.length, `${where}: ${q.q}`);
});

test("lessons have 5 questions, exams enough to draw from", () => {
  for (const c of COURSE_LIST) {
    for (const l of c.lessons) assert.equal(l.quiz.length, 5, l.id);
    assert.ok(c.finalExam.length >= 24, c.id);
  }
});

test("a question about a blank or a sound comes with it", () => {
  for (const [where, qs] of sets)
    for (const q of qs) {
      if (q.q.startsWith("들은 ")) assert.ok(q.listen, where);
      if (q.q === "빈칸에 알맞은 말은?") assert.ok(q.passage?.includes("___"), `${where}: ${q.passage}`);
      const mark = /^\[\d\]/.exec(q.q)?.[0];
      if (mark) assert.ok(q.passage?.includes(mark), where);
    }
});

test("the same question is not asked twice in one place, and review cards can tell questions apart", () => {
  for (const c of COURSE_LIST.filter((c) => courseKind(c.id) === "english")) {
    for (const qs of [c.finalExam, ...c.lessons.map((l) => l.quiz)]) {
      const keys = qs.map((q) => [q.q, q.choices[q.answer], q.listen, q.passage].join("|"));
      assert.equal(new Set(keys).size, keys.length, c.id);
    }
  }
});

test("conversations are split into who says what", () => {
  assert.deepEqual(scriptLines("W: Hi, Tom.\nM: Hello: come in."), [{ who: "W", text: "Hi, Tom." }, { who: "M", text: "Hello: come in." }]);
  assert.deepEqual(scriptLines("It ends at five."), [{ text: "It ends at five." }]);
});
