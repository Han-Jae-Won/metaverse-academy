import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { TURTLE_DRIVER } from "../lib/turtleDriver.ts";
import { PAPER, SAMPLES, TURTLE_MISSIONS, codeLines, missing, missionReady, strokesOf } from "../lib/turtle.ts";
import { explainPython } from "../lib/pyHint.ts";

const python = spawnSync("python3", ["--version"]).status === 0;
/** Same call as lib/turtleRunner.ts, on the computer's own Python and under the file name public/pyodide-worker.js gives it. */
function draw(code) {
  const src = `${TURTLE_DRIVER}\n__draw(${JSON.stringify(JSON.stringify(code))})`;
  const p = spawnSync("python3", ["-c", `exec(compile(${JSON.stringify(src)}, "<학생 코드>", "exec"), {})`], { encoding: "utf8" });
  assert.equal(p.status, 0, p.stderr);
  return JSON.parse(p.stdout);
}
const T = "import turtle\nt = turtle.Turtle()\n";

test("each model answer passes its own mission, and the starter does not", { skip: !python }, () => {
  for (const m of TURTLE_MISSIONS) {
    const r = draw(m.answer);
    assert.equal(r.error, null, `${m.id}: ${r.error}`);
    assert.equal(missing(m, m.answer, r.ops), null, m.id);
    const s = draw(m.starter);
    assert.equal(s.error, null, `${m.id} starter: ${s.error}`);
    assert.match(missing(m, m.starter, s.ops) ?? "", /[가-힣]/, `${m.id} starter`);
  }
});

test("a right picture drawn another way passes, and what is missing is named", { skip: !python }, () => {
  const by = (id) => TURTLE_MISSIONS.find((m) => m.id === id);
  const check = (id, body) => missing(by(id), T + body, draw(T + body).ops);
  assert.equal(check("line", "t.goto(150, 0)"), null);
  assert.equal(check("square", "for i in range(4):\n    t.goto([(120,0),(120,120),(0,120),(0,0)][i])"), null);
  assert.match(check("square", "t.forward(120)\nt.left(90)\nt.forward(120)\nt.left(90)\nt.forward(120)\nt.left(90)\nt.forward(120)"), /for/);
  assert.match(check("line", "t.forward(160)"), /벗어난/);
  assert.match(check("line", "t.forward(100)"), /남아/);
  assert.match(check("corner", "t.forward(120)\nt.right(90)\nt.forward(120)"), /벗어난/);
  assert.match(check("flower", "for i in range(6):\n    t.circle(60)\n    t.left(60)"), /색/);
  assert.match(check("house", "for i in range(4):\n    t.forward(100)\n    t.left(90)\nt.goto(0,100)\nfor i in range(3):\n    t.forward(100)\n    t.left(120)"), /begin_fill/);
});

test("the samples' code draws exactly what the plaza turtle draws", { skip: !python }, () => {
  for (const s of SAMPLES) {
    const r = draw(s.code);
    assert.equal(r.error, null, `${s.id}: ${r.error}`);
    const [a, b] = [strokesOf(r.ops), strokesOf(s.ops)];
    assert.equal(a.strokes.length, b.strokes.length, s.id);
    a.strokes.forEach((l, i) => l.forEach((v, k) => assert.ok(Math.abs(v - b.strokes[i][k]) < 0.25, `${s.id} line ${i}`)));
    assert.deepEqual([...a.colors].sort(), [...b.colors].sort(), s.id);
    assert.equal(a.fills, b.fills);
  }
});

test("every picture fits on the paper", () => {
  for (const { id, ops } of [...SAMPLES, ...TURTLE_MISSIONS.map((m) => ({ id: m.id, ops: m.target }))]) {
    for (const l of strokesOf(ops).strokes) assert.ok(Math.max(...l.map(Math.abs)) <= PAPER, `${id}: ${l}`);
  }
});

test("mistakes come back in plain Korean with their line", { skip: !python }, () => {
  const says = {
    't.color("rad")': /red/,
    't.color("빨강")': /영어로/,
    "t.forwrd(10)": /forward/,
    "t.forward()": /숫자를 하나/,
    't.forward("10")': /따옴표 없이/,
    "t.forward": /괄호/,
    "t.forward = 10": /괄호/,
    "t.goto(5)": /두 개/,
    "u = turtle.Turtle()": /한 마리/,
    "while True:\n    t.forward(1)": /너무 많이/,
    "t.forward(10": /괄호/,
    "forward(10)": /forward/,
    "for i in range(3)\n    t.forward(1)": /콜론/,
  };
  for (const [body, want] of Object.entries(says)) {
    const { error } = draw(T + body);
    const hint = explainPython(error ?? "");
    assert.match(hint?.text ?? `(${error})`, want, body);
    assert.ok(hint.line >= 3, `${body}: ${hint.line}`);
  }
});

test("the usual ways of writing turtle code all work", { skip: !python }, () => {
  for (const code of [
    "from turtle import *\nforward(100)\nleft(90)\nfd(50)\ndone()",
    "import turtle\nturtle.forward(100)\nturtle.left(90)\nturtle.fd(50)\nturtle.done()",
    `${T}s = turtle.Screen()\ns.setup(400, 400)\nt.speed(0)\nt.shape("turtle")\nt.fd(100)\nt.lt(90)\nt.fd(50)\ns.exitonclick()`,
  ]) {
    const r = draw(code);
    assert.equal(r.error, null, `${code}: ${r.error}`);
    assert.deepEqual(strokesOf(r.ops).strokes, [[0, 0, 100, 0], [100, 0, 100, 50]]);
  }
  const r = draw(`${T}turtle.colormode(255)\nt.color((255, 0, 0))\nt.fd(10)\nturtle.bgcolor("navy")\nprint(t.pos(), t.heading())`);
  assert.equal(r.ops[0], "bnavy");
  assert.ok(r.ops.includes("c#ff0000"));
  assert.match(r.output, /10/);
});

test("missions open one after another, and comments are not counted as lines", () => {
  assert.ok(missionReady(0, []));
  assert.equal(missionReady(1, []), false);
  assert.ok(missionReady(1, ["line"]));
  assert.equal(codeLines(`${T}# 네모\nt.forward(1)\n\nt.left(1)`), 2);
});
