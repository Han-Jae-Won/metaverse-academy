import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { clean } from "../lib/clean.ts";

test("swear words are hidden, also when split or disguised", () => {
  for (const s of ["시발", "씨발놈", "야 씨.발", "씨1발", "씨 발", "ㅅㅂ", "ㅅ ㅂ", "병~신", "병 신", "개새끼", "이새끼", "지랄하네", "FUCK", "f*u*c*k", "sh1t shit", "you ass", "씨\u200b발", "씨발".normalize("NFD"), "존나 싫어", "닥쳐", "염병하네", "이새끼야"]) {
    assert.match(clean(s, 80), /♡/, s);
  }
});

test("everyday words stay readable", () => {
  const fine = [
    "오늘 날씨 발표했어요", "날씨발표", "다시 발견했다", "다시발표", "3시 발표", "여행의 시발점", "이 새끼 고양이 귀여워", "새끼 오리", "불이 꺼져요",
    "보지 마세요", "만지지 마", "엄마를 졸라서", "class Dog:", "Essex", "peacock", "assert x", "glass", "assignment", "병원 신청", "물고기가 죽어요", "시바견 최고", "무지개 새 그림", "전염병 조심", "고양이새끼", "건강간식", "5개년 계획", "Fukuoka", "위험이 닥쳐온다", "야동물원이다", "👨‍👩‍👧 가족",
  ];
  for (const s of fine) assert.equal(clean(s, 80), s);
});

test("text is trimmed to the limit and hidden letters keep their count", () => {
  assert.equal(clean("  가나다라  ", 3), "가나다");
  assert.equal(clean("야 병신아", 80), "야 ♡♡아");
});

test("nothing the academy itself writes is hidden", () => {
  const files = readdirSync(new URL("../lib/", import.meta.url), { recursive: true }).filter((f) => f.endsWith(".ts") && f !== "clean.ts" && f !== "calmNews.ts");
  for (const f of files) {
    for (const line of readFileSync(new URL(`../lib/${f}`, import.meta.url), "utf8").split("\n")) {
      const t = line.normalize("NFC").trim();
      const hit = clean(t, 100000);
      assert.equal((hit.match(/♡/g) ?? []).length, (t.match(/♡/g) ?? []).length, `${f}: ${t.slice(0, 120)}`);
    }
  }
});
