import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { CHAPTERS, LIGHT_CHAPTER, VILLAGERS, isAshore, storyNow } from "../lib/storyChapters.ts";

test("the story runs from the first chapter to the last", () => {
  const s = { done: [], solved: [], fetched: [] };
  const seen = [];
  for (let now; (now = storyNow(s)); ) {
    const { chapter, phase } = now;
    seen.push(`${chapter.id}:${phase}`);
    assert.ok(isAshore(chapter.giver, s), `${chapter.giver} is there for ${chapter.id}`);
    if (phase === "talk") s.solved.push(chapter.id);
    else if (phase === "errand") s.fetched.push(chapter.id);
    else s.done.push(chapter.id);
  }
  assert.equal(seen.length, CHAPTERS.length * 2 + CHAPTERS.filter((c) => c.errand).length);
  assert.ok(CHAPTERS.some((c) => c.id === LIGHT_CHAPTER));
  assert.equal(new Set(CHAPTERS.map((c) => c.id)).size, CHAPTERS.length);
});

test("puzzles can be solved, and wrong answers say why", () => {
  for (const c of CHAPTERS)
    for (const s of c.steps) {
      if (s.kind === "choose") {
        assert.equal(s.options[0].why, undefined);
        for (const o of s.options.slice(1)) assert.ok(o.why, o.text);
        assert.equal(new Set(s.options.map((o) => o.text)).size, s.options.length);
      } else if (s.kind === "build") {
        const tiles = [...s.answer, ...s.extra];
        assert.equal(new Set(tiles).size, tiles.length);
      } else assert.ok(s.starter.includes("___"), s.title);
    }
});

test("lessons named for review exist", () => {
  const src = ["english", "english-talk", "python", "python-play"].map((f) => readFileSync(new URL(`../lib/courses/${f}.ts`, import.meta.url), "utf8")).join("");
  for (const c of CHAPTERS) for (const l of c.lessons) assert.ok(src.includes(`id: "${l.id}"`), l.id);
});

test("you stand close to the villager you talk to", () => {
  for (const v of VILLAGERS) {
    const d = Math.hypot(v.at[0] - v.spot[0], v.at[1] - v.spot[1]);
    assert.ok(d > 1.4 && d < 2.8, `${v.id} ${d}`);
  }
});

/** What a student would write in each blank, in order. */
const ANSWERS = {
  "기름은 며칠 밤이나 갈까": ["//"],
  "고장 난 곳 찾기": ["elif", "else"],
  "모두 얼마일까": ["sum"],
  "장부에서 물건 찾기": ["item", '"없음"'],
  "불빛으로 이름 부르기": ["word", "letter"],
  "밤에만 켜지게 하기": ["or", "hour"],
};
const python = (() => {
  try {
    execFileSync("python3", ["--version"], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
})();
test("the Python puzzles give the expected output", { skip: !python && "python3 is not installed" }, () => {
  for (const c of CHAPTERS)
    for (const s of c.steps) {
      if (s.kind !== "code") continue;
      const fill = [...ANSWERS[s.title]];
      const code = s.starter.replace(/___/g, () => fill.shift());
      assert.equal(fill.length, 0, s.title);
      for (const { vars, expect } of s.cases) {
        const out = execFileSync("python3", ["-c", "import json,sys\nexec(sys.argv[1], json.loads(sys.argv[2]))", code, JSON.stringify(vars)], { encoding: "utf8" });
        assert.equal(out.trim(), expect, s.title);
      }
    }
});
