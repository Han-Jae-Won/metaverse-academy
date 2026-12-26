import test from "node:test";
import assert from "node:assert/strict";
import { loadPyodide } from "pyodide";
import { explainPython } from "../lib/pyHint.ts";

const py = await loadPyodide();
/** Runs it the way public/pyodide-worker.js does and explains what went wrong. */
async function hint(code) {
  try {
    await py.runPythonAsync(`exec(compile(${JSON.stringify(code)}, "<학생 코드>", "exec"), {})`);
  } catch (e) {
    return explainPython(e.message);
  }
  return null;
}

// what beginners get wrong, the line it is on, and what the hint has to mention
const MISTAKES = [
  ['x = 1\nprint("hi"', 2, "닫는 괄호 )"],
  ['print("hi"))', 1, "하나 더 많아요"],
  ['print("hi)', 1, "따옴표가 닫히지"],
  ["print(“hi”)", 1, "키보드의"],
  ['print "hi"', 1, "print(내용)"],
  ["if 1 > 0\n    print(1)", 1, "콜론"],
  ["x = 1\nif x = 1:\n    print(x)", 2, "=="],
  ["x = [1 2]", 1, "쉼표"],
  ["whlie True:\n    pass", 1, "while"],
  ["for i in range(3):\nprint(i)", 2, "스페이스 4칸"],
  ["x = 1\n  y = 2", 2, "빈칸이 더"],
  ['prnt("hi")', 1, "print"],
  ["print(hello)", 1, "따옴표로 감싸"],
  ["print(___)", 1, "빈칸"],
  ["x = 1\nprint(random.randint(1, 2))", 2, "import random"],
  ['age = 10\nprint("나이: " + age)', 2, "str( )"],
  ['print("3" - 1)', 1, "int( )"],
  ['print("3" > 2)', 1, "비교"],
  ["for i in 5:\n    pass", 1, "range"],
  ['int("abc")', 1, "숫자"],
  ["x = [1, 2]\nprint(x[2])", 2, "0부터"],
  ['d = {"a": 1}\nprint(d["b"])', 2, "열쇠"],
  ["x = [1]\nx.apend(2)", 2, "append"],
  ["1 / 0", 1, "나눌 수 없어요"],
  // stopped inside a function: the line in the function, not the one that called it
  ["def half(n):\n    return n / 0\nhalf(4)", 2, "나눌 수 없어요"],
];

for (const [code, line, words] of MISTAKES)
  test(`explains ${JSON.stringify(code)}`, async () => {
    const h = await hint(code);
    assert.equal(h?.line, line);
    assert.ok(h.text.includes(words), h.text);
    assert.ok(!h.text.includes("\n"), "one line");
  });

test("reads the short errors of field missions", () => {
  const h = explainPython("3번째 줄: NameError: name 'prnt' is not defined. Did you mean: 'print'?");
  assert.equal(h.line, 3);
  assert.match(h.text, /print/);
});
test("leaves messages that are not Python errors alone", () => assert.equal(explainPython("실행 시간이 5초를 넘어 자동으로 멈췄어요."), null));
