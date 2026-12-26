import test from "node:test";
import assert from "node:assert/strict";
import { find } from "../lib/find.ts";

const list = [
  { name: "3강. 조건문", also: "파이썬 첫걸음" },
  { name: "3강. 가위바위보 심판", also: "파이썬 놀이 프로젝트" },
  { name: "1강. print와 변수", also: "파이썬 첫걸음" },
  { name: "에펠탑", also: "프랑스 파리" },
  { name: "도쿄 에펠", also: "일본 도쿄" },
];
const names = (q) => find(q, list).map((x) => x.name);

test("finds a lesson without its number", () => assert.deepEqual(names("조건"), ["3강. 조건문"]));
test("spaces and capitals do not matter", () => {
  assert.deepEqual(names("가위 바위보"), ["3강. 가위바위보 심판"]);
  assert.deepEqual(names("PRINT"), ["1강. print와 변수"]);
});
test("a name that starts with the words comes first", () => assert.deepEqual(names("에펠"), ["에펠탑", "도쿄 에펠"]));
test("a landmark is found by its city, a lesson by its course", () => {
  assert.deepEqual(names("파리"), ["에펠탑"]);
  assert.equal(names("첫걸음").length, 2);
});
test("nothing typed, nothing found", () => assert.deepEqual([names(" "), names("없는 이름")], [[], []]));
