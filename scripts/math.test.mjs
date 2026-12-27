import test from "node:test";
import assert from "node:assert/strict";
import { useTsImports } from "./ts-imports.mjs";

useTsImports();
const {
  GAMES, LEVELS, ROOMS, TRIALS, allVisible, checkChance, checkCount, checkMake, checkMirror, checkPattern, checkScale, checkView, combine, countOf,
  isGivenSide, moveScale, newRound, rightGuess, runTrials, scoreOf, solveMake, starsOf, viewOf, waysOf,
} = await import("../lib/mathGames.ts");
const { ROUND, josa } = await import("../lib/mathKit.ts");
const { checkReal, rightOf, yAt } = await import("../lib/mathReal.ts");
const { DAY, checkLife, clockText } = await import("../lib/mathLife.ts");

function seeded(seed) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const levels = LEVELS.map((l) => l.id);
const rounds = (game, level, n = 150) => Array.from({ length: n }, (_, i) => newRound(game, level, seeded(i * 7919 + 1)));
const each = (game, check) => {
  for (const level of levels) for (const q of rounds(game, level).flat()) check(q, level);
};

test("every game has a room, and every round has five different questions", () => {
  for (const g of GAMES) {
    assert.ok(ROOMS[g.room]);
    for (const level of levels)
      for (const r of rounds(g.id, level, 40)) {
        assert.equal(r.length, ROUND, `${g.id} ${level}`);
        assert.equal(new Set(r.map((q) => JSON.stringify(q))).size, ROUND, `${g.id} ${level}`);
      }
  }
});

test("everyday questions: answers are whole, sensible numbers, and only the right one passes", () => {
  for (const game of ["deal", "clock", "share"])
    each(game, (q, level) => {
      const at = `${game} ${level} ${JSON.stringify(q)}`;
      assert.ok(q.ask && q.tip && q.work, at);
      assert.ok(!/NaN|undefined|\.\d{3}/.test(JSON.stringify(q)), at);
      const { want } = q;
      if (want.kind === "number") {
        assert.ok(Number.isInteger(want.n) && want.n > 0 && want.n < 100000, at);
        if (want.unit === "원") assert.equal(want.n % 10, 0, at);
        assert.ok(checkLife(q, want.n).ok && !checkLife(q, want.n + 1).ok && !checkLife(q, want.n - 1, 1).ok, at);
      } else if (want.kind === "time") {
        assert.ok(want.t % 5 === 0 && want.t >= DAY.from && want.t <= DAY.to && want.from >= DAY.from && want.from !== want.t, at);
        assert.ok(checkLife(q, want.t).ok && !checkLife(q, want.t + 5).ok, at);
      } else {
        const [a, b] = want.cost;
        assert.ok(Math.abs(a - b) > 0.01 * Math.max(a, b), at);
        assert.equal(want.right, a < b ? 0 : 1, at);
        assert.ok(checkLife(q, want.right).ok && !checkLife(q, 1 - want.right).ok, at);
      }
    });
  assert.equal(clockText(13 * 60 + 5), "오후 1시 5분");
  assert.equal(clockText(12 * 60), "오후 12시");
});

test("middle and high school: one whole answer, clean sentences, and graphs that agree with it", () => {
  for (const game of GAMES.filter((g) => ["middle", "high"].includes(g.room)).map((g) => g.id))
    each(game, (q, level) => {
      const at = `${game} ${level} ${JSON.stringify(q)}`;
      const said = [q.ask, q.rule, q.tip, q.work, ...q.facts.flatMap((f) => [f.name, f.value])];
      for (const s of said) assert.ok(s && !/NaN|undefined|null|Infinity|\d\.\d{3}|\b1x/.test(s.replace("1.331", "")), at);
      const [right, { want, art }] = [rightOf(q), q];
      assert.ok(checkReal(q, right).ok && !checkReal(q, right + 1).ok && !checkReal(q, right - 1, 1).ok, at);
      if (want.kind === "number") assert.ok(Number.isInteger(want.n) && want.n > 0 && want.n < 1e6, at);
      if (want.kind === "pick") assert.equal(new Set(want.options).size, want.options.length, at);
      if (art?.kind === "boxes") for (const { five } of art.rows) assert.ok(five.every((v, i) => v >= art.from && v <= art.to && (!i || v > five[i - 1])), at);
      if (art?.kind === "crowd") assert.equal(art.groups.reduce((sum, g) => sum + g.n, 0), 1000, at);
      if (art?.kind !== "graph") return;
      const ys = Array.from({ length: 101 }, (_, i) => yAt(art.curves[0].f, (i / 100) * art.x.max));
      assert.ok(Math.max(...ys) <= art.y.max * 1.001, at);
      if (art.fill) {
        // the area under the graph is the distance or the water
        const n = 20000;
        const area = Array.from({ length: n }, (_, i) => yAt(art.curves[0].f, ((i + 0.5) / n) * art.x.max)).reduce((a, b) => a + b, 0) * (art.x.max / n);
        assert.ok(Math.abs(area - want.n) < 0.001 * want.n, at);
      }
      if (want.kind !== "slide") return;
      assert.ok(want.x > 0 && want.x < art.x.max && Number.isInteger(want.x / want.step), at);
      const [y, two] = [yAt(art.curves[0].f, want.x), art.curves[1] && yAt(art.curves[1].f, want.x)];
      const around = [-1, 1].map((d) => yAt(art.curves[0].f, want.x + d * want.step));
      if (two !== undefined) assert.ok(Math.abs(y - two) < 1e-9, at);
      else if (q.ask.includes("닿는 때") && q.ask.includes("땅")) assert.ok(Math.abs(y) < 1e-9, at);
      else if (q.ask.includes("얕아")) assert.ok(around.every((v) => v > y), at);
      else if (art.curves[0].f.kind !== "exp") assert.ok(around.every((v) => v < y), at);
      else assert.ok(q.ask.includes(Math.round(y).toLocaleString("ko-KR")), at);
    });
});

test("make: the cards always reach the target, and never by adding everything up", () => {
  each("make", (q, level) => {
    const steps = solveMake(q.cards, q.ops, q.target);
    assert.ok(steps && steps.length === q.cards.length - 1);
    for (const s of steps) assert.equal(combine(s.a, s.op, s.b).r, s.r);
    assert.equal(steps.at(-1).r, q.target);
    assert.notEqual(q.cards.reduce((a, b) => a + b, 0), q.target);
    if (level === "master") assert.equal(q.target, 24);
    assert.ok(checkMake(q, q.target).ok && !checkMake(q, q.target + 1).ok && !checkMake(q, q.target + 1, 1).ok);
  });
  assert.ok("why" in combine(3, "−", 8) && "why" in combine(7, "÷", 2) && "why" in combine(7, "÷", 0));
});

test("scale: it balances, stays balanced after every move, and can be taken down to one box", () => {
  each("scale", (q) => {
    const weigh = (p) => p.box * q.x + p.one;
    assert.equal(weigh(q.left), weigh(q.right));
    let now = { left: q.left, right: q.right };
    const go = (m) => {
      now = moveScale(now, m);
      assert.ok(!("why" in now), JSON.stringify([q, m]));
      assert.equal(weigh(now.left), weigh(now.right));
    };
    if (q.right.box) go({ take: "box", n: q.right.box });
    for (let i = 0; i < q.left.one; i++) go({ take: "one", n: 1 });
    if (now.left.box > 1) go({ split: now.left.box });
    assert.deepEqual(now, { left: { box: 1, one: 0 }, right: { box: 0, one: q.x } });
    assert.ok(checkScale(q, q.x).ok && !checkScale(q, q.x + 1).ok && !checkScale(q, q.x + 1, 1).ok);
  });
  assert.ok("why" in moveScale({ left: { box: 1, one: 2 }, right: { box: 0, one: 9 } }, { take: "one", n: 5 }));
});

test("mirror: the given half and its reflections never overlap, and only the full answer passes", () => {
  each("mirror", (q) => {
    assert.ok(q.given.every((c) => isGivenSide(q, c)));
    assert.ok(q.want.every((c) => !isGivenSide(q, c) && c < q.cols * q.rows));
    assert.equal(new Set([...q.given, ...q.want]).size, q.given.length * (q.axis === "both" ? 4 : 2));
    const all = new Set([...q.given, ...q.want]);
    for (const c of all) {
      const [x, y] = [c % q.cols, Math.floor(c / q.cols)];
      if (q.axis !== "up") assert.ok(all.has(y * q.cols + q.cols - 1 - x));
      if (q.axis !== "side") assert.ok(all.has((q.rows - 1 - y) * q.cols + x));
    }
    assert.ok(checkMirror(q, [...q.want].reverse()).ok && !checkMirror(q, q.want.slice(1)).ok);
  });
});

test("blocks: a drawing can only be read one way", () => {
  assert.ok(!allVisible([[1, 0], [0, 2]]), "one hidden behind a taller stack");
  assert.ok(!allVisible([[0, 1], [1, 0]]), "an empty place hidden by both neighbours");
  assert.ok(allVisible([[2, 1], [1, 0]]));
  each("blocks", (q) => {
    assert.ok(allVisible(q.heights));
    if (q.ask === "count") assert.ok(checkCount(q, countOf(q)).ok && !checkCount(q, countOf(q) - 1).ok);
    else {
      const v = viewOf(q.heights, q.ask);
      assert.ok(checkView(q, v).ok && !checkView(q, v.map((h) => (h + 1) % 4)).ok);
    }
  });
  const h = [[3, 2, 0], [1, 1, 0], [1, 0, 0]];
  assert.deepEqual(viewOf(h, "front"), [3, 2, 0]);
  assert.deepEqual(viewOf(h, "side"), [1, 1, 3], "from the right, the front row is on the left");
});

test("pattern: whole numbers a child can type, with the gap after enough of the rule", () => {
  each("pattern", (q) => {
    assert.ok(q.nums.every((n) => Number.isInteger(n) && n >= 0 && n < 2000), JSON.stringify(q));
    assert.ok(q.gap >= 4 && q.gap < q.nums.length);
    assert.ok(checkPattern(q, q.nums[q.gap]).ok && !checkPattern(q, q.nums[q.gap] + 1).ok && !checkPattern(q, 0, 1).ok);
  });
});

test("chance: the counted cases are right, and 300 tries nearly always agree with them", () => {
  assert.deepEqual(waysOf({ kind: "dice", n: 2, a: "s7", b: "s2" }, "s7"), [6, 36]);
  assert.deepEqual(waysOf({ kind: "dice", n: 1, a: "big", b: "six" }, "big"), [2, 6]);
  let [agree, clear] = [0, 0];
  each("chance", (q) => {
    const right = rightGuess(q);
    for (const g of ["a", "b", "same"]) assert.equal(checkChance(q, g).ok, g === right);
    const [[a, all], [b]] = [waysOf(q, q.a), waysOf(q, q.b)];
    assert.ok(a > 0 && b > 0 && a <= all);
    if (right === "same") return;
    assert.ok(Math.abs(a - b) / all > 0.08, JSON.stringify(q));
    const got = runTrials(q, TRIALS, seeded(a * 31 + b * 7 + ++clear));
    if (got.a > got.b === (right === "a")) agree++;
  });
  assert.ok(agree / clear > 0.97, `${agree} of ${clear}`);
});

test("stars: one slip still earns three, being shown every answer earns none", () => {
  assert.equal(scoreOf([0, 0, 0, 0, 0]), 100);
  assert.equal(starsOf(scoreOf([0, 1, 0, 0, 0])), 3);
  assert.equal(starsOf(scoreOf([2, 2, 2, 2, 2])), 0);
});

test("Korean particles follow the last digit", () => {
  assert.deepEqual([24, 7, 10, 2].map((n) => josa(n, ["을", "를"])), ["24를", "7을", "10을", "2를"]);
});
