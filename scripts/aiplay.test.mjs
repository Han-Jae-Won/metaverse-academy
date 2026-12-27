import test from "node:test";
import assert from "node:assert/strict";
import { useTsImports } from "./ts-imports.mjs";

useTsImports();
const { GOAL, PUDDLES, START, isLooping, newMemory, practise, reachable, show, step } = await import("../lib/robotDog.ts");
const { BEASTS, beats, bestQuestion, outcome, readHabit, stillFits } = await import("../lib/aiGames.ts");
const { AI_WORDS, BLANK, WORD_ROUNDS, wordRounds } = await import("../lib/aiWords.ts");
const { AI_MISSIONS } = await import("../lib/aiLessons.ts");
const { PLAIN_ROBOT, ROBOT_PARTS, ROBOT_SLOTS, partsAt, wearing } = await import("../lib/myRobot.ts");

const random = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
/** Presses the practice button until the dog does what is wanted. */
function train(board, memory, times, rnd, ok) {
  for (let press = 1; press <= 40; press++) {
    for (let i = 0; i < times; i++) memory = practise(board, memory, rnd).memory;
    if (ok(show(board, memory))) return { memory, press };
  }
  assert.fail("never learned");
}
const goal = (r) => r.end === "goal";

test("the dog learns the way, a way round a new puddle, circles the snack, and comes back from it", () => {
  const presses = [[], [], [], []];
  for (let seed = 1; seed <= 100; seed++) {
    const rnd = random(seed * 7919);
    const first = { puddles: PUDDLES };
    assert.notEqual(show(first, newMemory()).end, "goal");
    let t = train(first, newMemory(), 10, rnd, goal);
    presses[0].push(t.press);
    const spots = show(first, t.memory).path.slice(1, -1).filter((x) => reachable([...PUDDLES, x]));
    assert.ok(spots.length, "somewhere to put a puddle");
    const second = { puddles: [...PUDDLES, spots[seed % spots.length]] };
    assert.equal(show(second, t.memory).end, "puddle");
    t = train(second, t.memory, 10, rnd, goal);
    presses[1].push(t.press);
    const bowl = show(second, t.memory).path[2];
    assert.ok(bowl !== START && bowl !== GOAL);
    const third = { ...second, bowl };
    t = train(third, t.memory, 30, rnd, (r) => isLooping(third, r));
    presses[2].push(t.press);
    t = train(second, t.memory, 10, rnd, goal);
    presses[3].push(t.press);
  }
  // nobody should have to press the button many times
  for (const p of presses) assert.ok(p.sort((a, b) => a - b)[95] <= 8, p.slice(-6).join());
});

test("steps stop at the edge", () => {
  assert.deepEqual([0, 1, 2, 3].map((d) => step(START, d)), [15, 21, 20, 20]);
  assert.ok(!reachable([3, 9]));
});

test("rock, paper, scissors: the reader finds a habit and says nothing without one", () => {
  for (const h of [0, 1, 2]) assert.equal(outcome(beats(h), h), 1);
  assert.equal(readHabit([]).why, null);
  assert.equal(readHabit([0, 1, 2]).why, null);
  const r = readHabit([0, 1, 2, 0, 1, 2, 0, 1]);
  assert.equal(r.hand, 2);
  assert.deepEqual(r.why, { after: [0, 1], seen: 2, of: 2 });
  assert.equal(readHabit([1, 1, 1, 1]).hand, 1);
});

test("twenty questions finds every animal in five questions or fewer", () => {
  for (const b of BEASTS) {
    const replies = [];
    for (let q; (q = bestQuestion(replies)); ) replies.push({ q, yes: b.yes.includes(q) });
    assert.deepEqual(stillFits(replies), [b]);
    assert.ok(replies.length <= 5, b.name);
  }
});

test("headlines lose their word, and never offer another word that still shows", () => {
  const title = "피지컬 AI 로봇과 챗봇, 새 반도체로 달린다";
  const items = [{ title, sub: "신문", link: "https://a.example" }, { title: "딥페이크 성범죄 수사" }, { title: "오늘의 날씨" }];
  for (let seed = 1; seed < 60; seed++) {
    const rounds = wordRounds(items, random(seed));
    assert.equal(rounds.length, WORD_ROUNDS);
    assert.equal(new Set(rounds.map((r) => r.word)).size, WORD_ROUNDS);
    for (const r of rounds) {
      assert.equal(new Set(r.choices).size, 3);
      assert.ok(r.choices.includes(r.word));
      if (!r.news) continue;
      assert.equal(r.news.title, title, "heavy headlines are left out");
      assert.ok(r.news.blanked.includes(BLANK) && !r.word.find.test(r.news.blanked));
      for (const c of r.choices) assert.ok(c === r.word || !c.find.test(title));
    }
  }
  for (const w of AI_WORDS) assert.match(w.ko, w.find);
});

test("robot parts open one after another and the last at the last activity", () => {
  const all = ROBOT_SLOTS.flatMap((s) => ROBOT_PARTS[s].parts);
  assert.equal(Math.max(...all.map((p) => p.need)), AI_MISSIONS.length);
  for (let n = 1; n <= AI_MISSIONS.length; n++) assert.ok(partsAt(n).length, `${n}`);
  assert.deepEqual(wearing({ ...PLAIN_ROBOT, head: "crown", eyes: "??" }, 3), PLAIN_ROBOT);
  assert.equal(wearing({ ...PLAIN_ROBOT, head: "crown" }, 11).head, "crown");
});
