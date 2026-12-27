import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { useTsImports } from "./ts-imports.mjs";

useTsImports();
const { BREATHS, GUIDES, MIXES, MIX_MAX, MIX_SOUNDS, breathAt, cycleOf, guideMinutes, minutesDone, toggleMix } = await import("../lib/mindRoom.ts");
const G = await import("../lib/mindGarden.ts");
const { heavyLately, monthGrid, withMood } = await import("../lib/moods.ts");
const { MIND_CARDS, MIND_CARDS_2, deckOf } = await import("../lib/mindCards.ts");

test("호흡: 빈 숨에서 시작해 한 바퀴 돌면 다시 빈 숨이고, 중간에 튀지 않는다", () => {
  for (const p of BREATHS) {
    const cycle = cycleOf(p);
    assert.equal(breathAt(p, 0).full, 0, p.id);
    let before = 0;
    for (let t = 0; t < cycle * 2; t += 0.05) {
      const b = breathAt(p, t);
      assert.ok(Math.abs(b.full - before) < 0.05, `${p.id} ${t}`);
      assert.ok(b.left >= 1 && b.left <= b.step.sec);
      before = b.full;
    }
    assert.equal(breathAt(p, cycle + 0.01).count, p.steps.length, "the count goes on in the next breath");
  }
  const box = BREATHS.find((p) => p.id === "box");
  assert.equal(breathAt(box, 5).full, 1, "held in");
  assert.equal(breathAt(box, 13).full, 0, "held out");
});

test("중간에 멈추면 채운 분만 센다", () => {
  assert.deepEqual([0, 59.9, 60, 179].map(minutesDone), [0, 0, 1, 2]);
});

test("소리: 파일이 있고, 추천 조합은 한도 안이며, 다섯 번째 소리는 켜지지 않는다", () => {
  const ids = MIX_SOUNDS.map((s) => s.id);
  for (const s of MIX_SOUNDS) if (s.clip) assert.ok(existsSync(new URL(`../public/sounds/${s.clip}.mp3`, import.meta.url)), s.clip);
  for (const mix of [...MIXES, ...GUIDES].map((x) => x.mix)) {
    assert.ok(Object.keys(mix).length <= MIX_MAX);
    assert.ok(Object.keys(mix).every((k) => ids.includes(k)));
  }
  let mix = {};
  for (const id of ids.slice(0, MIX_MAX)) mix = toggleMix(mix, id);
  assert.equal(toggleMix(mix, ids[MIX_MAX]), mix);
  assert.equal(Object.keys(toggleMix(mix, ids[0])).length, MIX_MAX - 1);
});

test("말로 이끄는 명상은 1~5분이다", () => {
  assert.equal(new Set(GUIDES.map((g) => g.id)).size, GUIDES.length);
  for (const g of GUIDES) assert.ok(guideMinutes(g) >= 1 && guideMinutes(g) <= 5, `${g.id} ${guideMinutes(g)}`);
});

test("연꽃은 물 안에 피고 서로 겹치지 않는다", () => {
  const spots = G.bloomSpots(G.MAX_BLOOMS);
  spots.forEach(([x, z], i) => {
    const r = Math.hypot(x - G.POND[0], z - G.POND[1]);
    assert.ok(r > 1.2 && r < G.WATER_R - 0.4, `${i}: ${r}`);
    for (const [a, b] of spots.slice(0, i)) assert.ok(Math.hypot(x - a, z - b) > 0.6, `${i}`);
  });
  assert.deepEqual(G.bloomSpots(3), spots.slice(0, 3), "a new flower does not move the old ones");
  assert.equal(G.blooms(["2026-12-01", "2026-12-01", "2026-12-03"]), 2);
  assert.equal(G.nextVisitor(3).days, 7);
  assert.equal(G.nextVisitor(30), undefined);
});

test("걷기 명상: 디딤돌은 걸을 수 있는 곳에 있고, 숨을 다 쉬어야 다음 돌로 간다", () => {
  for (const [x, z] of G.STONES) assert.ok(Math.hypot(x - G.POND[0], z - G.POND[1]) - G.STONE_REACH < G.POND_R + 0.5 + G.STONE_REACH);
  assert.ok(G.STONE_RING > G.POND_R + 0.5, "outside the rocks");
  let w = G.WALK_START;
  assert.equal(G.walkStep(w, ...G.POND_ENTRY, 1), w, "not from the ring");
  assert.equal(G.walkStep(w, ...G.STONES[1], 1), w, "not from another stone");
  let seconds = 0;
  while (!G.walkDone(w)) {
    w = G.walkStep(w, ...G.STONES[w.at], 0.1);
    seconds += 0.1;
    assert.ok(seconds < 100);
  }
  assert.ok(seconds > 45 && seconds < 52, `${seconds}`);
  const half = G.walkStep(G.WALK_START, ...G.STONES[0], 2);
  assert.equal(G.walkStep(half, 0, 0, 1).held, 2, "stepping off keeps what was done");
});

test("마음 날씨: 하루에 하나, 힘든 날이 이어질 때만 상담처를 알린다", () => {
  const m = withMood(withMood({}, "2026-12-27", "rain"), "2026-12-27", "sun");
  assert.deepEqual(m, { "2026-12-27": "sun" });
  assert.equal(heavyLately(m, "2026-12-27"), false);
  assert.equal(heavyLately({ "2026-12-27": "storm" }, "2026-12-27"), true);
  assert.equal(heavyLately({ "2026-12-24": "rain", "2026-12-25": "rain", "2026-12-27": "rain" }, "2026-12-27"), true);
  assert.equal(heavyLately({ "2026-12-24": "rain", "2026-12-25": "rain", "2026-12-27": "sun" }, "2026-12-27"), false);
  assert.equal(heavyLately({ "2026-11-01": "rain", "2026-11-02": "rain", "2026-12-27": "rain" }, "2026-12-27"), false);
  let many = {};
  for (let i = 0; i < 420; i++) many = withMood(many, new Date(Date.UTC(2025, 0, 1 + i)).toISOString().slice(0, 10), "sun");
  assert.equal(Object.keys(many).length, 400);
  assert.ok(!many["2025-01-01"]);
});

test("달력은 일요일부터 일곱 칸씩", () => {
  const dec = monthGrid(2026, 12);
  assert.equal(dec.length % 7, 0);
  assert.equal(dec.indexOf("2026-12-01"), 2, "a Tuesday");
  assert.equal(dec.filter(Boolean).length, 31);
});

test("마음 산책 두 벌이 번갈아 나오고, 마친 날에는 걷던 산책이 그대로 보인다", () => {
  assert.equal(MIND_CARDS_2.length, MIND_CARDS.length);
  assert.equal(new Set([...MIND_CARDS, ...MIND_CARDS_2].map((c) => c.title)).size, 14);
  assert.equal(deckOf(0, false), MIND_CARDS);
  assert.equal(deckOf(1, true), MIND_CARDS);
  assert.equal(deckOf(1, false), MIND_CARDS_2);
  assert.equal(deckOf(2, true), MIND_CARDS_2);
  assert.equal(deckOf(2, false), MIND_CARDS);
});
