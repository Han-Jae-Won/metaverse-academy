import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { SQL_DRIVER, ZOO_SQL, ZOO_TABLES, explainSql, lastRows } from "../lib/zooDb.ts";
import { sql } from "../lib/courses/sql.ts";
import { algorithm } from "../lib/courses/algorithm.ts";

const python = spawnSync("python3", ["-c", "import sqlite3"]).status === 0;
const lit = (v) => JSON.stringify(JSON.stringify(v));
/** Same call as components/ui/SqlRunner.tsx, on the computer's own Python. */
function ask(code) {
  const p = spawnSync("python3", ["-c", `${SQL_DRIVER}\n__sql(${lit(ZOO_SQL)}, ${lit(code)})`], { encoding: "utf8" });
  assert.equal(p.status, 0, p.stderr);
  return JSON.parse(p.stdout);
}
const run = (code) => {
  const p = spawnSync("python3", ["-c", code], { encoding: "utf8" });
  return { out: p.stdout.trim(), err: p.stderr };
};

const SQL_ANSWERS = {
  "sq-1": "SELECT name FROM keepers;",
  "sq-2": "SELECT name FROM animals\nWHERE weight > 200;",
  "sq-3": "SELECT name, age FROM animals\nORDER BY age DESC LIMIT 2;",
  "sq-4": "SELECT kind, MAX(age) FROM animals\nGROUP BY kind\nORDER BY kind;",
  "sq-5": "SELECT a.name\nFROM animals AS a\nJOIN keepers AS k ON a.keeper_id = k.id\nWHERE k.name = '도윤'\nORDER BY a.name;",
  "sq-6": "-- 여기에\nUPDATE animals SET age = 6 WHERE name = '콩이';\n\nSELECT name, age FROM animals WHERE kind = '판다' ORDER BY id;",
};

test("every SQL example runs, every practice can be solved, and its starter does not solve it", { skip: !python }, () => {
  for (const l of sql.lessons) {
    const ex = ask(l.code);
    assert.equal(ex.error, null, `${l.id}: ${ex.error}`);
    for (const s of ex.steps) if (s.rows) assert.ok(s.rows.length, `${l.id} shows an empty table`);
    const a = ask(SQL_ANSWERS[l.id]);
    assert.equal(a.error, null, `${l.id}: ${a.error}`);
    assert.equal(lastRows(a.steps), l.practice.expectedOutput, l.id);
    const s = ask(l.practice.starter);
    assert.notEqual(s.error ? "" : lastRows(s.steps), l.practice.expectedOutput, `${l.id} starter`);
  }
});

test("the table list matches the database, and a run never changes the next one", { skip: !python }, () => {
  for (const t of ZOO_TABLES) assert.deepEqual(ask(`SELECT * FROM ${t.name}`).steps[0].columns, t.columns.map(([c]) => c));
  assert.deepEqual(ask("DELETE FROM animals; SELECT COUNT(*) FROM animals;").steps, [{ changed: 10 }, { columns: ["COUNT(*)"], rows: [[0]], more: false }]);
  assert.equal(lastRows(ask("SELECT COUNT(*) FROM animals").steps), "10");
  assert.deepEqual(ask("-- 그냥 메모\n;\n"), { steps: [], error: null });
  assert.equal(lastRows(ask("SELECT ';' AS a; -- 끝").steps), ";");
});

test("SQL mistakes are explained in Korean", { skip: !python }, () => {
  const says = {
    "SELECT FROM animals;": /문법/,
    "SELECT nme FROM animals;": /nme 라는 열/,
    "SELECT name FROM animal;": /animal 라는 표/,
    "SELECT name FROM animals WHERE kind = '판다": /따옴표/,
    "SELECT name FROM animals WHERE": /중간에 끝/,
    "SELECT name FROM animals WHERE kind = 판다;": /작은따옴표/,
    "SELECT name FROM animals JOIN keepers ON keeper_id = keepers.id;": /두 표/,
    "SELECT kind FROM animals WHERE COUNT(*) > 1;": /HAVING/,
    "INSERT INTO keepers VALUES (1, 'a', 'b');": /이미 있어요/,
    "INSERT INTO keepers VALUES (1, 'a');": /개수/,
    "WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n) SELECT MAX(i) FROM n;": /오래 걸려/,
  };
  for (const [q, want] of Object.entries(says)) {
    const { error } = ask(q);
    assert.ok(error, q);
    assert.match(explainSql(error), want, `${q}: ${error}`);
  }
});

const PY_ANSWERS = {
  "al-1": ["    # 여기를 완성하세요\n    pass", "    if card < best:\n        best = card"],
  "al-2": ["    # nums[i]가 target이면 i를 출력하고 멈추세요\n    pass", "    if nums[i] == target:\n        print(i)\n        break"],
  "al-3": ["    # 앞이 더 크면 두 수를 바꾸세요\n    pass", "    if nums[i] > nums[i + 1]:\n        nums[i], nums[i + 1] = nums[i + 1], nums[i]"],
  "al-4": ["    return n\n\n", "    return n + add(n - 1)\n\n"],
  "al-5": ["# 앞에서 두 명을 꺼내 출력하세요\n", "print(line.popleft())\nprint(line.popleft())\n"],
  "al-6": ["        # f를 처음 봤다면 seen에 더하고 queue에도 넣으세요\n        pass", "        if f not in seen:\n            seen.add(f)\n            queue.append(f)"],
};

test("every algorithm example runs, and every practice can be solved from its starter", { skip: !python }, () => {
  for (const l of algorithm.lessons) {
    assert.equal(run(l.code).err, "", l.id);
    const [from, to] = PY_ANSWERS[l.id];
    assert.ok(l.practice.starter.includes(from), l.id);
    assert.notEqual(run(l.practice.starter).out, l.practice.expectedOutput, `${l.id} starter`);
    assert.equal(run(l.practice.starter.replace(from, to)).out, l.practice.expectedOutput, l.id);
  }
});

test("both courses have full quizzes with three different choices", () => {
  for (const c of [algorithm, sql]) {
    assert.equal(c.finalExam.length, 24);
    for (const l of c.lessons) assert.equal(l.quiz.length, 5, l.id);
    for (const q of [...c.finalExam, ...c.lessons.flatMap((l) => l.quiz)]) {
      assert.equal(new Set(q.choices).size, 3, q.q);
      assert.ok(q.choices[q.answer], q.q);
    }
  }
});
